package com.example.identity_service.repository;

import com.example.identity_service.model.OtpVerification;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface OtpVerificationRepository extends MongoRepository<OtpVerification, String> {
    Optional<OtpVerification> findTopByEmailOrderByExpiresAtDesc(String email);
    void deleteByEmail(String email);
}