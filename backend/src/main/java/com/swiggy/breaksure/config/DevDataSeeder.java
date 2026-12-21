package com.swiggy.breaksure.config;

import com.swiggy.breaksure.auth.*;
import com.swiggy.breaksure.campus.*;
import com.swiggy.breaksure.mealplan.*;
import com.swiggy.breaksure.restaurant.*;
import com.swiggy.breaksure.slot.SlotService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

@Component
@Profile("!test")
public class DevDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final CampusRepository campusRepository;
    private final PickupPointRepository pickupPointRepository;
    private final PickupStaffProfileRepository staffRepository;
    private final CollectionWindowRepository windowRepository;
    private final RestaurantRepository restaurantRepository;
    private final RestaurantCampusLinkRepository linkRepository;
    private final BreakMenuItemRepository menuRepository;
    private final SlotService slotService;
    private final MealPlanTemplateRepository templateRepository;
    private final DailyMealEntryRepository dailyMealEntryRepository;
    private final MealPlanService mealPlanService;
    private final PasswordEncoder passwordEncoder;

    public DevDataSeeder(
            UserRepository userRepository,
            StudentRepository studentRepository,
            CampusRepository campusRepository,
            PickupPointRepository pickupPointRepository,
            PickupStaffProfileRepository staffRepository,
            CollectionWindowRepository windowRepository,
            RestaurantRepository restaurantRepository,
            RestaurantCampusLinkRepository linkRepository,
            BreakMenuItemRepository menuRepository,
            SlotService slotService,
            MealPlanTemplateRepository templateRepository,
            DailyMealEntryRepository dailyMealEntryRepository,
            MealPlanService mealPlanService,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.campusRepository = campusRepository;
        this.pickupPointRepository = pickupPointRepository;
        this.staffRepository = staffRepository;
        this.windowRepository = windowRepository;
        this.restaurantRepository = restaurantRepository;
        this.linkRepository = linkRepository;
        this.menuRepository = menuRepository;
        this.slotService = slotService;
        this.templateRepository = templateRepository;
        this.dailyMealEntryRepository = dailyMealEntryRepository;
        this.mealPlanService = mealPlanService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            slotService.generateSlotsForDate(LocalDate.now());
            slotService.generateSlotsForDate(LocalDate.now().plusDays(1));
            return;
        }

        String defaultHash = passwordEncoder.encode("Password@123");

        createUser("admin@swiggy.in", "Swiggy Operations Admin", "9000000001", Role.SWIGGY_ADMIN, defaultHash);
        User campusAdmin = createUser("campus@iitb.ac.in", "IITB Campus Admin", "9000000002", Role.CAMPUS_ADMIN, defaultHash);

        Campus iitb = new Campus();
        iitb.setName("IIT Bombay");
        iitb.setCode("IITB");
        iitb.setCity("Mumbai");
        iitb.setAllowedEmailDomains("iitb.ac.in");
        iitb.setAccessCode("IITB2026");
        iitb.setAdminUserId(campusAdmin.getId());
        iitb = campusRepository.save(iitb);

        PickupPoint mainGate = new PickupPoint();
        mainGate.setCampusId(iitb.getId());
        mainGate.setName("Main Gate BreakSure Counter");
        mainGate.setLocationDetails("Beside Main Gate Security Booth #2");
        mainGate.setOpenTime(LocalTime.of(8, 0));
        mainGate.setCloseTime(LocalTime.of(20, 0));
        mainGate.setMaxConcurrentOrders(60);
        mainGate = pickupPointRepository.save(mainGate);

        User staffUser = createUser("staff@iitb.ac.in", "Ramesh Pickup Attendant", "9000000003", Role.PICKUP_STAFF, defaultHash);
        PickupStaffProfile staff = new PickupStaffProfile();
        staff.setUserId(staffUser.getId());
        staff.setPickupPointId(mainGate.getId());
        staffRepository.save(staff);

        createWindow(iitb.getId(), "Morning Break", LocalTime.of(10, 30), LocalTime.of(10, 50), 90);
        CollectionWindow lunchWin = createWindow(iitb.getId(), "Lunch Break", LocalTime.of(12, 45), LocalTime.of(13, 15), 120);
        createWindow(iitb.getId(), "Evening Break", LocalTime.of(17, 0), LocalTime.of(17, 30), 120);
        CollectionWindow dinnerWin = createWindow(iitb.getId(), "Dinner Mess Window", LocalTime.of(19, 45), LocalTime.of(20, 30), 120);

        User r1Owner = createUser("owner1@freshbowls.in", "FreshBowls Owner", "9000000004", Role.RESTAURANT_OWNER, defaultHash);
        Restaurant r1 = createRestaurant(r1Owner.getId(), "FreshBowls Express", "Powai Plaza, Shop 12");
        addLink(r1.getId(), iitb.getId(), mainGate.getId(), 25);
        BreakMenuItem vegBowl = addMenuItem(r1.getId(), "Veg Rice Bowl", "Steamed rice with spiced paneer & veggies", 9900, true);
        addMenuItem(r1.getId(), "Paneer Tikka Wrap", "Whole wheat wrap with smoky paneer", 11900, true);
        addMenuItem(r1.getId(), "Classic Chicken Roll", "Grilled chicken & mint mayo roll", 12900, false);

        User r2Owner = createUser("owner2@campusbites.in", "CampusBites Owner", "9000000005", Role.RESTAURANT_OWNER, defaultHash);
        Restaurant r2 = createRestaurant(r2Owner.getId(), "CampusBites Kitchen", "Market Gate Road, Powai");
        addLink(r2.getId(), iitb.getId(), mainGate.getId(), 20);
        addMenuItem(r2.getId(), "Masala Dosa Box", "2 crispy dosas with sambar & chutney", 8900, true);
        BreakMenuItem choleMeal = addMenuItem(r2.getId(), "Chole Kulche Meal", "2 soft kulchas with spiced chole", 9500, true);

        User studentUser = createUser("aarav@iitb.ac.in", "Aarav Sharma", "9876543210", Role.STUDENT, defaultHash);
        Student student = new Student();
        student.setUser(studentUser);
        student.setCampusId(iitb.getId());
        student.setVerificationMethod("EMAIL_DOMAIN");
        student.setCampusVerified(true);
        student.setVerifiedAt(Instant.now());
        student = studentRepository.save(student);

        // Seed default recurring daily kitchen tie-ups for demo student
        saveTemplate(student.getId(), lunchWin.getId(), r1.getId(), mainGate.getId(), vegBowl.getId());
        saveTemplate(student.getId(), dinnerWin.getId(), r2.getId(), mainGate.getId(), choleMeal.getId());

        // Seed yesterday's historical entries for Monthly Bill view
        seedHistoricalEntry(student.getId(), LocalDate.now().minusDays(1), lunchWin.getId(), r1, mainGate.getId(), vegBowl, "COLLECTED");
        seedHistoricalEntry(student.getId(), LocalDate.now().minusDays(1), dinnerWin.getId(), r2, mainGate.getId(), choleMeal, "SKIPPED");

        slotService.generateSlotsForDate(LocalDate.now());
        slotService.generateSlotsForDate(LocalDate.now().plusDays(1));
        mealPlanService.materializeTemplatesForAllActiveStudents(LocalDate.now());
        mealPlanService.materializeTemplatesForAllActiveStudents(LocalDate.now().plusDays(1));
    }

    private User createUser(String email, String name, String phone, Role role, String hash) {
        User u = new User();
        u.setEmail(email);
        u.setFullName(name);
        u.setPhone(phone);
        u.setRole(role);
        u.setPasswordHash(hash);
        return userRepository.save(u);
    }

    private CollectionWindow createWindow(Long campusId, String name, LocalTime start, LocalTime end, int cutoffMinutes) {
        CollectionWindow w = new CollectionWindow();
        w.setCampusId(campusId);
        w.setName(name);
        w.setStartTime(start);
        w.setEndTime(end);
        w.setDefaultCutoffMinutes(cutoffMinutes);
        w.setGracePeriodMinutes(15);
        return windowRepository.save(w);
    }

    private Restaurant createRestaurant(Long ownerId, String name, String address) {
        Restaurant r = new Restaurant();
        r.setOwnerUserId(ownerId);
        r.setName(name);
        r.setAddress(address);
        r.setApprovalStatus("APPROVED");
        return restaurantRepository.save(r);
    }

    private void addLink(Long restId, Long campusId, Long ppId, int cap) {
        RestaurantCampusLink link = new RestaurantCampusLink();
        link.setRestaurantId(restId);
        link.setCampusId(campusId);
        link.setPickupPointId(ppId);
        link.setDefaultSlotCapacity(cap);
        linkRepository.save(link);
    }

    private BreakMenuItem addMenuItem(Long restId, String name, String desc, int pricePaise, boolean isVeg) {
        BreakMenuItem item = new BreakMenuItem();
        item.setRestaurantId(restId);
        item.setName(name);
        item.setDescription(desc);
        item.setPricePaise(pricePaise);
        item.setVeg(isVeg);
        return menuRepository.save(item);
    }

    private void saveTemplate(Long studentId, Long windowId, Long restId, Long ppId, Long itemId) {
        MealPlanTemplate t = new MealPlanTemplate();
        t.setStudentId(studentId);
        t.setCollectionWindowId(windowId);
        t.setRestaurantId(restId);
        t.setPickupPointId(ppId);
        t.setBreakMenuItemId(itemId);
        t.setQuantity(1);
        t.setActive(true);
        templateRepository.save(t);
    }

    private void seedHistoricalEntry(
            Long studentId, LocalDate date, Long windowId, Restaurant r, Long ppId, BreakMenuItem item, String status) {
        DailyMealEntry e = new DailyMealEntry();
        e.setStudentId(studentId);
        e.setSlotDate(date);
        e.setCollectionWindowId(windowId);
        e.setRestaurantId(r.getId());
        e.setPickupPointId(ppId);
        e.setBreakMenuItemId(item.getId());
        e.setMealNameSnapshot(item.getName());
        e.setRestaurantNameSnapshot(r.getName());
        e.setUnitPricePaise(item.getPricePaise());
        e.setQuantity(1);
        e.setStatus(status);
        dailyMealEntryRepository.save(e);
    }
}

