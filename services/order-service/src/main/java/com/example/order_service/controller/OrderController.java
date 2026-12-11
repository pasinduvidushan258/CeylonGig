
package com.example.order_service.controller;

import com.example.order_service.common.ApiResponse;
import com.example.order_service.dto.CreateOrderRequest;
import com.example.order_service.dto.OrderResponse;
import com.example.order_service.dto.DeliverRequest;
import com.example.order_service.dto.RevisionBody;
import com.example.order_service.dto.ApproveRequest;
import com.example.order_service.dto.ApproveResponse;
import com.example.order_service.dto.CancelRequest;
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

    // CREATE ORDER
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

    // SELLER DELIVERS ORDER
    @PostMapping("/{orderId}/deliver")
    public ResponseEntity<ApiResponse<OrderResponse>> deliver(

            @RequestHeader("X-User-Id") String userId,

            @RequestHeader("X-User-Role") String role,

            @PathVariable String orderId,

            @Valid @RequestBody DeliverRequest request) {

        CurrentUser user = new CurrentUser(userId, role);

        Order order = orderService.deliver(
                user,
                orderId,
                request
        );

        return ResponseEntity.ok(
                ApiResponse.ok(
                        "Order delivered successfully",
                        OrderResponse.from(order, user)
                )
        );
    }

    // BUYER REQUESTS REVISION
    @PostMapping("/{orderId}/revision")
    public ResponseEntity<ApiResponse<OrderResponse>> requestRevision(

            @RequestHeader("X-User-Id") String userId,

            @RequestHeader("X-User-Role") String role,

            @PathVariable String orderId,

            @Valid @RequestBody RevisionBody request) {

        CurrentUser user = new CurrentUser(userId, role);

        Order order = orderService.requestRevision(
                user,
                orderId,
                request
        );

        return ResponseEntity.ok(
                ApiResponse.ok(
                        "Revision requested",
                        OrderResponse.from(order, user)
                )
        );
    }

    // BUYER APPROVES ORDER
    @PostMapping("/{orderId}/approve")
    public ResponseEntity<ApiResponse<ApproveResponse>> approve(

            @RequestHeader("X-User-Id") String userId,

            @RequestHeader("X-User-Role") String role,

            @PathVariable String orderId,

            @Valid @RequestBody ApproveRequest request) {

        CurrentUser user = new CurrentUser(userId, role);

        Order order = orderService.approve(
                user,
                orderId,
                request
        );

        ApproveResponse response = new ApproveResponse(
                order.getId(),
                order.getStatus(),
                order.latestDeliverable().originalFileUrl(),
                order.getBlindReviewExpiresAt()
        );

        return ResponseEntity.ok(
                ApiResponse.ok(
                        "Order completed successfully",
                        response
                )
        );
    }

    // BUYER / SELLER / ADMIN CANCEL ORDER
    @PostMapping("/{orderId}/cancel")
    public ResponseEntity<ApiResponse<OrderResponse>> cancel(

            @RequestHeader("X-User-Id") String userId,

            @RequestHeader("X-User-Role") String role,

            @PathVariable String orderId,

            @Valid @RequestBody CancelRequest request) {

        CurrentUser user = new CurrentUser(userId, role);

        Order order = orderService.cancel(
                user,
                orderId,
                request.reason()
        );

        return ResponseEntity.ok(
                ApiResponse.ok(
                        "Order cancelled",
                        OrderResponse.from(order, user)
                )
        );
    }
}
