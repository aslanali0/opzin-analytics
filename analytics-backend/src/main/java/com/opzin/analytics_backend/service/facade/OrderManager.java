package com.opzin.analytics_backend.service.facade;

import com.opzin.analytics_backend.exception.ConflictException;
import com.opzin.analytics_backend.exception.InsufficientStockException;
import com.opzin.analytics_backend.exception.ResourceNotFoundException;
import com.opzin.analytics_backend.dto.OrderResponse;
import com.opzin.analytics_backend.dto.PagedResponse;
import com.opzin.analytics_backend.dto.ReviewRequest;
import com.opzin.analytics_backend.dto.SaleRequest;
import com.opzin.analytics_backend.dto.SaleResponse;
import com.opzin.analytics_backend.dto.SalesStatsResponse;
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

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class OrderManager {

  private final ProductService productService;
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
      throw new InsufficientStockException(product.getStock());
    }

    productService.updateStock(saleRequest.getProductId(), product.getStock() - saleRequest.getQuantity());
    Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    String username = principal.toString();
    if (principal instanceof UserDetails) {
      username = ((UserDetails) principal).getUsername();
    }
    User currentUser = userRepository.findByUsername(username)
        .orElseThrow(() -> new ResourceNotFoundException("User not found!"));
    Customer customer = customerService.getById(saleRequest.getCustomerId());
    Sale sale = orderFactory.createSale(product, customer, currentUser, saleRequest.getQuantity());
    saleRepository.save(sale);
    String reviewLink = reviewTokenService.generateReviewLink(sale);
    SaleResponse saleResponse = SaleResponse.builder()
        .id(sale.getId())
        .productName(sale.getProduct().getName())
        .customerName(sale.getCustomer().getName())
        .totalAmount(sale.getTotalAmount())
        .hasReview(false)
        .createdAt(sale.getCreatedAt())
        .build();
    return OrderResponse.builder()
        .sale(saleResponse)
        .reviewLink(reviewLink)
        .build();
  }

  public boolean hasUserReviewedSale(Long saleId, String token) {
    reviewTokenService.validateToken(token, saleId);
    Sale sale = saleRepository.findById(saleId)
        .orElseThrow(() -> new ResourceNotFoundException("Sale not found!"));
    return sale.getReview() != null;
  }

  @Transactional(readOnly = true)
  public PagedResponse<SaleResponse> getAllSales(int page, int size, String search) {
    var pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
    Page<Sale> salePage = (search != null && !search.isBlank())
        ? saleRepository.findByCustomer_NameContainingIgnoreCase(search, pageable)
        : saleRepository.findAll(pageable);

    List<SaleResponse> content = salePage.getContent().stream()
        .map(sale -> SaleResponse.builder()
            .id(sale.getId())
            .productId(sale.getProduct().getId())
            .productName(sale.getProduct().getName())
            .customerName(sale.getCustomer().getName())
            .customerId(sale.getCustomer().getId())
            .category(sale.getCategory())
            .reviewContent(sale.getReview() != null ? sale.getReview().getContent() : null)
            .reviewRating(sale.getReview() != null ? sale.getReview().getRating() : 0)
            .hasReview(sale.getReview() != null)
            .reviewCreatedAt(sale.getReview() != null ? sale.getReview().getCreatedAt() : null)
            .reviewToken(sale.getReviewToken() != null ? sale.getReviewToken().getToken() : null)
            .processedBy(sale.getProcessedBy().getUsername())
            .totalAmount(sale.getTotalAmount())
            .createdAt(sale.getCreatedAt())
            .build())
        .toList();

    return PagedResponse.<SaleResponse>builder()
        .content(content)
        .page(page)
        .size(size)
        .totalElements(salePage.getTotalElements())
        .totalPages(salePage.getTotalPages())
        .build();
  }

  @Transactional(readOnly = true)
  public SalesStatsResponse getStats() {
    long totalSales = saleRepository.count();
    BigDecimal totalAmount = saleRepository.sumTotalAmount();
    BigDecimal avgAmount = totalSales > 0
        ? totalAmount.divide(BigDecimal.valueOf(totalSales), 2, RoundingMode.HALF_UP)
        : BigDecimal.ZERO;

    LocalDateTime since = LocalDateTime.now().minusDays(6).toLocalDate().atStartOfDay();
    List<Sale> recentSales = saleRepository.findSince(since);

    List<SalesStatsResponse.DayStat> last7Days = new ArrayList<>();
    for (int i = 6; i >= 0; i--) {
      LocalDate date = LocalDate.now().minusDays(i);
      BigDecimal dayTotal = recentSales.stream()
          .filter(s -> s.getCreatedAt() != null && s.getCreatedAt().toLocalDate().equals(date))
          .map(Sale::getTotalAmount)
          .filter(Objects::nonNull)
          .reduce(BigDecimal.ZERO, BigDecimal::add);
      last7Days.add(SalesStatsResponse.DayStat.builder()
          .date(date.toString())
          .total(dayTotal)
          .build());
    }

    return SalesStatsResponse.builder()
        .totalSales(totalSales)
        .totalAmount(totalAmount)
        .avgAmount(avgAmount)
        .last7Days(last7Days)
        .build();
  }

  @Transactional
  public Review submitReview(ReviewRequest reviewRequest) {
    Sale sale = saleRepository.findById(reviewRequest.getSaleId())
        .orElseThrow(() -> new ResourceNotFoundException("Sale not found!"));
    if (sale.getReview() != null) {
      throw new ConflictException("Review already exists for this sale!");
    }
    ReviewToken reviewToken = reviewTokenService.validateToken(reviewRequest.getToken(), reviewRequest.getSaleId());

    Review review = Review.builder()
        .content(reviewRequest.getContent())
        .rating(reviewRequest.getRating())
        .sale(sale)
        .build();
    sale.setReview(review);
    saleRepository.save(sale);
    sentimentService.processReviewSentiment(sale.getProduct().getId(), sale.getId(), reviewRequest.getContent());
    return review;
  }

  @Transactional(readOnly = true)
  public SaleResponse getSaleById(Long id) {
    Sale sale = saleRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Sale not found!"));
    Review review = sale.getReview();
    ReviewToken reviewToken = sale.getReviewToken();
    boolean hasReview = review != null;
    return SaleResponse.builder()
        .id(sale.getId())
        .productId(sale.getProduct().getId())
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
