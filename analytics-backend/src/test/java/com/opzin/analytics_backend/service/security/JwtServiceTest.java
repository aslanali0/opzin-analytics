package com.opzin.analytics_backend.service.security;

import static org.junit.jupiter.api.Assertions.*;

import java.io.InputStream;
import java.util.Properties;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

class JwtServiceTest {

  private static String testSecret;
  private JwtService jwtService;

  @BeforeAll
  static void loadSecret() throws Exception {
    Properties props = new Properties();
    try (InputStream is = JwtServiceTest.class.getResourceAsStream("/application.properties")) {
      props.load(is);
    }
    testSecret = props.getProperty("jwt.secret");
  }

  @BeforeEach
  void setUp() {
    jwtService = new JwtService();
    ReflectionTestUtils.setField(jwtService, "SECRET_KEY", testSecret);
  }

  @Test
  @DisplayName("Should extract username from generated token")
  void shouldExtractUsername() {
    String token = jwtService.generateToken("alice", "USER");
    assertEquals("alice", jwtService.extractUsername(token));
  }

  @Test
  @DisplayName("Should extract role claim from generated token")
  void shouldExtractRole() {
    String token = jwtService.generateToken("alice", "ADMIN");
    assertEquals("ADMIN", jwtService.extractRole(token));
  }

  @Test
  @DisplayName("Should validate token when username matches")
  void shouldValidateTokenForMatchingUsername() {
    String token = jwtService.generateToken("alice", "USER");
    assertTrue(jwtService.isTokenValid(token, "alice"));
  }

  @Test
  @DisplayName("Should reject token when username does not match")
  void shouldRejectTokenForWrongUsername() {
    String token = jwtService.generateToken("alice", "USER");
    assertFalse(jwtService.isTokenValid(token, "bob"));
  }

  @Test
  @DisplayName("Should embed correct role for ADMIN user")
  void shouldEmbedAdminRole() {
    String token = jwtService.generateToken("admin", "ADMIN");
    assertEquals("ADMIN", jwtService.extractRole(token));
    assertTrue(jwtService.isTokenValid(token, "admin"));
  }
}
