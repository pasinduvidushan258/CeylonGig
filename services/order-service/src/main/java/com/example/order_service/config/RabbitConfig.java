
package com.example.order_service.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitConfig {

    public static final String EXCHANGE = "workzivo.events";
    public static final String PAYMENT_QUEUE = "order-service.payment-events";

    @Bean
    public TopicExchange orderEventsExchange() {
        return new TopicExchange(EXCHANGE, true, false);
    }

    @Bean
    public Queue paymentEventsQueue() {
        return new Queue(PAYMENT_QUEUE, true);
    }

    @Bean
    public Binding paymentEventsBinding(
            Queue paymentEventsQueue,
            TopicExchange orderEventsExchange) {

        return BindingBuilder
                .bind(paymentEventsQueue)
                .to(orderEventsExchange)
                .with("payment.*");
    }
}
