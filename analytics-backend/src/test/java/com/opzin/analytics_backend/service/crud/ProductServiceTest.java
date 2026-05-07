package com.opzin.analytics_backend.service.crud;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.math.BigDecimal;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;
import com.opzin.analytics_backend.model.Product;
import com.opzin.analytics_backend.repository.ProductRepository;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

  @Mock
  private ProductRepository productRepository;

  @InjectMocks
  private ProductService productService;

  @Test
  @DisplayName("Should return response when product is found")
  void shouldReturnResponseWhenProductIsFound() {
    // Given
    Product mockProduct = Product.builder()
        .name("Test Product")
        .category("Test Category")
        .pricePerUnit(BigDecimal.valueOf(10.99))
        .stock(100)
        .build();
    mockProduct.setId(1L);
    Mockito.when(productRepository.findById(1L)).thenReturn(Optional.of(mockProduct));
    // When
    Product mockResponse = productService.getProductById(1L);

    // Then
    assertEquals(mockResponse.getName(), mockProduct.getName());
    assertEquals(mockResponse.getCategory(), mockProduct.getCategory());
    assertEquals(mockResponse.getPricePerUnit(), mockProduct.getPricePerUnit());
    assertEquals(mockResponse.getStock(), mockProduct.getStock());
    Mockito.verify(productRepository, Mockito.times(1)).findById(1L);
  }

}
