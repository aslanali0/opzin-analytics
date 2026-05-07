package com.opzin.analytics_backend.service.facade;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

import com.opzin.analytics_backend.exception.ConflictException;
import com.opzin.analytics_backend.exception.ResourceNotFoundException;
import com.opzin.analytics_backend.model.User;
import com.opzin.analytics_backend.repository.UserRepository;
import com.opzin.analytics_backend.service.factory.UserFactory;
import com.opzin.analytics_backend.service.security.JwtService;

@ExtendWith(MockitoExtension.class)
class AuthManagerTest {

    @Mock private UserRepository userRepository;
    @Mock private UserFactory userFactory;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private JwtService jwtService;

    @InjectMocks private AuthManager authManager;

    @Test
    @DisplayName("Should return JWT token on successful login")
    void shouldReturnTokenOnLogin() {
        Authentication auth = mock(Authentication.class);
        when(auth.isAuthenticated()).thenReturn(true);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);

        User user = User.builder().username("alice").role(User.Role.USER).build();
        when(userRepository.findByUsername("alice")).thenReturn(Optional.of(user));
        when(jwtService.generateToken("alice", "USER")).thenReturn("jwt-token");

        assertEquals("jwt-token", authManager.login("alice", "password"));
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when authenticated user is missing from DB")
    void shouldThrowWhenUserMissingFromDb() {
        Authentication auth = mock(Authentication.class);
        when(auth.isAuthenticated()).thenReturn(true);
        when(authenticationManager.authenticate(any())).thenReturn(auth);
        when(userRepository.findByUsername("ghost")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> authManager.login("ghost", "pass"));
    }

    @Test
    @DisplayName("Should save and return new user on successful registration")
    void shouldRegisterNewUser() {
        when(userRepository.existsByUsernameIgnoreCase("alice")).thenReturn(false);
        User newUser = User.builder().username("alice").email("a@b.com").build();
        when(userFactory.createNewUser("alice", "a@b.com", "pass")).thenReturn(newUser);
        when(userRepository.save(newUser)).thenReturn(newUser);

        User result = authManager.register("alice", "a@b.com", "pass");

        assertEquals("alice", result.getUsername());
        verify(userRepository).save(newUser);
    }

    @Test
    @DisplayName("Should throw ConflictException when username is already taken")
    void shouldThrowOnDuplicateUsername() {
        when(userRepository.existsByUsernameIgnoreCase("alice")).thenReturn(true);

        assertThrows(ConflictException.class, () -> authManager.register("alice", "a@b.com", "pass"));
        verify(userRepository, never()).save(any());
    }
}
