package com.swiggy.breaksure.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record StudentRegisterRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 100) String password,
            @NotBlank @Size(max = 20) String phone,
            @NotNull Long campusId,
            String accessCode
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record UserProfileResponse(
            Long userId,
            String fullName,
            String email,
            Role role,
            Long campusId,
            String campusName,
            Long restaurantId,
            Long pickupPointId
    ) {}

    public record AuthResponse(
            String token,
            UserProfileResponse user
    ) {}
}

