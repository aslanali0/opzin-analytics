package com.opzin.analytics_backend.service.factory;

import java.math.BigDecimal;

import org.springframework.stereotype.Component;

import com.opzin.analytics_backend.model.Customer;
import com.opzin.analytics_backend.model.Product;
import com.opzin.analytics_backend.model.Sale;
import com.opzin.analytics_backend.model.User;

@Component
public class OrderFactory {
  public Sale createSale(Product product, Customer customer, User processedBy, int quantity) {
    BigDecimal totalAmount = product.getTotalAmount(quantity);
    return Sale.builder()
        .product(product)
        .customer(customer)
        .processedBy(processedBy)
        .quantity(quantity)
        .totalAmount(totalAmount)
        .category(product.getCategory())
        .build();
  }
}
