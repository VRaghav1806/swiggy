package com.swiggy.breaksure;

import com.swiggy.breaksure.auth.*;
import com.swiggy.breaksure.campus.*;
import com.swiggy.breaksure.common.BreakSureException;
import com.swiggy.breaksure.mealplan.*;
import com.swiggy.breaksure.order.*;
import com.swiggy.breaksure.payment.PaymentService;
import com.swiggy.breaksure.qr.QrService;
import com.swiggy.breaksure.restaurant.*;
import com.swiggy.breaksure.slot.SlotInstance;
import com.swiggy.breaksure.slot.SlotInstanceRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class BreakSureCoreFlowIntegrationTest {

    @Autowired private UserRepository userRepository;
    @Autowired private StudentRepository studentRepository;
    @Autowired private CampusRepository campusRepository;
    @Autowired private PickupPointRepository pickupPointRepository;
    @Autowired private CollectionWindowRepository windowRepository;
    @Autowired private RestaurantRepository restaurantRepository;
    @Autowired private BreakMenuItemRepository menuRepository;
    @Autowired private SlotInstanceRepository slotRepository;
    @Autowired private OrderService orderService;
    @Autowired private PaymentService paymentService;
    @Autowired private QrService qrService;
    @Autowired private OrderRepository orderRepository;
    @Autowired private MealPlanService mealPlanService;
    @Autowired private MealPlanTemplateRepository templateRepository;
    @Autowired private DailyMealEntryRepository dailyMealEntryRepository;
    @Autowired private MonthlyBillRepository monthlyBillRepository;

    private User studentUser;
    private User restaurantOwner;
    private PickupPoint pickupPoint;
    private BreakMenuItem menuItem;
    private SlotInstance slot;

    @BeforeEach
    void setup() {
        dailyMealEntryRepository.deleteAll();
        monthlyBillRepository.deleteAll();
        templateRepository.deleteAll();
        orderRepository.deleteAll();
        slotRepository.deleteAll();
        menuRepository.deleteAll();
        restaurantRepository.deleteAll();
        windowRepository.deleteAll();
        pickupPointRepository.deleteAll();
        studentRepository.deleteAll();
        campusRepository.deleteAll();
        userRepository.deleteAll();

        Campus campus = new Campus();
        campus.setName("Test Campus");
        campus.setCode("TC1");
        campus.setCity("Mumbai");
        campus.setAllowedEmailDomains("test.edu");
        campus = campusRepository.save(campus);

        pickupPoint = new PickupPoint();
        pickupPoint.setCampusId(campus.getId());
        pickupPoint.setName("Gate 1");
        pickupPoint.setLocationDetails("Main Gate");
        pickupPoint.setOpenTime(LocalTime.of(8, 0));
        pickupPoint.setCloseTime(LocalTime.of(20, 0));
        pickupPoint.setMaxConcurrentOrders(50);
        pickupPoint = pickupPointRepository.save(pickupPoint);

        CollectionWindow win = new CollectionWindow();
        win.setCampusId(campus.getId());
        win.setName("Lunch");
        win.setStartTime(LocalTime.of(13, 0));
        win.setEndTime(LocalTime.of(13, 30));
        win = windowRepository.save(win);

        studentUser = new User();
        studentUser.setEmail("s1@test.edu");
        studentUser.setFullName("Student 1");
        studentUser.setPhone("9999999999");
        studentUser.setPasswordHash("hash");
        studentUser.setRole(Role.STUDENT);
        studentUser = userRepository.save(studentUser);

        Student st = new Student();
        st.setUser(studentUser);
        st.setCampusId(campus.getId());
        st.setVerificationMethod("EMAIL_DOMAIN");
        st.setCampusVerified(true);
        st.setVerifiedAt(Instant.now());
        studentRepository.save(st);

        restaurantOwner = new User();
        restaurantOwner.setEmail("r1@test.com");
        restaurantOwner.setFullName("Owner 1");
        restaurantOwner.setPhone("8888888888");
        restaurantOwner.setPasswordHash("hash");
        restaurantOwner.setRole(Role.RESTAURANT_OWNER);
        restaurantOwner = userRepository.save(restaurantOwner);

        Restaurant rest = new Restaurant();
        rest.setOwnerUserId(restaurantOwner.getId());
        rest.setName("Test Kitchen");
        rest.setAddress("Road 1");
        rest.setApprovalStatus("APPROVED");
        rest = restaurantRepository.save(rest);

        menuItem = new BreakMenuItem();
        menuItem.setRestaurantId(rest.getId());
        menuItem.setName("Paneer Wrap");
        menuItem.setPricePaise(10000);
        menuItem = menuRepository.save(menuItem);

        slot = new SlotInstance();
        slot.setCampusId(campus.getId());
        slot.setPickupPointId(pickupPoint.getId());
        slot.setRestaurantId(rest.getId());
        slot.setCollectionWindowId(win.getId());
        slot.setSlotDate(LocalDate.now());
        slot.setWindowStartAt(Instant.now().plusSeconds(3600));
        slot.setWindowEndAt(Instant.now().plusSeconds(5400));
        slot.setOrderCutoffAt(Instant.now().plusSeconds(1800));
        slot.setMaxCapacity(1);
        slot = slotRepository.save(slot);
    }

    @Test
    void endToEndOrderPaymentPrepAndOneTimeQr() {
        var res = orderService.placeOrderWithSlotHold(
                studentUser.getId(),
                slot.getId(),
                List.of(new OrderService.OrderItemInput(menuItem.getId(), 2)),
                UUID.randomUUID().toString()
        );
        assertEquals(OrderStatus.PENDING_PAYMENT, res.order().getStatus());

        // Idempotent webhook capture
        paymentService.handlePaymentCaptured(res.paymentSession().gatewayOrderId(), "pay_1", "evt_1");
        paymentService.handlePaymentCaptured(res.paymentSession().gatewayOrderId(), "pay_1", "evt_1");

        var detail = orderService.getStudentOrderDetail(studentUser.getId(), res.order().getId());
        assertEquals(OrderStatus.CONFIRMED, detail.order().getStatus());
        assertNotNull(detail.pickupToken());

        // Prep summary check
        var prep = orderService.getPrepSummary(restaurantOwner.getId(), slot.getId());
        assertEquals(1, prep.summary().size());
        assertEquals(2L, prep.summary().get(0).getConfirmedQuantity());

        // Transition to READY_FOR_COLLECTION
        orderService.transitionByRestaurant(restaurantOwner.getId(), res.order().getId(), OrderStatus.PREPARING, null);
        orderService.transitionByRestaurant(restaurantOwner.getId(), res.order().getId(), OrderStatus.READY_FOR_DISPATCH, null);
        orderService.transitionByRestaurant(restaurantOwner.getId(), res.order().getId(), OrderStatus.DISPATCHED, "R1");
        Order ready = orderRepository.findById(res.order().getId()).orElseThrow();
        ready.setStatus(OrderStatus.READY_FOR_COLLECTION);
        orderRepository.save(ready);

        // First QR scan succeeds
        var qrRes = qrService.verifyAndCollect(detail.pickupToken(), 99L, pickupPoint.getId());
        assertEquals(res.order().getOrderRef(), qrRes.orderRef());

        // Duplicate QR scan rejected
        assertThrows(BreakSureException.class,
                () -> qrService.verifyAndCollect(detail.pickupToken(), 99L, pickupPoint.getId()));
    }

    @Test
    void concurrentLastSlotPreventsOverbooking() throws InterruptedException {
        int threads = 6;
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        CountDownLatch latch = new CountDownLatch(threads);
        AtomicInteger success = new AtomicInteger();
        AtomicInteger conflicts = new AtomicInteger();

        for (int i = 0; i < threads; i++) {
            pool.submit(() -> {
                try {
                    orderService.placeOrderWithSlotHold(
                            studentUser.getId(),
                            slot.getId(),
                            List.of(new OrderService.OrderItemInput(menuItem.getId(), 1)),
                            UUID.randomUUID().toString()
                    );
                    success.incrementAndGet();
                } catch (BreakSureException ex) {
                    conflicts.incrementAndGet();
                } finally {
                    latch.countDown();
                }
            });
        }

        latch.await(10, TimeUnit.SECONDS);
        pool.shutdown();

        assertEquals(1, success.get());
        assertEquals(threads - 1, conflicts.get());
        SlotInstance updated = slotRepository.findById(slot.getId()).orElseThrow();
        assertEquals(1, updated.getReservedCount());
    }

    @Test
    void mealPlanTieUpSkipAndMonthlyBilling() {
        mealPlanService.upsertTemplate(studentUser.getId(), slot.getId(), menuItem.getId(), 1);

        var daily = mealPlanService.getDailySchedule(studentUser.getId(), slot.getSlotDate());
        assertEquals(1, daily.size());
        assertEquals("SCHEDULED", daily.get(0).status());
        assertEquals(10000, daily.get(0).totalPaise());

        // Monthly bill shows ₹100 before skipping and includes windowName
        var billBefore = mealPlanService.getMonthlyBill(studentUser.getId(), java.time.YearMonth.from(slot.getSlotDate()));
        assertEquals(1, billBefore.mealsEatenCount());
        assertEquals(10000, billBefore.totalAmountPaise());
        assertEquals("Lunch", billBefore.entries().get(0).windowName());

        // Skip today before cutoff -> ₹0 charged, capacity released
        var skipped = mealPlanService.skipDailyMeal(studentUser.getId(), daily.get(0).id());
        assertEquals("SKIPPED", skipped.status());
        assertEquals(0, skipped.totalPaise());

        var billAfter = mealPlanService.getMonthlyBill(studentUser.getId(), java.time.YearMonth.from(slot.getSlotDate()));
        assertEquals(0, billAfter.mealsEatenCount());
        assertEquals(1, billAfter.mealsSkippedCount());
        assertEquals(0, billAfter.totalAmountPaise());
        assertEquals(10000, billAfter.savedAmountPaise());
    }
}

