package com.example.gig_service.service.impl;

import com.example.gig_service.dto.request.CreateGigRequest;
import com.example.gig_service.dto.request.UpdateGigRequest;
import com.example.gig_service.dto.response.GigResponse;
import com.example.gig_service.dto.response.PackageTierDto;
import com.example.gig_service.exception.GigNotFoundException;
import com.example.gig_service.exception.UnauthorizedAccessException;
import com.example.gig_service.model.Gig;
import com.example.gig_service.model.GigStatus;
import com.example.gig_service.model.PackageTier;
import com.example.gig_service.repository.GigRepository;
import com.example.gig_service.service.GigService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class GigServiceImpl implements GigService {

    private final GigRepository gigRepository;

    @Override
    public GigResponse createGig(String sellerId, CreateGigRequest request) {
        if (sellerId == null || sellerId.isBlank()) {
            throw new IllegalArgumentException("Seller id is required");
        }

        Gig gig = new Gig();
        gig.setSellerId(sellerId);
        gig.setTitle(request.getTitle());
        gig.setSlug(createSlug(request.getTitle()));
        gig.setDescription(request.getDescription());
        gig.setCategoryId(request.getCategoryId());
        gig.setSubcategoryId(request.getSubcategoryId());
        gig.setTags(request.getTags());
        gig.setPackages(toPackageModels(request.getPackages()));
        gig.setStatus(GigStatus.DRAFT.name());

        return toResponse(gigRepository.save(gig));
    }

    @Override
    public List<GigResponse> getAllGigs() {
        return gigRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Override
    public GigResponse getGigById(String gigId) {
        return toResponse(findGig(gigId));
    }

    @Override
    public List<GigResponse> getGigsBySellerId(String sellerId) {
        return gigRepository.findBySellerId(sellerId).stream().map(this::toResponse).toList();
    }

    @Override
    public GigResponse updateGig(String gigId, String sellerId, UpdateGigRequest request) {
        Gig gig = findGig(gigId);
        checkOwner(gig, sellerId);

        if (request.getTitle() != null) {
            gig.setTitle(request.getTitle());
            gig.setSlug(createSlug(request.getTitle()));
        }
        if (request.getDescription() != null) gig.setDescription(request.getDescription());
        if (request.getCategoryId() != null) gig.setCategoryId(request.getCategoryId());
        if (request.getSubcategoryId() != null) gig.setSubcategoryId(request.getSubcategoryId());
        if (request.getTags() != null) gig.setTags(request.getTags());
        if (request.getPackages() != null) gig.setPackages(toPackageModels(request.getPackages()));
        gig.setUpdatedAt(Instant.now());

        return toResponse(gigRepository.save(gig));
    }

    @Override
    public GigResponse updateGigStatus(String gigId, String sellerId, GigStatus status) {
        Gig gig = findGig(gigId);
        checkOwner(gig, sellerId);
        gig.setStatus(status.name());
        gig.setUpdatedAt(Instant.now());
        return toResponse(gigRepository.save(gig));
    }

    @Override
    public void deleteGig(String gigId, String sellerId) {
        Gig gig = findGig(gigId);
        checkOwner(gig, sellerId);
        gigRepository.delete(gig);
    }

    private Gig findGig(String gigId) {
        return gigRepository.findById(gigId)
                .orElseThrow(() -> new GigNotFoundException("Gig not found: " + gigId));
    }

    private void checkOwner(Gig gig, String sellerId) {
        if (sellerId != null && !sellerId.isBlank() && !gig.getSellerId().equals(sellerId)) {
            throw new UnauthorizedAccessException("You cannot modify this gig");
        }
    }

    private String createSlug(String title) {
        return title.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
    }

    private GigResponse toResponse(Gig gig) {
        GigResponse response = new GigResponse();
        response.setId(gig.getId());
        response.setSellerId(gig.getSellerId());
        response.setTitle(gig.getTitle());
        response.setSlug(gig.getSlug());
        response.setDescription(gig.getDescription());
        response.setCategoryId(gig.getCategoryId());
        response.setSubcategoryId(gig.getSubcategoryId());
        response.setTags(gig.getTags());
        response.setStatus(gig.getStatus());
        response.setPackages(gig.getPackages() == null
                ? null
                : gig.getPackages().entrySet().stream()
                        .collect(java.util.stream.Collectors.toMap(
                                Map.Entry::getKey,
                                entry -> PackageTierDto.fromModel(entry.getValue())
                        )));
        response.setMetrics(gig.getMetrics());
        response.setRankingScore(gig.getRankingScore());
        response.setCreatedAt(gig.getCreatedAt());
        response.setUpdatedAt(gig.getUpdatedAt());
        return response;
    }

    private Map<String, PackageTier> toPackageModels(Map<String, PackageTierDto> packages) {
        if (packages == null) {
            return null;
        }
        return packages.entrySet().stream()
                .collect(java.util.stream.Collectors.toMap(
                        Map.Entry::getKey,
                        entry -> entry.getValue() == null ? null : entry.getValue().toModel()
                ));
    }
}
