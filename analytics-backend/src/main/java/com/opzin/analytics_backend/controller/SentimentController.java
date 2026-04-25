package com.opzin.analytics_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.opzin.analytics_backend.dto.SentimentListResponse;
import com.opzin.analytics_backend.service.sentiment.SentimentClient;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/sentiments")
@RequiredArgsConstructor
public class SentimentController {

  private final SentimentClient sentimentClient;

  @GetMapping
  public ResponseEntity<SentimentListResponse> getSentiments(
      @RequestParam(defaultValue = "100") int limit,
      @RequestParam(defaultValue = "0") int skip) {
    SentimentListResponse response = sentimentClient.getSentiments(limit, skip);
    return response != null ? ResponseEntity.ok(response) : ResponseEntity.ok(new SentimentListResponse());
  }

  @GetMapping("/product/{productId}")
  public ResponseEntity<SentimentListResponse> getSentimentsByProduct(@PathVariable Long productId) {
    SentimentListResponse response = sentimentClient.getSentimentsByProduct(productId);
    return response != null ? ResponseEntity.ok(response) : ResponseEntity.ok(new SentimentListResponse());
  }

  @GetMapping("/sale/{saleId}")
  public ResponseEntity<SentimentListResponse> getSentimentsBySale(@PathVariable Long saleId) {
    SentimentListResponse response = sentimentClient.getSentimentsBySale(saleId);
    return response != null ? ResponseEntity.ok(response) : ResponseEntity.ok(new SentimentListResponse());
  }
}
