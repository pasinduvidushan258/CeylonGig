
package com.example.order_service.event;

import com.example.order_service.config.RabbitConfig;
import com.example.order_service.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;

@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentEventListener {

    private final OrderService orderService;
    private final ObjectMapper objectMapper;

    @RabbitListener(queues = RabbitConfig.PAYMENT_QUEUE)
    public void onPaymentEvent(Message message) {

        PaymentEvent event;

        try {
            event = objectMapper.readValue(
                    new String(
                            message.getBody(),
                            StandardCharsets.UTF_8
                    ),
                    PaymentEvent.class
            );

        } catch (Exception e) {
            log.error(
                    "Dropping unreadable payment event: {}",
                    e.getMessage()
            );
            return;
        }

        if (event.payload() == null
                || event.payload().orderId() == null) {

            log.error(
                    "Dropping payment event without orderId: {}",
                    event.eventId()
            );
            return;
        }

        String orderId = event.payload().orderId();

        switch (event.eventType()) {

            case "PAYMENT_SUCCEEDED" ->
                    orderService.onPaymentSucceeded(orderId);

            case "PAYMENT_FAILED" ->
                    orderService.onPaymentFailed(orderId);

            default ->
                    log.warn(
                            "Ignoring unknown payment event type: {}",
                            event.eventType()
                    );
        }
    }
}
