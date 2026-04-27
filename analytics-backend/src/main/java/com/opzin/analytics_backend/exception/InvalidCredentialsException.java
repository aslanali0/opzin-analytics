package com.opzin.analytics_backend.exception;

import org.springframework.http.HttpStatus;

public class InvalidCredentialsException extends AppException {

    public InvalidCredentialsException() {
        super("Invalid credentials!", HttpStatus.UNAUTHORIZED);
    }
}
