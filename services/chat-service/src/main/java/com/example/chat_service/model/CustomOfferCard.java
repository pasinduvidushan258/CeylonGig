package com.example.chat_service.model;

import com.example.chat_service.model.enums.CustomOfferStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomOfferCard {
    private String offerId;
    private String gigId;
    private String gigTitle;
    private String sellerId;
    private String buyerId;
    private String description;
    private BigDecimal price;
    private String currency;
    private int deliveryDays;
    private int revisions;
    @Builder.Default
    private CustomOfferStatus status = CustomOfferStatus.PENDING;
    private Instant expiresAt;
}
