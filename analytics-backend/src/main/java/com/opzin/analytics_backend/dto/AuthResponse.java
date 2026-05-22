package com.opzin.analytics_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AuthResponse {
    private String username;
    private String email;
    private String role;
}
