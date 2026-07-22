package com.leximate.payment.subscription.dto;

import java.time.OffsetDateTime;

public record SubscriptionStatusResponse(String status, OffsetDateTime currentPeriodEnd) {
}
