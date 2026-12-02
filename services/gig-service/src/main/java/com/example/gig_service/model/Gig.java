package com.example.gig_service.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Document(collection = "gigs")
public class Gig {
    @Id
    private String id;
    private String sellerId;
    private String title;
    private String slug;
    private String description;
    private String categoryId;
    private String subcategoryId;
    private List<String> tags;
    private String status; // DRAFT, PUBLISHED, PAUSED, ARCHIVED

    private Map<String, PackageTier> packages;
    private GigMetrics metrics;
    private RankingScore rankingScore;

    private Instant createdAt;
    private Instant updatedAt;

    public Gig() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
        this.metrics = GigMetrics.empty();
        this.rankingScore = RankingScore.initial();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getSellerId() { return sellerId; }
    public void setSellerId(String sellerId) { this.sellerId = sellerId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getCategoryId() { return categoryId; }
    public void setCategoryId(String categoryId) { this.categoryId = categoryId; }
    public String getSubcategoryId() { return subcategoryId; }
    public void setSubcategoryId(String subcategoryId) { this.subcategoryId = subcategoryId; }
    public List<String> getTags() { return tags; }
    public void setTags(List<String> tags) { this.tags = tags; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Map<String, PackageTier> getPackages() { return packages; }
    public void setPackages(Map<String, PackageTier> packages) { this.packages = packages; }
    public GigMetrics getMetrics() { return metrics; }
    public void setMetrics(GigMetrics metrics) { this.metrics = metrics; }
    public RankingScore getRankingScore() { return rankingScore; }
    public void setRankingScore(RankingScore rankingScore) { this.rankingScore = rankingScore; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
