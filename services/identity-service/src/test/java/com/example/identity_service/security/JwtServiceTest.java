package com.example.identity_service.security;

import com.example.identity_service.model.Role;
import com.example.identity_service.model.User;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;
    private String base64Secret;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        base64Secret = Base64.getEncoder().encodeToString(
                "ceylongig-unit-test-jwt-secret-key-2026-secure".getBytes(StandardCharsets.UTF_8)
        );
        ReflectionTestUtils.setField(jwtService, "jwtSecret", base64Secret);
        ReflectionTestUtils.setField(jwtService, "accessExpirationMs", 1_800_000L);
    }

    @Test
    void generateAccessToken_containsSubjectEmailAndRoles() {
        User user = User.builder()
                .id("user-123")
                .email("pasindu@example.com")
                .roles(Set.of(Role.BUYER, Role.SELLER))
                .build();

        String token = jwtService.generateAccessToken(user);

        Optional<Claims> claimsOpt = jwtService.extractValidClaims(token);
        assertTrue(claimsOpt.isPresent());

        Claims claims = claimsOpt.get();
        assertEquals("user-123", claims.getSubject());
        assertEquals("pasindu@example.com", claims.get("email", String.class));

        @SuppressWarnings("unchecked")
        List<String> roles = claims.get("roles", List.class);
        assertNotNull(roles);
        assertTrue(roles.containsAll(List.of("BUYER", "SELLER")));
    }

    @Test
    void extractValidClaims_returnsEmptyForExpiredToken() {
        ReflectionTestUtils.setField(jwtService, "accessExpirationMs", -10_000L);

        User user = User.builder()
                .id("user-123")
                .email("pasindu@example.com")
                .roles(Set.of(Role.BUYER))
                .build();

        String expiredToken = jwtService.generateAccessToken(user);

        assertTrue(jwtService.extractValidClaims(expiredToken).isEmpty());
        assertFalse(jwtService.isTokenValid(expiredToken));
    }

    @Test
    void extractValidClaims_returnsEmptyForTamperedToken() {
        assertTrue(jwtService.extractValidClaims("not.a.valid.jwt").isEmpty());
    }
}
