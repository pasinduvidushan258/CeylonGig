package com.example.gig_service.service;

import com.example.gig_service.dto.request.CreateGigRequest;
import com.example.gig_service.dto.request.UpdateGigRequest;
import com.example.gig_service.dto.response.GigResponse;
import com.example.gig_service.model.GigStatus;

import java.util.List;

public interface GigService {
    GigResponse createGig(String sellerId, CreateGigRequest request);
    List<GigResponse> getAllGigs();
    GigResponse getGigById(String gigId);
    List<GigResponse> getGigsBySellerId(String sellerId);
    GigResponse getGigBySlug(String slug);
    List<GigResponse> getGigsByCategoryId(String categoryId);
    List<GigResponse> getGigsBySubcategoryId(String subcategoryId);
    List<GigResponse> getGigsByStatus(com.example.gig_service.model.GigStatus status);
    GigResponse updateGig(String gigId, String sellerId, UpdateGigRequest request);
    GigResponse updateGigStatus(String gigId, String sellerId, GigStatus status);
    void deleteGig(String gigId, String sellerId);
}
