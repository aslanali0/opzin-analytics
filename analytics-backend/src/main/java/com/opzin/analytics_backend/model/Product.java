package com.opzin.analytics_backend.model;

import java.math.BigDecimal;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product extends BaseEntity {
  private String name;
  private int stock;
  private String category;
  private BigDecimal pricePerUnit;

  public BigDecimal getTotalAmount(int quantity) {
    return pricePerUnit.multiply(BigDecimal.valueOf(quantity));
  }
}
