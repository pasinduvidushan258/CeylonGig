package com.example.gig_service.dto.response;

import com.example.gig_service.model.PackageTier;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

import java.util.List;

public class PackageTierDto {
    @NotBlank
    private String packageName;

    private String description;
    private MoneyDto price;

    @Min(1)
    private Integer deliveryTimeDays;

    @Min(0)
    private Integer revisions;

    private List<String> features;

    @Valid
    private List<PriceCalculatorOptionDto> calculatorOptions;

    public PackageTierDto() {
    }

    public static PackageTierDto fromModel(PackageTier tier) {
        if (tier == null) {
            return null;
        }

        PackageTierDto dto = new PackageTierDto();
        dto.setPackageName(tier.getPackageName());
        dto.setDescription(tier.getDescription());
        dto.setPrice(MoneyDto.fromModel(tier.getPrice()));
        dto.setDeliveryTimeDays(tier.getDeliveryTimeDays());
        dto.setRevisions(tier.getRevisions());
        dto.setFeatures(tier.getFeatures());
        dto.setCalculatorOptions(tier.getCalculatorOptions() == null
                ? null
                : tier.getCalculatorOptions().stream()
                        .map(PriceCalculatorOptionDto::fromModel)
                        .toList());
        return dto;
    }

    public PackageTier toModel() {
        return new PackageTier(
                packageName,
                description,
                price == null ? null : price.toModel(),
                deliveryTimeDays,
                revisions,
                features,
                calculatorOptions == null
                        ? null
                        : calculatorOptions.stream()
                                .map(PriceCalculatorOptionDto::toModel)
                                .toList()
        );
    }

    public String getPackageName() { return packageName; }
    public void setPackageName(String packageName) { this.packageName = packageName; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public MoneyDto getPrice() { return price; }
    public void setPrice(MoneyDto price) { this.price = price; }
    public Integer getDeliveryTimeDays() { return deliveryTimeDays; }
    public void setDeliveryTimeDays(Integer deliveryTimeDays) { this.deliveryTimeDays = deliveryTimeDays; }
    public Integer getRevisions() { return revisions; }
    public void setRevisions(Integer revisions) { this.revisions = revisions; }
    public List<String> getFeatures() { return features; }
    public void setFeatures(List<String> features) { this.features = features; }
    public List<PriceCalculatorOptionDto> getCalculatorOptions() { return calculatorOptions; }
    public void setCalculatorOptions(List<PriceCalculatorOptionDto> calculatorOptions) { this.calculatorOptions = calculatorOptions; }
}
