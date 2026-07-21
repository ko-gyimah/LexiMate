package com.leximate.auth.dto;

public record AuthResponse(String token, UserResponse user) {
}
