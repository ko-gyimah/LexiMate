package com.leximate.payment.payment.dto;

import jakarta.validation.constraints.NotBlank;

public record VerifyRequest(@NotBlank String reference) {
}
