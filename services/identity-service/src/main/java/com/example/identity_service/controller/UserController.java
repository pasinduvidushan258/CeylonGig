package com.example.identity_service.controller;

import com.example.identity_service.dto.*;
import com.example.identity_service.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getCurrentUser(Authentication authentication) {
        return ResponseEntity.ok(userService.getCurrentUser(authentication.getName()));
    }

    @PutMapping("/me")
    public ResponseEntity<UserProfileResponse> updateProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        return ResponseEntity.ok(userService.updateProfile(authentication.getName(), request));
    }

    @PostMapping(value = "/me/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UserProfileResponse> uploadAvatar(
            Authentication authentication,
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.ok(userService.updateAvatar(authentication.getName(), file));
    }

    @PutMapping("/change-password")
    public ResponseEntity<MessageResponse> changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest request
    ) {
        return ResponseEntity.ok(userService.changePassword(authentication.getName(), request));
    }

    @PostMapping("/become-seller")
    public ResponseEntity<AuthResponse> becomeSeller(Authentication authentication) {
        return ResponseEntity.ok(userService.becomeSeller(authentication.getName()));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<PublicUserResponse> getPublicProfile(@PathVariable String userId) {
        return ResponseEntity.ok(userService.getPublicProfile(userId));
    }

    @PostMapping("/batch")
    public ResponseEntity<List<PublicUserResponse>> getUsersBatch(
            @Valid @RequestBody BatchUserRequest request
    ) {
        return ResponseEntity.ok(userService.getUsersBatch(request.userIds()));
    }
}
