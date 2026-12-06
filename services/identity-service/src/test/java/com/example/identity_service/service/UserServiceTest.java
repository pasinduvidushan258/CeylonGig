package com.example.identity_service.service;

import com.example.identity_service.dto.*;
import com.example.identity_service.model.RefreshToken;
import com.example.identity_service.model.Role;
import com.example.identity_service.model.User;
import com.example.identity_service.repository.RefreshTokenRepository;
import com.example.identity_service.repository.UserRepository;
import com.example.identity_service.security.JwtService;
import com.example.identity_service.security.TokenHashUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private RefreshTokenRepository refreshTokenRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtService jwtService;
    @Mock
    private CloudinaryService cloudinaryService;

    @InjectMocks
    private UserService userService;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(userService, "refreshExpirationMs", 604_800_000L);
    }

    @Test
    void updateProfile_updatesExtendedFields() {
        User user = User.builder()
                .id("u1")
                .fullName("Old Name")
                .email("a@test.com")
                .roles(Set.of(Role.BUYER))
                .build();
        when(userRepository.findById("u1")).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        UpdateProfileRequest req = new UpdateProfileRequest(
                "  Pasindu Perera  ",
                " Full-stack Java developer ",
                " Colombo ",
                List.of(" Java ", " React "),
                List.of(" English ", " Sinhala ")
        );

        UserProfileResponse res = userService.updateProfile("u1", req);

        assertEquals("Pasindu Perera", res.fullName());
        assertEquals("Full-stack Java developer", res.bio());
        assertEquals("Colombo", res.location());
        assertEquals(List.of("Java", "React"), res.skills());
        assertEquals(List.of("English", "Sinhala"), res.languages());
    }

    @Test
    void becomeSeller_addsSellerRoleRevokesOldTokensAndHashesNewToken() {
        User user = User.builder()
                .id("u1")
                .fullName("Pasindu")
                .email("a@test.com")
                .roles(Set.of(Role.BUYER))
                .build();
        when(userRepository.findById("u1")).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        when(jwtService.generateAccessToken(user)).thenReturn("seller-jwt");

        AuthResponse res = userService.becomeSeller("u1");

        assertTrue(res.roles().contains("SELLER"));
        assertTrue(res.roles().contains("BUYER"));
        assertEquals("seller-jwt", res.accessToken());

        verify(refreshTokenRepository).deleteByUserId("u1");
        ArgumentCaptor<RefreshToken> captor = ArgumentCaptor.forClass(RefreshToken.class);
        verify(refreshTokenRepository).save(captor.capture());
        assertEquals(TokenHashUtil.sha256(res.refreshToken()), captor.getValue().getToken());
    }

    @Test
    void becomeSeller_alreadySeller_throwsConflict() {
        User user = User.builder().id("u1").roles(Set.of(Role.BUYER, Role.SELLER)).build();
        when(userRepository.findById("u1")).thenReturn(Optional.of(user));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> userService.becomeSeller("u1"));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
    }

    @Test
    void getPublicProfile_activeUser_returnsSummaryWithoutEmail() {
        User user = User.builder()
                .id("u1")
                .fullName("Pasindu")
                .email("private@test.com")
                .avatarUrl("https://cdn.example.com/a.jpg")
                .roles(Set.of(Role.SELLER))
                .active(true)
                .createdAt(Instant.now())
                .build();
        when(userRepository.findById("u1")).thenReturn(Optional.of(user));

        PublicUserResponse res = userService.getPublicProfile("u1");

        assertEquals("u1", res.id());
        assertEquals("Pasindu", res.fullName());
        assertEquals("https://cdn.example.com/a.jpg", res.avatarUrl());
    }

    @Test
    void getPublicProfile_inactiveUser_throwsNotFound() {
        User user = User.builder().id("u1").active(false).build();
        when(userRepository.findById("u1")).thenReturn(Optional.of(user));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> userService.getPublicProfile("u1"));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }
}
