
package com.example.order_service.event;

import java.math.BigDecimal;
import java.time.Instant;

public record OrderCreatedPayload(
        String orderId,
        String gigId,
        String buyerId,
        String sellerId,
        BigDecimal totalAmount,
        String currency,
        Instant deadlineAt
) {
}
