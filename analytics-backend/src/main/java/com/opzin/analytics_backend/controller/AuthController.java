package com.opzin.analytics_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.opzin.analytics_backend.dto.LoginRequest;
import com.opzin.analytics_backend.dto.RegisterRequest;
import com.opzin.analytics_backend.model.User;
import com.opzin.analytics_backend.service.facade.AuthManager;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
  private final AuthManager authManager;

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
  public ResponseEntity<String> login(@RequestBody LoginRequest request) {
    String token = authManager.login(request.getUsername(), request.getPassword());
    return ResponseEntity.ok(token);
  }
}
