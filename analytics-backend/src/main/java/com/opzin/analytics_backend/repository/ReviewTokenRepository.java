package com.opzin.analytics_backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.opzin.analytics_backend.model.ReviewToken;

@Repository
public interface ReviewTokenRepository extends JpaRepository<ReviewToken, Long> {
  Optional<ReviewToken> findByToken(String token);
}
