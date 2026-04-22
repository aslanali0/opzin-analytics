package com.opzin.analytics_backend.service.factory;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.opzin.analytics_backend.model.User;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class UserFactory {
  private final PasswordEncoder passwordEncoder;

  public User createNewUser(String username, String email, String password) {
    return User.builder()
        .username(username)
        .email(email)
        .password(passwordEncoder.encode(password))
        .role(User.Role.USER)
        .build();
  }
}
