package com.swiggy.breaksure.mealplan;

import com.swiggy.breaksure.auth.Student;
import com.swiggy.breaksure.auth.StudentRepository;
import com.swiggy.breaksure.campus.*;
import com.swiggy.breaksure.common.BreakSureException;
import com.swiggy.breaksure.order.*;
import com.swiggy.breaksure.qr.QrService;
import com.swiggy.breaksure.restaurant.*;
import com.swiggy.breaksure.slot.SlotInstance;
import com.swiggy.breaksure.slot.SlotInstanceRepository;
import com.swiggy.breaksure.slot.SlotService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class MealPlanService {

    private final MealPlanTemplateRepository templateRepository;
    private final DailyMealEntryRepository dailyRepository;
    private final MonthlyBillRepository billRepository;
    private final StudentRepository studentRepository;
    private final CollectionWindowRepository windowRepository;
    private final RestaurantRepository restaurantRepository;
    private final BreakMenuItemRepository menuRepository;
    private final SlotInstanceRepository slotRepository;
    private final SlotService slotService;
    private final OrderRepository orderRepository;
    private final OrderStatusHistoryRepository historyRepository;
    private final QrService qrService;

    public MealPlanService(
            MealPlanTemplateRepository templateRepository,
            DailyMealEntryRepository dailyRepository,
            MonthlyBillRepository billRepository,
            StudentRepository studentRepository,
            CollectionWindowRepository windowRepository,
            RestaurantRepository restaurantRepository,
            BreakMenuItemRepository menuRepository,
            SlotInstanceRepository slotRepository,
            SlotService slotService,
            OrderRepository orderRepository,
            OrderStatusHistoryRepository historyRepository,
            QrService qrService) {
        this.templateRepository = templateRepository;
        this.dailyRepository = dailyRepository;
        this.billRepository = billRepository;
        this.studentRepository = studentRepository;
        this.windowRepository = windowRepository;
        this.restaurantRepository = restaurantRepository;
        this.menuRepository = menuRepository;
        this.slotRepository = slotRepository;
        this.slotService = slotService;
        this.orderRepository = orderRepository;
        this.historyRepository = historyRepository;
        this.qrService = qrService;
    }

    public record TemplateViewDto(
            Long id,
            Long collectionWindowId,
            String windowName,
            LocalTime startTime,
            LocalTime endTime,
            int cutoffMinutes,
            Long restaurantId,
            String restaurantName,
            Long pickupPointId,
            Long breakMenuItemId,
            String mealName,
            int unitPricePaise,
            int quantity,
            boolean isActive
    ) {}

    public record DailyMealViewDto(
            Long id,
            LocalDate slotDate,
            Long collectionWindowId,
            String windowName,
            Long slotInstanceId,
            Long restaurantId,
            String restaurantName,
            Long breakMenuItemId,
            String mealName,
            int unitPricePaise,
            int quantity,
            int totalPaise,
            String status,
            Long orderId,
            String pickupToken,
            Instant orderCutoffAt,
            boolean canModify
    ) {}

    public record MonthlyBillEntryDto(
            Long id,
            LocalDate slotDate,
            Long collectionWindowId,
            String windowName,
            String mealNameSnapshot,
            String restaurantNameSnapshot,
            int unitPricePaise,
            int quantity,
            String status
    ) {}

    public record MonthlyBillSummaryDto(
            String billingMonth,
            String status,
            int mealsEatenCount,
            int mealsSkippedCount,
            int totalAmountPaise,
            int savedAmountPaise,
            Instant paidAt,
            String paymentReference,
            List<MonthlyBillEntryDto> entries
    ) {}

    public List<TemplateViewDto> getStudentTemplates(Long userId) {
        Student student = getVerifiedStudent(userId);
        List<MealPlanTemplate> templates = templateRepository.findByStudentIdOrderByCollectionWindowIdAsc(student.getId());
        return templates.stream().map(t -> {
            CollectionWindow w = windowRepository.findById(t.getCollectionWindowId()).orElse(null);
            Restaurant r = restaurantRepository.findById(t.getRestaurantId()).orElse(null);
            BreakMenuItem m = menuRepository.findById(t.getBreakMenuItemId()).orElse(null);
            return new TemplateViewDto(
                    t.getId(),
                    t.getCollectionWindowId(),
                    w != null ? w.getName() : "",
                    w != null ? w.getStartTime() : null,
                    w != null ? w.getEndTime() : null,
                    w != null ? w.getDefaultCutoffMinutes() : 120,
                    t.getRestaurantId(),
                    r != null ? r.getName() : "",
                    t.getPickupPointId(),
                    t.getBreakMenuItemId(),
                    m != null ? m.getName() : "",
                    m != null ? m.getPricePaise() : 0,
                    t.getQuantity(),
                    t.isActive()
            );
        }).toList();
    }

    @Transactional
    public MealPlanTemplate upsertTemplate(Long userId, Long slotInstanceId, Long menuItemId, int quantity) {
        Student student = getVerifiedStudent(userId);
        if (quantity <= 0 || quantity > 3) {
            throw BreakSureException.badRequest("INVALID_QUANTITY", "Quantity must be between 1 and 3.");
        }
        SlotInstance slot = slotRepository.findById(slotInstanceId)
                .filter(s -> s.getCampusId().equals(student.getCampusId()))
                .orElseThrow(() -> BreakSureException.notFound("Slot not found on your campus."));
        BreakMenuItem item = menuRepository.findById(menuItemId)
                .filter(m -> m.getRestaurantId().equals(slot.getRestaurantId()) && m.isAvailable())
                .orElseThrow(() -> BreakSureException.badRequest("ITEM_UNAVAILABLE", "Menu item unavailable for this kitchen."));

        MealPlanTemplate template = templateRepository
                .findByStudentIdAndCollectionWindowId(student.getId(), slot.getCollectionWindowId())
                .orElseGet(MealPlanTemplate::new);
        template.setStudentId(student.getId());
        template.setCollectionWindowId(slot.getCollectionWindowId());
        template.setRestaurantId(slot.getRestaurantId());
        template.setPickupPointId(slot.getPickupPointId());
        template.setBreakMenuItemId(item.getId());
        template.setQuantity(quantity);
        template.setActive(true);
        template = templateRepository.save(template);

        // Ensure today's entry exists if cutoff hasn't passed yet
        if (Instant.now().isBefore(slot.getOrderCutoffAt())
                && dailyRepository.findByStudentIdAndSlotDateAndCollectionWindowId(
                        student.getId(), slot.getSlotDate(), slot.getCollectionWindowId()).isEmpty()) {
            createDailyEntryWithOrder(student, template, slot, item, "SCHEDULED");
        }
        return template;
    }

    @Transactional
    public void toggleTemplate(Long userId, Long templateId, boolean active) {
        Student student = getVerifiedStudent(userId);
        MealPlanTemplate template = templateRepository.findById(templateId)
                .filter(t -> t.getStudentId().equals(student.getId()))
                .orElseThrow(() -> BreakSureException.notFound("Meal plan template not found."));
        template.setActive(active);
        templateRepository.save(template);
    }

    @Transactional
    public List<DailyMealViewDto> getDailySchedule(Long userId, LocalDate date) {
        Student student = getVerifiedStudent(userId);
        if (!date.isBefore(LocalDate.now())
                && slotRepository.findByCampusIdAndSlotDateOrderByWindowStartAtAsc(student.getCampusId(), date).isEmpty()) {
            slotService.generateSlotsForDate(date);
        }
        materializeTemplatesForStudentAndDate(student, date);
        List<DailyMealEntry> entries = dailyRepository.findByStudentIdAndSlotDateOrderByCollectionWindowIdAsc(student.getId(), date);
        return entries.stream().map(this::toDailyView).toList();
    }

    @Transactional
    public DailyMealViewDto skipDailyMeal(Long userId, Long entryId) {
        Student student = getVerifiedStudent(userId);
        DailyMealEntry entry = dailyRepository.findById(entryId)
                .filter(e -> e.getStudentId().equals(student.getId()))
                .orElseThrow(() -> BreakSureException.notFound("Daily meal entry not found."));

        if ("SKIPPED".equals(entry.getStatus())) {
            return toDailyView(entry);
        }

        SlotInstance slot = entry.getSlotInstanceId() != null
                ? slotRepository.findByIdForUpdate(entry.getSlotInstanceId()).orElse(null)
                : null;
        if (slot != null && !Instant.now().isBefore(slot.getOrderCutoffAt())) {
            throw BreakSureException.conflict("CUTOFF_PASSED",
                    "Cannot skip this meal because kitchen preparation cutoff has already passed.");
        }

        cancelLinkedOrder(entry, slot, userId, "Skipped by student before cutoff (₹0)");
        entry.setStatus("SKIPPED");
        entry.setOrderId(null);
        entry = dailyRepository.save(entry);
        return toDailyView(entry);
    }

    @Transactional
    public DailyMealViewDto swapDailyMeal(Long userId, Long entryId, Long newSlotInstanceId, Long newMenuItemId, int quantity) {
        Student student = getVerifiedStudent(userId);
        DailyMealEntry entry = dailyRepository.findById(entryId)
                .filter(e -> e.getStudentId().equals(student.getId()))
                .orElseThrow(() -> BreakSureException.notFound("Daily meal entry not found."));

        if (quantity <= 0 || quantity > 3) {
            throw BreakSureException.badRequest("INVALID_QUANTITY", "Quantity must be between 1 and 3.");
        }

        if (entry.getSlotInstanceId() != null) {
            SlotInstance oldSlot = slotRepository.findByIdForUpdate(entry.getSlotInstanceId()).orElse(null);
            if (oldSlot != null && !Instant.now().isBefore(oldSlot.getOrderCutoffAt())) {
                throw BreakSureException.conflict("CUTOFF_PASSED", "Cutoff passed; cannot swap today's meal.");
            }
            cancelLinkedOrder(entry, oldSlot, userId, "Swapped to another meal/kitchen");
        }

        SlotInstance newSlot = slotRepository.findByIdForUpdate(newSlotInstanceId)
                .filter(s -> s.getCampusId().equals(student.getCampusId()))
                .orElseThrow(() -> BreakSureException.notFound("Target slot not found."));
        if (!"OPEN".equals(newSlot.getStatus()) || !Instant.now().isBefore(newSlot.getOrderCutoffAt())) {
            throw BreakSureException.conflict("SLOT_CLOSED", "Target kitchen cutoff has already passed.");
        }
        if (newSlot.getRemainingCapacity() <= 0) {
            throw BreakSureException.conflict("SLOT_FULL", "Target kitchen is full for this window.");
        }

        BreakMenuItem item = menuRepository.findById(newMenuItemId)
                .filter(m -> m.getRestaurantId().equals(newSlot.getRestaurantId()) && m.isAvailable())
                .orElseThrow(() -> BreakSureException.badRequest("ITEM_UNAVAILABLE", "Selected meal is unavailable."));
        Restaurant restaurant = restaurantRepository.findById(newSlot.getRestaurantId()).orElseThrow();

        newSlot.setConfirmedCount(newSlot.getConfirmedCount() + 1);
        slotRepository.save(newSlot);

        Order order = createMonthlyTieUpOrder(student, newSlot, item, quantity, userId);

        entry.setSlotInstanceId(newSlot.getId());
        entry.setRestaurantId(restaurant.getId());
        entry.setPickupPointId(newSlot.getPickupPointId());
        entry.setBreakMenuItemId(item.getId());
        entry.setMealNameSnapshot(item.getName());
        entry.setRestaurantNameSnapshot(restaurant.getName());
        entry.setUnitPricePaise(item.getPricePaise());
        entry.setQuantity(quantity);
        entry.setStatus("SWAPPED");
        entry.setOrderId(order.getId());
        entry = dailyRepository.save(entry);
        return toDailyView(entry);
    }

    public MonthlyBillSummaryDto getMonthlyBill(Long userId, YearMonth month) {
        Student student = getVerifiedStudent(userId);
        LocalDate start = month.atDay(1);
        LocalDate end = month.atEndOfMonth();
        List<DailyMealEntry> rawEntries = dailyRepository
                .findByStudentIdAndSlotDateBetweenOrderBySlotDateDescCollectionWindowIdAsc(student.getId(), start, end);

        Map<Long, String> windowNames = new HashMap<>();
        windowRepository.findAll().forEach(w -> windowNames.put(w.getId(), w.getName()));

        int eatenCount = 0;
        int skippedCount = 0;
        int totalPaise = 0;
        int savedPaise = 0;
        List<MonthlyBillEntryDto> entries = new ArrayList<>();
        for (DailyMealEntry e : rawEntries) {
            int lineTotal = e.getUnitPricePaise() * e.getQuantity();
            boolean waived = "SKIPPED".equals(e.getStatus()) || "CANCELLED".equals(e.getStatus()) || "REFUNDED".equals(e.getStatus());
            if (waived) {
                skippedCount++;
                savedPaise += lineTotal;
            } else {
                eatenCount++;
                totalPaise += lineTotal;
            }
            entries.add(new MonthlyBillEntryDto(
                    e.getId(),
                    e.getSlotDate(),
                    e.getCollectionWindowId(),
                    windowNames.getOrDefault(e.getCollectionWindowId(), "Meal Window"),
                    e.getMealNameSnapshot(),
                    e.getRestaurantNameSnapshot(),
                    e.getUnitPricePaise(),
                    e.getQuantity(),
                    waived && !"SKIPPED".equals(e.getStatus()) ? "SKIPPED" : e.getStatus()
            ));
        }

        MonthlyBill existing = billRepository.findByStudentIdAndBillingMonth(student.getId(), month.toString()).orElse(null);
        String status = existing != null ? existing.getStatus() : "OPEN";
        return new MonthlyBillSummaryDto(
                month.toString(),
                status,
                eatenCount,
                skippedCount,
                totalPaise,
                savedPaise,
                existing != null ? existing.getPaidAt() : null,
                existing != null ? existing.getPaymentReference() : null,
                entries
        );
    }

    @Transactional
    public MonthlyBillSummaryDto settleMonthlyBill(Long userId, YearMonth month) {
        Student student = getVerifiedStudent(userId);
        MonthlyBillSummaryDto summary = getMonthlyBill(userId, month);

        MonthlyBill bill = billRepository.findByStudentIdAndBillingMonth(student.getId(), month.toString())
                .orElseGet(MonthlyBill::new);
        bill.setStudentId(student.getId());
        bill.setBillingMonth(month.toString());
        bill.setMealsEatenCount(summary.mealsEatenCount());
        bill.setMealsSkippedCount(summary.mealsSkippedCount());
        bill.setTotalAmountPaise(summary.totalAmountPaise());
        bill.setSavedAmountPaise(summary.savedAmountPaise());
        bill.setStatus("PAID");
        bill.setPaidAt(Instant.now());
        bill.setPaymentReference("SIM_BILL_" + UUID.randomUUID().toString().substring(0, 10).toUpperCase());
        billRepository.save(bill);

        return getMonthlyBill(userId, month);
    }

    @Transactional
    public void materializeTemplatesForAllActiveStudents(LocalDate date) {
        List<MealPlanTemplate> activeTemplates = templateRepository.findByIsActiveTrue();
        for (MealPlanTemplate t : activeTemplates) {
            studentRepository.findById(t.getStudentId()).ifPresent(student -> {
                if (dailyRepository.findByStudentIdAndSlotDateAndCollectionWindowId(
                        student.getId(), date, t.getCollectionWindowId()).isPresent()) {
                    return;
                }
                SlotInstance slot = slotRepository.findForTieUpLock(
                        t.getRestaurantId(), t.getPickupPointId(), t.getCollectionWindowId(), date).orElse(null);
                BreakMenuItem item = menuRepository.findById(t.getBreakMenuItemId()).orElse(null);
                if (slot != null && item != null && item.isAvailable()
                        && slot.getRemainingCapacity() > 0 && Instant.now().isBefore(slot.getOrderCutoffAt())) {
                    createDailyEntryWithOrder(student, t, slot, item, "SCHEDULED");
                }
            });
        }
    }

    private void materializeTemplatesForStudentAndDate(Student student, LocalDate date) {
        List<MealPlanTemplate> templates = templateRepository.findByStudentIdOrderByCollectionWindowIdAsc(student.getId());
        for (MealPlanTemplate t : templates) {
            if (!t.isActive()) continue;
            if (dailyRepository.findByStudentIdAndSlotDateAndCollectionWindowId(
                    student.getId(), date, t.getCollectionWindowId()).isPresent()) {
                continue;
            }
            SlotInstance slot = slotRepository.findForTieUpLock(
                    t.getRestaurantId(), t.getPickupPointId(), t.getCollectionWindowId(), date).orElse(null);
            BreakMenuItem item = menuRepository.findById(t.getBreakMenuItemId()).orElse(null);
            if (slot != null && item != null && item.isAvailable()
                    && slot.getRemainingCapacity() > 0 && Instant.now().isBefore(slot.getOrderCutoffAt())) {
                createDailyEntryWithOrder(student, t, slot, item, "SCHEDULED");
            }
        }
    }

    private void createDailyEntryWithOrder(
            Student student, MealPlanTemplate template, SlotInstance slot, BreakMenuItem item, String entryStatus) {
        slot.setConfirmedCount(slot.getConfirmedCount() + 1);
        slotRepository.save(slot);

        Restaurant restaurant = restaurantRepository.findById(slot.getRestaurantId()).orElseThrow();
        Order order = createMonthlyTieUpOrder(student, slot, item, template.getQuantity(), student.getUser().getId());

        DailyMealEntry entry = new DailyMealEntry();
        entry.setStudentId(student.getId());
        entry.setSlotDate(slot.getSlotDate());
        entry.setCollectionWindowId(slot.getCollectionWindowId());
        entry.setTemplateId(template.getId());
        entry.setSlotInstanceId(slot.getId());
        entry.setRestaurantId(restaurant.getId());
        entry.setPickupPointId(slot.getPickupPointId());
        entry.setBreakMenuItemId(item.getId());
        entry.setMealNameSnapshot(item.getName());
        entry.setRestaurantNameSnapshot(restaurant.getName());
        entry.setUnitPricePaise(item.getPricePaise());
        entry.setQuantity(template.getQuantity());
        entry.setStatus(entryStatus);
        entry.setOrderId(order.getId());
        dailyRepository.save(entry);
    }

    private Order createMonthlyTieUpOrder(
            Student student, SlotInstance slot, BreakMenuItem item, int quantity, Long actorUserId) {
        Order order = new Order();
        order.setOrderRef("BS-PLAN-" + slot.getSlotDate().format(DateTimeFormatter.BASIC_ISO_DATE) + "-"
                + ThreadLocalRandom.current().nextInt(1000, 9999));
        order.setIdempotencyKey("tieup_" + UUID.randomUUID());
        order.setStudentId(student.getId());
        order.setSlotInstanceId(slot.getId());
        order.setRestaurantId(slot.getRestaurantId());
        order.setPickupPointId(slot.getPickupPointId());
        order.setBillingMode("MONTHLY_TIEUP");
        order.setStatus(OrderStatus.CONFIRMED);
        order.setTotalAmountPaise(item.getPricePaise() * quantity);

        OrderItem oi = new OrderItem();
        oi.setBreakMenuItemId(item.getId());
        oi.setItemNameSnapshot(item.getName());
        oi.setUnitPricePaise(item.getPricePaise());
        oi.setQuantity(quantity);
        order.addItem(oi);

        order = orderRepository.save(order);
        qrService.issuePassForOrder(order.getId());
        historyRepository.save(new OrderStatusHistory(
                order.getId(), null, OrderStatus.CONFIRMED, actorUserId, "Daily meal tie-up confirmed (monthly bill)"));
        return order;
    }

    private void cancelLinkedOrder(DailyMealEntry entry, SlotInstance slot, Long userId, String reason) {
        if (entry.getOrderId() == null) return;
        orderRepository.findById(entry.getOrderId()).ifPresent(order -> {
            if (order.getStatus() == OrderStatus.CONFIRMED) {
                order.setStatus(OrderStatus.CANCELLED);
                order.setCancellationReason(reason);
                orderRepository.save(order);
                qrService.revokePassForOrder(order.getId(), "REVOKED");
                historyRepository.save(new OrderStatusHistory(
                        order.getId(), OrderStatus.CONFIRMED, OrderStatus.CANCELLED, userId, reason));
                if (slot != null) {
                    slot.setConfirmedCount(Math.max(0, slot.getConfirmedCount() - 1));
                    slotRepository.save(slot);
                }
            }
        });
    }

    private DailyMealViewDto toDailyView(DailyMealEntry e) {
        CollectionWindow w = windowRepository.findById(e.getCollectionWindowId()).orElse(null);
        SlotInstance slot = e.getSlotInstanceId() != null ? slotRepository.findById(e.getSlotInstanceId()).orElse(null) : null;
        Order order = e.getOrderId() != null ? orderRepository.findById(e.getOrderId()).orElse(null) : null;
        String token = order != null ? qrService.getRawTokenForOrder(order.getId()) : null;
        String displayStatus = (order != null && !"SKIPPED".equals(e.getStatus()))
                ? (order.getStatus() == OrderStatus.CONFIRMED ? e.getStatus() : order.getStatus().name())
                : e.getStatus();
        Instant cutoffAt = slot != null ? slot.getOrderCutoffAt() : Instant.now().plusSeconds(3600);
        boolean canModify = Instant.now().isBefore(cutoffAt)
                && (order == null || order.getStatus() == OrderStatus.CONFIRMED || "SKIPPED".equals(e.getStatus()));

        return new DailyMealViewDto(
                e.getId(),
                e.getSlotDate(),
                e.getCollectionWindowId(),
                w != null ? w.getName() : "",
                e.getSlotInstanceId(),
                e.getRestaurantId(),
                e.getRestaurantNameSnapshot(),
                e.getBreakMenuItemId(),
                e.getMealNameSnapshot(),
                e.getUnitPricePaise(),
                e.getQuantity(),
                "SKIPPED".equals(e.getStatus()) ? 0 : e.getUnitPricePaise() * e.getQuantity(),
                displayStatus,
                e.getOrderId(),
                token,
                cutoffAt,
                canModify
        );
    }

    private Student getVerifiedStudent(Long userId) {
        return studentRepository.findByUserId(userId)
                .filter(Student::isCampusVerified)
                .orElseThrow(() -> BreakSureException.forbidden("STUDENT_NOT_VERIFIED", "Verified student profile required."));
    }
}

