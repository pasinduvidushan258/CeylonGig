
package com.example.order_service.event;

import java.time.Instant;

public record EventEnvelope<T>(
        String eventId,
        String eventType,
        Instant timestamp,
        T payload
) {
}
