package com.example.identity_service.service;

import com.example.identity_service.dto.*;
import com.example.identity_service.model.OtpVerification;
import com.example.identity_service.model.RefreshToken;
import com.example.identity_service.model.Role;
import com.example.identity_service.model.User;
import com.example.identity_service.repository.OtpVerificationRepository;
import com.example.identity_service.repository.RefreshTokenRepository;
import com.example.identity_service.repository.UserRepository;
import com.example.identity_service.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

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

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        }

        // Prevents direct registration as ADMIN
        Role assignedRole = (request.role() == Role.SELLER) ? Role.SELLER : Role.BUYER;

        User user = User.builder()
                .fullName(request.fullName().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.password()))
                .roles(Set.of(assignedRole))
                .emailVerified(false)
                .active(true)
                .build();

        userRepository.save(user);

        // Generate a 6-digit OTP and save it with an expiration time of 10 minutes
        String otpCode = String.format("%06d", secureRandom.nextInt(1_000_000));
        otpRepository.deleteByEmail(normalizedEmail);

        OtpVerification otp = OtpVerification.builder()
                .email(normalizedEmail)
                .otpCode(otpCode)
                .attempts(0)
                .expiresAt(Instant.now().plus(10, ChronoUnit.MINUTES))
                .build();

        otpRepository.save(otp);
        emailService.sendOtpEmail(normalizedEmail, otpCode);

        return new MessageResponse("Registration successful. Please check your email for the OTP.");
    }

    public MessageResponse verifyOtp(VerifyOtpRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();

        OtpVerification otp = otpRepository.findTopByEmailOrderByExpiresAtDesc(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP not found or expired"));

        if (otp.getExpiresAt().isBefore(Instant.now())) {
            otpRepository.deleteByEmail(normalizedEmail);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP has expired");
        }

        if (otp.getAttempts() >= 5) {
            otpRepository.deleteByEmail(normalizedEmail);
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many invalid attempts. Request a new OTP");
        }

        if (!otp.getOtpCode().equals(request.otpCode().trim())) {
            otp.setAttempts(otp.getAttempts() + 1);
            otpRepository.save(otp);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid OTP code");
        }

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        user.setEmailVerified(true);
        userRepository.save(user);
        otpRepository.deleteByEmail(normalizedEmail);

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

        String accessToken = jwtService.generateAccessToken(user);
        String refreshTokenValue = UUID.randomUUID().toString();

        RefreshToken refreshToken = RefreshToken.builder()
                .token(refreshTokenValue)
                .userId(user.getId())
                .expiresAt(Instant.now().plusMillis(refreshExpirationMs))
                .build();

        refreshTokenRepository.save(refreshToken);

        Set<String> roleNames = user.getRoles().stream()
                .map(Enum::name)
                .collect(Collectors.toSet());

        return new AuthResponse(
                accessToken,
                refreshTokenValue,
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                roleNames
        );
    }

    public AuthResponse refreshToken(RefreshTokenRequest request) {
        RefreshToken storedToken = refreshTokenRepository.findByToken(request.refreshToken().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token"));

        if (storedToken.getExpiresAt().isBefore(Instant.now())) {
            refreshTokenRepository.deleteByToken(storedToken.getToken());
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token has expired. Please log in again");
        }

        User user = userRepository.findById(storedToken.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is disabled");
        }

        // Token Rotation: delete old refresh token and issue a new one
        refreshTokenRepository.deleteByToken(storedToken.getToken());

        String newAccessToken = jwtService.generateAccessToken(user);
        String newRefreshTokenValue = UUID.randomUUID().toString();

        RefreshToken newRefreshToken = RefreshToken.builder()
                .token(newRefreshTokenValue)
                .userId(user.getId())
                .expiresAt(Instant.now().plusMillis(refreshExpirationMs))
                .build();

        refreshTokenRepository.save(newRefreshToken);

        Set<String> roleNames = user.getRoles().stream()
                .map(Enum::name)
                .collect(Collectors.toSet());

        return new AuthResponse(
                newAccessToken,
                newRefreshTokenValue,
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                roleNames
        );
    }

    public MessageResponse logout(RefreshTokenRequest request) {
        refreshTokenRepository.deleteByToken(request.refreshToken().trim());
        return new MessageResponse("Logged out successfully");
    }

    public MessageResponse resendOtp(ResendOtpRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (user.isEmailVerified()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is already verified");
        }

        String otpCode = String.format("%06d", secureRandom.nextInt(1_000_000));
        otpRepository.deleteByEmail(normalizedEmail);

        OtpVerification otp = OtpVerification.builder()
                .email(normalizedEmail)
                .otpCode(otpCode)
                .attempts(0)
                .expiresAt(Instant.now().plus(10, ChronoUnit.MINUTES))
                .build();

        otpRepository.save(otp);
        emailService.sendOtpEmail(normalizedEmail, otpCode);

        return new MessageResponse("A new OTP has been sent to your email.");
    }

    public MessageResponse forgotPassword(ForgotPasswordRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();

        userRepository.findByEmail(normalizedEmail).ifPresent(user -> {
            String otpCode = String.format("%06d", secureRandom.nextInt(1_000_000));
            otpRepository.deleteByEmail(normalizedEmail);

            OtpVerification otp = OtpVerification.builder()
                    .email(normalizedEmail)
                    .otpCode(otpCode)
                    .attempts(0)
                    .expiresAt(Instant.now().plus(10, ChronoUnit.MINUTES))
                    .build();

            otpRepository.save(otp);
            emailService.sendPasswordResetOtpEmail(normalizedEmail, otpCode);
        });

        return new MessageResponse("If an account exists with this email, a password reset OTP has been sent.");
    }

    public MessageResponse resetPassword(ResetPasswordRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();

        OtpVerification otp = otpRepository.findTopByEmailOrderByExpiresAtDesc(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP not found or expired"));

        if (otp.getExpiresAt().isBefore(Instant.now())) {
            otpRepository.deleteByEmail(normalizedEmail);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP has expired");
        }

        if (otp.getAttempts() >= 5) {
            otpRepository.deleteByEmail(normalizedEmail);
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many invalid attempts. Request a new OTP");
        }

        if (!otp.getOtpCode().equals(request.otpCode().trim())) {
            otp.setAttempts(otp.getAttempts() + 1);
            otpRepository.save(otp);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid OTP code");
        }

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        otpRepository.deleteByEmail(normalizedEmail);
        refreshTokenRepository.deleteByUserId(user.getId());

        return new MessageResponse("Password reset successfully. Please log in with your new password.");
    }
}