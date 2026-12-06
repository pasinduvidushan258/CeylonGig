package com.example.chat_service.event.dto;

import java.math.BigDecimal;
import java.time.Instant;

public record CustomOfferAcceptedEvent(
        String eventId,
        String eventType,
        Instant timestamp,
        Payload payload
) {
    public record Payload(
            String offerId,
            String conversationId,
            String gigId,
            String buyerId,
            String sellerId,
            String description,
            BigDecimal price,
            String currency,
            int deliveryDays,
            int revisions
    ) {}
}