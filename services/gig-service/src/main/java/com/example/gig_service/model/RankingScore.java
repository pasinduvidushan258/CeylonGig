package com.example.gig_service.model;

import java.time.Instant;

public class RankingScore {
    private double score;
    private Instant lastCalculatedAt;

    public RankingScore() {
    }

    public RankingScore(double score, Instant lastCalculatedAt) {
        this.score = score;
        this.lastCalculatedAt = lastCalculatedAt;
    }

    public static RankingScore initial() {
        return new RankingScore(0.0, Instant.now());
    }

    public double getScore() {
        return score;
    }

    public void setScore(double score) {
        this.score = score;
    }

    public Instant getLastCalculatedAt() {
        return lastCalculatedAt;
    }

    public void setLastCalculatedAt(Instant lastCalculatedAt) {
        this.lastCalculatedAt = lastCalculatedAt;
    }
}
