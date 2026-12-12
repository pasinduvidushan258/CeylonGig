
package com.example.order_service.repository;

import com.example.order_service.outbox.OutboxEvent;
import com.example.order_service.outbox.OutboxStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface OutboxRepository
        extends MongoRepository<OutboxEvent, String> {

    List<OutboxEvent> findTop50ByStatusOrderByCreatedAtAsc(
            OutboxStatus status
    );
}
