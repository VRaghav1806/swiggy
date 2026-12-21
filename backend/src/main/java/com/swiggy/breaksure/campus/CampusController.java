package com.swiggy.breaksure.campus;

import com.swiggy.breaksure.auth.*;
import com.swiggy.breaksure.common.ApiResponse;
import com.swiggy.breaksure.common.BreakSureException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class CampusController {

    private final CampusRepository campusRepository;
    private final PickupPointRepository pickupPointRepository;
    private final CollectionWindowRepository windowRepository;
    private final UserRepository userRepository;
    private final PickupStaffProfileRepository staffRepository;
    private final PasswordEncoder passwordEncoder;

    public CampusController(
            CampusRepository campusRepository,
            PickupPointRepository pickupPointRepository,
            CollectionWindowRepository windowRepository,
            UserRepository userRepository,
            PickupStaffProfileRepository staffRepository,
            PasswordEncoder passwordEncoder) {
        this.campusRepository = campusRepository;
        this.pickupPointRepository = pickupPointRepository;
        this.windowRepository = windowRepository;
        this.userRepository = userRepository;
        this.staffRepository = staffRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public record PublicCampusDto(Long id, String name, String code, String city) {}
    public record CampusConfigRequest(String allowedEmailDomains, String accessCode) {}
    public record CreatePickupPointRequest(
            @NotBlank String name,
            @NotBlank String locationDetails,
            @NotNull LocalTime openTime,
            @NotNull LocalTime closeTime,
            @Min(1) int maxConcurrentOrders
    ) {}
    public record CreateWindowRequest(
            @NotBlank String name,
            @NotNull LocalTime startTime,
            @NotNull LocalTime endTime,
            @Min(5) int defaultCutoffMinutes,
            @Min(5) int gracePeriodMinutes
    ) {}
    public record CreatePickupStaffRequest(
            @NotBlank String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6) String password,
            @NotBlank String phone,
            @NotNull Long pickupPointId
    ) {}
    public record CampusOverviewDto(
            Campus campus,
            List<PickupPoint> pickupPoints,
            List<CollectionWindow> collectionWindows
    ) {}

    @GetMapping("/campuses/public")
    public ApiResponse<List<PublicCampusDto>> listPublicCampuses() {
        List<PublicCampusDto> list = campusRepository.findByIsActiveTrue().stream()
                .map(c -> new PublicCampusDto(c.getId(), c.getName(), c.getCode(), c.getCity()))
                .toList();
        return ApiResponse.ok(list);
    }

    @GetMapping("/campus-admin/overview")
    @PreAuthorize("hasRole('CAMPUS_ADMIN')")
    public ApiResponse<CampusOverviewDto> getOverview(@AuthenticationPrincipal UserPrincipal principal) {
        Campus campus = getManagedCampus(principal.userId());
        return ApiResponse.ok(new CampusOverviewDto(
                campus,
                pickupPointRepository.findByCampusId(campus.getId()),
                windowRepository.findByCampusId(campus.getId())
        ));
    }

    @PutMapping("/campus-admin/config")
    @PreAuthorize("hasRole('CAMPUS_ADMIN')")
    public ApiResponse<Campus> updateConfig(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody CampusConfigRequest req) {
        Campus campus = getManagedCampus(principal.userId());
        campus.setAllowedEmailDomains(req.allowedEmailDomains());
        campus.setAccessCode(req.accessCode());
        return ApiResponse.ok(campusRepository.save(campus));
    }

    @PostMapping("/campus-admin/pickup-points")
    @PreAuthorize("hasRole('CAMPUS_ADMIN')")
    public ResponseEntity<ApiResponse<PickupPoint>> createPickupPoint(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreatePickupPointRequest req) {
        Campus campus = getManagedCampus(principal.userId());
        PickupPoint pp = new PickupPoint();
        pp.setCampusId(campus.getId());
        pp.setName(req.name());
        pp.setLocationDetails(req.locationDetails());
        pp.setOpenTime(req.openTime());
        pp.setCloseTime(req.closeTime());
        pp.setMaxConcurrentOrders(req.maxConcurrentOrders());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(pickupPointRepository.save(pp)));
    }

    @PostMapping("/campus-admin/windows")
    @PreAuthorize("hasRole('CAMPUS_ADMIN')")
    public ResponseEntity<ApiResponse<CollectionWindow>> createWindow(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateWindowRequest req) {
        Campus campus = getManagedCampus(principal.userId());
        if (!req.endTime().isAfter(req.startTime())) {
            throw BreakSureException.badRequest("INVALID_WINDOW", "End time must be after start time.");
        }
        CollectionWindow w = new CollectionWindow();
        w.setCampusId(campus.getId());
        w.setName(req.name());
        w.setStartTime(req.startTime());
        w.setEndTime(req.endTime());
        w.setDefaultCutoffMinutes(req.defaultCutoffMinutes());
        w.setGracePeriodMinutes(req.gracePeriodMinutes());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(windowRepository.save(w)));
    }

    @PostMapping("/campus-admin/pickup-staff")
    @PreAuthorize("hasRole('CAMPUS_ADMIN')")
    @Transactional
    public ResponseEntity<ApiResponse<PickupStaffProfile>> createPickupStaff(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreatePickupStaffRequest req) {
        Campus campus = getManagedCampus(principal.userId());
        PickupPoint pp = pickupPointRepository.findById(req.pickupPointId())
                .filter(p -> p.getCampusId().equals(campus.getId()))
                .orElseThrow(() -> BreakSureException.notFound("Pickup point not found for your campus."));

        if (userRepository.existsByEmailIgnoreCase(req.email())) {
            throw BreakSureException.conflict("EMAIL_EXISTS", "Email already in use.");
        }

        User user = new User();
        user.setFullName(req.fullName());
        user.setEmail(req.email().toLowerCase());
        user.setPhone(req.phone());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(Role.PICKUP_STAFF);
        user = userRepository.save(user);

        PickupStaffProfile profile = new PickupStaffProfile();
        profile.setUserId(user.getId());
        profile.setPickupPointId(pp.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(staffRepository.save(profile)));
    }

    private Campus getManagedCampus(Long userId) {
        return campusRepository.findByAdminUserId(userId)
                .orElseThrow(() -> BreakSureException.forbidden("NO_CAMPUS_ASSIGNED", "No campus assigned to this admin."));
    }
}

