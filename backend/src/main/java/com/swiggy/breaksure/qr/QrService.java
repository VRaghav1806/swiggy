package com.swiggy.breaksure.qr;

import com.swiggy.breaksure.common.BreakSureException;
import com.swiggy.breaksure.mealplan.DailyMealEntryRepository;
import com.swiggy.breaksure.order.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Cipher;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;

@Service
public class QrService {

    private final PickupPassRepository passRepository;
    private final OrderRepository orderRepository;
    private final OrderStatusHistoryRepository historyRepository;
    private final OrderStateTransitionValidator transitionValidator;
    private final DailyMealEntryRepository dailyMealEntryRepository;
    private final SecureRandom secureRandom = new SecureRandom();
    private final SecretKeySpec aesKey;

    public QrService(
            PickupPassRepository passRepository,
            OrderRepository orderRepository,
            OrderStatusHistoryRepository historyRepository,
            OrderStateTransitionValidator transitionValidator,
            DailyMealEntryRepository dailyMealEntryRepository,
            @Value("${breaksure.qr.encryption-secret}") String secret) {
        this.passRepository = passRepository;
        this.orderRepository = orderRepository;
        this.historyRepository = historyRepository;
        this.transitionValidator = transitionValidator;
        this.dailyMealEntryRepository = dailyMealEntryRepository;
        byte[] keyBytes = new byte[16];
        byte[] raw = secret.getBytes(StandardCharsets.UTF_8);
        System.arraycopy(raw, 0, keyBytes, 0, Math.min(raw.length, 16));
        this.aesKey = new SecretKeySpec(keyBytes, "AES");
    }

    public record QrVerificationResult(
            Long orderId,
            String orderRef,
            List<OrderItem> items,
            Instant collectedAt
    ) {}

    @Transactional
    public PickupPass issuePassForOrder(Long orderId) {
        return passRepository.findByOrderId(orderId).orElseGet(() -> {
            byte[] bytes = new byte[32];
            secureRandom.nextBytes(bytes);
            String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

            PickupPass pass = new PickupPass();
            pass.setOrderId(orderId);
            pass.setTokenHash(sha256Hex(rawToken));
            pass.setRawTokenEncrypted(encrypt(rawToken));
            pass.setStatus("ACTIVE");
            return passRepository.save(pass);
        });
    }

    public String getRawTokenForOrder(Long orderId) {
        return passRepository.findByOrderId(orderId)
                .filter(p -> "ACTIVE".equals(p.getStatus()))
                .map(p -> decrypt(p.getRawTokenEncrypted()))
                .orElse(null);
    }

    @Transactional
    public void revokePassForOrder(Long orderId, String newStatus) {
        passRepository.findByOrderId(orderId).ifPresent(pass -> {
            if ("ACTIVE".equals(pass.getStatus())) {
                pass.setStatus(newStatus);
                passRepository.save(pass);
            }
        });
    }

    @Transactional
    public QrVerificationResult verifyAndCollect(String rawToken, Long staffUserId, Long staffPickupPointId) {
        if (rawToken == null || rawToken.isBlank()) {
            throw BreakSureException.badRequest("INVALID_QR", "Pickup token is required.");
        }
        String hash = sha256Hex(rawToken.trim());
        Instant now = Instant.now();

        int updated = passRepository.markUsedAtomically(hash, staffUserId, now);
        if (updated == 0) {
            PickupPass existing = passRepository.findByTokenHash(hash)
                    .orElseThrow(() -> BreakSureException.notFound("Invalid QR pickup pass."));
            if ("USED".equals(existing.getStatus())) {
                throw BreakSureException.conflict("PASS_ALREADY_USED",
                        "This QR pass was already collected at " + existing.getUsedAt());
            }
            throw BreakSureException.conflict("PASS_NOT_ACTIVE",
                    "QR pass is no longer active (status: " + existing.getStatus() + ").");
        }

        PickupPass pass = passRepository.findByTokenHash(hash)
                .orElseThrow(() -> BreakSureException.notFound("Pickup pass not found."));
        Order order = orderRepository.findById(pass.getOrderId())
                .orElseThrow(() -> BreakSureException.notFound("Order not found."));

        if (!order.getPickupPointId().equals(staffPickupPointId)) {
            throw BreakSureException.forbidden("WRONG_PICKUP_POINT",
                    "This order belongs to a different pickup point.");
        }

        OrderStatus previous = order.getStatus();
        transitionValidator.validate(previous, OrderStatus.COLLECTED);
        order.setStatus(OrderStatus.COLLECTED);
        orderRepository.save(order);
        dailyMealEntryRepository.findByOrderId(order.getId()).ifPresent(entry -> {
            entry.setStatus("COLLECTED");
            dailyMealEntryRepository.save(entry);
        });
        historyRepository.save(new OrderStatusHistory(
                order.getId(), previous, OrderStatus.COLLECTED, staffUserId, "Collected via QR scan"));

        return new QrVerificationResult(order.getId(), order.getOrderRef(), order.getItems(), now);
    }

    private String sha256Hex(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }

    private String encrypt(String plain) {
        try {
            Cipher cipher = Cipher.getInstance("AES");
            cipher.init(Cipher.ENCRYPT_MODE, aesKey);
            return Base64.getEncoder().encodeToString(cipher.doFinal(plain.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("AES encryption failed", e);
        }
    }

    private String decrypt(String encrypted) {
        try {
            Cipher cipher = Cipher.getInstance("AES");
            cipher.init(Cipher.DECRYPT_MODE, aesKey);
            return new String(cipher.doFinal(Base64.getDecoder().decode(encrypted)), StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new IllegalStateException("AES decryption failed", e);
        }
    }
}

