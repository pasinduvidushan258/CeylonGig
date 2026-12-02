package com.example.gig_service.model;

public class GigMetrics {
    private long totalImpressions;
    private long totalOrdersCompleted;
    private double averageRating;
    private int totalReviews;

    public GigMetrics() {
    }

    public GigMetrics(
            long totalImpressions,
            long totalOrdersCompleted,
            double averageRating,
            int totalReviews
    ) {
        this.totalImpressions = totalImpressions;
        this.totalOrdersCompleted = totalOrdersCompleted;
        this.averageRating = averageRating;
        this.totalReviews = totalReviews;
    }

    public static GigMetrics empty() {
        return new GigMetrics(0, 0, 0.0, 0);
    }

    public long getTotalImpressions() {
        return totalImpressions;
    }

    public void setTotalImpressions(long totalImpressions) {
        this.totalImpressions = totalImpressions;
    }

    public long getTotalOrdersCompleted() {
        return totalOrdersCompleted;
    }

    public void setTotalOrdersCompleted(long totalOrdersCompleted) {
        this.totalOrdersCompleted = totalOrdersCompleted;
    }

    public double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(double averageRating) {
        this.averageRating = averageRating;
    }

    public int getTotalReviews() {
        return totalReviews;
    }

    public void setTotalReviews(int totalReviews) {
        this.totalReviews = totalReviews;
    }
}
