package com.example.order_service.model.vo;

import java.time.Instant;

public record RevisionRequest(
    String reason,
    Instant requestedAt
) {}

