package com.opzin.analytics_backend.service.facade;

import com.opzin.analytics_backend.dto.OrderResponse;
import com.opzin.analytics_backend.dto.ReviewRequest;
import com.opzin.analytics_backend.dto.SaleRequest;
import com.opzin.analytics_backend.dto.SaleResponse;
import com.opzin.analytics_backend.model.Customer;
import com.opzin.analytics_backend.model.Product;
import com.opzin.analytics_backend.model.Review;
import com.opzin.analytics_backend.model.ReviewToken;
import com.opzin.analytics_backend.model.Sale;
import com.opzin.analytics_backend.model.User;
import com.opzin.analytics_backend.repository.SaleRepository;
import com.opzin.analytics_backend.repository.UserRepository;
import com.opzin.analytics_backend.service.crud.*;
import com.opzin.analytics_backend.service.factory.OrderFactory;
import com.opzin.analytics_backend.service.sentiment.SentimentService;

import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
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
  private final ReviewTokenService reviewTokenService;
  private final SentimentService sentimentService;

  @Transactional
  public OrderResponse processOrder(SaleRequest saleRequest) {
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
    saleRepository.save(sale);
    String reviewLink = reviewTokenService.generateReviewLink(sale);
    SaleResponse saleResponse = SaleResponse.builder()
        .id(sale.getId())
        .productName(sale.getProduct().getName())
        .customerName(sale.getCustomer().getName())
        .totalAmount(sale.getTotalAmount())
        .createdAt(sale.getCreatedAt())
        .build();
    OrderResponse orderResponse = OrderResponse.builder()
        .sale(saleResponse)
        .reviewLink(reviewLink)
        .build();
    return orderResponse;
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

  @Transactional
  public Review submitReview(ReviewRequest reviewRequest) {
    Sale sale = saleRepository.findById(reviewRequest.getSaleId())
        .orElseThrow(() -> new RuntimeException("Sale not found!"));
    if (sale.getReview() != null) {
      throw new RuntimeException("Review already exists for this sale!");
    }
    ReviewToken reviewToken = reviewTokenService.validateToken(reviewRequest.getToken(), reviewRequest.getSaleId());
    if (reviewToken == null) {
      throw new RuntimeException("Invalid or expired token!");
    }

    Review review = Review.builder()
        .content(reviewRequest.getContent())
        .rating(reviewRequest.getRating())
        .sale(sale)
        .build();
    sale.setReview(review);
    saleRepository.save(sale); // Cascade will save the review
    sentimentService.processReviewSentiment(sale.getProduct().getId(), sale.getId(), reviewRequest.getContent());
    return review;
  }

  @Transactional(readOnly = true)
  public SaleResponse getSaleById(Long id) {
    Sale sale = saleRepository.findById(id)
        .orElseThrow(() -> new RuntimeException("Sale not found!"));
    Review review = sale.getReview();
    ReviewToken reviewToken = sale.getReviewToken();
    boolean hasReview = review != null;
    return SaleResponse.builder()
        .id(sale.getId())
        .productName(sale.getProduct().getName())
        .category(sale.getProduct().getCategory())
        .customerName(sale.getCustomer().getName())
        .customerId(sale.getCustomer().getId())
        .processedBy(sale.getProcessedBy().getUsername())
        .totalAmount(sale.getTotalAmount())
        .hasReview(hasReview)
        .reviewContent(hasReview ? review.getContent() : null)
        .reviewRating(hasReview ? review.getRating() : 0)
        .reviewCreatedAt(hasReview ? review.getCreatedAt() : null)
        .reviewToken(hasReview ? null : reviewToken.getToken())
        .createdAt(sale.getCreatedAt())
        .build();
  }

}
