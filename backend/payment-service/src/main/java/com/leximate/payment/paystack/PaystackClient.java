package com.leximate.payment.paystack;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.leximate.payment.common.ApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.InvalidKeyException;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;

@Service
@EnableConfigurationProperties(PaystackProperties.class)
public class PaystackClient {

    private static final Logger log = LoggerFactory.getLogger(PaystackClient.class);
    private static final String HMAC_ALGORITHM = "HmacSHA512";

    private final RestClient restClient;
    private final PaystackProperties properties;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public PaystackClient(PaystackProperties properties) {
        this.properties = properties;
        this.restClient = RestClient.builder().build();
    }

    public PaystackInitializeResponse.Data initializeTransaction(String email, UUID userId, String callbackUrl) {
        String effectiveCallbackUrl = (callbackUrl != null && !callbackUrl.isBlank())
                ? callbackUrl
                : properties.getCallbackUrl();
        PaystackInitializeRequest request = new PaystackInitializeRequest(
                email,
                properties.getPlanAmount(),
                properties.getCurrency(),
                effectiveCallbackUrl,
                Map.of("userId", userId.toString())
        );

        // Serialize/deserialize explicitly instead of letting RestClient pick a message
        // converter: Spring Boot 4 can have both a Jackson 2 and a Jackson 3 engine on the
        // classpath, and relying on auto-selection risks @JsonProperty snake_case mappings
        // (e.g. callback_url) being silently ignored, which Paystack would then reject.
        String requestJson;
        try {
            requestJson = objectMapper.writeValueAsString(request);
        } catch (JsonProcessingException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "paystack_request_error", "Could not build the payment request");
        }

        String responseJson;
        try {
            responseJson = restClient.post()
                    .uri(properties.getBaseUrl() + "/transaction/initialize")
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + properties.getSecretKey())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestJson)
                    .retrieve()
                    .body(String.class);
        } catch (RestClientResponseException ex) {
            log.error("Paystack API returned {} {}: {}", ex.getStatusCode().value(), ex.getStatusText(),
                    ex.getResponseBodyAsString());
            throw new ApiException(HttpStatus.BAD_GATEWAY, "paystack_unavailable", "Could not reach the payment provider");
        } catch (RestClientException ex) {
            log.error("Paystack API call failed", ex);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "paystack_unavailable", "Could not reach the payment provider");
        }

        PaystackInitializeResponse response;
        try {
            response = objectMapper.readValue(responseJson, PaystackInitializeResponse.class);
        } catch (JsonProcessingException ex) {
            log.error("Could not parse Paystack response: {}", responseJson, ex);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "paystack_bad_json", "The payment provider returned an unexpected format");
        }

        if (!response.status() || response.data() == null) {
            log.error("Paystack initialize rejected: {}", responseJson);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "paystack_init_failed", "Could not start the payment");
        }
        return response.data();
    }

    public PaystackVerifyResponse.Data verifyTransaction(String reference) {
        String responseJson;
        try {
            responseJson = restClient.get()
                    .uri(properties.getBaseUrl() + "/transaction/verify/{reference}", reference)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + properties.getSecretKey())
                    .retrieve()
                    .body(String.class);
        } catch (RestClientResponseException ex) {
            log.error("Paystack verify returned {} {}: {}", ex.getStatusCode().value(), ex.getStatusText(),
                    ex.getResponseBodyAsString());
            throw new ApiException(HttpStatus.BAD_GATEWAY, "paystack_unavailable", "Could not verify the payment");
        } catch (RestClientException ex) {
            log.error("Paystack verify call failed", ex);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "paystack_unavailable", "Could not verify the payment");
        }

        PaystackVerifyResponse response;
        try {
            response = objectMapper.readValue(responseJson, PaystackVerifyResponse.class);
        } catch (JsonProcessingException ex) {
            log.error("Could not parse Paystack verify response: {}", responseJson, ex);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "paystack_bad_json", "The payment provider returned an unexpected format");
        }

        if (!response.status() || response.data() == null) {
            log.error("Paystack verify rejected: {}", responseJson);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "paystack_verify_failed", "Could not verify the payment");
        }
        return response.data();
    }

    public boolean verifySignature(String rawBody, String signatureHeader) {
        if (signatureHeader == null || signatureHeader.isBlank()) {
            return false;
        }
        try {
            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            mac.init(new SecretKeySpec(properties.getSecretKey().getBytes(StandardCharsets.UTF_8), HMAC_ALGORITHM));
            byte[] computed = mac.doFinal(rawBody.getBytes(StandardCharsets.UTF_8));
            String computedHex = HexFormat.of().formatHex(computed);
            return MessageDigest.isEqual(
                    computedHex.getBytes(StandardCharsets.UTF_8),
                    signatureHeader.getBytes(StandardCharsets.UTF_8)
            );
        } catch (NoSuchAlgorithmException | InvalidKeyException ex) {
            return false;
        }
    }
}
