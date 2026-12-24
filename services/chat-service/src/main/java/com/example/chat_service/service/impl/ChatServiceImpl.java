package com.example.chat_service.service.impl;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.example.chat_service.dto.response.ChatAttachmentDownload;
import com.example.chat_service.dto.request.SendCustomOfferRequest;
import com.example.chat_service.dto.request.SendMessageRequest;
import com.example.chat_service.dto.request.StartConversationRequest;
import com.example.chat_service.dto.response.ChatMessageResponse;
import com.example.chat_service.dto.response.ConversationResponse;
import com.example.chat_service.client.IdentityServiceClient;
import com.example.chat_service.event.producer.ChatEventProducer;
import com.example.chat_service.exception.AttachmentStorageException;
import com.example.chat_service.exception.BadRequestException;
import com.example.chat_service.exception.ResourceNotFoundException;
import com.example.chat_service.exception.UnauthorizedException;
import com.example.chat_service.model.AttachmentUrl;
import com.example.chat_service.model.ChatAttachment;
import com.example.chat_service.model.ChatMessage;
import com.example.chat_service.model.Conversation;
import com.example.chat_service.model.CustomOfferCard;
import com.example.chat_service.model.enums.CustomOfferStatus;
import com.example.chat_service.model.enums.MessageType;
import com.example.chat_service.model.enums.NotificationType;
import com.example.chat_service.repository.ChatAttachmentRepository;
import com.example.chat_service.repository.ChatMessageRepository;
import com.example.chat_service.repository.ConversationRepository;
import com.example.chat_service.service.ChatService;
import com.example.chat_service.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class ChatServiceImpl implements ChatService {

    private static final long MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024;
    private static final HttpClient HTTP_CLIENT = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();

    private final ConversationRepository conversationRepository;
    private final IdentityServiceClient identityServiceClient;
    private final ChatAttachmentRepository attachmentRepository;
    private final ChatMessageRepository messageRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final NotificationService notificationService;
    private final ChatEventProducer chatEventProducer;
    private final Cloudinary cloudinary;

    @Value("${cloudinary.cloud-name:}")
    private String cloudName;

    @Value("${cloudinary.api-key:}")
    private String cloudApiKey;

    @Value("${cloudinary.api-secret:}")
    private String cloudApiSecret;

    @Override
    public ConversationResponse startOrGetConversation(String currentUserId, StartConversationRequest request) {
        if (currentUserId.equals(request.recipientId())) {
            throw new BadRequestException("Cannot start a conversation with yourself");
        }

        String buyerId = currentUserId;
        String sellerId = request.recipientId();
        Conversation existingConversation = conversationRepository
                .findByBuyerIdAndSellerIdAndGigId(buyerId, sellerId, request.gigId())
                .or(() -> conversationRepository
                        .findByBuyerIdAndSellerIdAndGigId(sellerId, buyerId, request.gigId()))
                .orElse(null);
        if (existingConversation != null) {
            return toConversationResponse(existingConversation);
        }
        if (!identityServiceClient.hasSellerRole(sellerId)) {
            throw new BadRequestException("Recipient must have the SELLER role");
        }

        Conversation conversation = conversationRepository.save(Conversation.builder()
                .participantIds(List.of(buyerId, sellerId))
                .buyerId(buyerId)
                .sellerId(sellerId)
                .gigId(request.gigId())
                .orderId(request.orderId())
                .unreadCounts(new HashMap<>())
                .build());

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
        List<AttachmentUrl> requestedAttachments = request.attachments() != null
                ? request.attachments() : List.of();
        if (type == MessageType.TEXT && (request.content() == null || request.content().isBlank())
                && !requestedAttachments.isEmpty()) {
            type = MessageType.ATTACHMENT;
        }
        if (type == MessageType.TEXT && (request.content() == null || request.content().isBlank())
                || type == MessageType.ATTACHMENT && requestedAttachments.isEmpty()) {
            throw new BadRequestException("Message content cannot be blank");
        }
        if (!requestedAttachments.isEmpty()
                && type != MessageType.TEXT && type != MessageType.ATTACHMENT) {
            throw new BadRequestException("Attachments can only be sent with regular messages");
        }

        List<ChatAttachment> uploadedAttachments = resolveUploadedAttachments(
                senderId, conversation.getId(), requestedAttachments);
        List<AttachmentUrl> attachments = uploadedAttachments.stream()
                .map(this::toAttachmentUrl)
                .toList();
        ChatMessage message = messageRepository.save(ChatMessage.builder()
                .conversationId(conversation.getId())
                .senderId(senderId)
                .recipientId(recipientId)
                .type(type)
                .content(request.content())
                .attachments(attachments)
                .build());

        uploadedAttachments.forEach(attachment -> attachment.setMessageId(message.getId()));
        if (!uploadedAttachments.isEmpty()) {
            attachmentRepository.saveAll(uploadedAttachments);
        }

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
    public AttachmentUrl uploadAttachment(String uploaderId, String conversationId, MultipartFile file) {
        Conversation conversation = getAuthorizedConversation(uploaderId, conversationId);
        ValidatedAttachment validated = validateAttachment(file);
        ensureCloudinaryConfigured();

        String attachmentId = UUID.randomUUID().toString();
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> uploadResult = cloudinary.uploader().upload(
                    validated.content(),
                    ObjectUtils.asMap(
                            "folder", "ceylongig/chat",
                            "public_id", attachmentId,
                            "overwrite", false,
                            "resource_type", "raw",
                            "type", "authenticated"
                    )
            );
            String publicId = (String) uploadResult.get("public_id");
            if (publicId == null || publicId.isBlank()) {
                throw new AttachmentStorageException("File storage did not return an attachment reference");
            }

            ChatAttachment attachment = attachmentRepository.save(ChatAttachment.builder()
                    .id(attachmentId)
                    .conversationId(conversation.getId())
                    .uploaderId(uploaderId)
                    .cloudinaryPublicId(publicId)
                    .fileName(validated.fileName())
                    .mimeType(validated.mimeType())
                    .sizeBytes(validated.content().length)
                    .build());
            return toAttachmentUrl(attachment);
        } catch (IOException ex) {
            log.error("Chat attachment upload failed for conversation {}", conversationId, ex);
            throw new AttachmentStorageException("Unable to upload the file. Please try again.", ex);
        }
    }

    @Override
    public ChatAttachmentDownload downloadAttachment(String userId, String attachmentId) {
        ChatAttachment attachment = attachmentRepository.findById(attachmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Attachment not found"));
        getAuthorizedConversation(userId, attachment.getConversationId());
        ensureCloudinaryConfigured();

        String signedUrl = cloudinary.url()
                .secure(true)
                .resourceType("raw")
                .type("authenticated")
                .signed(true)
                .generate(attachment.getCloudinaryPublicId());

        HttpRequest request = HttpRequest.newBuilder(URI.create(signedUrl))
                .timeout(Duration.ofSeconds(30))
                .GET()
                .build();
        try {
            HttpResponse<byte[]> response = HTTP_CLIENT.send(request, HttpResponse.BodyHandlers.ofByteArray());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("File storage returned HTTP {} while downloading attachment {}", response.statusCode(),
                        attachmentId);
                throw new AttachmentStorageException("Unable to download the file. Please try again.");
            }
            if (response.body().length > MAX_ATTACHMENT_SIZE_BYTES) {
                throw new AttachmentStorageException("Stored file exceeds the permitted size");
            }
            return new ChatAttachmentDownload(response.body(), attachment.getFileName(), attachment.getMimeType());
        } catch (IOException ex) {
            log.error("Chat attachment download failed for attachment {}", attachmentId, ex);
            throw new AttachmentStorageException("Unable to download the file. Please try again.", ex);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new AttachmentStorageException("File download was interrupted. Please try again.", ex);
        }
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

    private List<ChatAttachment> resolveUploadedAttachments(
            String senderId,
            String conversationId,
            List<AttachmentUrl> requestedAttachments
    ) {
        List<ChatAttachment> resolved = new ArrayList<>();
        Set<String> seenIds = new HashSet<>();
        for (AttachmentUrl requested : requestedAttachments) {
            if (requested == null || requested.getId() == null || !seenIds.add(requested.getId())) {
                throw new BadRequestException("Each attachment must be a unique uploaded file");
            }
            ChatAttachment stored = attachmentRepository.findById(requested.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Uploaded attachment not found"));
            if (!senderId.equals(stored.getUploaderId())
                    || !conversationId.equals(stored.getConversationId())) {
                throw new UnauthorizedException("You cannot attach this file to the conversation");
            }
            if (stored.getMessageId() != null) {
                throw new BadRequestException("This file has already been sent");
            }
            resolved.add(stored);
        }
        return resolved;
    }

    private ValidatedAttachment validateAttachment(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Choose a file to upload");
        }
        if (file.getSize() > MAX_ATTACHMENT_SIZE_BYTES) {
            throw new BadRequestException("Files must be 10 MB or smaller");
        }

        String originalName = file.getOriginalFilename();
        if (originalName == null || originalName.isBlank()) {
            throw new BadRequestException("File name is required");
        }
        String normalizedName = originalName.replace('\\', '/');
        String fileName = normalizedName.substring(normalizedName.lastIndexOf('/') + 1);
        if (fileName.isBlank() || fileName.length() > 255 || fileName.contains("\r") || fileName.contains("\n")) {
            throw new BadRequestException("Invalid file name");
        }

        int extensionSeparator = fileName.lastIndexOf('.');
        if (extensionSeparator < 0) {
            throw new BadRequestException("This file type is not supported");
        }
        String extension = fileName.substring(extensionSeparator + 1).toLowerCase(Locale.ROOT);
        String mimeType = switch (extension) {
            case "pdf" -> "application/pdf";
            case "doc" -> "application/msword";
            case "docx" -> "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            case "jpg", "jpeg" -> "image/jpeg";
            case "png" -> "image/png";
            case "zip" -> "application/zip";
            default -> throw new BadRequestException("This file type is not supported");
        };

        try {
            byte[] content = file.getBytes();
            if (!hasValidSignature(extension, content)) {
                throw new BadRequestException("The selected file does not match its file type");
            }
            return new ValidatedAttachment(fileName, mimeType, content);
        } catch (IOException ex) {
            throw new BadRequestException("Unable to read the selected file");
        }
    }

    private boolean hasValidSignature(String extension, byte[] content) {
        return switch (extension) {
            case "pdf" -> startsWith(content, new byte[] { '%', 'P', 'D', 'F', '-' });
            case "jpg", "jpeg" -> content.length >= 3
                    && (content[0] & 0xFF) == 0xFF
                    && (content[1] & 0xFF) == 0xD8
                    && (content[2] & 0xFF) == 0xFF;
            case "png" -> startsWith(content,
                    new byte[] { (byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A });
            case "doc" -> startsWith(content,
                    new byte[] { (byte) 0xD0, (byte) 0xCF, 0x11, (byte) 0xE0, (byte) 0xA1, (byte) 0xB1, 0x1A, (byte) 0xE1 });
            case "docx", "zip" -> content.length >= 4
                    && content[0] == 'P' && content[1] == 'K'
                    && ((content[2] == 3 && content[3] == 4)
                    || (content[2] == 5 && content[3] == 6)
                    || (content[2] == 7 && content[3] == 8));
            default -> false;
        };
    }

    private boolean startsWith(byte[] content, byte[] signature) {
        if (content.length < signature.length) {
            return false;
        }
        for (int i = 0; i < signature.length; i++) {
            if (content[i] != signature[i]) {
                return false;
            }
        }
        return true;
    }

    private void ensureCloudinaryConfigured() {
        if (cloudName.isBlank() || cloudApiKey.isBlank() || cloudApiSecret.isBlank()) {
            throw new AttachmentStorageException("Chat file storage is not configured");
        }
    }

    private AttachmentUrl toAttachmentUrl(ChatAttachment attachment) {
        return AttachmentUrl.builder()
                .id(attachment.getId())
                .url("/api/v1/chats/attachments/" + attachment.getId() + "/download")
                .fileName(attachment.getFileName())
                .mimeType(attachment.getMimeType())
                .sizeBytes(attachment.getSizeBytes())
                .build();
    }

    private record ValidatedAttachment(String fileName, String mimeType, byte[] content) {}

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