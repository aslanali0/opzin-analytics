package com.opzin.analytics_backend.service.facade;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;

import com.opzin.analytics_backend.dto.OrderResponse;
import com.opzin.analytics_backend.dto.PagedResponse;
import com.opzin.analytics_backend.dto.ReviewRequest;
import com.opzin.analytics_backend.dto.SaleRequest;
import com.opzin.analytics_backend.dto.SaleResponse;
import com.opzin.analytics_backend.dto.SalesStatsResponse;
import com.opzin.analytics_backend.exception.ConflictException;
import com.opzin.analytics_backend.exception.InsufficientStockException;
import com.opzin.analytics_backend.exception.ResourceNotFoundException;
import com.opzin.analytics_backend.model.Customer;
import com.opzin.analytics_backend.model.Product;
import com.opzin.analytics_backend.model.Review;
import com.opzin.analytics_backend.model.ReviewToken;
import com.opzin.analytics_backend.model.Sale;
import com.opzin.analytics_backend.model.User;
import com.opzin.analytics_backend.repository.SaleRepository;
import com.opzin.analytics_backend.repository.UserRepository;
import com.opzin.analytics_backend.service.crud.CustomerService;
import com.opzin.analytics_backend.service.crud.ProductService;
import com.opzin.analytics_backend.service.crud.ReviewTokenService;
import com.opzin.analytics_backend.service.factory.OrderFactory;
import com.opzin.analytics_backend.service.sentiment.SentimentService;

@ExtendWith(MockitoExtension.class)
class OrderManagerTest {

    @Mock
    private ProductService productService;
    @Mock
    private SaleRepository saleRepository;
    @Mock
    private CustomerService customerService;
    @Mock
    private OrderFactory orderFactory;
    @Mock
    private UserRepository userRepository;
    @Mock
    private ReviewTokenService reviewTokenService;
    @Mock
    private SentimentService sentimentService;

    @Mock
    private SecurityContext securityContext;
    @Mock
    private Authentication authentication;
    @Mock
    private UserDetails userDetails;

    @InjectMocks
    private OrderManager orderManager;

    @BeforeEach
    void setUp() {
        SecurityContextHolder.setContext(securityContext);
    }

    @Test
    @DisplayName("Should process order successfully")
    void shouldProcessOrderSuccessfully() {
        // Given
        SaleRequest request = new SaleRequest();
        request.setProductId(1L);
        request.setCustomerId(2L);
        request.setQuantity(5);

        Product product = new Product();
        product.setId(1L);
        product.setStock(10);
        product.setName("Product A");

        Customer customer = new Customer();
        customer.setId(2L);
        customer.setName("Customer B");

        User user = new User();
        user.setUsername("admin");

        Sale sale = new Sale();
        sale.setId(3L);
        sale.setProduct(product);
        sale.setCustomer(customer);
        sale.setTotalAmount(BigDecimal.valueOf(100));

        when(productService.getProductById(1L)).thenReturn(product);
        when(securityContext.getAuthentication()).thenReturn(authentication);
        when(authentication.getPrincipal()).thenReturn(userDetails);
        when(userDetails.getUsername()).thenReturn("admin");
        when(userRepository.findByUsername("admin")).thenReturn(Optional.of(user));
        when(customerService.getById(2L)).thenReturn(customer);
        when(orderFactory.createSale(any(), any(), any(), anyInt())).thenReturn(sale);
        when(reviewTokenService.generateReviewLink(sale)).thenReturn("/review?token=abc");

        // When
        OrderResponse response = orderManager.processOrder(request);

        // Then
        assertNotNull(response);
        assertEquals("/review?token=abc", response.getReviewLink());
        assertEquals("Product A", response.getSale().getProductName());
        verify(productService).updateStock(1L, 5);
        verify(saleRepository).save(sale);
    }

