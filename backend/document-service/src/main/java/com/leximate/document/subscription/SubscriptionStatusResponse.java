package com.leximate.document.subscription;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record SubscriptionStatusResponse(String status) {

    public boolean isActive() {
        return "ACTIVE".equals(status);
    }
}
