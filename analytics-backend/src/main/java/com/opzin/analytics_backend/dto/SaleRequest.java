package com.opzin.analytics_backend.dto;

import com.opzin.analytics_backend.model.Product;

import lombok.Data;

@Data
public class SaleRequest {
  private Long productId;
  private Long customerId;
  private int quantity;
}
