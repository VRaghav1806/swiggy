package com.swiggy.breaksure.reporting;

import com.swiggy.breaksure.auth.*;
import com.swiggy.breaksure.campus.Campus;
import com.swiggy.breaksure.campus.CampusRepository;
import com.swiggy.breaksure.common.ApiResponse;
import com.swiggy.breaksure.common.BreakSureException;
import com.swiggy.breaksure.mealplan.DailyMealEntry;
import com.swiggy.breaksure.mealplan.DailyMealEntryRepository;
import com.swiggy.breaksure.order.Order;
import com.swiggy.breaksure.order.OrderRepository;
import com.swiggy.breaksure.order.OrderService;
import com.swiggy.breaksure.order.OrderStatus;
import com.swiggy.breaksure.restaurant.*;
import com.swiggy.breaksure.slot.SlotService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('SWIGGY_ADMIN')")
public class SwiggyAdminController {

    private final CampusRepository campusRepository;
    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final RestaurantCampusLinkRepository linkRepository;
    private final OrderRepository orderRepository;
    private final DailyMealEntryRepository dailyMealEntryRepository;
    private final OrderService orderService;
    private final SlotService slotService;
    private final PasswordEncoder passwordEncoder;

    public SwiggyAdminController(
            CampusRepository campusRepository,
            UserRepository userRepository,
            RestaurantRepository restaurantRepository,
            RestaurantCampusLinkRepository linkRepository,
            OrderRepository orderRepository,
            DailyMealEntryRepository dailyMealEntryRepository,
            OrderService orderService,
            SlotService slotService,
            PasswordEncoder passwordEncoder) {
        this.campusRepository = campusRepository;
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.linkRepository = linkRepository;
        this.orderRepository = orderRepository;
        this.dailyMealEntryRepository = dailyMealEntryRepository;
        this.orderService = orderService;
        this.slotService = slotService;
        this.passwordEncoder = passwordEncoder;
    }

    public record CreateCampusRequest(
            @NotBlank String name,
            @NotBlank String code,
            @NotBlank String city,
            String allowedEmailDomains,
            String accessCode,
            @NotBlank String adminName,
            @NotBlank String adminEmail,
            @NotBlank String adminPassword,
            @NotBlank String adminPhone
    ) {}

    public record LinkRestaurantRequest(
            @NotNull Long restaurantId,
            @NotNull Long campusId,
            @NotNull Long pickupPointId,
            @Min(1) int defaultSlotCapacity
    ) {}

    public record ApprovalRequest(@NotBlank String approvalStatus) {}
    public record ServiceRecoveryRequest(String reason) {}

    public record PilotMetricsDto(
            long totalOrders,
            long collectedOrders,
            long missedCollections,
            long refundedOrCancelled,
            long activeOrders,
            double collectionRatePercent,
            long tieUpOrdersCount,
            long monthlyTieUpRevenuePaise
    ) {}

    public record KitchenPayoutDto(
            Long restaurantId,
            String restaurantName,
            long mealsServed,
            long mealsSkipped,
            long totalPayablePaise
    ) {}

    @GetMapping("/campuses")
    public ApiResponse<List<Campus>> listCampuses() {
        return ApiResponse.ok(campusRepository.findAll());
    }

    @PostMapping("/campuses")
    @Transactional
    public ResponseEntity<ApiResponse<Campus>> createCampus(@Valid @RequestBody CreateCampusRequest req) {
        if (campusRepository.existsByCodeIgnoreCase(req.code())) {
            throw BreakSureException.conflict("CAMPUS_CODE_EXISTS", "Campus code already exists.");
        }
        if (userRepository.existsByEmailIgnoreCase(req.adminEmail())) {
            throw BreakSureException.conflict("EMAIL_EXISTS", "Admin email already exists.");
        }

        User admin = new User();
        admin.setFullName(req.adminName());
        admin.setEmail(req.adminEmail().toLowerCase());
        admin.setPhone(req.adminPhone());
        admin.setPasswordHash(passwordEncoder.encode(req.adminPassword()));
        admin.setRole(Role.CAMPUS_ADMIN);
        admin = userRepository.save(admin);

        Campus campus = new Campus();
        campus.setName(req.name());
        campus.setCode(req.code().toUpperCase());
        campus.setCity(req.city());
        campus.setAllowedEmailDomains(req.allowedEmailDomains());
        campus.setAccessCode(req.accessCode());
        campus.setAdminUserId(admin.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(campusRepository.save(campus)));
    }

    @GetMapping("/restaurants")
    public ApiResponse<List<Restaurant>> listRestaurants() {
        return ApiResponse.ok(restaurantRepository.findAll());
    }

    @PatchMapping("/restaurants/{id}/approve")
    public ApiResponse<Restaurant> approveRestaurant(
            @PathVariable Long id,
            @Valid @RequestBody ApprovalRequest req) {
        Restaurant r = restaurantRepository.findById(id)
                .orElseThrow(() -> BreakSureException.notFound("Restaurant not found."));
        r.setApprovalStatus(req.approvalStatus());
        return ApiResponse.ok(restaurantRepository.save(r));
    }

