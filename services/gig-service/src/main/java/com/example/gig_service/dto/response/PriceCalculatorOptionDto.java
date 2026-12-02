package com.example.gig_service.dto.response;

import com.example.gig_service.model.PriceCalculatorOption;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public class PriceCalculatorOptionDto {
    @NotBlank
    private String optionName;

    private MoneyDto extraPrice;

    @Min(0)
    private Integer additionalDays;

    public PriceCalculatorOptionDto() {
    }

    public static PriceCalculatorOptionDto fromModel(PriceCalculatorOption option) {
        if (option == null) {
            return null;
        }
        PriceCalculatorOptionDto dto = new PriceCalculatorOptionDto();
        dto.setOptionName(option.getOptionName());
        dto.setExtraPrice(MoneyDto.fromModel(option.getExtraPrice()));
        dto.setAdditionalDays(option.getAdditionalDays());
        return dto;
    }

    public PriceCalculatorOption toModel() {
        return new PriceCalculatorOption(
                optionName,
                extraPrice == null ? null : extraPrice.toModel(),
                additionalDays
        );
    }

    public String getOptionName() { return optionName; }
    public void setOptionName(String optionName) { this.optionName = optionName; }
    public MoneyDto getExtraPrice() { return extraPrice; }
    public void setExtraPrice(MoneyDto extraPrice) { this.extraPrice = extraPrice; }
    public Integer getAdditionalDays() { return additionalDays; }
    public void setAdditionalDays(Integer additionalDays) { this.additionalDays = additionalDays; }
}
