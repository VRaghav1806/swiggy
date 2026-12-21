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

        // Global Swiggy Operations Admin
        createUser("admin@swiggy.in", "Swiggy Operations Admin", "9000000001", Role.SWIGGY_ADMIN, defaultHash);

        // =====================================================================
        // 1. IIT BOMBAY (Mumbai)
        // =====================================================================
        User iitbAdmin = createUser("campus@iitb.ac.in", "IITB Campus Admin", "9000000002", Role.CAMPUS_ADMIN, defaultHash);
        Campus iitb = createCampus("IIT Bombay", "IITB", "Mumbai", "iitb.ac.in", "IITB2026", iitbAdmin.getId());

        PickupPoint iitbMainGate = createPickupPoint(iitb.getId(), "Main Gate BreakSure Counter",
                "Beside Main Gate Security Booth #2", LocalTime.of(7, 30), LocalTime.of(21, 30), 60);
        PickupPoint iitbHostel = createPickupPoint(iitb.getId(), "Hostel 4 & 5 Quadrangle Desk",
                "Opposite Gulmohar Cafe Walkway", LocalTime.of(7, 30), LocalTime.of(21, 30), 50);

        createStaff("staff@iitb.ac.in", "Ramesh Pickup Attendant", "9000000003", iitbMainGate.getId(), defaultHash);

        CollectionWindow iitbBreakfast = createWindow(iitb.getId(), "Breakfast Tiffin", LocalTime.of(8, 15), LocalTime.of(8, 45), 60);
        createWindow(iitb.getId(), "Morning Break", LocalTime.of(10, 30), LocalTime.of(10, 50), 60);
        CollectionWindow iitbLunch = createWindow(iitb.getId(), "Lunch Break", LocalTime.of(12, 45), LocalTime.of(13, 15), 90);
        createWindow(iitb.getId(), "Evening Chai & Snacks", LocalTime.of(17, 0), LocalTime.of(17, 30), 60);
        CollectionWindow iitbDinner = createWindow(iitb.getId(), "Dinner Mess Window", LocalTime.of(19, 45), LocalTime.of(20, 30), 90);

        User r1Owner = createUser("owner1@freshbowls.in", "FreshBowls Owner", "9000000004", Role.RESTAURANT_OWNER, defaultHash);
        Restaurant r1 = createRestaurant(r1Owner.getId(), "FreshBowls Express", "Powai Plaza, Shop 12, Mumbai", "11524001000101");
        addLink(r1.getId(), iitb.getId(), iitbMainGate.getId(), 30);
        addLink(r1.getId(), iitb.getId(), iitbHostel.getId(), 25);
        BreakMenuItem pohaChai = addMenuItem(r1.getId(), "Poha & Adrak Chai Combo", "Indori kanda poha with sev, lemon & hot ginger tea", 5500, true);
        BreakMenuItem paneerThali = addMenuItem(r1.getId(), "Paneer Butter Masala Mini Thali", "3 phulkas, paneer butter masala, dal tadka, jeera rice & raita", 11900, true);
        addMenuItem(r1.getId(), "Rajma Chawal Homestyle Bowl", "Punjabi rajma over steamed basmati rice with pickled onions", 8900, true);
        addMenuItem(r1.getId(), "Chicken Tikka Dum Biryani Box", "Layered Hyderabadi-style biryani with mirchi ka salan & raita", 14900, false);
        addMenuItem(r1.getId(), "Samosa Chaat & Masala Chai", "Crispy Punjabi samosa topped with chole, chutneys & hot tea", 6500, true);

        User r2Owner = createUser("owner2@campusbites.in", "CampusBites Owner", "9000000005", Role.RESTAURANT_OWNER, defaultHash);
        Restaurant r2 = createRestaurant(r2Owner.getId(), "CampusBites Dakshin Kitchen", "Market Gate Road, Powai, Mumbai", "11524001000202");
        addLink(r2.getId(), iitb.getId(), iitbMainGate.getId(), 25);
        addMenuItem(r2.getId(), "Idli Vada Sambar Tiffin", "3 soft mallige idlis, 1 medu vada, hot sambar & coconut chutney", 6900, true);
        addMenuItem(r2.getId(), "Ghee Podi Masala Dosa Box", "Crispy masala dosa roasted in pure ghee with spiced podi", 8900, true);
        addMenuItem(r2.getId(), "South Indian Curd Rice & Pickle", "Tempered curd rice with pomegranate, curry leaves & mango pickle", 7500, true);
        BreakMenuItem choleKulche = addMenuItem(r2.getId(), "Chole Kulche Meal", "2 soft buttered kulchas with Amritsari spiced chole", 9500, true);
        addMenuItem(r2.getId(), "Egg Bhurji Pav Combo", "Spiced Mumbai-style egg bhurji with 2 toasted butter pavs", 9900, false);

        Student aarav = createStudent("aarav@iitb.ac.in", "Aarav Sharma", "9876543210", iitb.getId(), defaultHash);
        saveTemplate(aarav.getId(), iitbLunch.getId(), r1.getId(), iitbMainGate.getId(), paneerThali.getId());
        saveTemplate(aarav.getId(), iitbDinner.getId(), r2.getId(), iitbMainGate.getId(), choleKulche.getId());
        seedHistoricalEntry(aarav.getId(), LocalDate.now().minusDays(1), iitbLunch.getId(), r1, iitbMainGate.getId(), paneerThali, "COLLECTED");
        seedHistoricalEntry(aarav.getId(), LocalDate.now().minusDays(1), iitbDinner.getId(), r2, iitbMainGate.getId(), choleKulche, "SKIPPED");

        Student priya = createStudent("priya@iitb.ac.in", "Priya Nair", "9876543211", iitb.getId(), defaultHash);
        saveTemplate(priya.getId(), iitbBreakfast.getId(), r1.getId(), iitbHostel.getId(), pohaChai.getId());
        saveTemplate(priya.getId(), iitbLunch.getId(), r1.getId(), iitbHostel.getId(), paneerThali.getId());
        seedHistoricalEntry(priya.getId(), LocalDate.now().minusDays(1), iitbBreakfast.getId(), r1, iitbHostel.getId(), pohaChai, "COLLECTED");

        // =====================================================================
        // 2. IIT MADRAS (Chennai)
        // =====================================================================
        User iitmAdmin = createUser("campus@iitm.ac.in", "IITM Campus Admin", "9000000012", Role.CAMPUS_ADMIN, defaultHash);
        Campus iitm = createCampus("IIT Madras", "IITM", "Chennai", "iitm.ac.in,smail.iitm.ac.in", "IITM2026", iitmAdmin.getId());

        PickupPoint gcHub = createPickupPoint(iitm.getId(), "Gajendra Circle Pickup Hub",
                "Near GC Bus Stop & Heritage Centre", LocalTime.of(7, 30), LocalTime.of(21, 30), 60);
        PickupPoint himalayaHub = createPickupPoint(iitm.getId(), "Himalaya Mess Plaza Counter",
                "Ground Floor West Wing", LocalTime.of(7, 30), LocalTime.of(21, 30), 50);

        createStaff("staff@iitm.ac.in", "Karthik Pickup Attendant", "9000000013", gcHub.getId(), defaultHash);

        CollectionWindow iitmBreakfast = createWindow(iitm.getId(), "Breakfast Tiffin", LocalTime.of(8, 0), LocalTime.of(8, 30), 60);
        CollectionWindow iitmLunch = createWindow(iitm.getId(), "Lunch Break", LocalTime.of(12, 30), LocalTime.of(13, 15), 90);
        createWindow(iitm.getId(), "Evening Filter Coffee & Snacks", LocalTime.of(16, 45), LocalTime.of(17, 15), 60);
        createWindow(iitm.getId(), "Dinner Mess Window", LocalTime.of(19, 30), LocalTime.of(20, 30), 90);

        User r3Owner = createUser("owner@madrastiffin.in", "Madras Tiffin Owner", "9000000014", Role.RESTAURANT_OWNER, defaultHash);
        Restaurant r3 = createRestaurant(r3Owner.getId(), "Madras Tiffin House", "Velachery Main Road, Adyar, Chennai", "12424002000303");
        addLink(r3.getId(), iitm.getId(), gcHub.getId(), 30);
        addLink(r3.getId(), iitm.getId(), himalayaHub.getId(), 25);
        BreakMenuItem pongalVada = addMenuItem(r3.getId(), "Ven Pongal & Medu Vada Combo", "Ghee ven pongal with crispy vada, sambar & two chutneys", 7500, true);
        BreakMenuItem southThali = addMenuItem(r3.getId(), "Mini South Indian Meals Thali", "Ponni rice, sambar, rasam, poriyal, appalam & thick curd", 11500, true);
        addMenuItem(r3.getId(), "Chettinad Chicken Parotta Box", "2 flaky Madurai parottas with spicy Chettinad chicken salna", 13900, false);
        addMenuItem(r3.getId(), "Filter Coffee & Onion Bajji", "Traditional brass-tumbler filter coffee with 4 hot onion bajjis", 5500, true);
        addMenuItem(r3.getId(), "Mini Tiffin Dinner Box", "2 soft idlis, 1 mini masala dosa, rava kesari & sambar", 10500, true);

        Student divya = createStudent("divya@iitm.ac.in", "Divya Subramanian", "9876543220", iitm.getId(), defaultHash);
        saveTemplate(divya.getId(), iitmBreakfast.getId(), r3.getId(), gcHub.getId(), pongalVada.getId());
        saveTemplate(divya.getId(), iitmLunch.getId(), r3.getId(), gcHub.getId(), southThali.getId());
        seedHistoricalEntry(divya.getId(), LocalDate.now().minusDays(1), iitmLunch.getId(), r3, gcHub.getId(), southThali, "COLLECTED");

        // =====================================================================
        // 3. VIT VELLORE (Vellore)
        // =====================================================================
        User vitAdmin = createUser("campus@vit.ac.in", "VIT Vellore Campus Admin", "9000000022", Role.CAMPUS_ADMIN, defaultHash);
        Campus vit = createCampus("VIT Vellore", "VITV", "Vellore", "vitstudent.ac.in,vit.ac.in", "VITV2026", vitAdmin.getId());

        PickupPoint ttBay = createPickupPoint(vit.getId(), "Technology Tower (TT) Food Bay",
                "Opposite TT Main Entrance", LocalTime.of(7, 30), LocalTime.of(21, 30), 70);

        createStaff("staff@vit.ac.in", "Suresh Pickup Attendant", "9000000023", ttBay.getId(), defaultHash);

        createWindow(vit.getId(), "Breakfast Tiffin", LocalTime.of(8, 0), LocalTime.of(8, 30), 60);
        CollectionWindow vitLunch = createWindow(vit.getId(), "Lunch Break", LocalTime.of(12, 30), LocalTime.of(13, 15), 90);
        createWindow(vit.getId(), "Evening Snacks Break", LocalTime.of(17, 0), LocalTime.of(17, 30), 60);
        CollectionWindow vitDinner = createWindow(vit.getId(), "Dinner Mess Window", LocalTime.of(19, 30), LocalTime.of(20, 30), 90);

        User r4Owner = createUser("owner@vellorespice.in", "Vellore Spice Owner", "9000000024", Role.RESTAURANT_OWNER, defaultHash);
        Restaurant r4 = createRestaurant(r4Owner.getId(), "Vellore Spice & Tiffin Co.", "Katpadi Main Road, Opposite VIT Gate", "12424003000404");
        addLink(r4.getId(), vit.getId(), ttBay.getId(), 35);
        addMenuItem(r4.getId(), "Aloo Paratha & Curd Tiffin", "2 stuffed tandoori aloo parathas with curd & mango pickle", 7900, true);
        BreakMenuItem dalMakhaniBowl = addMenuItem(r4.getId(), "Dal Makhani & Jeera Rice Bowl", "Slow-simmered black dal makhani with fragrant jeera rice", 9900, true);
        BreakMenuItem amburBiryani = addMenuItem(r4.getId(), "Ambur Chicken Dum Biryani", "Authentic Vellore seeraga samba biryani with brinjal curry", 14500, false);
        addMenuItem(r4.getId(), "Paneer 65 & Lemon Rice Combo", "Tangy South Indian lemon rice paired with crispy paneer 65", 11500, true);
        addMenuItem(r4.getId(), "Masala Maggi & Cold Coffee", "Double masala vegetable maggi with chilled campus cold coffee", 7500, true);

        Student rohan = createStudent("rohan@vitstudent.ac.in", "Rohan Verma", "9876543230", vit.getId(), defaultHash);
        saveTemplate(rohan.getId(), vitLunch.getId(), r4.getId(), ttBay.getId(), dalMakhaniBowl.getId());
        saveTemplate(rohan.getId(), vitDinner.getId(), r4.getId(), ttBay.getId(), amburBiryani.getId());
        seedHistoricalEntry(rohan.getId(), LocalDate.now().minusDays(1), vitLunch.getId(), r4, ttBay.getId(), dalMakhaniBowl, "COLLECTED");

        // =====================================================================
        // 4. BITS PILANI (Pilani)
        // =====================================================================
        User bitsAdmin = createUser("campus@pilani.bits-pilani.ac.in", "BITS Pilani Campus Admin", "9000000032", Role.CAMPUS_ADMIN, defaultHash);
        Campus bits = createCampus("BITS Pilani", "BITS", "Pilani", "pilani.bits-pilani.ac.in", "BITS2026", bitsAdmin.getId());

        PickupPoint rotundaDesk = createPickupPoint(bits.getId(), "Rotunda & Clock Tower Desk",
                "Beside FD-II Walkway", LocalTime.of(7, 30), LocalTime.of(21, 30), 55);

        createStaff("staff@pilani.bits-pilani.ac.in", "Vikram Pickup Attendant", "9000000033", rotundaDesk.getId(), defaultHash);

        createWindow(bits.getId(), "Breakfast Tiffin", LocalTime.of(8, 15), LocalTime.of(8, 45), 60);
        CollectionWindow bitsLunch = createWindow(bits.getId(), "Lunch Break", LocalTime.of(12, 45), LocalTime.of(13, 30), 90);
        createWindow(bits.getId(), "Evening Chai & Snacks", LocalTime.of(17, 0), LocalTime.of(17, 30), 60);
        CollectionWindow bitsDinner = createWindow(bits.getId(), "Dinner Mess Window", LocalTime.of(19, 45), LocalTime.of(20, 45), 90);

        User r5Owner = createUser("owner@marwarirasoi.in", "Marwari Rasoi Owner", "9000000034", Role.RESTAURANT_OWNER, defaultHash);
        Restaurant r5 = createRestaurant(r5Owner.getId(), "Marwari Rasoi Express", "Connaught Place Market, Pilani", "12224004000505");
        addLink(r5.getId(), bits.getId(), rotundaDesk.getId(), 30);
        addMenuItem(r5.getId(), "Pyaz Kachori & Jalebi Breakfast", "2 flaky Rajasthani pyaz kachoris with aloo sabzi & 2 hot jalebis", 6900, true);
        BreakMenuItem dalBaati = addMenuItem(r5.getId(), "Dal Baati Churma Student Thali", "Ghee-dipped baatis, panchmel dal, sweet churma & garlic chutney", 12900, true);
        BreakMenuItem kadhiChawal = addMenuItem(r5.getId(), "Kadhi Pakora & Steamed Rice", "Tangy Rajasthani besan kadhi with soft pakoras & steamed rice", 8900, true);
        addMenuItem(r5.getId(), "Tandoori Chicken & Rumali Roti", "Smoky tandoori chicken quarter with 2 rumali rotis & mint chutney", 15500, false);
        addMenuItem(r5.getId(), "Paneer Kathi Roll & Masala Chaas", "Spiced paneer roll paired with chilled roasted-jeera buttermilk", 10900, true);

        Student ananya = createStudent("ananya@pilani.bits-pilani.ac.in", "Ananya Joshi", "9876543240", bits.getId(), defaultHash);
        saveTemplate(ananya.getId(), bitsLunch.getId(), r5.getId(), rotundaDesk.getId(), dalBaati.getId());
        saveTemplate(ananya.getId(), bitsDinner.getId(), r5.getId(), rotundaDesk.getId(), kadhiChawal.getId());
        seedHistoricalEntry(ananya.getId(), LocalDate.now().minusDays(1), bitsLunch.getId(), r5, rotundaDesk.getId(), dalBaati, "COLLECTED");

        // Generate live slots & materialize daily meal entries for today & tomorrow across all campuses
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

    private Campus createCampus(String name, String code, String city, String domains, String accessCode, Long adminUserId) {
        Campus c = new Campus();
        c.setName(name);
        c.setCode(code);
        c.setCity(city);
        c.setAllowedEmailDomains(domains);
        c.setAccessCode(accessCode);
        c.setAdminUserId(adminUserId);
        return campusRepository.save(c);
    }

    private PickupPoint createPickupPoint(Long campusId, String name, String locationDetails,
                                          LocalTime openTime, LocalTime closeTime, int maxConcurrentOrders) {
        PickupPoint pp = new PickupPoint();
        pp.setCampusId(campusId);
        pp.setName(name);
        pp.setLocationDetails(locationDetails);
        pp.setOpenTime(openTime);
        pp.setCloseTime(closeTime);
        pp.setMaxConcurrentOrders(maxConcurrentOrders);
        return pickupPointRepository.save(pp);
    }

    private void createStaff(String email, String name, String phone, Long pickupPointId, String hash) {
        User staffUser = createUser(email, name, phone, Role.PICKUP_STAFF, hash);
        PickupStaffProfile staff = new PickupStaffProfile();
        staff.setUserId(staffUser.getId());
        staff.setPickupPointId(pickupPointId);
        staffRepository.save(staff);
    }

    private Student createStudent(String email, String name, String phone, Long campusId, String hash) {
        User studentUser = createUser(email, name, phone, Role.STUDENT, hash);
        Student student = new Student();
        student.setUser(studentUser);
        student.setCampusId(campusId);
        student.setVerificationMethod("EMAIL_DOMAIN");
        student.setCampusVerified(true);
        student.setVerifiedAt(Instant.now());
        return studentRepository.save(student);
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

    private Restaurant createRestaurant(Long ownerId, String name, String address, String fssaiNumber) {
        Restaurant r = new Restaurant();
        r.setOwnerUserId(ownerId);
        r.setName(name);
        r.setAddress(address);
        r.setFssaiNumber(fssaiNumber);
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
