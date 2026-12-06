package com.example.identity_service.service;

import com.example.identity_service.dto.*;
import com.example.identity_service.model.OtpPurpose;
import com.example.identity_service.model.OtpVerification;
import com.example.identity_service.model.RefreshToken;
import com.example.identity_service.model.Role;
import com.example.identity_service.model.User;
import com.example.identity_service.repository.OtpVerificationRepository;
import com.example.identity_service.repository.RefreshTokenRepository;
import com.example.identity_service.repository.UserRepository;
import com.example.identity_service.security.JwtService;
import com.example.identity_service.security.TokenHashUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final int MAX_OTP_ATTEMPTS = 5;
    private static final long OTP_EXPIRY_MINUTES = 10;
    private static final long OTP_RESEND_COOLDOWN_SECONDS = 60;

    private final UserRepository userRepository;
    private final OtpVerificationRepository otpRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;

    @Value("${app.jwt.refresh-expiration-ms}")
    private long refreshExpirationMs;

    private final SecureRandom secureRandom = new SecureRandom();

    public MessageResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        // Prevents direct registration as ADMIN
        Role assignedRole = (request.role() == Role.SELLER) ? Role.SELLER : Role.BUYER;

        Optional<User> existingOpt = userRepository.findByEmail(normalizedEmail);
        User user;

        if (existingOpt.isPresent()) {
            User existing = existingOpt.get();
            if (existing.isEmailVerified()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
            }
            existing.setFullName(request.fullName().trim());
            existing.setPasswordHash(passwordEncoder.encode(request.password()));
            existing.setRoles(Set.of(assignedRole));
            user = userRepository.save(existing);
        } else {
            user = User.builder()
                    .fullName(request.fullName().trim())
                    .email(normalizedEmail)
                    .passwordHash(passwordEncoder.encode(request.password()))
                    .roles(Set.of(assignedRole))
                    .emailVerified(false)
                    .active(true)
                    .build();
            user = userRepository.save(user);
        }

        String otpCode = createAndSaveOtp(normalizedEmail, OtpPurpose.EMAIL_VERIFICATION, false);
        emailService.sendOtpEmail(user.getEmail(), otpCode);

        return new MessageResponse("Registration successful. Please check your email for the OTP.");
    }

    public MessageResponse verifyOtp(VerifyOtpRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        validateOtp(normalizedEmail, request.otpCode().trim(), OtpPurpose.EMAIL_VERIFICATION);

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        user.setEmailVerified(true);
        userRepository.save(user);
        otpRepository.deleteByEmailAndPurpose(normalizedEmail, OtpPurpose.EMAIL_VERIFICATION);

        return new MessageResponse("Email verified successfully. You can now log in.");
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        if (!user.isEmailVerified()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Please verify your email before logging in");
        }

        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is disabled");
        }

        return issueAuthTokens(user);
    }

    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String hashedToken = TokenHashUtil.sha256(request.refreshToken().trim());

        RefreshToken storedToken = refreshTokenRepository.findByToken(hashedToken)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token"));

        if (storedToken.getExpiresAt().isBefore(Instant.now())) {
            refreshTokenRepository.deleteByToken(hashedToken);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token has expired. Please log in again");
        }

        User user = userRepository.findById(storedToken.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is disabled");
        }

        // Token Rotation: delete old refresh token and issue a new one
        refreshTokenRepository.deleteByToken(hashedToken);
        return issueAuthTokens(user);
    }

    public MessageResponse logout(RefreshTokenRequest request) {
        String hashedToken = TokenHashUtil.sha256(request.refreshToken().trim());
        refreshTokenRepository.deleteByToken(hashedToken);
        return new MessageResponse("Logged out successfully");
    }

    public MessageResponse resendOtp(ResendOtpRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (user.isEmailVerified()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is already verified");
        }

        String otpCode = createAndSaveOtp(normalizedEmail, OtpPurpose.EMAIL_VERIFICATION, true);
        emailService.sendOtpEmail(normalizedEmail, otpCode);

        return new MessageResponse("A new OTP has been sent to your email.");
    }

    public MessageResponse forgotPassword(ForgotPasswordRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();

        userRepository.findByEmail(normalizedEmail).ifPresent(user -> {
            if (user.isEmailVerified() && user.isActive()) {
                String otpCode = createAndSaveOtp(normalizedEmail, OtpPurpose.PASSWORD_RESET, true);
                emailService.sendPasswordResetOtpEmail(normalizedEmail, otpCode);
            }
        });

        return new MessageResponse("If an account exists with this email, a password reset OTP has been sent.");
    }

    public MessageResponse resetPassword(ResetPasswordRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        validateOtp(normalizedEmail, request.otpCode().trim(), OtpPurpose.PASSWORD_RESET);

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        otpRepository.deleteByEmailAndPurpose(normalizedEmail, OtpPurpose.PASSWORD_RESET);
        refreshTokenRepository.deleteByUserId(user.getId());

        return new MessageResponse("Password reset successfully. Please log in with your new password.");
    }

    private AuthResponse issueAuthTokens(User user) {
        String accessToken = jwtService.generateAccessToken(user);
        String rawRefreshToken = UUID.randomUUID().toString();

        RefreshToken refreshToken = RefreshToken.builder()
                .token(TokenHashUtil.sha256(rawRefreshToken))
                .userId(user.getId())
                .expiresAt(Instant.now().plusMillis(refreshExpirationMs))
                .build();

        refreshTokenRepository.save(refreshToken);

        Set<String> roleNames = user.getRoles().stream()
                .map(Enum::name)
                .collect(Collectors.toSet());

        return new AuthResponse(
                accessToken,
                rawRefreshToken,
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                roleNames
        );
    }

    private String createAndSaveOtp(String email, OtpPurpose purpose, boolean enforceCooldown) {
        if (enforceCooldown) {
            otpRepository.findTopByEmailAndPurposeOrderByExpiresAtDesc(email, purpose)
                    .ifPresent(existing -> {
                        if (existing.getLastSentAt() != null) {
                            long secondsSince = Duration.between(existing.getLastSentAt(), Instant.now()).getSeconds();
                            if (secondsSince < OTP_RESEND_COOLDOWN_SECONDS) {
                                long remaining = OTP_RESEND_COOLDOWN_SECONDS - secondsSince;
                                throw new ResponseStatusException(
                                        HttpStatus.TOO_MANY_REQUESTS,
                                        "Please wait " + remaining + " seconds before requesting a new OTP"
                                );
                            }
                        }
                    });
        }

        String otpCode = String.format("%06d", secureRandom.nextInt(1_000_000));
        otpRepository.deleteByEmailAndPurpose(email, purpose);

        Instant now = Instant.now();
        OtpVerification otp = OtpVerification.builder()
                .email(email)
                .purpose(purpose)
                .otpCode(otpCode)
                .attempts(0)
                .lastSentAt(now)
                .expiresAt(now.plus(OTP_EXPIRY_MINUTES, ChronoUnit.MINUTES))
                .build();

        otpRepository.save(otp);
        return otpCode;
    }

    private void validateOtp(String email, String submittedOtp, OtpPurpose purpose) {
        OtpVerification otp = otpRepository.findTopByEmailAndPurposeOrderByExpiresAtDesc(email, purpose)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP not found or expired"));

        if (otp.getExpiresAt().isBefore(Instant.now())) {
            otpRepository.deleteByEmailAndPurpose(email, purpose);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP has expired");
        }

        if (otp.getAttempts() >= MAX_OTP_ATTEMPTS) {
            otpRepository.deleteByEmailAndPurpose(email, purpose);
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many invalid attempts. Request a new OTP");
        }

        boolean matches = MessageDigest.isEqual(
                otp.getOtpCode().getBytes(StandardCharsets.UTF_8),
                submittedOtp.getBytes(StandardCharsets.UTF_8)
        );

        if (!matches) {
            otp.setAttempts(otp.getAttempts() + 1);
            otpRepository.save(otp);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid OTP code");
        }
    }
}
