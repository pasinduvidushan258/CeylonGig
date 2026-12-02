package com.example.gig_service.repository;

import com.example.gig_service.model.Gig;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface GigRepository extends MongoRepository<Gig, String> {
    List<Gig> findBySellerId(String sellerId);
}
