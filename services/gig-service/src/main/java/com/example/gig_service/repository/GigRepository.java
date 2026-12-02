package com.example.gig_service.repository;

import com.example.gig_service.model.Gig;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface GigRepository extends MongoRepository<Gig, String> {
    List<Gig> findBySellerId(String sellerId);

    List<Gig> findByStatus(String status);

    List<Gig> findByCategoryId(String categoryId);

    List<Gig> findBySubcategoryId(String subcategoryId);

    List<Gig> findBySellerIdAndStatus(String sellerId, String status);

    Optional<Gig> findBySlug(String slug);

    boolean existsBySlug(String slug);
}
