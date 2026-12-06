package com.example.identity_service.service;

import com.example.identity_service.dto.*;
import com.example.identity_service.model.RefreshToken;
import com.example.identity_service.model.Role;
import com.example.identity_service.model.User;
import com.example.identity_service.repository.RefreshTokenRepository;
import com.example.identity_service.repository.UserRepository;
import com.example.identity_service.security.JwtService;
import com.example.identity_service.security.TokenHashUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final CloudinaryService cloudinaryService;

    @Value("${app.jwt.refresh-expiration-ms}")
    private long refreshExpirationMs;

    public UserProfileResponse getCurrentUser(String userId) {
        User user = findUserById(userId);
        return mapToProfileResponse(user);
    }

    public UserProfileResponse updateProfile(String userId, UpdateProfileRequest request) {
        User user = findUserById(userId);
        user.setFullName(request.fullName().trim());

        if (request.bio() != null) {
            user.setBio(request.bio().trim());
        }
        if (request.location() != null) {
            user.setLocation(request.location().trim());
        }
        if (request.skills() != null) {
            user.setSkills(request.skills().stream().map(String::trim).toList());
        }
        if (request.languages() != null) {
            user.setLanguages(request.languages().stream().map(String::trim).toList());
        }

        User updatedUser = userRepository.save(user);
        return mapToProfileResponse(updatedUser);
    }

    public UserProfileResponse updateAvatar(String userId, MultipartFile file) {
        User user = findUserById(userId);
        String avatarUrl = cloudinaryService.uploadAvatar(userId, file);
        user.setAvatarUrl(avatarUrl);
        return mapToProfileResponse(userRepository.save(user));
    }

    public PublicUserResponse getPublicProfile(String userId) {
        User user = findUserById(userId);
        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
        }
        return mapToPublicResponse(user);
    }

    public List<PublicUserResponse> getUsersBatch(List<String> userIds) {
        return userRepository.findAllById(userIds).stream()
                .filter(User::isActive)
                .map(this::mapToPublicResponse)
                .toList();
    }

    public MessageResponse changePassword(String userId, ChangePasswordRequest request) {
        User user = findUserById(userId);

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }

        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "New password must be different from the current password");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        refreshTokenRepository.deleteByUserId(user.getId());

        return new MessageResponse("Password changed successfully. Please log in again with your new password.");
    }

    public AuthResponse becomeSeller(String userId) {
        User user = findUserById(userId);

        if (user.getRoles().contains(Role.SELLER)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "User is already a seller");
        }

        Set<Role> updatedRoles = new HashSet<>(user.getRoles());
        updatedRoles.add(Role.SELLER);
        user.setRoles(updatedRoles);
        userRepository.save(user);

        // Revoke stale refresh tokens so new sessions carry SELLER role cleanly
        refreshTokenRepository.deleteByUserId(user.getId());

        String newAccessToken = jwtService.generateAccessToken(user);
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
                newAccessToken,
                rawRefreshToken,
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                roleNames);
    }

    private User findUserById(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private UserProfileResponse mapToProfileResponse(User user) {
        Set<String> roleNames = user.getRoles().stream()
                .map(Enum::name)
                .collect(Collectors.toSet());

        return new UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getAvatarUrl(),
                user.getBio(),
                user.getLocation(),
                user.getSkills(),
                user.getLanguages(),
                roleNames,
                user.isEmailVerified(),
                user.getCreatedAt());
    }

    private PublicUserResponse mapToPublicResponse(User user) {
        Set<String> roleNames = user.getRoles().stream()
                .map(Enum::name)
                .collect(Collectors.toSet());

        return new PublicUserResponse(
                user.getId(),
                user.getFullName(),
                user.getAvatarUrl(),
                user.getBio(),
                user.getLocation(),
                user.getSkills(),
                user.getLanguages(),
                roleNames,
                user.getCreatedAt()
        );
    }
}
