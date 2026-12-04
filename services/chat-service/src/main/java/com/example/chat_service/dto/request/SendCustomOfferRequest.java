package com.example.chat_service.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record SendCustomOfferRequest(
        @NotBlank(message = "Conversation ID is required") String conversationId,
        @NotBlank(message = "Gig ID is required") String gigId,
        @NotBlank(message = "Gig title is required") String gigTitle,
        @NotBlank(message = "Offer description is required") String description,
        @NotNull(message = "Price is required") @DecimalMin(value = "500.00") BigDecimal price,
        @Min(1) @Max(90) int deliveryDays,
        @Min(0) @Max(20) int revisions,
        @Min(1) @Max(30) Integer validDays
) {}