package com.example.order_service.dto;

import com.example.order_service.model.OrderStatus;
import java.time.Instant;

public record ApproveResponse(

    String orderId,
    OrderStatus status,
    String originalFileDownloadUrl,
    Instant blindReviewExpiresAt

) {}
