package com.example.order_service.model.vo;

import java.time.Instant;

public record CancellationDetails(
    String cancelledBy,
    String reason,
    Instant cancelledAt
) {}
