package com.opzin.analytics_backend.controller;

import com.opzin.analytics_backend.dto.AuthResponse;
import com.opzin.analytics_backend.dto.LoginRequest;
import com.opzin.analytics_backend.dto.RegisterRequest;
import com.opzin.analytics_backend.model.RefreshToken;
import com.opzin.analytics_backend.model.User;
import com.opzin.analytics_backend.repository.UserRepository;
import com.opzin.analytics_backend.service.facade.AuthManager;
import com.opzin.analytics_backend.service.security.JwtService;
import com.opzin.analytics_backend.service.security.RefreshTokenService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthManager authManager;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final UserRepository userRepository;

    @Value("${jwt.access-expiration-ms:900000}")
    private long accessExpirationMs;

    @Value("${jwt.refresh-expiration-ms:604800000}")
    private long refreshExpirationMs;

    @PostMapping("/register")
    public ResponseEntity<User> register(@RequestBody RegisterRequest request) {
        try {
            User user = authManager.register(request.getUsername(), request.getEmail(), request.getPassword());
            return ResponseEntity.ok(user);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request, HttpServletResponse response) {
        AuthResponse userInfo = authManager.login(request.getUsername(), request.getPassword());

        String accessToken = jwtService.generateAccessToken(userInfo.getUsername(), userInfo.getRole());
        RefreshToken refreshToken = refreshTokenService.create(userInfo.getUsername());

        setTokenCookie(response, "access_token", accessToken, accessExpirationMs / 1000, "/");
        setTokenCookie(response, "refresh_token", refreshToken.getToken(), refreshExpirationMs / 1000, "/");

        return ResponseEntity.ok(userInfo);
    }

    @PostMapping("/refresh")
    public ResponseEntity<Void> refresh(HttpServletRequest request, HttpServletResponse response) {
        String refreshTokenValue = extractCookie(request, "refresh_token");
        if (refreshTokenValue == null) {
            return ResponseEntity.status(401).build();
        }

        RefreshToken refreshToken = refreshTokenService.findByToken(refreshTokenValue)
                .map(refreshTokenService::verifyExpiry)
                .orElse(null);

        if (refreshToken == null) {
            return ResponseEntity.status(401).build();
        }

        User user = userRepository.findByUsername(refreshToken.getUsername())
                .orElse(null);

        if (user == null) {
            return ResponseEntity.status(401).build();
        }

        String newAccessToken = jwtService.generateAccessToken(user.getUsername(), user.getRole().name());
        setTokenCookie(response, "access_token", newAccessToken, accessExpirationMs / 1000, "/");

        return ResponseEntity.ok().build();
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request, HttpServletResponse response) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName())) {
            refreshTokenService.deleteByUsername(auth.getName());
        } else {
            String refreshTokenValue = extractCookie(request, "refresh_token");
            if (refreshTokenValue != null) {
                refreshTokenService.findByToken(refreshTokenValue)
                        .ifPresent(rt -> refreshTokenService.deleteByUsername(rt.getUsername()));
            }
        }
        clearCookie(response, "access_token", "/");
        clearCookie(response, "refresh_token", "/");
        return ResponseEntity.ok().build();
    }

    @GetMapping("/me")
    public ResponseEntity<AuthResponse> me() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getName())) {
            return ResponseEntity.status(401).build();
        }
        User user = userRepository.findByUsername(auth.getName()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(new AuthResponse(user.getUsername(), user.getEmail(), user.getRole().name()));
    }

    private void setTokenCookie(HttpServletResponse response, String name, String value, long maxAgeSeconds, String path) {
        ResponseCookie cookie = ResponseCookie.from(name, value)
                .httpOnly(true)
                .secure(false)
                .path(path)
                .maxAge(maxAgeSeconds)
                .sameSite("Strict")
                .build();
        response.addHeader("Set-Cookie", cookie.toString());
    }

    private void clearCookie(HttpServletResponse response, String name, String path) {
        ResponseCookie cookie = ResponseCookie.from(name, "")
                .httpOnly(true)
                .secure(false)
                .path(path)
                .maxAge(0)
                .sameSite("Strict")
                .build();
        response.addHeader("Set-Cookie", cookie.toString());
    }

    private String extractCookie(HttpServletRequest request, String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return null;
        for (Cookie cookie : cookies) {
            if (name.equals(cookie.getName())) return cookie.getValue();
        }
        return null;
    }
}
