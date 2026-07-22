package com.leximate.payment.payment.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record InitializeRequest(@NotBlank @Email String email, String callbackUrl) {
}
