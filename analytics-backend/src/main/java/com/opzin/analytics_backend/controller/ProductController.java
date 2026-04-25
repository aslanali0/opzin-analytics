package com.opzin.analytics_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.opzin.analytics_backend.dto.ProductResponse;
import com.opzin.analytics_backend.repository.ProductRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProductController {

  private final ProductRepository productRepository;

  @GetMapping
  public ResponseEntity<List<ProductResponse>> getAllProducts() {
    List<ProductResponse> products = productRepository.findAll().stream()
        .map(p -> ProductResponse.builder()
            .id(p.getId())
            .name(p.getName())
            .category(p.getCategory())
            .pricePerUnit(p.getPricePerUnit())
            .stock(p.getStock())
            .build())
        .toList();
    return ResponseEntity.ok(products);
  }
}
