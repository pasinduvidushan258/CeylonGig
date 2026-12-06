package com.example.chat_service.event.dto;

import java.time.Instant;
import java.util.Map;

public record DomainEventEnvelope(
        String eventId,
        String eventType,
        Instant timestamp,
        Map<String, Object> payload
) {}
