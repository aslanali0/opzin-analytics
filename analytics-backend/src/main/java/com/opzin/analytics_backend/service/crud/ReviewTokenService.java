package com.opzin.analytics_backend.service.crud;

import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.opzin.analytics_backend.exception.InvalidTokenException;
import com.opzin.analytics_backend.exception.ResourceNotFoundException;
import com.opzin.analytics_backend.model.ReviewToken;
import com.opzin.analytics_backend.model.Sale;
import com.opzin.analytics_backend.repository.ReviewTokenRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReviewTokenService {

  private final ReviewTokenRepository reviewTokenRepository;

  @Transactional
  public String generateReviewLink(Sale sale) {
    String token = UUID.randomUUID().toString();

    ReviewToken reviewToken = ReviewToken.builder()
        .token(token)
        .sale(sale)
        .expiryDate(LocalDateTime.now().plusDays(7))
        .consumed(false)
        .build();

    reviewTokenRepository.save(reviewToken);

    // Just for testing, in production this should be an environment variable
    return "/review?token=" + token;
  }

  @Transactional
  public ReviewToken validateToken(String token, Long saleId) {
    ReviewToken reviewToken = reviewTokenRepository.findByToken(token)
        .orElseThrow(() -> new ResourceNotFoundException("Invalid token!"));

    return reviewToken;

  }

  @Transactional
  public ReviewToken consumeToken(String token) {
    ReviewToken reviewToken = validateToken(token, null);
    if (!reviewToken.isValid()) {
      throw new InvalidTokenException();
    }
    reviewToken.setConsumed(true);
    reviewTokenRepository.save(reviewToken);
    return reviewToken;
  }
}
