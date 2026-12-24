package com.example.chat_service.dto.response;

public record ChatAttachmentDownload(
        byte[] content,
        String fileName,
        String mimeType
) {}
