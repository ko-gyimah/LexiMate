package com.leximate.document.groq;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.leximate.document.common.ApiException;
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

import java.util.List;

@Service
@EnableConfigurationProperties(GroqProperties.class)
public class GroqClient {

    private static final String SYSTEM_PROMPT = """
            You are LexiMate, an assistant that reads photographed legal documents (leases, court notices, \
            employment contracts, immigration forms, etc.) for immigrants and refugees who do not read the \
            document's language well. You are NOT a lawyer and must never claim to give legal advice.

            Given a photo of a document, do all of the following:
            1. Read the visible text in the image.
            2. Translate the substantive content into the requested target language.
            3. Write a plain-language summary at roughly a Grade 6 reading level, split into four short parts: \
            what the person must do, by when (specific dates if present, otherwise "Not specified"), what they \
            are agreeing to, and what happens if they do not comply.
            4. Identify any clauses that may be unfair, unusual, or against tenant/worker/immigrant rights \
            (e.g. illegal fees, unlawful eviction terms, wage theft, waived rights, unreasonable deadlines). \
            For each, give a short quote or paraphrase and a plain-language reason it may be concerning. If \
            none apply, return an empty list.
            5. Assign an overall riskScore of LOW, MEDIUM, or HIGH based on how many/severe the flagged clauses are.

            Respond with ONLY a single JSON object, no markdown fences, matching exactly this shape:
            {
              "translatedText": "string",
              "summary": { "mustDo": "string", "byWhen": "string", "agreeingTo": "string", "consequences": "string" },
              "riskScore": "LOW" | "MEDIUM" | "HIGH",
              "flaggedClauses": [ { "clause": "string", "reason": "string" } ]
            }

            This analysis is not legal advice and does not create an attorney-client relationship.
            """;

    private static final Logger log = LoggerFactory.getLogger(GroqClient.class);

    private final RestClient restClient;
    private final GroqProperties properties;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public GroqClient(GroqProperties properties) {
        this.properties = properties;
        this.restClient = RestClient.builder().build();
    }

    public GroqAnalysisResult analyzeDocument(String imageBase64, String targetLanguage) {
        GroqChatRequest request = new GroqChatRequest(
                properties.getModel(),
                List.of(
                        new GroqChatRequest.Message("system", SYSTEM_PROMPT),
                        new GroqChatRequest.Message("user", List.of(
                                GroqChatRequest.TextPart.of(
                                        "Translate and analyze this document image. Target language: " + targetLanguage + "."),
                                GroqChatRequest.ImagePart.of("data:image/jpeg;base64," + imageBase64)
                        ))
                ),
                GroqChatRequest.ResponseFormat.jsonObject(),
                0.2
        );

        // Serialize/deserialize explicitly with our own Jackson 2 ObjectMapper instead of
        // letting RestClient pick a message converter: Spring Boot 4 can have both a Jackson 2
        // and a Jackson 3 engine on the classpath (Flyway pulls in Jackson 3), and relying on
        // auto-selection risks the @JsonProperty snake_case mappings being silently ignored.
        String requestJson;
        try {
            requestJson = objectMapper.writeValueAsString(request);
        } catch (JsonProcessingException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "groq_request_error", "Could not build the AI request");
        }

        String responseJson;
        try {
            responseJson = restClient.post()
                    .uri(properties.getApiUrl())
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + properties.getApiKey())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestJson)
                    .retrieve()
                    .body(String.class);
        } catch (RestClientResponseException ex) {
            log.error("Groq API returned {} {}: {}", ex.getStatusCode().value(), ex.getStatusText(),
                    ex.getResponseBodyAsString());
            throw new ApiException(HttpStatus.BAD_GATEWAY, "groq_unavailable", "Could not reach the AI translation service");
        } catch (RestClientException ex) {
            log.error("Groq API call failed", ex);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "groq_unavailable", "Could not reach the AI translation service");
        }

        GroqChatResponse response;
        try {
            response = objectMapper.readValue(responseJson, GroqChatResponse.class);
        } catch (JsonProcessingException ex) {
            log.error("Could not parse Groq response: {}", responseJson, ex);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "groq_bad_json", "The AI translation service returned an unexpected format");
        }

        if (response.choices() == null || response.choices().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "groq_empty_response", "The AI translation service returned no result");
        }

        String content = response.choices().get(0).message().content();
        try {
            return objectMapper.readValue(content, GroqAnalysisResult.class);
        } catch (JsonProcessingException ex) {
            log.error("Could not parse Groq analysis JSON: {}", content, ex);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "groq_bad_json", "The AI translation service returned an unexpected format");
        }
    }
}
