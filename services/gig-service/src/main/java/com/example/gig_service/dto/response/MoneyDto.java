package com.example.gig_service.dto.response;

import com.example.gig_service.model.Money;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class MoneyDto {
    @NotNull
    @DecimalMin(value = "0.0", inclusive = true)
    private BigDecimal amount;

    @NotBlank
    private String currency;

    public MoneyDto() {
    }

    public static MoneyDto fromModel(Money money) {
        if (money == null) {
            return null;
        }
        MoneyDto dto = new MoneyDto();
        dto.setAmount(money.getAmount());
        dto.setCurrency(money.getCurrency());
        return dto;
    }

    public Money toModel() {
        return new Money(amount, currency);
    }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
}
