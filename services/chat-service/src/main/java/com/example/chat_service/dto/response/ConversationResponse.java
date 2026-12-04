
package com.example.chat_service.dto.response;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public record ConversationResponse(
        String id,
        List<String> participantIds,
        String buyerId,
        String sellerId,
        String gigId,
        String orderId,
        String lastMessagePreview,
        Instant lastMessageAt,
        Map<String, Integer> unreadCounts,
        Instant createdAt
) {}