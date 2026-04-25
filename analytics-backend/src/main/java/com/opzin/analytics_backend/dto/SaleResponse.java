package com.opzin.analytics_backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SaleResponse {
  private Long id;
  private Long productId;
  private String productName;
  private String customerName;
  private Long customerId;
  private String processedBy;
  private String category;
  private BigDecimal totalAmount;
  private LocalDateTime createdAt;
  private boolean hasReview;
  private String reviewContent;
  private int reviewRating;
  private LocalDateTime reviewCreatedAt;
  private String reviewToken;

}
