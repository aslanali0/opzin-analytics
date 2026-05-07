package com.opzin.analytics_backend.exception;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    @DisplayName("Should map ConflictException to 409 CONFLICT")
    void shouldMapConflictException() {
        ConflictException ex = new ConflictException("Username already taken!");
        ResponseEntity<ProblemResponse> response = handler.handleApp(ex);

        assertEquals(HttpStatus.CONFLICT, response.getStatusCode());
        assertEquals("CONFLICT", response.getBody().code());
        assertEquals("Username already taken!", response.getBody().message());
    }

    @Test
    @DisplayName("Should map ResourceNotFoundException to 404 NOT_FOUND")
    void shouldMapResourceNotFoundException() {
        ResourceNotFoundException ex = new ResourceNotFoundException("Sale not found!");
        ResponseEntity<ProblemResponse> response = handler.handleApp(ex);

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertEquals("NOT_FOUND", response.getBody().code());
    }

    @Test
    @DisplayName("Should map InvalidCredentialsException to 401 UNAUTHORIZED")
    void shouldMapInvalidCredentialsException() {
        InvalidCredentialsException ex = new InvalidCredentialsException();
        ResponseEntity<ProblemResponse> response = handler.handleApp(ex);

        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());
    }

    @Test
    @DisplayName("Should map unhandled exception to 500 INTERNAL_SERVER_ERROR")
    void shouldMapGenericExceptionTo500() {
        ResponseEntity<ProblemResponse> response = handler.handleGeneric(new RuntimeException("boom"));

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertEquals("INTERNAL_ERROR", response.getBody().code());
    }
}
