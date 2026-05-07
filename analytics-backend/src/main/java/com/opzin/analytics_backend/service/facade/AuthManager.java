package com.opzin.analytics_backend.service.facade;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import com.opzin.analytics_backend.exception.ConflictException;
import com.opzin.analytics_backend.exception.InvalidCredentialsException;
import com.opzin.analytics_backend.exception.ResourceNotFoundException;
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

  public String login(String username, String password) {
    Authentication authentication = authenticationManager.authenticate(
        new UsernamePasswordAuthenticationToken(username, password));

    if (authentication.isAuthenticated()) {
      User user = userRepository.findByUsername(username)
          .orElseThrow(() -> new ResourceNotFoundException("User not found!"));
      return jwtService.generateToken(username, user.getRole().name());
    }

    throw new InvalidCredentialsException();
  }

  @Transactional
  public User register(String username, String email, String password) {
    if (userRepository.existsByUsernameIgnoreCase(username)) {
      throw new ConflictException("Username already taken!");
    }
    return userRepository.save(userFactory.createNewUser(username, email, password));
  }
}
