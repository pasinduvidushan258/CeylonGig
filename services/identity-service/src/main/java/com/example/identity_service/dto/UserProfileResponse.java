package com.example.identity_service.dto;

import java.time.Instant;
import java.util.List;
import java.util.Set;

public record UserProfileResponse(
        String id,
        String fullName,
        String email,
        String avatarUrl,
        String bio,
        String location,
        List<String> skills,
        List<String> languages,
        Set<String> roles,
        boolean emailVerified,
        Instant createdAt
) {}
