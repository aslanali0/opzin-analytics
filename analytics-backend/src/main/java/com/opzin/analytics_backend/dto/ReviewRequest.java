package com.opzin.analytics_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReviewRequest {
  private String token; // Token to validate the review submission
  private Long saleId;
  private String content;
  private Integer rating; // Assuming rating is an integer value, e.g., 1-5
}
