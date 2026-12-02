package com.example.gig_service.dto.request;

import com.example.gig_service.dto.response.PackageTierDto;
import jakarta.validation.Valid;

import java.util.List;
import java.util.Map;

public class UpdateGigRequest {
    private String title;
    private String description;
    private String categoryId;
    private String subcategoryId;
    private List<String> tags;
    @Valid
    private Map<String, PackageTierDto> packages;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getCategoryId() { return categoryId; }
    public void setCategoryId(String categoryId) { this.categoryId = categoryId; }
    public String getSubcategoryId() { return subcategoryId; }
    public void setSubcategoryId(String subcategoryId) { this.subcategoryId = subcategoryId; }
    public List<String> getTags() { return tags; }
    public void setTags(List<String> tags) { this.tags = tags; }
    public Map<String, PackageTierDto> getPackages() { return packages; }
    public void setPackages(Map<String, PackageTierDto> packages) { this.packages = packages; }
}
