package com.swiggy.breaksure.auth;

public record UserPrincipal(Long userId, String email, Role role) {}

