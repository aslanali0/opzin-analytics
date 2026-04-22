package com.opzin.analytics_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.opzin.analytics_backend.dto.SaleRequest;
import com.opzin.analytics_backend.model.Sale;
import com.opzin.analytics_backend.model.User;
import com.opzin.analytics_backend.service.facade.OrderManager;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/sales")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SaleController {
  private final OrderManager orderManager;

  @PostMapping
  public ResponseEntity<Sale> createSale(@RequestBody SaleRequest request) {
    Sale sale = orderManager.processOrder(request);
    return ResponseEntity.ok(sale);
  }
}
