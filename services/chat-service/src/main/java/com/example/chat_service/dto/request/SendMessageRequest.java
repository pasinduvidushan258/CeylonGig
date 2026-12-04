package com.example.chat_service.dto.request;

import com.example.chat_service.model.AttachmentUrl;
import com.example.chat_service.model.enums.MessageType;
import jakarta.validation.constraints.NotBlank;

import java.util.List;

public record SendMessageRequest(
        @NotBlank(message = "Conversation ID is required") String conversationId,
        MessageType type,
        String content,
        List<AttachmentUrl> attachments
) {}