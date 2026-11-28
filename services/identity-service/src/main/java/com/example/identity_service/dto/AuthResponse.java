package com.example.identity_service.dto;

import java.util.Set;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        String userId,
        String email,
        String fullName,
        Set<String> roles
) {}