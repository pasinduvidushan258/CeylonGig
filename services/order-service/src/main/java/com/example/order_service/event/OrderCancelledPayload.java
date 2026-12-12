
package com.example.order_service.event;

import java.math.BigDecimal;

public record OrderCancelledPayload(
        String orderId,
        String buyerId,
        String sellerId,
        BigDecimal totalAmount,
        String cancelledBy,
        String reason,
        boolean refundRequired
) {
}
