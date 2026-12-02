package com.example.gig_service.controller;

import com.example.gig_service.dto.request.CreateGigRequest;
import com.example.gig_service.dto.request.UpdateGigRequest;
import com.example.gig_service.dto.response.GigResponse;
import com.example.gig_service.model.GigStatus;
import com.example.gig_service.service.GigService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/gigs")
@RequiredArgsConstructor
public class GigController {

    private final GigService gigService;

    @PostMapping
    public ResponseEntity<GigResponse> createGig(
            Authentication authentication,
            @Valid @RequestBody CreateGigRequest request
    ) {
        String sellerId = authentication == null ? null : authentication.getName();
        return ResponseEntity.status(HttpStatus.CREATED).body(gigService.createGig(sellerId, request));
    }

    @GetMapping
    public ResponseEntity<List<GigResponse>> getAllGigs() {
        return ResponseEntity.ok(gigService.getAllGigs());
    }

    @GetMapping("/{gigId}")
    public ResponseEntity<GigResponse> getGig(@PathVariable String gigId) {
        return ResponseEntity.ok(gigService.getGigById(gigId));
    }

    @GetMapping("/seller/{sellerId}")
    public ResponseEntity<List<GigResponse>> getSellerGigs(@PathVariable String sellerId) {
        return ResponseEntity.ok(gigService.getGigsBySellerId(sellerId));
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<GigResponse>> getCategoryGigs(@PathVariable String categoryId) {
        return ResponseEntity.ok(gigService.getGigsByCategoryId(categoryId));
    }

    @GetMapping("/subcategory/{subcategoryId}")
    public ResponseEntity<List<GigResponse>> getSubcategoryGigs(@PathVariable String subcategoryId) {
        return ResponseEntity.ok(gigService.getGigsBySubcategoryId(subcategoryId));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<GigResponse>> getGigsByStatus(@PathVariable GigStatus status) {
        return ResponseEntity.ok(gigService.getGigsByStatus(status));
    }

    @GetMapping("/slug/{slug}")
    public ResponseEntity<GigResponse> getGigBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(gigService.getGigBySlug(slug));
    }

    @PutMapping("/{gigId}")
    public ResponseEntity<GigResponse> updateGig(
            @PathVariable String gigId,
            Authentication authentication,
            @Valid @RequestBody UpdateGigRequest request
    ) {
        String sellerId = authentication == null ? null : authentication.getName();
        return ResponseEntity.ok(gigService.updateGig(gigId, sellerId, request));
    }

    @PatchMapping("/{gigId}/status")
    public ResponseEntity<GigResponse> updateStatus(
            @PathVariable String gigId,
            @RequestParam GigStatus status,
            Authentication authentication
    ) {
        String sellerId = authentication == null ? null : authentication.getName();
        return ResponseEntity.ok(gigService.updateGigStatus(gigId, sellerId, status));
    }

    @DeleteMapping("/{gigId}")
    public ResponseEntity<Void> deleteGig(
            @PathVariable String gigId,
            Authentication authentication
    ) {
        String sellerId = authentication == null ? null : authentication.getName();
        gigService.deleteGig(gigId, sellerId);
        return ResponseEntity.noContent().build();
    }
}
