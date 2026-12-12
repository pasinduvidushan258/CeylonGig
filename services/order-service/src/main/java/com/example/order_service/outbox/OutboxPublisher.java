package com.example.order_service.outbox;

import com.example.order_service.config.RabbitConfig;
import com.example.order_service.repository.OutboxRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class OutboxPublisher {

    private static final Logger log =
            LoggerFactory.getLogger(OutboxPublisher.class);

    private final OutboxRepository outboxRepository;
    private final RabbitTemplate rabbitTemplate;

    public OutboxPublisher(
            OutboxRepository outboxRepository,
            RabbitTemplate rabbitTemplate) {
        this.outboxRepository = outboxRepository;
        this.rabbitTemplate = rabbitTemplate;
    }

    @Scheduled(fixedDelay = 3000)
    public void publishPendingEvents() {

        var pendingEvents = outboxRepository
                .findTop50ByStatusOrderByCreatedAtAsc(OutboxStatus.PENDING);

        for (OutboxEvent event : pendingEvents) {
            try {
                rabbitTemplate.convertAndSend(
                        RabbitConfig.EXCHANGE,
                        event.getRoutingKey(),
                        event.getPayloadJson()
                );

                event.markSent();
                outboxRepository.save(event);

            } catch (Exception exception) {
                event.markAttemptFailed();
                outboxRepository.save(event);

                log.warn(
                        "Failed to publish outbox event: {}",
                        event.getEventId(),
                        exception
                );
            }
        }
    }
}