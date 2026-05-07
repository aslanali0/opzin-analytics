package com.opzin.analytics_backend.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.opzin.analytics_backend.dto.OrderResponse;
import com.opzin.analytics_backend.dto.PagedResponse;
import com.opzin.analytics_backend.dto.SaleResponse;
import com.opzin.analytics_backend.dto.SalesStatsResponse;
import com.opzin.analytics_backend.exception.ResourceNotFoundException;
import com.opzin.analytics_backend.model.Review;
import com.opzin.analytics_backend.service.crud.CustomUserDetailsService;
import com.opzin.analytics_backend.service.facade.OrderManager;
import com.opzin.analytics_backend.service.security.JwtService;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(SaleController.class)
class SaleControllerTest {

    @Autowired private MockMvc mockMvc;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @MockitoBean private OrderManager orderManager;
    @MockitoBean private JwtService jwtService;
    @MockitoBean private CustomUserDetailsService userDetailsService;

    @Test
    @WithMockUser
    @DisplayName("POST /api/sales creates a sale and returns 200 with order response")
    void shouldCreateSale() throws Exception {
        SaleResponse saleResponse = SaleResponse.builder()
                .id(1L).productName("Widget").customerName("Alice")
                .totalAmount(BigDecimal.valueOf(200)).hasReview(false).build();
        OrderResponse orderResponse = OrderResponse.builder()
                .sale(saleResponse).reviewLink("/review?token=abc").build();

        when(orderManager.processOrder(any())).thenReturn(orderResponse);

        mockMvc.perform(post("/api/sales")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("productId", 1, "customerId", 2, "quantity", 3))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reviewLink").value("/review?token=abc"))
                .andExpect(jsonPath("$.sale.productName").value("Widget"));
    }

    @Test
    @DisplayName("POST /api/sales/review submits review without authentication (public endpoint)")
    void shouldSubmitReviewWithoutAuth() throws Exception {
        Review review = Review.builder().content("great").rating(5).build();
        when(orderManager.submitReview(any())).thenReturn(review);

        mockMvc.perform(post("/api/sales/review")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                        Map.of("token", "tok", "saleId", 1, "content", "great", "rating", 5))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").value("great"))
                .andExpect(jsonPath("$.rating").value(5));
    }

    @Test
    @DisplayName("GET /api/sales/review returns reviewed status without authentication (public endpoint)")
    void shouldCheckReviewStatusWithoutAuth() throws Exception {
        when(orderManager.hasUserReviewedSale(1L, "tok")).thenReturn(true);

        mockMvc.perform(get("/api/sales/review")
                .param("saleId", "1")
                .param("token", "tok"))
                .andExpect(status().isOk())
                .andExpect(content().string("true"));
    }

    @Test
    @WithMockUser
    @DisplayName("GET /api/sales returns paged list of sales")
    void shouldReturnPagedSales() throws Exception {
        SaleResponse sale = SaleResponse.builder()
                .id(1L).productName("Gadget").customerName("Bob")
                .totalAmount(BigDecimal.valueOf(100)).build();
        PagedResponse<SaleResponse> paged = PagedResponse.<SaleResponse>builder()
                .content(List.of(sale)).page(0).size(8).totalElements(1).totalPages(1).build();

        when(orderManager.getAllSales(0, 8, "")).thenReturn(paged);

        mockMvc.perform(get("/api/sales"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].productName").value("Gadget"))
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    @WithMockUser
    @DisplayName("GET /api/sales/stats returns aggregated statistics")
    void shouldReturnStats() throws Exception {
        SalesStatsResponse stats = SalesStatsResponse.builder()
                .totalSales(10L)
                .totalAmount(BigDecimal.valueOf(1000))
                .avgAmount(BigDecimal.valueOf(100))
                .last7Days(List.of())
                .build();

        when(orderManager.getStats()).thenReturn(stats);

        mockMvc.perform(get("/api/sales/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalSales").value(10))
                .andExpect(jsonPath("$.avgAmount").value(100));
    }

    @Test
    @WithMockUser
    @DisplayName("GET /api/sales/{id} returns sale by id")
    void shouldReturnSaleById() throws Exception {
        SaleResponse sale = SaleResponse.builder()
                .id(5L).productName("Item").customerName("Carol")
                .totalAmount(BigDecimal.valueOf(50)).hasReview(false).build();

        when(orderManager.getSaleById(5L)).thenReturn(sale);

        mockMvc.perform(get("/api/sales/5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(5))
                .andExpect(jsonPath("$.productName").value("Item"));
    }

    @Test
    @WithMockUser
    @DisplayName("GET /api/sales/{id} returns 404 when sale not found")
    void shouldReturn404WhenSaleNotFound() throws Exception {
        when(orderManager.getSaleById(99L)).thenThrow(new ResourceNotFoundException("Sale not found!"));

        mockMvc.perform(get("/api/sales/99"))
                .andExpect(status().isNotFound());
    }
}
