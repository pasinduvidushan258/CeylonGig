package com.example.gig_service.model;

import java.util.List;

public class PackageTier {
    private String packageName;
    private String description;
    private Money price;
    private Integer deliveryTimeDays;
    private Integer revisions;
    private List<String> features;
    private List<PriceCalculatorOption> calculatorOptions;

    public PackageTier() {
    }

    public PackageTier(
            String packageName,
            String description,
            Money price,
            Integer deliveryTimeDays,
            Integer revisions,
            List<String> features,
            List<PriceCalculatorOption> calculatorOptions
    ) {
        this.packageName = packageName;
        this.description = description;
        this.price = price;
        this.deliveryTimeDays = deliveryTimeDays;
        this.revisions = revisions;
        this.features = features;
        this.calculatorOptions = calculatorOptions;
    }

    public String getPackageName() {
        return packageName;
    }

    public void setPackageName(String packageName) {
        this.packageName = packageName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Money getPrice() {
        return price;
    }

    public void setPrice(Money price) {
        this.price = price;
    }

    public Integer getDeliveryTimeDays() {
        return deliveryTimeDays;
    }

    public void setDeliveryTimeDays(Integer deliveryTimeDays) {
        this.deliveryTimeDays = deliveryTimeDays;
    }

    public Integer getRevisions() {
        return revisions;
    }

    public void setRevisions(Integer revisions) {
        this.revisions = revisions;
    }

    public List<String> getFeatures() {
        return features;
    }

    public void setFeatures(List<String> features) {
        this.features = features;
    }

    public List<PriceCalculatorOption> getCalculatorOptions() {
        return calculatorOptions;
    }

    public void setCalculatorOptions(List<PriceCalculatorOption> calculatorOptions) {
        this.calculatorOptions = calculatorOptions;
    }
}
