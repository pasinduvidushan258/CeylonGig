package com.example.chat_service.repository;

import com.example.chat_service.model.ChatMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ChatMessageRepository extends MongoRepository<ChatMessage, String> {
    Page<ChatMessage> findByConversationIdOrderByCreatedAtDesc(String conversationId, Pageable pageable);
    List<ChatMessage> findByConversationIdAndRecipientIdAndReadFalse(String conversationId, String recipientId);
    Optional<ChatMessage> findByCustomOfferOfferId(String offerId);
}