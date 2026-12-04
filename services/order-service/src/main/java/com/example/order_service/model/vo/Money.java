package com.example.order_service.model.vo;

import java.math.BigDecimal;

public record Money(BigDecimal amount, String currency) {

    public static Money lkr(BigDecimal amount) {
        return new Money(amount, "LKR");
    }

    public Money add(Money other) {
        return new Money(amount.add(other.amount), currency);
    }
}
