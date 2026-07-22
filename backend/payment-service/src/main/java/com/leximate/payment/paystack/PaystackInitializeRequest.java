package com.leximate.payment.paystack;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.Map;

public record PaystackInitializeRequest(
        String email,
        long amount,
        String currency,
        @JsonProperty("callback_url") String callbackUrl,
        Map<String, String> metadata
) {
}
