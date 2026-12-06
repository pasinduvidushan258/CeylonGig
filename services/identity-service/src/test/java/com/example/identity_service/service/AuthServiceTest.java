package com.example.identity_service.service;

import com.example.identity_service.dto.*;
import com.example.identity_service.model.*;
import com.example.identity_service.repository.OtpVerificationRepository;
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
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private OtpVerificationRepository otpRepository;
    @Mock
    private RefreshTokenRepository refreshTokenRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtService jwtService;
    @Mock
    private EmailService emailService;

    @InjectMocks
    private AuthService authService;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(authService, "refreshExpirationMs", 604_800_000L);
    }

    @Test
    void register_newUser_savesBuyerAndSendsVerificationOtp() {
        RegisterRequest req = new RegisterRequest("Pasindu Test", "  Pasindu@Example.com ", "secret123", Role.ADMIN);
        when(userRepository.findByEmail("pasindu@example.com")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("secret123")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId("u1");
            return u;
        });

        MessageResponse res = authService.register(req);

        assertTrue(res.message().contains("OTP"));
        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        assertEquals(Set.of(Role.BUYER), userCaptor.getValue().getRoles());
        assertFalse(userCaptor.getValue().isEmailVerified());

        ArgumentCaptor<OtpVerification> otpCaptor = ArgumentCaptor.forClass(OtpVerification.class);
        verify(otpRepository).save(otpCaptor.capture());
        assertEquals(OtpPurpose.EMAIL_VERIFICATION, otpCaptor.getValue().getPurpose());
        verify(emailService).sendOtpEmail(eq("pasindu@example.com"), anyString());
    }

    @Test
    void register_existingVerifiedUser_throwsConflict() {
        User existing = User.builder().email("a@test.com").emailVerified(true).build();
        when(userRepository.findByEmail("a@test.com")).thenReturn(Optional.of(existing));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> authService.register(new RegisterRequest("Name", "a@test.com", "secret123", Role.BUYER)));
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
    }

    @Test
    void register_existingUnverifiedUser_updatesDetailsAndSendsNewOtp() {
        User existing = User.builder().id("u1").email("a@test.com").fullName("Old").emailVerified(false).build();
        when(userRepository.findByEmail("a@test.com")).thenReturn(Optional.of(existing));
        when(passwordEncoder.encode("newpass123")).thenReturn("newHash");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        authService.register(new RegisterRequest("New Name", "a@test.com", "newpass123", Role.SELLER));

        assertEquals("New Name", existing.getFullName());
        assertEquals(Set.of(Role.SELLER), existing.getRoles());
        verify(emailService).sendOtpEmail(eq("a@test.com"), anyString());
    }

    @Test
    void verifyOtp_wrongPurposeNotFound_throwsBadRequest() {
        when(otpRepository.findTopByEmailAndPurposeOrderByExpiresAtDesc("a@test.com", OtpPurpose.EMAIL_VERIFICATION))
                .thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> authService.verifyOtp(new VerifyOtpRequest("a@test.com", "123456")));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }

    @Test
    void verifyOtp_tooManyAttempts_throwsTooManyRequestsAndDeletesOtp() {
        OtpVerification otp = OtpVerification.builder()
                .email("a@test.com")
                .purpose(OtpPurpose.EMAIL_VERIFICATION)
                .otpCode("123456")
                .attempts(5)
                .expiresAt(Instant.now().plus(5, ChronoUnit.MINUTES))
                .build();
        when(otpRepository.findTopByEmailAndPurposeOrderByExpiresAtDesc("a@test.com", OtpPurpose.EMAIL_VERIFICATION))
                .thenReturn(Optional.of(otp));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> authService.verifyOtp(new VerifyOtpRequest("a@test.com", "123456")));
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, ex.getStatusCode());
        verify(otpRepository).deleteByEmailAndPurpose("a@test.com", OtpPurpose.EMAIL_VERIFICATION);
    }

    @Test
    void resendOtp_withinCooldown_throwsTooManyRequests() {
        User user = User.builder().email("a@test.com").emailVerified(false).build();
        OtpVerification recent = OtpVerification.builder()
                .email("a@test.com")
                .purpose(OtpPurpose.EMAIL_VERIFICATION)
                .lastSentAt(Instant.now().minusSeconds(10))
                .expiresAt(Instant.now().plus(9, ChronoUnit.MINUTES))
                .build();
        when(userRepository.findByEmail("a@test.com")).thenReturn(Optional.of(user));
        when(otpRepository.findTopByEmailAndPurposeOrderByExpiresAtDesc("a@test.com", OtpPurpose.EMAIL_VERIFICATION))
                .thenReturn(Optional.of(recent));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> authService.resendOtp(new ResendOtpRequest("a@test.com")));
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, ex.getStatusCode());
    }

    @Test
    void login_validUser_storesHashedRefreshTokenAndReturnsRawToken() {
        User user = User.builder()
                .id("u1")
                .email("a@test.com")
                .fullName("Pasindu")
                .passwordHash("encoded")
                .roles(Set.of(Role.BUYER))
                .emailVerified(true)
                .active(true)
                .build();
        when(userRepository.findByEmail("a@test.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("secret123", "encoded")).thenReturn(true);
        when(jwtService.generateAccessToken(user)).thenReturn("jwt-token");

        AuthResponse res = authService.login(new LoginRequest("a@test.com", "secret123"));

        assertEquals("jwt-token", res.accessToken());
        assertNotNull(res.refreshToken());

        ArgumentCaptor<RefreshToken> tokenCaptor = ArgumentCaptor.forClass(RefreshToken.class);
        verify(refreshTokenRepository).save(tokenCaptor.capture());
        assertEquals(TokenHashUtil.sha256(res.refreshToken()), tokenCaptor.getValue().getToken());
        assertNotEquals(res.refreshToken(), tokenCaptor.getValue().getToken());
    }

    @Test
    void refreshToken_rotatesHashedToken() {
        String rawOld = "old-raw-token";
        String hashedOld = TokenHashUtil.sha256(rawOld);
        RefreshToken stored = RefreshToken.builder()
                .token(hashedOld)
                .userId("u1")
                .expiresAt(Instant.now().plus(1, ChronoUnit.DAYS))
                .build();
        User user = User.builder()
                .id("u1")
                .email("a@test.com")
                .fullName("Pasindu")
                .roles(Set.of(Role.BUYER))
                .active(true)
                .build();

        when(refreshTokenRepository.findByToken(hashedOld)).thenReturn(Optional.of(stored));
        when(userRepository.findById("u1")).thenReturn(Optional.of(user));
        when(jwtService.generateAccessToken(user)).thenReturn("new-jwt");

        AuthResponse res = authService.refreshToken(new RefreshTokenRequest(rawOld));

        verify(refreshTokenRepository).deleteByToken(hashedOld);
        verify(refreshTokenRepository).save(any(RefreshToken.class));
        assertEquals("new-jwt", res.accessToken());
        assertNotEquals(rawOld, res.refreshToken());
    }

    @Test
    void resetPassword_validOtp_updatesPasswordAndRevokesAllTokens() {
        OtpVerification otp = OtpVerification.builder()
                .email("a@test.com")
                .purpose(OtpPurpose.PASSWORD_RESET)
                .otpCode("654321")
                .attempts(0)
                .expiresAt(Instant.now().plus(5, ChronoUnit.MINUTES))
                .build();
        User user = User.builder().id("u1").email("a@test.com").passwordHash("oldHash").build();

        when(otpRepository.findTopByEmailAndPurposeOrderByExpiresAtDesc("a@test.com", OtpPurpose.PASSWORD_RESET))
                .thenReturn(Optional.of(otp));
        when(userRepository.findByEmail("a@test.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.encode("newPass123")).thenReturn("newHash");

        authService.resetPassword(new ResetPasswordRequest("a@test.com", "654321", "newPass123"));

        assertEquals("newHash", user.getPasswordHash());
        verify(otpRepository).deleteByEmailAndPurpose("a@test.com", OtpPurpose.PASSWORD_RESET);
        verify(refreshTokenRepository).deleteByUserId("u1");
    }
}
