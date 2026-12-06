package com.example.chat_service.event.consumer;

import com.example.chat_service.config.RabbitMQConfig;
import com.example.chat_service.event.dto.DomainEventEnvelope;
import com.example.chat_service.model.enums.NotificationType;
import com.example.chat_service.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderPaymentEventConsumer {

    private final NotificationService notificationService;

    @RabbitListener(queues = RabbitMQConfig.CHAT_ORDER_EVENTS_QUEUE)
    public void handleOrderEvent(DomainEventEnvelope event) {
        log.info("Received Order Event: type={} id={}", event.eventType(), event.eventId());
        Map<String, Object> payload = event.payload();
        if (payload == null) return;

        String orderId = str(payload.get("orderId"));
        String buyerId = str(payload.get("buyerId"));
        String sellerId = str(payload.get("sellerId"));

        switch (event.eventType()) {
            case "ORDER_CREATED" -> {
                if (sellerId != null) {
                    notificationService.createAndPush(sellerId, NotificationType.ORDER_CREATED,
                            "New Order Received", "You have a new order #" + orderId, orderId);
                }
            }
            case "ORDER_DELIVERED" -> {
                if (buyerId != null) {
                    notificationService.createAndPush(buyerId, NotificationType.ORDER_DELIVERED,
                            "Order Delivered", "Seller submitted deliverables for order #" + orderId, orderId);
                }
            }
            case "ORDER_COMPLETED" -> {
                if (sellerId != null) {
                    notificationService.createAndPush(sellerId, NotificationType.ORDER_COMPLETED,
                            "Order Completed", "Buyer approved order #" + orderId, orderId);
                }
            }
            case "ORDER_CANCELLED" -> {
                if (buyerId != null) {
                    notificationService.createAndPush(buyerId, NotificationType.ORDER_CANCELLED,
                            "Order Cancelled", "Order #" + orderId + " has been cancelled.", orderId);
                }
                if (sellerId != null) {
                    notificationService.createAndPush(sellerId, NotificationType.ORDER_CANCELLED,
                            "Order Cancelled", "Order #" + orderId + " has been cancelled.", orderId);
                }
            }
            default -> log.debug("Unhandled order eventType={}", event.eventType());
        }
    }

    @RabbitListener(queues = RabbitMQConfig.CHAT_PAYMENT_EVENTS_QUEUE)
    public void handlePaymentEvent(DomainEventEnvelope event) {
        log.info("Received Payment Event: type={} id={}", event.eventType(), event.eventId());
        Map<String, Object> payload = event.payload();
        if (payload == null) return;

        String orderId = str(payload.get("orderId"));
        String buyerId = str(payload.get("buyerId"));

        if ("PAYMENT_SUCCEEDED".equals(event.eventType()) && buyerId != null) {
            notificationService.createAndPush(buyerId, NotificationType.PAYMENT_SUCCEEDED,
                    "Payment Successful", "Escrow payment confirmed for order #" + orderId, orderId);
        } else if ("PAYMENT_FAILED".equals(event.eventType()) && buyerId != null) {
            notificationService.createAndPush(buyerId, NotificationType.PAYMENT_FAILED,
                    "Payment Failed", "Payment failed for order #" + orderId, orderId);
        }
    }

    private String str(Object val) {
        return val != null ? val.toString() : null;
    }
}
