package com.example.chat_service.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "conversations")
@CompoundIndex(name = "buyer_seller_gig_idx", def = "{'buyerId': 1, 'sellerId': 1, 'gigId': 1}", unique = true)
public class Conversation {

    @Id
    private String id;

    @Indexed
    private List<String> participantIds;

    private String buyerId;
    private String sellerId;
    private String gigId;
    private String orderId;

    private String lastMessagePreview;
    private Instant lastMessageAt;

    @Builder.Default
    private Map<String, Integer> unreadCounts = new HashMap<>();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public boolean involvesUser(String userId) {
        return participantIds != null && participantIds.contains(userId);
    }

    public void incrementUnreadFor(String recipientId) {
        unreadCounts.merge(recipientId, 1, Integer::sum);
    }

    public void resetUnreadFor(String userId) {
        unreadCounts.put(userId, 0);
    }
}