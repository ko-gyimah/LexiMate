package com.leximate.document.scan;

import com.leximate.document.common.ApiException;
import com.leximate.document.groq.GroqAnalysisResult;
import com.leximate.document.groq.GroqClient;
import com.leximate.document.scan.dto.ScanDocumentResponse;
import com.leximate.document.scan.dto.ScanRequest;
import com.leximate.document.subscription.SubscriptionClient;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.UUID;

@Service
@EnableConfigurationProperties(LeximateProperties.class)
public class ScanService {

    private final ScanDocumentRepository repository;
    private final GroqClient groqClient;
    private final SubscriptionClient subscriptionClient;
    private final LeximateProperties leximateProperties;

    public ScanService(ScanDocumentRepository repository, GroqClient groqClient,
                        SubscriptionClient subscriptionClient, LeximateProperties leximateProperties) {
        this.repository = repository;
        this.groqClient = groqClient;
        this.subscriptionClient = subscriptionClient;
        this.leximateProperties = leximateProperties;
    }

    public ScanDocumentResponse scan(UUID userId, String authorizationHeader, ScanRequest request) {
        boolean premium = subscriptionClient.isPremium(authorizationHeader);
        if (!premium) {
            OffsetDateTime startOfMonth = OffsetDateTime.now()
                    .with(TemporalAdjusters.firstDayOfMonth())
                    .withHour(0).withMinute(0).withSecond(0).withNano(0);
            long scansThisMonth = repository.countByUserIdAndCreatedAtAfter(userId, startOfMonth);
            if (scansThisMonth >= leximateProperties.getFreeScansPerMonth()) {
                throw new ApiException(HttpStatus.FORBIDDEN, "upgrade_required",
                        "Free scan limit reached for this month. Upgrade to Premium for unlimited scans.");
            }
        }

        GroqAnalysisResult result = groqClient.analyzeDocument(request.imageBase64(), request.targetLanguage());

        ScanDocument document = new ScanDocument(
                UUID.randomUUID(),
                userId,
                request.targetLanguage(),
                result.translatedText(),
                result.summary().mustDo(),
                result.summary().byWhen(),
                result.summary().agreeingTo(),
                result.summary().consequences(),
                result.riskScore(),
                result.flaggedClauses(),
                OffsetDateTime.now()
        );
        repository.save(document);
        return ScanDocumentResponse.from(document);
    }

    public Page<ScanDocumentResponse> history(UUID userId, Pageable pageable) {
        return repository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(ScanDocumentResponse::from);
    }

    public ScanDocumentResponse get(UUID userId, UUID documentId) {
        ScanDocument document = repository.findByIdAndUserId(documentId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "not_found", "Scan not found"));
        return ScanDocumentResponse.from(document);
    }
}
