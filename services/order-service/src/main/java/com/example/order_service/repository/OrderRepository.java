package com.example.order_service.repository;

import com.example.order_service.model.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface OrderRepository extends MongoRepository<Order, String> {

    Optional<Order> findByBuyerIdAndIdempotencyKey(
            String buyerId,
            String idempotencyKey
    );

    Page<Order> findByBuyerId(String buyerId, Pageable pageable);

    Page<Order> findBySellerId(String sellerId, Pageable pageable);
}