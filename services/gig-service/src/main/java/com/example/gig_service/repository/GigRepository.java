package com.example.gig_service.repository;

import com.example.gig_service.model.Gig;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface GigRepository extends MongoRepository<Gig, String> {
}
