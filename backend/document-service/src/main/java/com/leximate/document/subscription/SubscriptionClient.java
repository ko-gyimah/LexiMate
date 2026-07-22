package com.leximate.document.subscription;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Service
@EnableConfigurationProperties(PaymentServiceProperties.class)
public class SubscriptionClient {

    private final RestClient restClient;
    private final PaymentServiceProperties properties;

    public SubscriptionClient(PaymentServiceProperties properties) {
        this.properties = properties;
        this.restClient = RestClient.builder().build();
    }

    /**
     * Forwards the caller's own bearer token to payment-service, which validates it independently
     * (both services trust the same JWT secret). Defaults to "not premium" if payment-service can't
     * be reached, so a payment-service outage degrades to free-tier limits rather than blocking scans.
     */
    public boolean isPremium(String authorizationHeader) {
        try {
            SubscriptionStatusResponse response = restClient.get()
                    .uri(properties.getBaseUrl() + "/payments/subscription")
                    .header(HttpHeaders.AUTHORIZATION, authorizationHeader)
                    .retrieve()
                    .body(SubscriptionStatusResponse.class);
            return response != null && response.isActive();
        } catch (RestClientException ex) {
            return false;
        }
    }
}
