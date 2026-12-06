package com.example.chat_service.controller;

import com.example.chat_service.dto.request.SendCustomOfferRequest;
import com.example.chat_service.dto.request.SendMessageRequest;
import com.example.chat_service.dto.request.StartConversationRequest;
import com.example.chat_service.dto.response.ApiResponse;
import com.example.chat_service.dto.response.ChatMessageResponse;
import com.example.chat_service.dto.response.ConversationResponse;
import com.example.chat_service.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/chats")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @PostMapping("/conversations")
    public ResponseEntity<ApiResponse<ConversationResponse>> startConversation(
            Authentication authentication,
            @Valid @RequestBody StartConversationRequest request
    ) {
        ConversationResponse conv = chatService.startOrGetConversation(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Conversation ready", conv));
    }

    @GetMapping("/conversations")
    public ResponseEntity<ApiResponse<List<ConversationResponse>>> getMyConversations(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Conversations fetched",
                chatService.getUserConversations(authentication.getName())
        ));
    }

    @GetMapping("/conversations/{conversationId}/messages")
    public ResponseEntity<ApiResponse<Page<ChatMessageResponse>>> getMessages(
            Authentication authentication,
            @PathVariable String conversationId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Messages fetched",
                chatService.getMessages(authentication.getName(), conversationId, PageRequest.of(page, size))
        ));
    }

    @PostMapping("/messages")
    public ResponseEntity<ApiResponse<ChatMessageResponse>> sendMessage(
            Authentication authentication,
            @Valid @RequestBody SendMessageRequest request
    ) {
        ChatMessageResponse msg = chatService.sendMessage(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Message sent", msg));
    }

    @PatchMapping("/conversations/{conversationId}/read")
    public ResponseEntity<ApiResponse<Void>> markAsRead(
            Authentication authentication,
            @PathVariable String conversationId
    ) {
        chatService.markConversationRead(authentication.getName(), conversationId);
        return ResponseEntity.ok(ApiResponse.ok("Conversation marked as read", null));
    }

    @PostMapping("/custom-offers")
    public ResponseEntity<ApiResponse<ChatMessageResponse>> sendCustomOffer(
            Authentication authentication,
            @Valid @RequestBody SendCustomOfferRequest request
    ) {
        ChatMessageResponse msg = chatService.sendCustomOffer(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Custom offer sent", msg));
    }

    @PostMapping("/custom-offers/{offerId}/accept")
    public ResponseEntity<ApiResponse<ChatMessageResponse>> acceptCustomOffer(
            Authentication authentication,
            @PathVariable String offerId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Custom offer accepted",
                chatService.acceptCustomOffer(authentication.getName(), offerId)
        ));
    }

    @PostMapping("/custom-offers/{offerId}/decline")
    public ResponseEntity<ApiResponse<ChatMessageResponse>> declineCustomOffer(
            Authentication authentication,
            @PathVariable String offerId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Custom offer declined",
                chatService.declineCustomOffer(authentication.getName(), offerId)
        ));
    }
}
