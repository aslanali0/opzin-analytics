package com.opzin.analytics_backend.exception;

import org.springframework.http.HttpStatus;

public class InsufficientStockException extends AppException {

  public InsufficientStockException(int stock) {
    super("Insufficient Stock, Available:  " + stock, HttpStatus.BAD_REQUEST);
  }
}
