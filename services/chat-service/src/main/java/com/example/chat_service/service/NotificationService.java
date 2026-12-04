package com.example.chat_service.service;

import com.example.chat_service.dto.response.NotificationResponse;
import com.example.chat_service.model.enums.NotificationType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface NotificationService {
    NotificationResponse createAndPush(String userId, NotificationType type, String title, String message, String referenceId);
    Page<NotificationResponse> getUserNotifications(String userId, Pageable pageable);
    long getUnreadCount(String userId);
    void markAsRead(String userId, String notificationId);
    void markAllAsRead(String userId);
}