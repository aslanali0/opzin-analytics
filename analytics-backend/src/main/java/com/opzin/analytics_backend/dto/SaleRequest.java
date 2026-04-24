package com.opzin.analytics_backend.dto;

import lombok.Data;

@Data
public class SaleRequest {
  private Long productId;
  private Long customerId;
  private int quantity;
}
