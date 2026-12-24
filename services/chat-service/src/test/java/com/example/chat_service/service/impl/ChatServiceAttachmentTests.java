package com.example.chat_service.service.impl;

import com.cloudinary.Cloudinary;
import com.example.chat_service.event.producer.ChatEventProducer;
import com.example.chat_service.exception.BadRequestException;
import com.example.chat_service.exception.UnauthorizedException;
import com.example.chat_service.client.IdentityServiceClient;
import com.example.chat_service.model.AttachmentUrl;
import com.example.chat_service.model.ChatAttachment;
import com.example.chat_service.model.ChatMessage;
import com.example.chat_service.model.Conversation;
import com.example.chat_service.model.enums.MessageType;
import com.example.chat_service.repository.ChatAttachmentRepository;
import com.example.chat_service.repository.ChatMessageRepository;
import com.example.chat_service.repository.ConversationRepository;
import com.example.chat_service.service.NotificationService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.mock.web.MockMultipartFile;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ChatServiceAttachmentTests {

    @Mock
    private ConversationRepository conversationRepository;
    @Mock
    private IdentityServiceClient identityServiceClient;
    @Mock
    private ChatAttachmentRepository attachmentRepository;
    @Mock
    private ChatMessageRepository messageRepository;
    @Mock
    private SimpMessagingTemplate messagingTemplate;
    @Mock
    private NotificationService notificationService;
    @Mock
    private ChatEventProducer chatEventProducer;
    @Mock
    private Cloudinary cloudinary;

    @InjectMocks
    private ChatServiceImpl chatService;

    @Test
    void attachmentOnlyMessageUsesAttachmentTypeAndPersistsOwnedFile() {
        Conversation conversation = conversation();
        ChatAttachment attachment = ChatAttachment.builder()
                .id("attachment-1")
                .conversationId("conversation-1")
                .uploaderId("user-1")
                .fileName("brief.pdf")
                .mimeType("application/pdf")
                .sizeBytes(128L)
                .build();
        when(conversationRepository.findById("conversation-1")).thenReturn(Optional.of(conversation));
        when(attachmentRepository.findById("attachment-1")).thenReturn(Optional.of(attachment));
        when(messageRepository.save(any(ChatMessage.class))).thenAnswer(invocation -> {
            ChatMessage message = invocation.getArgument(0);
            message.setId("message-1");
            return message;
        });
        when(conversationRepository.save(any(Conversation.class))).thenAnswer(invocation -> invocation.getArgument(0));

        var response = chatService.sendMessage(
                "user-1",
                new com.example.chat_service.dto.request.SendMessageRequest(
                        "conversation-1",
                        MessageType.TEXT,
                        null,
                        List.of(AttachmentUrl.builder().id("attachment-1").build())
                )
        );

        assertEquals(MessageType.ATTACHMENT, response.type());
        assertEquals("brief.pdf", response.attachments().getFirst().getFileName());
        assertEquals("[Attachment]", conversation.getLastMessagePreview());
        assertEquals("message-1", attachment.getMessageId());
        verify(attachmentRepository).saveAll(List.of(attachment));
    }

    @Test
    void uploadedFileCannotBeAttachedByAnotherUser() {
        ChatAttachment attachment = ChatAttachment.builder()
                .id("attachment-1")
                .conversationId("conversation-1")
                .uploaderId("other-user")
                .fileName("brief.pdf")
                .mimeType("application/pdf")
                .sizeBytes(128L)
                .build();
        when(conversationRepository.findById("conversation-1")).thenReturn(Optional.of(conversation()));
        when(attachmentRepository.findById("attachment-1")).thenReturn(Optional.of(attachment));

        assertThrows(UnauthorizedException.class, () -> chatService.sendMessage(
                "user-1",
                new com.example.chat_service.dto.request.SendMessageRequest(
                        "conversation-1",
                        MessageType.ATTACHMENT,
                        null,
                        List.of(AttachmentUrl.builder().id("attachment-1").build())
                )
        ));
        verify(messageRepository, never()).save(any(ChatMessage.class));
    }

    @Test
    void uploadRejectsUnsupportedExtensionsBeforeReadingFileContent() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "../../payload.exe", "application/octet-stream", new byte[] { 1, 2, 3 });
        when(conversationRepository.findById("conversation-1")).thenReturn(Optional.of(conversation()));

        assertThrows(BadRequestException.class, () -> chatService.uploadAttachment(
                "user-1", "conversation-1", file));
        verify(attachmentRepository, never()).save(any(ChatAttachment.class));
    }

    @Test
    void uploadRejectsFileWhoseSignatureDoesNotMatchItsExtension() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "not-a-pdf.pdf", "application/pdf", new byte[] { 1, 2, 3 });
        when(conversationRepository.findById("conversation-1")).thenReturn(Optional.of(conversation()));

        assertThrows(BadRequestException.class, () -> chatService.uploadAttachment(
                "user-1", "conversation-1", file));
        verify(attachmentRepository, never()).save(any(ChatAttachment.class));
    }

    private Conversation conversation() {
        return Conversation.builder()
                .id("conversation-1")
                .participantIds(List.of("user-1", "user-2"))
                .buyerId("user-1")
                .sellerId("user-2")
                .unreadCounts(new java.util.HashMap<>(Map.of("user-1", 0, "user-2", 0)))
                .build();
    }
}
