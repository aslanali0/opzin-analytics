package com.opzin.analytics_backend.exception;

import org.springframework.http.HttpStatus;

public class InvalidTokenException extends AppException {

    public InvalidTokenException() {
        super("Invalid or expired token!", HttpStatus.BAD_REQUEST);
    }
}
