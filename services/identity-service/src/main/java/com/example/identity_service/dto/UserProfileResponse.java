package com.example.identity_service.dto;

import java.time.Instant;
import java.util.Set;

public record UserProfileResponse(
        String id,
        String fullName,
        String email,
        Set<String> roles,
        boolean emailVerified,
        Instant createdAt
) {}