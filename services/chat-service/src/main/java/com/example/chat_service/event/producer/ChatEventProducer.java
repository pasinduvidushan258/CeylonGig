package com.example.chat_service.event.producer;

import com.example.chat_service.config.RabbitMQConfig;
import com.example.chat_service.event.dto.CustomOfferAcceptedEvent;
import com.example.chat_service.model.CustomOfferCard;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class ChatEventProducer {

    private final RabbitTemplate rabbitTemplate;

    public void publishCustomOfferAccepted(String conversationId, CustomOfferCard offer) {
        CustomOfferAcceptedEvent event = new CustomOfferAcceptedEvent(
                "evt_" + UUID.randomUUID().toString().substring(0, 8),
                "CUSTOM_OFFER_ACCEPTED",
                Instant.now(),
                new CustomOfferAcceptedEvent.Payload(
                        offer.getOfferId(),
                        conversationId,
                        offer.getGigId(),
                        offer.getBuyerId(),
                        offer.getSellerId(),
                        offer.getDescription(),
                        offer.getPrice(),
                        offer.getCurrency(),
                        offer.getDeliveryDays(),
                        offer.getRevisions()
                )
        );
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE_NAME,
                RabbitMQConfig.CUSTOM_OFFER_ACCEPTED_ROUTING_KEY,
                event
        );
        log.info("Published CustomOfferAcceptedEvent for offerId={}", offer.getOfferId());
    }
}