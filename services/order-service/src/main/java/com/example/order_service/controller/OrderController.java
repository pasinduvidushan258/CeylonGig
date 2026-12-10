package com.example.order_service.controller;

import com.example.order_service.common.ApiResponse;
import com.example.order_service.dto.CreateOrderRequest;
import com.example.order_service.dto.OrderResponse;
import com.example.order_service.exception.OrderException;
import com.example.order_service.model.Order;
import com.example.order_service.security.CurrentUser;
import com.example.order_service.service.OrderService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    public ResponseEntity<ApiResponse<OrderResponse>> create(

            @RequestHeader("X-User-Id") String userId,

            @RequestHeader("X-User-Role") String role,

            @RequestHeader("Idempotency-Key") String idempotencyKey,

            @Valid @RequestBody CreateOrderRequest request) {

        try {
            UUID.fromString(idempotencyKey);

        } catch (IllegalArgumentException e) {

            throw new OrderException(
                    HttpStatus.BAD_REQUEST,
                    "ORDER_400",
                    "Idempotency-Key must be a valid UUID"
            );
        }

        CurrentUser user = new CurrentUser(userId, role);

        Order order = orderService.createOrder(
                user,
                idempotencyKey,
                request
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(
                        ApiResponse.ok(
                                "Order created successfully",
                                OrderResponse.from(order, user)
                        )
                );
    }
}