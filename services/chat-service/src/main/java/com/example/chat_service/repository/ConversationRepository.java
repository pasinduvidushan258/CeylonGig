package com.example.chat_service.repository;

import com.example.chat_service.model.Conversation;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ConversationRepository extends MongoRepository<Conversation, String> {
    List<Conversation> findByParticipantIdsContainingOrderByLastMessageAtDesc(String userId);
    Optional<Conversation> findByBuyerIdAndSellerIdAndGigId(String buyerId, String sellerId, String gigId);
}