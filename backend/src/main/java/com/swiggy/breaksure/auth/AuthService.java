package com.swiggy.breaksure.auth;

import com.swiggy.breaksure.campus.*;
import com.swiggy.breaksure.common.BreakSureException;
import com.swiggy.breaksure.restaurant.Restaurant;
import com.swiggy.breaksure.restaurant.RestaurantRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Arrays;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final CampusRepository campusRepository;
    private final RestaurantRepository restaurantRepository;
    private final PickupStaffProfileRepository pickupStaffProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthService(
            UserRepository userRepository,
            StudentRepository studentRepository,
            CampusRepository campusRepository,
            RestaurantRepository restaurantRepository,
            PickupStaffProfileRepository pickupStaffProfileRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider jwtTokenProvider) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.campusRepository = campusRepository;
        this.restaurantRepository = restaurantRepository;
        this.pickupStaffProfileRepository = pickupStaffProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    @Transactional
    public AuthDtos.AuthResponse registerStudent(AuthDtos.StudentRegisterRequest req) {
        if (userRepository.existsByEmailIgnoreCase(req.email())) {
            throw BreakSureException.conflict("EMAIL_EXISTS", "An account with this email already exists.");
        }

        Campus campus = campusRepository.findById(req.campusId())
                .filter(Campus::isActive)
                .orElseThrow(() -> BreakSureException.notFound("Selected campus was not found or is inactive."));

        String verificationMethod = verifyCampusAffiliation(campus, req.email(), req.accessCode());

        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(req.email().trim().toLowerCase());
        user.setPhone(req.phone().trim());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(Role.STUDENT);
        user = userRepository.save(user);

        Student student = new Student();
        student.setUser(user);
        student.setCampusId(campus.getId());
        student.setVerificationMethod(verificationMethod);
        student.setCampusVerified(true);
        student.setVerifiedAt(Instant.now());
        studentRepository.save(student);

        String token = jwtTokenProvider.generateToken(user);
        return new AuthDtos.AuthResponse(token, buildProfile(user));
    }

    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> BreakSureException.unauthorized("Invalid email or password."));

        if (!user.isActive() || !passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw BreakSureException.unauthorized("Invalid email or password.");
        }

        String token = jwtTokenProvider.generateToken(user);
        return new AuthDtos.AuthResponse(token, buildProfile(user));
    }

    public AuthDtos.UserProfileResponse getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> BreakSureException.notFound("User not found."));
        return buildProfile(user);
    }

    private String verifyCampusAffiliation(Campus campus, String email, String accessCode) {
        String emailDomain = email.substring(email.indexOf('@') + 1).toLowerCase();
        if (campus.getAllowedEmailDomains() != null && !campus.getAllowedEmailDomains().isBlank()) {
            boolean domainMatch = Arrays.stream(campus.getAllowedEmailDomains().split(","))
                    .map(String::trim)
                    .map(String::toLowerCase)
                    .anyMatch(d -> d.equals(emailDomain));
            if (domainMatch) {
                return "EMAIL_DOMAIN";
            }
        }
        if (campus.getAccessCode() != null && !campus.getAccessCode().isBlank()
                && accessCode != null && campus.getAccessCode().equalsIgnoreCase(accessCode.trim())) {
            return "ACCESS_CODE";
        }
        throw BreakSureException.badRequest(
                "CAMPUS_VERIFICATION_FAILED",
                "Email domain does not match campus domains and access code is invalid or missing."
        );
    }

    private AuthDtos.UserProfileResponse buildProfile(User user) {
        Long campusId = null;
        String campusName = null;
        Long restaurantId = null;
        Long pickupPointId = null;

        switch (user.getRole()) {
            case STUDENT -> {
                Student s = studentRepository.findByUserId(user.getId()).orElse(null);
                if (s != null) {
                    campusId = s.getCampusId();
                    campusName = campusRepository.findById(campusId).map(Campus::getName).orElse(null);
                }
            }
            case RESTAURANT_OWNER -> {
                restaurantId = restaurantRepository.findByOwnerUserId(user.getId())
                        .map(Restaurant::getId).orElse(null);
            }
            case CAMPUS_ADMIN -> {
                Campus c = campusRepository.findByAdminUserId(user.getId()).orElse(null);
                if (c != null) {
                    campusId = c.getId();
                    campusName = c.getName();
                }
            }
            case PICKUP_STAFF -> {
                pickupPointId = pickupStaffProfileRepository.findByUserId(user.getId())
                        .map(PickupStaffProfile::getPickupPointId).orElse(null);
            }
            case SWIGGY_ADMIN -> {}
        }

        return new AuthDtos.UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                campusId,
                campusName,
                restaurantId,
                pickupPointId
        );
    }
}