    @PostMapping("/restaurant-links")
    public ResponseEntity<ApiResponse<RestaurantCampusLink>> linkRestaurant(
            @Valid @RequestBody LinkRestaurantRequest req) {
        RestaurantCampusLink link = new RestaurantCampusLink();
        link.setRestaurantId(req.restaurantId());
        link.setCampusId(req.campusId());
        link.setPickupPointId(req.pickupPointId());
        link.setDefaultSlotCapacity(req.defaultSlotCapacity());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(linkRepository.save(link)));
    }

    @PostMapping("/slots/generate")
    public ApiResponse<Integer> generateSlots(@RequestParam(required = false) LocalDate date) {
        LocalDate target = date != null ? date : LocalDate.now();
        return ApiResponse.ok(slotService.generateSlotsForDate(target));
    }

    @GetMapping("/orders")
    public ApiResponse<List<Order>> listAllOrders() {
        return ApiResponse.ok(orderRepository.findAll());
    }

    @PostMapping("/orders/{orderId}/service-recovery")
    public ApiResponse<Order> serviceRecovery(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long orderId,
            @RequestBody(required = false) ServiceRecoveryRequest req) {
        String reason = req != null ? req.reason() : "Service recovery refund";
        return ApiResponse.ok(orderService.cancelOrderServiceRecovery(principal.userId(), orderId, reason));
    }

    @GetMapping("/reports/pilot-metrics")
    public ApiResponse<PilotMetricsDto> getPilotMetrics() {
        List<Order> all = orderRepository.findAll();
        long total = all.stream().filter(o -> o.getStatus() != OrderStatus.PENDING_PAYMENT
                && o.getStatus() != OrderStatus.PAYMENT_FAILED
                && o.getStatus() != OrderStatus.EXPIRED).count();
        long collected = all.stream().filter(o -> o.getStatus() == OrderStatus.COLLECTED).count();
        long missed = all.stream().filter(o -> o.getStatus() == OrderStatus.MISSED_COLLECTION).count();
        long refunded = all.stream().filter(o -> o.getStatus() == OrderStatus.REFUNDED || o.getStatus() == OrderStatus.CANCELLED).count();
        long active = total - collected - missed - refunded;
        double rate = total > 0 ? Math.round((collected * 1000.0) / total) / 10.0 : 0.0;
        long tieUpOrders = all.stream()
                .filter(o -> "MONTHLY_TIEUP".equals(o.getBillingMode())
                        && o.getStatus() != OrderStatus.CANCELLED && o.getStatus() != OrderStatus.REFUNDED)
                .count();
        long tieUpRev = all.stream()
                .filter(o -> "MONTHLY_TIEUP".equals(o.getBillingMode())
                        && o.getStatus() != OrderStatus.CANCELLED && o.getStatus() != OrderStatus.REFUNDED)
                .mapToLong(Order::getTotalAmountPaise)
                .sum();
        return ApiResponse.ok(new PilotMetricsDto(total, collected, missed, refunded, active, rate, tieUpOrders, tieUpRev));
    }

    @GetMapping("/reports/kitchen-payouts")
    public ApiResponse<List<KitchenPayoutDto>> getKitchenPayouts(@RequestParam(required = false) String month) {
        YearMonth ym = month != null ? YearMonth.parse(month) : YearMonth.now();
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        List<DailyMealEntry> entries = dailyMealEntryRepository.findAll().stream()
                .filter(e -> !e.getSlotDate().isBefore(start) && !e.getSlotDate().isAfter(end))
                .toList();

        Map<Long, List<DailyMealEntry>> byRestaurant = entries.stream()
                .collect(Collectors.groupingBy(DailyMealEntry::getRestaurantId));

        List<KitchenPayoutDto> result = restaurantRepository.findAll().stream().map(r -> {
            List<DailyMealEntry> rEntries = byRestaurant.getOrDefault(r.getId(), List.of());
            long served = rEntries.stream()
                    .filter(e -> !"SKIPPED".equals(e.getStatus()) && !"CANCELLED".equals(e.getStatus()))
                    .count();
            long skipped = rEntries.stream()
                    .filter(e -> "SKIPPED".equals(e.getStatus()) || "CANCELLED".equals(e.getStatus()))
                    .count();
            long payable = rEntries.stream()
                    .filter(e -> !"SKIPPED".equals(e.getStatus()) && !"CANCELLED".equals(e.getStatus()))
                    .mapToLong(e -> (long) e.getUnitPricePaise() * e.getQuantity())
                    .sum();
            return new KitchenPayoutDto(r.getId(), r.getName(), served, skipped, payable);
        }).toList();

        return ApiResponse.ok(result);
    }
}

