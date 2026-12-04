package com.example.chat_service.dto.request;

import jakarta.validation.constraints.NotBlank;

public record StartConversationRequest(
        @NotBlank(message = "Recipient user ID is required") String recipientId,
        String gigId,
        String orderId,
        String sellerId
) {}