
package com.example.order_service.event;

import java.math.BigDecimal;

public record OrderCompletedPayload(
        String orderId,
        String gigId,
        String buyerId,
        String sellerId,
        BigDecimal totalAmount,
        Integer buyerStarRating,
        String buyerComment,
        boolean isDeliveredOnTime
) {
}
