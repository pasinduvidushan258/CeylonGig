package com.example.chat_service.repository;

import com.example.chat_service.model.ChatAttachment;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ChatAttachmentRepository extends MongoRepository<ChatAttachment, String> {
}
