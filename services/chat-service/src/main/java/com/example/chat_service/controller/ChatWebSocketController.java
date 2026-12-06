package com.example.chat_service.controller;

import com.example.chat_service.dto.request.SendMessageRequest;
import com.example.chat_service.exception.UnauthorizedException;
import com.example.chat_service.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
public class ChatWebSocketController {

    private final ChatService chatService;

    // Client sends STOMP message to /app/chat.send
    @MessageMapping("/chat.send")
    public void handleSendMessage(@Payload SendMessageRequest request, Principal principal) {
        if (principal == null) {
            throw new UnauthorizedException("WebSocket session is not authenticated");
        }
        chatService.sendMessage(principal.getName(), request);
    }
}