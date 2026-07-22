package com.leximate.payment.payment;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.leximate.payment.common.ApiException;
import com.leximate.payment.paystack.PaystackClient;
import com.leximate.payment.paystack.PaystackInitializeResponse;
import com.leximate.payment.paystack.PaystackVerifyResponse;
import com.leximate.payment.paystack.PaystackWebhookEvent;
import com.leximate.payment.payment.dto.InitializeRequest;
import com.leximate.payment.payment.dto.InitializeResponse;
import com.leximate.payment.subscription.Subscription;
import com.leximate.payment.subscription.SubscriptionRepository;
import com.leximate.payment.subscription.SubscriptionStatus;
import com.leximate.payment.subscription.dto.SubscriptionStatusResponse;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.UUID;

@Service
public class PaymentService {

    private static final int SUBSCRIPTION_PERIOD_DAYS = 30;

    private final PaystackClient paystackClient;
    private final SubscriptionRepository subscriptionRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public PaymentService(PaystackClient paystackClient, SubscriptionRepository subscriptionRepository) {
        this.paystackClient = paystackClient;
        this.subscriptionRepository = subscriptionRepository;
    }

    public InitializeResponse initialize(UUID userId, InitializeRequest request) {
        PaystackInitializeResponse.Data data =
                paystackClient.initializeTransaction(request.email(), userId, request.callbackUrl());
        return new InitializeResponse(data.authorizationUrl(), data.reference());
    }

    /**
     * Confirms a transaction synchronously by asking Paystack directly, rather than waiting on
     * the webhook — which requires Paystack's servers to reach this backend's public URL and
     * therefore can't fire during local development. Called by the app right after checkout.
     */
    public SubscriptionStatusResponse verify(UUID userId, String reference) {
        PaystackVerifyResponse.Data data = paystackClient.verifyTransaction(reference);

        String metadataUserId = data.metadata() != null ? data.metadata().get("userId") : null;
        if (metadataUserId == null || !metadataUserId.equals(userId.toString())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "reference_mismatch", "This payment reference does not belong to you");
        }

        if ("success".equals(data.status())) {
            String customerCode = data.customer() != null ? data.customer().customerCode() : null;
            activateSubscription(userId, customerCode);
        }

        return getStatus(userId);
    }

    public void handleWebhook(String rawBody, String signatureHeader) {
        if (!paystackClient.verifySignature(rawBody, signatureHeader)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "invalid_signature", "Invalid Paystack signature");
        }

        PaystackWebhookEvent event;
        try {
            event = objectMapper.readValue(rawBody, PaystackWebhookEvent.class);
        } catch (Exception ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "invalid_payload", "Could not parse webhook payload");
        }

        if (!"charge.success".equals(event.event()) || event.data() == null) {
            return;
        }

        String userIdRaw = event.data().metadata() != null ? event.data().metadata().get("userId") : null;
        if (userIdRaw == null) {
            return;
        }

        String customerCode = event.data().customer() != null ? event.data().customer().customerCode() : null;
        activateSubscription(UUID.fromString(userIdRaw), customerCode);
    }

    private void activateSubscription(UUID userId, String customerCode) {
        OffsetDateTime now = OffsetDateTime.now();
        Subscription subscription = subscriptionRepository.findById(userId)
                .orElseGet(() -> new Subscription(userId, SubscriptionStatus.NONE, null, null, now));

        subscription.setStatus(SubscriptionStatus.ACTIVE);
        subscription.setCurrentPeriodEnd(now.plusDays(SUBSCRIPTION_PERIOD_DAYS));
        subscription.setUpdatedAt(now);
        if (customerCode != null) {
            subscription.setPaystackCustomerCode(customerCode);
        }
        subscriptionRepository.save(subscription);
    }

    public SubscriptionStatusResponse getStatus(UUID userId) {
        return subscriptionRepository.findById(userId)
                .filter(sub -> sub.getStatus() == SubscriptionStatus.ACTIVE
                        && sub.getCurrentPeriodEnd() != null
                        && sub.getCurrentPeriodEnd().isAfter(OffsetDateTime.now()))
                .map(sub -> new SubscriptionStatusResponse("ACTIVE", sub.getCurrentPeriodEnd()))
                .orElseGet(() -> new SubscriptionStatusResponse("NONE", null));
    }
}
