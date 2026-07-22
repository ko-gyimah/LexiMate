package com.leximate.payment.paystack;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
public record PaystackVerifyResponse(boolean status, String message, Data data) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Data(
            String status,
            String reference,
            Customer customer,
            Map<String, String> metadata
    ) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Customer(
            String email,
            @JsonProperty("customer_code") String customerCode
    ) {
    }
}
