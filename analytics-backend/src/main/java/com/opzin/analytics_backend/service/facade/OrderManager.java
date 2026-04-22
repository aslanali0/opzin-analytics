package com.opzin.analytics_backend.service.facade;

import com.opzin.analytics_backend.dto.SaleRequest;
import com.opzin.analytics_backend.model.Customer;
import com.opzin.analytics_backend.model.Product;
import com.opzin.analytics_backend.model.Sale;
import com.opzin.analytics_backend.model.User;
import com.opzin.analytics_backend.repository.SaleRepository;
import com.opzin.analytics_backend.repository.UserRepository;
import com.opzin.analytics_backend.service.crud.*;
import com.opzin.analytics_backend.service.factory.OrderFactory;
import lombok.RequiredArgsConstructor;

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
}
