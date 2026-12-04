package com.example.order_service.model.vo;

import java.math.BigDecimal;

public record SelectedAddon(
    String addonId,
    String label,
    BigDecimal extraCost,
    int extraDays
) {}