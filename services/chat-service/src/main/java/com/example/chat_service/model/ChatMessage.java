package com.example.chat_service.model;

import com.example.chat_service.model.enums.MessageType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "chat_messages")
@CompoundIndex(name = "conv_created_idx", def = "{'conversationId': 1, 'createdAt': -1}")
public class ChatMessage {

    @Id
    private String id;

    @Indexed
    private String conversationId;

    private String senderId;
    private String recipientId;

    @Builder.Default
    private MessageType type = MessageType.TEXT;

    private String content;

    @Builder.Default
    private List<AttachmentUrl> attachments = new ArrayList<>();

    private CustomOfferCard customOffer;

    @Builder.Default
    private boolean read = false;

    private Instant readAt;

    @CreatedDate
    private Instant createdAt;
}