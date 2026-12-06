package com.example.identity_service.controller;

import com.example.identity_service.config.SecurityConfig;
import com.example.identity_service.dto.PublicUserResponse;
import com.example.identity_service.dto.UserProfileResponse;
import com.example.identity_service.security.CustomAuthenticationEntryPoint;
import com.example.identity_service.security.JwtAuthenticationFilter;
import com.example.identity_service.security.JwtService;
import com.example.identity_service.service.UserService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = UserController.class)
@Import({SecurityConfig.class, CustomAuthenticationEntryPoint.class, JwtAuthenticationFilter.class})
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserService userService;

    @MockitoBean
    private JwtService jwtService;

    @Test
    void getCurrentUser_withoutToken_returnsUnauthorizedJson() throws Exception {
        mockMvc.perform(get("/api/v1/users/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.path").value("/api/v1/users/me"));
    }

    @Test
    void getCurrentUser_withValidBearerToken_returnsProfile() throws Exception {
        Claims claims = Jwts.claims()
                .subject("user-1")
                .add("roles", List.of("BUYER"))
                .build();
        when(jwtService.extractValidClaims("valid-token")).thenReturn(Optional.of(claims));
        when(userService.getCurrentUser("user-1")).thenReturn(new UserProfileResponse(
                "user-1", "Pasindu", "pasindu@example.com", null, null, null,
                List.of(), List.of(), Set.of("BUYER"), true, Instant.now()
        ));

        mockMvc.perform(get("/api/v1/users/me")
                        .header("Authorization", "Bearer valid-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("user-1"))
                .andExpect(jsonPath("$.email").value("pasindu@example.com"));
    }

    @Test
    void getPublicProfile_withoutToken_isPermitted() throws Exception {
        when(userService.getPublicProfile("seller-9")).thenReturn(new PublicUserResponse(
                "seller-9", "Kasun Silva", "https://cdn.example.com/k.png",
                "Designer", "Kandy", List.of("Figma"), List.of("English"),
                Set.of("BUYER", "SELLER"), Instant.now()
        ));

        mockMvc.perform(get("/api/v1/users/seller-9"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("seller-9"))
                .andExpect(jsonPath("$.fullName").value("Kasun Silva"))
                .andExpect(jsonPath("$.email").doesNotExist());
    }

    @Test
    void getUsersBatch_withoutToken_isPermitted() throws Exception {
        when(userService.getUsersBatch(anyList())).thenReturn(List.of(
                new PublicUserResponse(
                        "u1", "Pasindu", null, null, null, List.of(), List.of(),
                        Set.of("BUYER"), Instant.now()
                )
        ));

        mockMvc.perform(post("/api/v1/users/batch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "userIds": ["u1"] }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("u1"));
    }
}
