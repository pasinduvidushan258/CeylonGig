package com.example.chat_service.service.impl;

import com.example.chat_service.dto.request.SendCustomOfferRequest;
import com.example.chat_service.dto.request.SendMessageRequest;
import com.example.chat_service.dto.request.StartConversationRequest;
import com.example.chat_service.dto.response.ChatMessageResponse;
import com.example.chat_service.dto.response.ConversationResponse;
import com.example.chat_service.event.producer.ChatEventProducer;
import com.example.chat_service.exception.BadRequestException;
import com.example.chat_service.exception.ResourceNotFoundException;
import com.example.chat_service.exception.UnauthorizedException;
import com.example.chat_service.model.ChatMessage;
import com.example.chat_service.model.Conversation;
import com.example.chat_service.model.CustomOfferCard;
import com.example.chat_service.model.enums.CustomOfferStatus;
import com.example.chat_service.model.enums.MessageType;
import com.example.chat_service.model.enums.NotificationType;
import com.example.chat_service.repository.ChatMessageRepository;
import com.example.chat_service.repository.ConversationRepository;
import com.example.chat_service.service.ChatService;
import com.example.chat_service.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {

    private final ConversationRepository conversationRepository;
    private final ChatMessageRepository messageRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final NotificationService notificationService;
    private final ChatEventProducer chatEventProducer;

    @Override
    public ConversationResponse startOrGetConversation(String currentUserId, StartConversationRequest request) {
        if (currentUserId.equals(request.recipientId())) {
            throw new BadRequestException("Cannot start a conversation with yourself");
        }

        String sellerId = (request.sellerId() != null && !request.sellerId().isBlank())
                ? request.sellerId() : request.recipientId();
        String buyerId = sellerId.equals(currentUserId) ? request.recipientId() : currentUserId;

        Conversation conversation = conversationRepository
                .findByBuyerIdAndSellerIdAndGigId(buyerId, sellerId, request.gigId())
                .orElseGet(() -> conversationRepository.save(Conversation.builder()
                        .participantIds(List.of(buyerId, sellerId))
                        .buyerId(buyerId)
                        .sellerId(sellerId)
                        .gigId(request.gigId())
                        .orderId(request.orderId())
                        .unreadCounts(new HashMap<>())
                        .build()));

        return toConversationResponse(conversation);
    }

    @Override
    public List<ConversationResponse> getUserConversations(String currentUserId) {
        return conversationRepository
                .findByParticipantIdsContainingOrderByLastMessageAtDesc(currentUserId)
                .stream()
                .map(this::toConversationResponse)
                .toList();
    }

    @Override
    public Page<ChatMessageResponse> getMessages(String currentUserId, String conversationId, Pageable pageable) {
        Conversation conversation = getAuthorizedConversation(currentUserId, conversationId);
        return messageRepository.findByConversationIdOrderByCreatedAtDesc(conversation.getId(), pageable)
                .map(this::toMessageResponse);
    }

    @Override
    public ChatMessageResponse sendMessage(String senderId, SendMessageRequest request) {
        Conversation conversation = getAuthorizedConversation(senderId, request.conversationId());
        String recipientId = resolveRecipient(conversation, senderId);

        MessageType type = request.type() != null ? request.type() : MessageType.TEXT;
        if (type == MessageType.TEXT && (request.content() == null || request.content().isBlank())) {
            throw new BadRequestException("Message content cannot be blank");
        }

        ChatMessage message = messageRepository.save(ChatMessage.builder()
                .conversationId(conversation.getId())
                .senderId(senderId)
                .recipientId(recipientId)
                .type(type)
                .content(request.content())
                .attachments(request.attachments() != null ? request.attachments() : List.of())
                .build());

        String preview = (request.content() != null && !request.content().isBlank())
                ? request.content() : "[Attachment]";
        updateConversationLastMessage(conversation, recipientId, preview);

        ChatMessageResponse response = toMessageResponse(message);
        broadcastMessage(conversation.getId(), recipientId, response);
        notificationService.createAndPush(recipientId, NotificationType.NEW_MESSAGE,
                "New Message", preview, conversation.getId());

        return response;
    }

    @Override
    public ChatMessageResponse sendCustomOffer(String sellerId, SendCustomOfferRequest request) {
        Conversation conversation = getAuthorizedConversation(sellerId, request.conversationId());
        if (!sellerId.equals(conversation.getSellerId())) {
            throw new UnauthorizedException("Only the seller can send a custom offer");
        }

        String buyerId = conversation.getBuyerId();
        int validDays = request.validDays() != null ? request.validDays() : 7;

        CustomOfferCard offerCard = CustomOfferCard.builder()
                .offerId("off_" + UUID.randomUUID().toString().substring(0, 8))
                .gigId(request.gigId())
                .gigTitle(request.gigTitle())
                .sellerId(sellerId)
                .buyerId(buyerId)
                .description(request.description())
                .price(request.price())
                .currency("LKR")
                .deliveryDays(request.deliveryDays())
                .revisions(request.revisions())
                .status(CustomOfferStatus.PENDING)
                .expiresAt(Instant.now().plus(validDays, ChronoUnit.DAYS))
                .build();

        ChatMessage saved = messageRepository.save(ChatMessage.builder()
                .conversationId(conversation.getId())
                .senderId(sellerId)
                .recipientId(buyerId)
                .type(MessageType.CUSTOM_OFFER)
                .content("Custom Offer: " + request.gigTitle())
                .customOffer(offerCard)
                .build());

        updateConversationLastMessage(conversation, buyerId, "Sent a Custom Offer");
        ChatMessageResponse response = toMessageResponse(saved);
        broadcastMessage(conversation.getId(), buyerId, response);

        notificationService.createAndPush(buyerId, NotificationType.CUSTOM_OFFER_RECEIVED,
                "New Custom Offer", "Offer for " + request.gigTitle() + " (LKR " + request.price() + ")",
                offerCard.getOfferId());

        return response;
    }

    @Override
    public ChatMessageResponse acceptCustomOffer(String buyerId, String offerId) {
        ChatMessage msg = findOfferMessage(offerId);
        CustomOfferCard offer = msg.getCustomOffer();

        if (!buyerId.equals(offer.getBuyerId())) {
            throw new UnauthorizedException("Only the buyer can accept this custom offer");
        }
        if (offer.getStatus() != CustomOfferStatus.PENDING) {
            throw new BadRequestException("Custom offer is no longer pending");
        }
        if (offer.getExpiresAt() != null && Instant.now().isAfter(offer.getExpiresAt())) {
            offer.setStatus(CustomOfferStatus.EXPIRED);
            messageRepository.save(msg);
            throw new BadRequestException("Custom offer has expired");
        }

        offer.setStatus(CustomOfferStatus.ACCEPTED);
        ChatMessage updated = messageRepository.save(msg);

        chatEventProducer.publishCustomOfferAccepted(msg.getConversationId(), offer);
        notificationService.createAndPush(offer.getSellerId(), NotificationType.CUSTOM_OFFER_ACCEPTED,
                "Custom Offer Accepted", "Buyer accepted your offer for " + offer.getGigTitle(), offerId);

        ChatMessageResponse response = toMessageResponse(updated);
        broadcastMessage(msg.getConversationId(), offer.getSellerId(), response);
        return response;
    }

    @Override
    public ChatMessageResponse declineCustomOffer(String buyerId, String offerId) {
        ChatMessage msg = findOfferMessage(offerId);
        CustomOfferCard offer = msg.getCustomOffer();

        if (!buyerId.equals(offer.getBuyerId())) {
            throw new UnauthorizedException("Only the buyer can decline this custom offer");
        }
        if (offer.getStatus() != CustomOfferStatus.PENDING) {
            throw new BadRequestException("Custom offer is no longer pending");
        }

        offer.setStatus(CustomOfferStatus.DECLINED);
        ChatMessage updated = messageRepository.save(msg);

        ChatMessageResponse response = toMessageResponse(updated);
        broadcastMessage(msg.getConversationId(), offer.getSellerId(), response);
        return response;
    }

    @Override
    public void markConversationRead(String currentUserId, String conversationId) {
        Conversation conversation = getAuthorizedConversation(currentUserId, conversationId);
        conversation.resetUnreadFor(currentUserId);
        conversationRepository.save(conversation);

        List<ChatMessage> unreadMessages = messageRepository
                .findByConversationIdAndRecipientIdAndReadFalse(conversationId, currentUserId);
        Instant now = Instant.now();
        unreadMessages.forEach(m -> {
            m.setRead(true);
            m.setReadAt(now);
        });
        messageRepository.saveAll(unreadMessages);
    }

    private Conversation getAuthorizedConversation(String userId, String conversationId) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found"));
        if (!conversation.involvesUser(userId)) {
            throw new UnauthorizedException("You are not a participant in this conversation");
        }
        return conversation;
    }

    private ChatMessage findOfferMessage(String offerId) {
        return messageRepository.findByCustomOfferOfferId(offerId)
                .orElseThrow(() -> new ResourceNotFoundException("Custom offer not found"));
    }

    private String resolveRecipient(Conversation conversation, String senderId) {
        return conversation.getParticipantIds().stream()
                .filter(id -> !id.equals(senderId))
                .findFirst()
                .orElseThrow(() -> new BadRequestException("Recipient not found in conversation"));
    }

    private void updateConversationLastMessage(Conversation conv, String recipientId, String preview) {
        conv.setLastMessagePreview(preview);
        conv.setLastMessageAt(Instant.now());
        conv.incrementUnreadFor(recipientId);
        conversationRepository.save(conv);
    }

    private void broadcastMessage(String conversationId, String recipientId, ChatMessageResponse response) {
        // Subscribers in active chat window: /topic/conversations/{conversationId}
        messagingTemplate.convertAndSend("/topic/conversations/" + conversationId, response);
        // Recipient's global inbox channel: /user/queue/messages
        messagingTemplate.convertAndSendToUser(recipientId, "/queue/messages", response);
    }

    private ConversationResponse toConversationResponse(Conversation c) {
        return new ConversationResponse(
                c.getId(), c.getParticipantIds(), c.getBuyerId(), c.getSellerId(),
                c.getGigId(), c.getOrderId(), c.getLastMessagePreview(),
                c.getLastMessageAt(), c.getUnreadCounts(), c.getCreatedAt()
        );
    }

    private ChatMessageResponse toMessageResponse(ChatMessage m) {
        return new ChatMessageResponse(
                m.getId(), m.getConversationId(), m.getSenderId(), m.getRecipientId(),
                m.getType(), m.getContent(), m.getAttachments(), m.getCustomOffer(),
                m.isRead(), m.getReadAt(), m.getCreatedAt()
        );
    }
}