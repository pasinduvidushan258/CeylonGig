package com.example.gig_service.model;

public class PriceCalculatorOption {
    private String optionName;
    private Money extraPrice;
    private Integer additionalDays;

    public PriceCalculatorOption() {
    }

    public PriceCalculatorOption(String optionName, Money extraPrice, Integer additionalDays) {
        this.optionName = optionName;
        this.extraPrice = extraPrice;
        this.additionalDays = additionalDays;
    }

    public String getOptionName() {
        return optionName;
    }

    public void setOptionName(String optionName) {
        this.optionName = optionName;
    }

    public Money getExtraPrice() {
        return extraPrice;
    }

    public void setExtraPrice(Money extraPrice) {
        this.extraPrice = extraPrice;
    }

    public Integer getAdditionalDays() {
        return additionalDays;
    }

    public void setAdditionalDays(Integer additionalDays) {
        this.additionalDays = additionalDays;
    }
}
