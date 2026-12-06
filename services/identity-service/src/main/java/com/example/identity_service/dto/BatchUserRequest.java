package com.example.identity_service.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

public record BatchUserRequest(
        @NotEmpty(message = "User IDs list cannot be empty")
        @Size(max = 50, message = "Cannot request more than 50 users at once")
        List<String> userIds
) {}
