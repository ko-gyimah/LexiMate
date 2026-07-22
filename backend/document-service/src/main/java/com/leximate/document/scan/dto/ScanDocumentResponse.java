package com.leximate.document.scan.dto;

import com.leximate.document.scan.FlaggedClause;
import com.leximate.document.scan.RiskScore;
import com.leximate.document.scan.ScanDocument;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record ScanDocumentResponse(
        UUID id,
        String targetLanguage,
        String translatedText,
        SummaryDto summary,
        RiskScore riskScore,
        List<FlaggedClause> flaggedClauses,
        OffsetDateTime createdAt
) {

    public static ScanDocumentResponse from(ScanDocument document) {
        return new ScanDocumentResponse(
                document.getId(),
                document.getTargetLanguage(),
                document.getTranslatedText(),
                new SummaryDto(
                        document.getSummaryMustDo(),
                        document.getSummaryByWhen(),
                        document.getSummaryAgreeingTo(),
                        document.getSummaryConsequences()
                ),
                document.getRiskScore(),
                document.getFlaggedClauses(),
                document.getCreatedAt()
        );
    }
}
