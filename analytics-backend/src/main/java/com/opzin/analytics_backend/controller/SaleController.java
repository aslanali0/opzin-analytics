package com.opzin.analytics_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.opzin.analytics_backend.dto.OrderResponse;
import com.opzin.analytics_backend.dto.PagedResponse;
import com.opzin.analytics_backend.dto.ReviewRequest;
import com.opzin.analytics_backend.dto.SaleRequest;
import com.opzin.analytics_backend.dto.SaleResponse;
import com.opzin.analytics_backend.dto.SalesStatsResponse;
import com.opzin.analytics_backend.model.Review;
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
    return ResponseEntity.ok(orderManager.processOrder(request));
  }

  @PostMapping("/review")
  public ResponseEntity<Review> addReviewToSale(@RequestBody ReviewRequest request) {
    return ResponseEntity.ok(orderManager.submitReview(request));
  }

  @GetMapping("/review")
  public boolean hasSaleReviewed(@RequestParam Long saleId, @RequestParam String token) {
    return orderManager.hasUserReviewedSale(saleId, token);
  }

  @GetMapping
  public ResponseEntity<PagedResponse<SaleResponse>> getAllSales(
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "8") int size,
      @RequestParam(defaultValue = "") String search) {
    return ResponseEntity.ok(orderManager.getAllSales(page, size, search));
  }

  @GetMapping("/stats")
  public ResponseEntity<SalesStatsResponse> getStats() {
    return ResponseEntity.ok(orderManager.getStats());
  }

  @GetMapping("/{id}")
  public ResponseEntity<SaleResponse> getSaleById(@PathVariable Long id) {
    return ResponseEntity.ok(orderManager.getSaleById(id));
  }
}
