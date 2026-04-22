package com.opzin.analytics_backend.service.crud;

import org.springframework.stereotype.Service;

import com.opzin.analytics_backend.model.Customer;
import com.opzin.analytics_backend.repository.CustomerRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CustomerService {
  private final CustomerRepository customerRepository;

  public Customer getById(Long id) {
    return customerRepository.findById(id).orElseThrow(() -> new RuntimeException("Customer not found!"));
  }
}
