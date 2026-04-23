package com.opzin.analytics_backend.model;

import java.time.LocalDateTime;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "review_tokens")
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewToken extends BaseEntity {

  @Column(nullable = false, unique = true)

  private String token;
  @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
  @JoinColumn(name = "sale_id", nullable = false)
  private Sale sale;

  @Column(nullable = false)
  private LocalDateTime expiryDate;

  @Setter
  private boolean consumed = false;

  public boolean isValid() {
    return !consumed && LocalDateTime.now().isBefore(expiryDate);
  }
}
