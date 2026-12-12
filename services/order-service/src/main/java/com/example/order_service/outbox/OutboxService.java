
package com.example.order_service.outbox;

import com.example.order_service.event.EventEnvelope;
import com.example.order_service.repository.OutboxRepository;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.UUID;

@Service
public class OutboxService {

    private final OutboxRepository outboxRepository;
    private final ObjectMapper objectMapper;

    public OutboxService(
            OutboxRepository outboxRepository,
            ObjectMapper objectMapper) {
        this.outboxRepository = outboxRepository;
        this.objectMapper = objectMapper;
    }

    public void record(
            String eventType,
            String routingKey,
            Object payload) {

        String eventId = UUID.randomUUID().toString();

        EventEnvelope<Object> envelope = new EventEnvelope<>(
                eventId,
                eventType,
                Instant.now(),
                payload
        );

        try {
            String payloadJson = objectMapper.writeValueAsString(envelope);

            OutboxEvent event = OutboxEvent.pending(
                    eventId,
                    eventType,
                    routingKey,
                    payloadJson
            );

            outboxRepository.save(event);

        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Failed to record outbox event: " + eventType,
                    exception
            );
        }
    }
}
