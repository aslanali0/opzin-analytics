package com.opzin.analytics_backend.service.crud;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.opzin.analytics_backend.exception.InvalidTokenException;
import com.opzin.analytics_backend.exception.ResourceNotFoundException;
import com.opzin.analytics_backend.model.ReviewToken;
import com.opzin.analytics_backend.model.Sale;
import com.opzin.analytics_backend.repository.ReviewTokenRepository;

@ExtendWith(MockitoExtension.class)
class ReviewTokenServiceTest {

    @Mock
    private ReviewTokenRepository reviewTokenRepository;

    @InjectMocks
    private ReviewTokenService reviewTokenService;

    @Test
    @DisplayName("Should generate review link and save token")
    void shouldGenerateReviewLink() {
        Sale sale = new Sale();
        sale.setId(1L);

        String link = reviewTokenService.generateReviewLink(sale);

        assertTrue(link.startsWith("/review?token="));
        verify(reviewTokenRepository, times(1)).save(any(ReviewToken.class));
    }

    @Test
    @DisplayName("Should validate token successfully")
    void shouldValidateToken() {
        String token = "test-token";
        ReviewToken reviewToken = ReviewToken.builder()
                .token(token)
                .build();

        when(reviewTokenRepository.findByToken(token)).thenReturn(Optional.of(reviewToken));

        ReviewToken result = reviewTokenService.validateToken(token, 1L);

        assertEquals(token, result.getToken());
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException for invalid token")
    void shouldThrowExceptionForInvalidToken() {
        when(reviewTokenRepository.findByToken("invalid")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> reviewTokenService.validateToken("invalid", 1L));
    }

    @Test
    @DisplayName("Should consume token successfully")
    void shouldConsumeToken() {
        String token = "test-token";
        ReviewToken reviewToken = ReviewToken.builder()
                .token(token)
                .expiryDate(LocalDateTime.now().plusDays(1))
                .consumed(false)
                .build();

        when(reviewTokenRepository.findByToken(token)).thenReturn(Optional.of(reviewToken));

        ReviewToken result = reviewTokenService.consumeToken(token);

        assertTrue(result.isConsumed());
        verify(reviewTokenRepository, times(1)).save(reviewToken);
    }

    @Test
    @DisplayName("Should throw InvalidTokenException when token is expired or consumed")
    void shouldThrowInvalidTokenException() {
        String token = "expired-token";
        ReviewToken reviewToken = ReviewToken.builder()
                .token(token)
                .expiryDate(LocalDateTime.now().minusDays(1))
                .consumed(false)
                .build();

        when(reviewTokenRepository.findByToken(token)).thenReturn(Optional.of(reviewToken));

        assertThrows(InvalidTokenException.class, () -> reviewTokenService.consumeToken(token));
    }
}
