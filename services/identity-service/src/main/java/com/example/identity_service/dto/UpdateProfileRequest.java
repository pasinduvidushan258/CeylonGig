package com.example.identity_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record UpdateProfileRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
        String fullName,

        @Size(max = 500, message = "Bio cannot exceed 500 characters")
        String bio,

        @Size(max = 100, message = "Location cannot exceed 100 characters")
        String location,

        @Size(max = 20, message = "Cannot add more than 20 skills")
        List<@NotBlank @Size(max = 50) String> skills,

        @Size(max = 10, message = "Cannot add more than 10 languages")
        List<@NotBlank @Size(max = 50) String> languages
) {}
