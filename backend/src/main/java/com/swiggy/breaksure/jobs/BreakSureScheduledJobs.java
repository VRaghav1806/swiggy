package com.swiggy.breaksure.jobs;

import com.swiggy.breaksure.mealplan.DailyMealEntryRepository;
import com.swiggy.breaksure.mealplan.MealPlanService;
import com.swiggy.breaksure.order.*;
import com.swiggy.breaksure.qr.QrService;
import com.swiggy.breaksure.slot.SlotInstance;
import com.swiggy.breaksure.slot.SlotInstanceRepository;
import com.swiggy.breaksure.slot.SlotService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Component
public class BreakSureScheduledJobs {

    private final OrderRepository orderRepository;
    private final SlotInstanceRepository slotRepository;
    private final OrderStatusHistoryRepository historyRepository;
    private final QrService qrService;
    private final SlotService slotService;
    private final MealPlanService mealPlanService;
    private final DailyMealEntryRepository dailyMealEntryRepository;

    public BreakSureScheduledJobs(
            OrderRepository orderRepository,
            SlotInstanceRepository slotRepository,
            OrderStatusHistoryRepository historyRepository,
            QrService qrService,
            SlotService slotService,
            MealPlanService mealPlanService,
            DailyMealEntryRepository dailyMealEntryRepository) {
        this.orderRepository = orderRepository;
        this.slotRepository = slotRepository;
        this.historyRepository = historyRepository;
        this.qrService = qrService;
        this.slotService = slotService;
        this.mealPlanService = mealPlanService;
        this.dailyMealEntryRepository = dailyMealEntryRepository;
    }

    @Scheduled(fixedDelay = 30000)
    @Transactional
    public void expirePendingHolds() {
        List<Order> expired = orderRepository.findExpiredPendingOrders(Instant.now());
        for (Order order : expired) {
            SlotInstance slot = slotRepository.findByIdForUpdate(order.getSlotInstanceId()).orElse(null);
            if (slot != null) {
                slot.setReservedCount(Math.max(0, slot.getReservedCount() - 1));
                slotRepository.save(slot);
            }
            order.setStatus(OrderStatus.EXPIRED);
            order.setHoldExpiresAt(null);
            orderRepository.save(order);
            historyRepository.save(new OrderStatusHistory(
                    order.getId(), OrderStatus.PENDING_PAYMENT, OrderStatus.EXPIRED, null, "Payment hold expired"));
        }
    }

    @Scheduled(fixedDelay = 300000)
    @Transactional
    public void markMissedCollections() {
        Instant cutoff = Instant.now().minusSeconds(15 * 60L);
        List<Order> candidates = orderRepository.findMissedCollectionCandidates(cutoff);
        for (Order order : candidates) {
            order.setStatus(OrderStatus.MISSED_COLLECTION);
            orderRepository.save(order);
            dailyMealEntryRepository.findByOrderId(order.getId()).ifPresent(entry -> {
                entry.setStatus("MISSED_COLLECTION");
                dailyMealEntryRepository.save(entry);
            });
            qrService.revokePassForOrder(order.getId(), "EXPIRED");
            historyRepository.save(new OrderStatusHistory(
                    order.getId(), OrderStatus.READY_FOR_COLLECTION, OrderStatus.MISSED_COLLECTION, null, "Grace period elapsed"));
        }
    }

    @Scheduled(cron = "0 5 0 * * *")
    public void generateDailySlots() {
        LocalDate today = LocalDate.now();
        LocalDate tomorrow = today.plusDays(1);
        slotService.generateSlotsForDate(today);
        slotService.generateSlotsForDate(tomorrow);
        mealPlanService.materializeTemplatesForAllActiveStudents(today);
        mealPlanService.materializeTemplatesForAllActiveStudents(tomorrow);
    }
}

