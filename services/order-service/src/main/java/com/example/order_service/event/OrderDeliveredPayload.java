
package com.example.order_service.event;

import java.time.Instant;

public record OrderDeliveredPayload(
        String orderId,
        String gigId,
        String buyerId,
        String sellerId,
        Instant deliveredAt
) {
}
