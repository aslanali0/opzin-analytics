package com.opzin.analytics_backend.dto;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class ProductRequest {
  private String name;
  private String category;
  private BigDecimal pricePerUnit;
  private int stock;
}
