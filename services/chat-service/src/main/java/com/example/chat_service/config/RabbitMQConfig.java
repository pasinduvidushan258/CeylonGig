package com.example.chat_service.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;

@Configuration
public class RabbitMQConfig {

    public static final String EXCHANGE_NAME = "ceylongig.events.exchange";

    // Outbound routing key (produced by chat-service)
    public static final String CUSTOM_OFFER_ACCEPTED_ROUTING_KEY = "chat.custom_offer.accepted";

    // Inbound queues (consumed by chat-service)
    public static final String CHAT_ORDER_EVENTS_QUEUE = "chat.order.events.queue";
    public static final String CHAT_PAYMENT_EVENTS_QUEUE = "chat.payment.events.queue";

    @Bean
    public TopicExchange ceylonGigExchange() {
        return ExchangeBuilder.topicExchange(EXCHANGE_NAME).durable(true).build();
    }

    @Bean
    public Queue chatOrderEventsQueue() {
        return QueueBuilder.durable(CHAT_ORDER_EVENTS_QUEUE).build();
    }

    @Bean
    public Queue chatPaymentEventsQueue() {
        return QueueBuilder.durable(CHAT_PAYMENT_EVENTS_QUEUE).build();
    }

    @Bean
    public Binding orderEventsBinding(Queue chatOrderEventsQueue, TopicExchange ceylonGigExchange) {
        return BindingBuilder.bind(chatOrderEventsQueue).to(ceylonGigExchange).with("order.*");
    }

    @Bean
    public Binding paymentEventsBinding(Queue chatPaymentEventsQueue, TopicExchange ceylonGigExchange) {
        return BindingBuilder.bind(chatPaymentEventsQueue).to(ceylonGigExchange).with("payment.*");
    }
    @Bean
public MessageConverter jsonMessageConverter() {
    return new JacksonJsonMessageConverter();
}

}
