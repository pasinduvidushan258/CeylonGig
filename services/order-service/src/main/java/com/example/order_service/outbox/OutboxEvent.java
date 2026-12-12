
package com.example.order_service.outbox;

import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Getter
@NoArgsConstructor
@Document(collection = "outbox_events")
public class OutboxEvent {

    @Id
    private String id;

    @Indexed(unique = true)
    private String eventId;

    private String eventType;

    private String routingKey;

    private String payloadJson;

    @Indexed
    private OutboxStatus status;

    private int attempts;

    private Instant createdAt;

    private Instant sentAt;

    public static OutboxEvent pending(
            String eventId,
            String eventType,
            String routingKey,
            String payloadJson) {

        OutboxEvent event = new OutboxEvent();

        event.eventId = eventId;
        event.eventType = eventType;
        event.routingKey = routingKey;
        event.payloadJson = payloadJson;
        event.status = OutboxStatus.PENDING;
        event.attempts = 0;
        event.createdAt = Instant.now();

        return event;
    }

    public void markSent() {
        this.status = OutboxStatus.SENT;
        this.sentAt = Instant.now();
        this.attempts++;
    }

    public void markAttemptFailed() {
        this.attempts++;
    }
}
