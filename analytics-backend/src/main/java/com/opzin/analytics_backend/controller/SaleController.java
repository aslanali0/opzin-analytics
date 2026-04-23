package com.opzin.analytics_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.opzin.analytics_backend.dto.OrderResponse;
import com.opzin.analytics_backend.dto.ReviewRequest;
import com.opzin.analytics_backend.dto.SaleRequest;
import com.opzin.analytics_backend.dto.SaleResponse;
import com.opzin.analytics_backend.model.Review;
import com.opzin.analytics_backend.model.Sale;
import com.opzin.analytics_backend.service.facade.OrderManager;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/sales")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SaleController {
  private final OrderManager orderManager;

  @PostMapping
  public ResponseEntity<OrderResponse> createSale(@RequestBody SaleRequest request) {
    OrderResponse order = orderManager.processOrder(request);
    return ResponseEntity.ok(order);
  }

  @PostMapping("/review")
  public ResponseEntity<Review> addReviewToSale(@RequestBody ReviewRequest request) {
    Review review = orderManager.submitReview(request);
    return ResponseEntity.ok(review);
  }

  @GetMapping
  public ResponseEntity<List<SaleResponse>> getAllSales() {
    List<SaleResponse> sales = orderManager.getAllSales();
    return ResponseEntity.ok(sales);
  }

  @GetMapping("{id}")
  public ResponseEntity<SaleResponse> getSaleById(@PathVariable Long id) {
    return ResponseEntity.ok(orderManager.getSaleById(id));
  }
}
