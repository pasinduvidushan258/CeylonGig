package com.example.chat_service.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "chat_attachments")
public class ChatAttachment {

    @Id
    private String id;

    @Indexed
    private String conversationId;

    private String uploaderId;
    private String messageId;
    private String cloudinaryPublicId;
    private String fileName;
    private String mimeType;
    private long sizeBytes;
}
