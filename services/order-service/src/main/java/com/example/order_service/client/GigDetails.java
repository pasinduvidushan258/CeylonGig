package com.example.order_service.client;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.math.BigDecimal;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record GigDetails(
        String gigId,
        String title,
        String thumbnailUrl,
        String sellerId,
        BigDecimal basePrice,
        int deliveryDays,
        List<AddonInfo> addons
) {
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record AddonInfo(
            String id,
            String label,
            BigDecimal extraCost,
            int extraDays
    ) {}
}