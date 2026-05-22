package com.opzin.analytics_backend.service.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
    }

    @Test
    void generateAccessToken_returnsNonNullToken() {
        String token = jwtService.generateAccessToken("alice", "USER");
        assertThat(token).isNotBlank();
    }

    @Test
    void extractUsername_returnsCorrectSubject() {
        String token = jwtService.generateAccessToken("alice", "USER");
        assertThat(jwtService.extractUsername(token)).isEqualTo("alice");
    }

    @Test
    void extractRole_returnsCorrectRole() {
        String token = jwtService.generateAccessToken("alice", "ADMIN");
        assertThat(jwtService.extractRole(token)).isEqualTo("ADMIN");
    }

    @Test
    void isTokenValid_returnsTrueForFreshToken() {
        String token = jwtService.generateAccessToken("alice", "USER");
        assertThat(jwtService.isTokenValid(token, "alice")).isTrue();
    }

    @Test
    void isTokenValid_returnsFalseForWrongUsername() {
        String token = jwtService.generateAccessToken("alice", "USER");
        assertThat(jwtService.isTokenValid(token, "bob")).isFalse();
    }

    @Test
    void generateAccessToken_differentUsersProduceDifferentTokens() {
        String token1 = jwtService.generateAccessToken("alice", "USER");
        String token2 = jwtService.generateAccessToken("bob", "USER");
        assertThat(token1).isNotEqualTo(token2);
    }

    @Test
    void generateAccessToken_sameUserTwiceProducesUniqueTokens() throws InterruptedException {
        String token1 = jwtService.generateAccessToken("alice", "USER");
        Thread.sleep(1100); // JWT timestamps are second-precision; need >1s gap
        String token2 = jwtService.generateAccessToken("alice", "USER");
        assertThat(token1).isNotEqualTo(token2);
    }

    @Test
    void extractUsername_throwsOnTamperedToken() {
        String token = jwtService.generateAccessToken("alice", "USER");
        String tampered = token.substring(0, token.length() - 5) + "XXXXX";
        assertThatThrownBy(() -> jwtService.extractUsername(tampered))
                .isInstanceOf(Exception.class);
    }
}
