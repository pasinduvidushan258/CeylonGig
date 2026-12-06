package com.example.order_service.model.vo;

import java.time.Instant;

public record OrderTimeline(
    Instant createdAt,
    Instant deadlineAt,
    Instant deliveredAt,
    Instant completedAt
) {
    public OrderTimeline withDelivered(Instant t) {
        return new OrderTimeline(createdAt, deadlineAt, t, completedAt);
    }

    public OrderTimeline withCompleted(Instant t) {
        return new OrderTimeline(createdAt, deadlineAt, deliveredAt, t);
    }
}

