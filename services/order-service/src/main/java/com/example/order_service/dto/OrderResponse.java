package com.example.order_service.dto;

import com.example.order_service.model.Order;
import com.example.order_service.model.OrderStatus;
import com.example.order_service.model.vo.SelectedAddon;
import com.example.order_service.security.CurrentUser;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        String orderId,
        String gigId,
        String gigTitle,
        String gigThumbnailUrl,
        String buyerId,
        String sellerId,
        OrderStatus status,
        String requirements,
        BigDecimal basePrice,
        BigDecimal finalPrice,
        String currency,
        List<SelectedAddon> addons,
        Instant createdAt,
        Instant deadlineAt,
        Instant deliveredAt,
        Instant completedAt,
        List<DeliverableView> deliverables,
        int revisionCount,
        Instant blindReviewExpiresAt
) {
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record DeliverableView(
            String previewUrl,
            String originalFileUrl,
            String message,
            Instant submittedAt
    ) {}

    public static OrderResponse from(Order o, CurrentUser viewer) {

        boolean canSeeOriginal =
                o.getStatus() == OrderStatus.COMPLETED
                || viewer.isSeller()
                || viewer.isAdmin();

        List<DeliverableView> files = o.getDeliverables().stream()
                .map(d -> new DeliverableView(
                        d.previewUrl(),
                        canSeeOriginal ? d.originalFileUrl() : null,
                        d.message(),
                        d.submittedAt()
                ))
                .toList();

        return new OrderResponse(
                o.getId(),
                o.getGig().gigId(),
                o.getGig().title(),
                o.getGig().thumbnailUrl(),
                o.getBuyerId(),
                o.getSellerId(),
                o.getStatus(),
                o.getRequirements(),
                o.getBasePrice().amount(),
                o.getFinalPrice().amount(),
                o.getFinalPrice().currency(),
                o.getAddons(),
                o.getTimeline().createdAt(),
                o.getTimeline().deadlineAt(),
                o.getTimeline().deliveredAt(),
                o.getTimeline().completedAt(),
                files,
                o.getRevisions().size(),
                o.getBlindReviewExpiresAt()
        );
    }
}