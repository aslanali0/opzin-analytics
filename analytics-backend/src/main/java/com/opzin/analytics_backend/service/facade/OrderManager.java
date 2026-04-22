package com.opzin.analytics_backend.service.facade;

import com.opzin.analytics_backend.dto.SaleRequest;
import com.opzin.analytics_backend.dto.SaleResponse;
import com.opzin.analytics_backend.model.Customer;
import com.opzin.analytics_backend.model.Product;
import com.opzin.analytics_backend.model.Sale;
import com.opzin.analytics_backend.model.User;
import com.opzin.analytics_backend.repository.SaleRepository;
import com.opzin.analytics_backend.repository.UserRepository;
import com.opzin.analytics_backend.service.crud.*;
import com.opzin.analytics_backend.service.factory.OrderFactory;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class OrderManager {

  private final ProductService productService; // @Cacheable
  private final SaleRepository saleRepository;
  private final CustomerService customerService;
  private final OrderFactory orderFactory;
  private final UserRepository userRepository;

  @Transactional
  public Sale processOrder(SaleRequest saleRequest) {
    Product product = productService.getProductById(saleRequest.getProductId());

    if (product.getStock() < saleRequest.getQuantity()) {
      throw new RuntimeException("Insufficient Stock! " + product.getStock());
    }

    productService.updateStock(saleRequest.getProductId(), product.getStock() - saleRequest.getQuantity());
    Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    String username = principal.toString();
    if (principal instanceof UserDetails) {
      username = ((UserDetails) principal).getUsername();
    }
    User currentUser = userRepository.findByUsername(username)
        .orElseThrow(() -> new RuntimeException("User not found!"));
    Customer customer = customerService.getById(saleRequest.getCustomerId());

    Sale sale = orderFactory.createSale(product, customer, currentUser, saleRequest.getQuantity());

    return saleRepository.save(sale);
  }

  @Transactional(readOnly = true)
  public List<SaleResponse> getAllSales() {
    List<Sale> sales = saleRepository.findAll();
    return sales.stream().map(sale -> SaleResponse.builder()
        .id(sale.getId())
        .productName(sale.getProduct().getName())
        .customerName(sale.getCustomer().getName())
        .totalAmount(sale.getTotalAmount())
        .createdAt(sale.getCreatedAt())
        .build())
        .toList();
  }

  @Transactional(readOnly = true)
  public SaleResponse getSaleById(Long id) {
    Sale sale = saleRepository.findById(id)
        .orElseThrow(() -> new RuntimeException("Sale not found!"));
    return SaleResponse.builder()
        .id(sale.getId())
        .productName(sale.getProduct().getName())
        .category(sale.getProduct().getCategory())
        .customerName(sale.getCustomer().getName())
        .customerId(sale.getCustomer().getId())
        .processedBy(sale.getProcessedBy().getUsername())
        .totalAmount(sale.getTotalAmount())
        .createdAt(sale.getCreatedAt())
        .build();
  }

}