    @Test
    @DisplayName("Should throw InsufficientStockException when stock is low")
    void shouldThrowInsufficientStockException() {
        SaleRequest request = new SaleRequest();
        request.setProductId(1L);
        request.setQuantity(20);

        Product product = new Product();
        product.setStock(10);

        when(productService.getProductById(1L)).thenReturn(product);

        assertThrows(InsufficientStockException.class, () -> orderManager.processOrder(request));
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when user not found")
    void shouldThrowResourceNotFoundExceptionWhenUserNotFound() {
        SaleRequest request = new SaleRequest();
        request.setProductId(1L);
        request.setQuantity(5);

        Product product = new Product();
        product.setStock(10);

        when(productService.getProductById(1L)).thenReturn(product);
        when(securityContext.getAuthentication()).thenReturn(authentication);
        when(authentication.getPrincipal()).thenReturn("admin");
        when(userRepository.findByUsername("admin")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> orderManager.processOrder(request));
    }

    // --- hasUserReviewedSale ---

    @Test
    @DisplayName("Should return true when sale already has a review")
    void shouldReturnTrueWhenSaleHasReview() {
        ReviewToken token = mock(ReviewToken.class);
        Review review = Review.builder().content("great").rating(5).build();
        Sale sale = new Sale();
        sale.setReview(review);

        when(reviewTokenService.validateToken("tok", 1L)).thenReturn(token);
        when(saleRepository.findById(1L)).thenReturn(Optional.of(sale));

        assertTrue(orderManager.hasUserReviewedSale(1L, "tok"));
    }

    @Test
    @DisplayName("Should return false when sale has no review yet")
    void shouldReturnFalseWhenSaleHasNoReview() {
        ReviewToken token = mock(ReviewToken.class);
        Sale sale = new Sale();

        when(reviewTokenService.validateToken("tok", 1L)).thenReturn(token);
        when(saleRepository.findById(1L)).thenReturn(Optional.of(sale));

        assertFalse(orderManager.hasUserReviewedSale(1L, "tok"));
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when sale not found in hasUserReviewedSale")
    void shouldThrowWhenSaleNotFoundInHasUserReviewedSale() {
        ReviewToken token = mock(ReviewToken.class);
        when(reviewTokenService.validateToken("tok", 99L)).thenReturn(token);
        when(saleRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> orderManager.hasUserReviewedSale(99L, "tok"));
    }

    // --- getAllSales ---

    @Test
    @DisplayName("Should return paged sales without search filter")
    void shouldReturnAllSalesWithoutSearch() {
        Product product = Product.builder().name("P1").category("Cat").build();
        product.setId(1L);
        Customer customer = new Customer();
        customer.setName("C1");
        customer.setId(2L);
        User user = User.builder().username("admin").build();

        Sale sale = new Sale();
        sale.setId(10L);
        sale.setProduct(product);
        sale.setCustomer(customer);
        sale.setProcessedBy(user);
        sale.setTotalAmount(BigDecimal.valueOf(200));

        Page<Sale> page = new PageImpl<>(List.of(sale));
        when(saleRepository.findAll(any(Pageable.class))).thenReturn(page);

        PagedResponse<SaleResponse> result = orderManager.getAllSales(0, 8, null);

        assertEquals(1, result.getContent().size());
        assertEquals("P1", result.getContent().get(0).getProductName());
        assertEquals(0, result.getPage());
    }

    @Test
    @DisplayName("Should filter sales by customer name when search is provided")
    void shouldFilterSalesBySearch() {
        Product product = Product.builder().name("P1").category("Cat").build();
        product.setId(1L);
        Customer customer = new Customer();
        customer.setName("Alice");
        customer.setId(2L);
        User user = User.builder().username("admin").build();

        Sale sale = new Sale();
        sale.setId(11L);
        sale.setProduct(product);
        sale.setCustomer(customer);
        sale.setProcessedBy(user);
        sale.setTotalAmount(BigDecimal.valueOf(50));

        Page<Sale> page = new PageImpl<>(List.of(sale));
        when(saleRepository.findByCustomer_NameContainingIgnoreCase(eq("alice"), any(Pageable.class))).thenReturn(page);

        PagedResponse<SaleResponse> result = orderManager.getAllSales(0, 8, "alice");

        assertEquals(1, result.getContent().size());
        assertEquals("Alice", result.getContent().get(0).getCustomerName());
        verify(saleRepository, never()).findAll(any(Pageable.class));
    }

    // --- getStats ---

    @Test
    @DisplayName("Should compute correct stats when sales exist")
    void shouldComputeStatsWithSales() {
        when(saleRepository.count()).thenReturn(4L);
        when(saleRepository.sumTotalAmount()).thenReturn(BigDecimal.valueOf(400));
        when(saleRepository.findSince(any(LocalDateTime.class))).thenReturn(List.of());

        SalesStatsResponse stats = orderManager.getStats();

        assertEquals(4L, stats.getTotalSales());
        assertEquals(0, BigDecimal.valueOf(400).compareTo(stats.getTotalAmount()));
        assertEquals(0, BigDecimal.valueOf(100).compareTo(stats.getAvgAmount()));
        assertEquals(7, stats.getLast7Days().size());
    }

    @Test
    @DisplayName("Should return zero average when there are no sales")
    void shouldReturnZeroAvgWhenNoSales() {
        when(saleRepository.count()).thenReturn(0L);
        when(saleRepository.sumTotalAmount()).thenReturn(BigDecimal.ZERO);
        when(saleRepository.findSince(any(LocalDateTime.class))).thenReturn(List.of());

        SalesStatsResponse stats = orderManager.getStats();

        assertEquals(0, BigDecimal.ZERO.compareTo(stats.getAvgAmount()));
    }

    // --- submitReview ---

    @Test
    @DisplayName("Should submit review successfully")
    void shouldSubmitReviewSuccessfully() {
        Product product = Product.builder().name("P").build();
        product.setId(5L);
        Sale sale = new Sale();
        sale.setId(1L);
        sale.setProduct(product);

        ReviewToken reviewToken = mock(ReviewToken.class);
        ReviewRequest request = new ReviewRequest("tok", 1L, "great product", 5);

        when(saleRepository.findById(1L)).thenReturn(Optional.of(sale));
        when(reviewTokenService.validateToken("tok", 1L)).thenReturn(reviewToken);

        Review result = orderManager.submitReview(request);

        assertEquals("great product", result.getContent());
        assertEquals(5, result.getRating());
        verify(saleRepository).save(sale);
        verify(sentimentService).processReviewSentiment(5L, 1L, "great product");
    }

    @Test
    @DisplayName("Should throw ConflictException when review already exists for sale")
    void shouldThrowWhenReviewAlreadyExists() {
        Review existing = Review.builder().content("already").rating(3).build();
        Sale sale = new Sale();
        sale.setId(1L);
        sale.setReview(existing);

        when(saleRepository.findById(1L)).thenReturn(Optional.of(sale));

        ReviewRequest request = new ReviewRequest("tok", 1L, "new review", 4);
        assertThrows(ConflictException.class, () -> orderManager.submitReview(request));
        verify(saleRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when sale not found in submitReview")
    void shouldThrowWhenSaleNotFoundInSubmitReview() {
        when(saleRepository.findById(99L)).thenReturn(Optional.empty());

        ReviewRequest request = new ReviewRequest("tok", 99L, "text", 4);
        assertThrows(ResourceNotFoundException.class, () -> orderManager.submitReview(request));
    }

    // --- getSaleById ---

    @Test
    @DisplayName("Should return sale response with review when review exists")
    void shouldReturnSaleWithReview() {
        Product product = Product.builder().name("P").category("Cat").build();
        product.setId(1L);
        Customer customer = new Customer();
        customer.setName("C");
        customer.setId(2L);
        User user = User.builder().username("admin").build();

        Review review = Review.builder().content("good").rating(4).build();
        Sale sale = new Sale();
        sale.setId(7L);
        sale.setProduct(product);
        sale.setCustomer(customer);
        sale.setProcessedBy(user);
        sale.setTotalAmount(BigDecimal.valueOf(300));
        sale.setReview(review);

        when(saleRepository.findById(7L)).thenReturn(Optional.of(sale));

        SaleResponse response = orderManager.getSaleById(7L);

        assertTrue(response.isHasReview());
        assertEquals("good", response.getReviewContent());
        assertNull(response.getReviewToken());
    }

    @Test
    @DisplayName("Should return sale response with review token when no review yet")
    void shouldReturnSaleWithTokenWhenNoReview() {
        Product product = Product.builder().name("P").category("Cat").build();
        product.setId(1L);
        Customer customer = new Customer();
        customer.setName("C");
        customer.setId(2L);
        User user = User.builder().username("admin").build();

        ReviewToken reviewToken = ReviewToken.builder()
                .token("abc-token")
                .expiryDate(LocalDateTime.now().plusDays(7))
                .consumed(false)
                .build();

        Sale sale = new Sale();
        sale.setId(8L);
        sale.setProduct(product);
        sale.setCustomer(customer);
        sale.setProcessedBy(user);
        sale.setTotalAmount(BigDecimal.valueOf(150));
        sale.setReviewToken(reviewToken);

        when(saleRepository.findById(8L)).thenReturn(Optional.of(sale));

        SaleResponse response = orderManager.getSaleById(8L);

        assertFalse(response.isHasReview());
        assertEquals("abc-token", response.getReviewToken());
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when sale not found in getSaleById")
    void shouldThrowWhenSaleNotFoundInGetSaleById() {
        when(saleRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> orderManager.getSaleById(99L));
    }
}
