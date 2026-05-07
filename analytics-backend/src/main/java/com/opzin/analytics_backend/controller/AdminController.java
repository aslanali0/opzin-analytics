package com.opzin.analytics_backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.opzin.analytics_backend.dto.CustomerRequest;
import com.opzin.analytics_backend.dto.ProductRequest;
import com.opzin.analytics_backend.dto.UserResponse;
import com.opzin.analytics_backend.exception.ResourceNotFoundException;
import com.opzin.analytics_backend.model.Customer;
import com.opzin.analytics_backend.model.Product;
import com.opzin.analytics_backend.model.User;
import com.opzin.analytics_backend.repository.CustomerRepository;
import com.opzin.analytics_backend.repository.ProductRepository;
import com.opzin.analytics_backend.repository.UserRepository;
import com.opzin.analytics_backend.service.crud.CustomerService;
import com.opzin.analytics_backend.service.crud.ProductService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
// Allow all origins for simplicity, but consider restricting in production
@CrossOrigin(origins = "*")
public class AdminController {

  private final CustomerRepository customerRepository;
  private final CustomerService customerService;
  private final ProductRepository productRepository;
  private final ProductService productService;
  private final UserRepository userRepository;

  // ── Customers ─────────────────────────────────────────────────────────────

  @GetMapping("/customers")
  public List<Customer> getCustomers() {
    return customerRepository.findAllByIsActiveTrue();
  }

  @PostMapping("/customers")
  public Customer createCustomer(@RequestBody CustomerRequest req) {
    Customer customer = new Customer();
    customer.setName(req.getName());
    customer.setEmail(req.getEmail());
    customer.setActive(true);
    return customerRepository.save(customer);
  }

  @PutMapping("/customers/{id}")
  public Customer updateCustomer(@PathVariable Long id, @RequestBody CustomerRequest req) {
    Customer customer = customerService.getById(id);
    customer.setName(req.getName());
    customer.setEmail(req.getEmail());
    return customerRepository.save(customer);
  }

  @DeleteMapping("/customers/{id}")
  public ResponseEntity<Void> deactivateCustomer(@PathVariable Long id) {
    Customer customer = customerService.getById(id);
    customer.setActive(false);
    customerRepository.save(customer);
    return ResponseEntity.noContent().build();
  }

  // ── Products ──────────────────────────────────────────────────────────────

  @GetMapping("/products")
  public List<Product> getProducts() {
    return productRepository.findAll();
  }

  @PostMapping("/products")
  public Product createProduct(@RequestBody ProductRequest req) {
    return productService.createProduct(req.getName(), req.getCategory(), req.getPricePerUnit(), req.getStock());
  }

  @PutMapping("/products/{id}/stock")
  public ResponseEntity<Void> updateStock(@PathVariable Long id, @RequestBody java.util.Map<String, Integer> body) {
    productService.updateStock(id, body.get("stock"));
    return ResponseEntity.noContent().build();
  }

  // ── Users ─────────────────────────────────────────────────────────────────

  @GetMapping("/users")
  public List<UserResponse> getUsers() {
    return userRepository.findAll().stream()
        .map(u -> UserResponse.builder()
            .id(u.getId())
            .username(u.getUsername())
            .email(u.getEmail())
            .role(u.getRole().name())
            .createdAt(u.getCreatedAt())
            .build())
        .toList();
  }

  @PutMapping("/users/{id}/role")
  public UserResponse toggleRole(@PathVariable Long id) {
    User user = userRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    user.setRole(user.getRole() == User.Role.ADMIN ? User.Role.USER : User.Role.ADMIN);
    userRepository.save(user);
    return UserResponse.builder()
        .id(user.getId())
        .username(user.getUsername())
        .email(user.getEmail())
        .role(user.getRole().name())
        .createdAt(user.getCreatedAt())
        .build();
  }

  @DeleteMapping("/users/{id}")
  public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
    String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();
    User user = userRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    if (user.getUsername().equals(currentUsername)) {
      return ResponseEntity.badRequest().build();
    }
    userRepository.deleteById(id);
    return ResponseEntity.noContent().build();
  }
}
