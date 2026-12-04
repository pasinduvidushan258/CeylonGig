package com.example.chat_service.dto.response;

import com.example.chat_service.model.AttachmentUrl;
import com.example.chat_service.model.CustomOfferCard;
import com.example.chat_service.model.enums.MessageType;

import java.time.Instant;
import java.util.List;

public record ChatMessageResponse(
        String id,
        String conversationId,
        String senderId,
        String recipientId,
        MessageType type,
        String content,
        List<AttachmentUrl> attachments,
        CustomOfferCard customOffer,
        boolean read,
        Instant readAt,
        Instant createdAt
) {}
