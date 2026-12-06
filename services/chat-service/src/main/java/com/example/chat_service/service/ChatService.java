package com.example.chat_service.service;

import com.example.chat_service.dto.request.SendCustomOfferRequest;
import com.example.chat_service.dto.request.SendMessageRequest;
import com.example.chat_service.dto.request.StartConversationRequest;
import com.example.chat_service.dto.response.ChatMessageResponse;
import com.example.chat_service.dto.response.ConversationResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface ChatService {
    ConversationResponse startOrGetConversation(String currentUserId, StartConversationRequest request);
    List<ConversationResponse> getUserConversations(String currentUserId);
    Page<ChatMessageResponse> getMessages(String currentUserId, String conversationId, Pageable pageable);
    ChatMessageResponse sendMessage(String senderId, SendMessageRequest request);
    ChatMessageResponse sendCustomOffer(String sellerId, SendCustomOfferRequest request);
    ChatMessageResponse acceptCustomOffer(String buyerId, String offerId);
    ChatMessageResponse declineCustomOffer(String buyerId, String offerId);
    void markConversationRead(String currentUserId, String conversationId);
}