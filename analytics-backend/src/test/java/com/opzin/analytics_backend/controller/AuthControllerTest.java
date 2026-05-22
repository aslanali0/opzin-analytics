package com.opzin.analytics_backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.opzin.analytics_backend.dto.AuthResponse;
import com.opzin.analytics_backend.dto.LoginRequest;
import com.opzin.analytics_backend.model.RefreshToken;
import com.opzin.analytics_backend.model.User;
import com.opzin.analytics_backend.repository.UserRepository;
import com.opzin.analytics_backend.service.facade.AuthManager;
import com.opzin.analytics_backend.service.security.JwtService;
import com.opzin.analytics_backend.service.security.RefreshTokenService;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@ActiveProfiles("test")
class AuthControllerTest {

    @Autowired
    private WebApplicationContext wac;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @MockitoBean
    private AuthManager authManager;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private RefreshTokenService refreshTokenService;

    @MockitoBean
    private UserRepository userRepository;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .webAppContextSetup(wac)
                .apply(springSecurity())
                .build();
    }

    // ── /login ───────────────────────────────────────────────────────────────

    @Test
    void login_setsHttpOnlyAccessTokenCookie() throws Exception {
        AuthResponse userInfo = new AuthResponse("alice", "alice@example.com", "USER");
        RefreshToken rt = RefreshToken.builder()
                .token("refresh-uuid")
                .expiryDate(Instant.now().plusSeconds(604800))
                .build();

        when(authManager.login("alice", "secret")).thenReturn(userInfo);
        when(jwtService.generateAccessToken("alice", "USER")).thenReturn("access-jwt");
        when(refreshTokenService.create("alice")).thenReturn(rt);

        LoginRequest body = new LoginRequest();
        body.setUsername("alice");
        body.setPassword("secret");

        var result = mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("alice"))
                .andExpect(jsonPath("$.email").value("alice@example.com"))
                .andExpect(jsonPath("$.role").value("USER"))
                .andReturn();

        var cookies = result.getResponse().getHeaders("Set-Cookie");
        assertThat(cookies.stream().anyMatch(c -> c.contains("access_token=access-jwt"))).isTrue();
        assertThat(cookies.stream().anyMatch(c -> c.contains("access_token") && c.contains("HttpOnly"))).isTrue();
    }

    @Test
    void login_setsBothCookies() throws Exception {
        AuthResponse userInfo = new AuthResponse("alice", "alice@example.com", "USER");
        RefreshToken rt = RefreshToken.builder()
                .token("refresh-uuid-5678")
                .expiryDate(Instant.now().plusSeconds(604800))
                .build();

        when(authManager.login(anyString(), anyString())).thenReturn(userInfo);
        when(jwtService.generateAccessToken(anyString(), anyString())).thenReturn("access-jwt");
        when(refreshTokenService.create(anyString())).thenReturn(rt);

        LoginRequest body = new LoginRequest();
        body.setUsername("alice");
        body.setPassword("secret");

        var result = mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andReturn();

        var cookies = result.getResponse().getHeaders("Set-Cookie");
        assertThat(cookies.stream().anyMatch(c -> c.contains("access_token="))).isTrue();
        assertThat(cookies.stream().anyMatch(c -> c.contains("refresh_token="))).isTrue();
    }

    // ── /refresh ─────────────────────────────────────────────────────────────

    @Test
    void refresh_issuesNewAccessCookieWhenValid() throws Exception {
        RefreshToken rt = RefreshToken.builder()
                .username("alice")
                .token("valid-refresh")
                .expiryDate(Instant.now().plusSeconds(3600))
                .build();
        User user = User.builder()
                .username("alice")
                .email("alice@example.com")
                .role(User.Role.USER)
                .build();

        when(refreshTokenService.findByToken("valid-refresh")).thenReturn(Optional.of(rt));
        when(refreshTokenService.verifyExpiry(rt)).thenReturn(rt);
        when(userRepository.findByUsername("alice")).thenReturn(Optional.of(user));
        when(jwtService.generateAccessToken("alice", "USER")).thenReturn("new-access-jwt");

        var result = mockMvc.perform(post("/api/auth/refresh")
                        .with(csrf())
                        .cookie(new Cookie("refresh_token", "valid-refresh")))
                .andExpect(status().isOk())
                .andReturn();

        var cookies = result.getResponse().getHeaders("Set-Cookie");
        assertThat(cookies.stream().anyMatch(c -> c.contains("access_token=new-access-jwt"))).isTrue();
    }

    @Test
    void refresh_returns401WhenNoCookiePresent() throws Exception {
        mockMvc.perform(post("/api/auth/refresh").with(csrf()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void refresh_returns401WhenTokenNotInDb() throws Exception {
        when(refreshTokenService.findByToken("unknown")).thenReturn(Optional.empty());

        mockMvc.perform(post("/api/auth/refresh")
                        .with(csrf())
                        .cookie(new Cookie("refresh_token", "unknown")))
                .andExpect(status().isUnauthorized());
    }

    // ── /logout ──────────────────────────────────────────────────────────────

    @Test
    @WithMockUser(username = "alice")
    void logout_clearsCookiesAndDeletesToken() throws Exception {
        var result = mockMvc.perform(post("/api/auth/logout").with(csrf()))
                .andExpect(status().isOk())
                .andReturn();

        verify(refreshTokenService).deleteByUsername("alice");

        var cookies = result.getResponse().getHeaders("Set-Cookie");
        assertThat(cookies.stream().anyMatch(c -> c.contains("access_token=") && c.contains("Max-Age=0"))).isTrue();
        assertThat(cookies.stream().anyMatch(c -> c.contains("refresh_token=") && c.contains("Max-Age=0"))).isTrue();
    }

    // ── /me ──────────────────────────────────────────────────────────────────

    @Test
    @WithMockUser(username = "alice")
    void me_returnsUserInfoWhenAuthenticated() throws Exception {
        User user = User.builder()
                .username("alice")
                .email("alice@example.com")
                .role(User.Role.ADMIN)
                .build();
        when(userRepository.findByUsername("alice")).thenReturn(Optional.of(user));

        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("alice"))
                .andExpect(jsonPath("$.email").value("alice@example.com"))
                .andExpect(jsonPath("$.role").value("ADMIN"));
    }

    @Test
    void me_returns401WhenNotAuthenticated() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());
    }
}
