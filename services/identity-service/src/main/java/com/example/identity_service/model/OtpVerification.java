package com.example.identity_service.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "otp_verifications")
@CompoundIndex(name = "email_purpose_idx", def = "{'email': 1, 'purpose': 1}")
public class OtpVerification {

    @Id
    private String id;

    @Indexed
    private String email;

    private OtpPurpose purpose;

    private String otpCode;

    @Builder.Default
    private int attempts = 0;

    private Instant lastSentAt;

    @Indexed(expireAfter = "0s")
    private Instant expiresAt;
}