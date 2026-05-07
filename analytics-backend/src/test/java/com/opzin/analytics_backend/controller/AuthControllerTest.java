package com.opzin.analytics_backend.controller;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import com.opzin.analytics_backend.exception.ConflictException;
import com.opzin.analytics_backend.model.User;
import com.opzin.analytics_backend.service.crud.CustomUserDetailsService;
import com.opzin.analytics_backend.service.facade.AuthManager;
import com.opzin.analytics_backend.service.security.JwtService;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AuthController.class)
class AuthControllerTest {

    @Autowired private MockMvc mockMvc;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @MockitoBean private AuthManager authManager;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private CustomUserDetailsService userDetailsService;

    @Test
    @DisplayName("POST /api/auth/login returns 200 with token")
    void shouldLoginSuccessfully() throws Exception {
        when(authManager.login("alice", "pass")).thenReturn("jwt-token");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("username", "alice", "password", "pass"))))
                .andExpect(status().isOk())
                .andExpect(content().string("jwt-token"));
    }

    @Test
    @DisplayName("POST /api/auth/register returns 200 with created user")
    void shouldRegisterSuccessfully() throws Exception {
        User user = User.builder().username("alice").email("a@b.com").role(User.Role.USER).build();
        user.setId(1L);
        when(authManager.register("alice", "a@b.com", "pass")).thenReturn(user);

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("username", "alice", "email", "a@b.com", "password", "pass"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("alice"));
    }

    @Test
    @DisplayName("POST /api/auth/register returns 409 when username already taken")
    void shouldReturn409OnDuplicateUsername() throws Exception {
        when(authManager.register(anyString(), anyString(), anyString()))
                .thenThrow(new ConflictException("Username already taken!"));

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("username", "alice", "email", "a@b.com", "password", "pass"))))
                .andExpect(status().isConflict());
    }
}
