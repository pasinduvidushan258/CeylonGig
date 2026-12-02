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
import java.util.UUID;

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
        gig.setSlug(createUniqueSlug(request.getTitle()));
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
    public GigResponse getGigBySlug(String slug) {
        return gigRepository.findBySlug(slug)
                .map(this::toResponse)
                .orElseThrow(() -> new GigNotFoundException("Gig not found with slug: " + slug));
    }

    @Override
    public List<GigResponse> getGigsByCategoryId(String categoryId) {
        return gigRepository.findByCategoryId(categoryId).stream().map(this::toResponse).toList();
    }

    @Override
    public List<GigResponse> getGigsBySubcategoryId(String subcategoryId) {
        return gigRepository.findBySubcategoryId(subcategoryId).stream().map(this::toResponse).toList();
    }

    @Override
    public List<GigResponse> getGigsByStatus(GigStatus status) {
        if (status == null) {
            throw new IllegalArgumentException("Gig status is required");
        }
        return gigRepository.findByStatus(status.name()).stream().map(this::toResponse).toList();
    }

    @Override
    public GigResponse updateGig(String gigId, String sellerId, UpdateGigRequest request) {
        Gig gig = findGig(gigId);
        checkOwner(gig, sellerId);

        if (request.getTitle() != null) {
            gig.setTitle(request.getTitle());
            String slug = createSlug(request.getTitle());
            if (!slug.equals(gig.getSlug()) && !gigRepository.existsBySlug(slug)) {
                gig.setSlug(slug);
            }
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
        if (sellerId == null || sellerId.isBlank()) {
            throw new UnauthorizedAccessException("Authentication is required");
        }
        if (!sellerId.equals(gig.getSellerId())) {
            throw new UnauthorizedAccessException("You cannot modify this gig");
        }
    }

    private String createSlug(String title) {
        return title.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
    }

    private String createUniqueSlug(String title) {
        String baseSlug = createSlug(title);
        if (baseSlug.isBlank()) {
            baseSlug = "gig";
        }
        String slug = baseSlug;
        int suffix = 1;
        while (gigRepository.existsBySlug(slug)) {
            slug = baseSlug + "-" + suffix++;
        }
        return slug;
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
