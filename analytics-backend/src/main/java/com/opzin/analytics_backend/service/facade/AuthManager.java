package com.opzin.analytics_backend.service.facade;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import com.opzin.analytics_backend.dto.AuthResponse;
import com.opzin.analytics_backend.model.User;
import com.opzin.analytics_backend.repository.UserRepository;
import com.opzin.analytics_backend.service.factory.UserFactory;
import com.opzin.analytics_backend.service.security.JwtService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class AuthManager {
  private final UserRepository userRepository;
  private final UserFactory userFactory;
  private final AuthenticationManager authenticationManager;
  private final JwtService jwtService;

  public AuthResponse login(String username, String password) {
    Authentication authentication = authenticationManager.authenticate(
        new UsernamePasswordAuthenticationToken(username, password));

    if (authentication.isAuthenticated()) {
      User user = userRepository.findByUsername(username)
          .orElseThrow(() -> new RuntimeException("User not found!"));
      return new AuthResponse(user.getUsername(), user.getEmail(), user.getRole().name());
    }

    throw new RuntimeException("Invalid credentials!");
  }

  @Transactional
  public User register(String username, String email, String password) {
    if (userRepository.existsByUsernameIgnoreCase(username)) {
      throw new RuntimeException("Username already taken!");
    }
    return userRepository.save(userFactory.createNewUser(username, email, password));
  }
}
