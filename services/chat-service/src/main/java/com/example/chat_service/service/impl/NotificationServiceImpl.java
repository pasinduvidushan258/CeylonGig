package com.example.chat_service.service.impl;

import com.example.chat_service.dto.response.NotificationResponse;
import com.example.chat_service.exception.ResourceNotFoundException;
import com.example.chat_service.exception.UnauthorizedException;
import com.example.chat_service.model.Notification;
import com.example.chat_service.model.enums.NotificationType;
import com.example.chat_service.repository.NotificationRepository;
import com.example.chat_service.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    public NotificationResponse createAndPush(String userId, NotificationType type, String title, String message, String referenceId) {
        Notification saved = notificationRepository.save(Notification.builder()
                .userId(userId)
                .type(type)
                .title(title)
                .message(message)
                .referenceId(referenceId)
                .build());

        NotificationResponse response = toResponse(saved);
        // Push live notification to user's private STOMP queue: /user/queue/notifications
        messagingTemplate.convertAndSendToUser(userId, "/queue/notifications", response);
        return response;
    }

    @Override
    public Page<NotificationResponse> getUserNotifications(String userId, Pageable pageable) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(this::toResponse);
    }

    @Override
    public long getUnreadCount(String userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Override
    public void markAsRead(String userId, String notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (!notification.getUserId().equals(userId)) {
            throw new UnauthorizedException("Cannot access another user's notification");
        }
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Override
    public void markAllAsRead(String userId) {
        List<Notification> unread = notificationRepository.findByUserIdAndReadFalse(userId);
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }

    private NotificationResponse toResponse(Notification n) {
        return new NotificationResponse(
                n.getId(), n.getUserId(), n.getType(), n.getTitle(),
                n.getMessage(), n.getReferenceId(), n.isRead(), n.getCreatedAt()
        );
    }
}