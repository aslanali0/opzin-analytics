package com.opzin.analytics_backend.service.crud;

import java.math.BigDecimal;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import com.opzin.analytics_backend.exception.ResourceNotFoundException;
import com.opzin.analytics_backend.model.Product;
import com.opzin.analytics_backend.repository.ProductRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProductService {
  private final ProductRepository productRepository;

  public Product createProduct(String name, String category, BigDecimal price, int stock) {
    Product product = Product.builder()
        .name(name)
        .category(category)
        .pricePerUnit(price)
        .stock(stock)
        .build();
    return productRepository.save(product);
  }

  @Cacheable(value = "products", key = "#id")
  public Product getProductById(Long id) {
    return productRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Product not found!"));
  }

  @CacheEvict(value = "products", key = "#id")
  public void updateStock(Long id, int newStock) {
    Product product = getProductById(id);
    product.setStock(newStock);
    productRepository.save(product);
  }
}
