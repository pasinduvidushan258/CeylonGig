package com.example.chat_service.dto.response;

import com.example.chat_service.model.enums.NotificationType;

import java.time.Instant;

public record NotificationResponse(
        String id,
        String userId,
        NotificationType type,
        String title,
        String message,
        String referenceId,
        boolean read,
        Instant createdAt
) {}