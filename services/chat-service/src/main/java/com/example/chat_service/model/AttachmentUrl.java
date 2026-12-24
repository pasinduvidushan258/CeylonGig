package com.example.chat_service.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttachmentUrl {
    private String id;
    private String url;
    private String fileName;
    private String mimeType;
    private Long sizeBytes;
}