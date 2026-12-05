package com.example.order_service.model.vo;

import java.time.Instant;

public record Deliverable(
    String originalFileUrl,
    String previewUrl,
    String message,
    Instant submittedAt
) {}
