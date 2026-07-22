package com.leximate.document.scan;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "scan_documents")
public class ScanDocument {

    @Id
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "target_language", nullable = false)
    private String targetLanguage;

    @Column(name = "translated_text", nullable = false)
    private String translatedText;

    @Column(name = "summary_must_do", nullable = false)
    private String summaryMustDo;

    @Column(name = "summary_by_when", nullable = false)
    private String summaryByWhen;

    @Column(name = "summary_agreeing_to", nullable = false)
    private String summaryAgreeingTo;

    @Column(name = "summary_consequences", nullable = false)
    private String summaryConsequences;

    @Enumerated(EnumType.STRING)
    @Column(name = "risk_score", nullable = false)
    private RiskScore riskScore;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "flagged_clauses", columnDefinition = "jsonb", nullable = false)
    private List<FlaggedClause> flaggedClauses = new ArrayList<>();

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    protected ScanDocument() {
    }

    public ScanDocument(UUID id, UUID userId, String targetLanguage, String translatedText,
                         String summaryMustDo, String summaryByWhen, String summaryAgreeingTo,
                         String summaryConsequences, RiskScore riskScore, List<FlaggedClause> flaggedClauses,
                         OffsetDateTime createdAt) {
        this.id = id;
        this.userId = userId;
        this.targetLanguage = targetLanguage;
        this.translatedText = translatedText;
        this.summaryMustDo = summaryMustDo;
        this.summaryByWhen = summaryByWhen;
        this.summaryAgreeingTo = summaryAgreeingTo;
        this.summaryConsequences = summaryConsequences;
        this.riskScore = riskScore;
        this.flaggedClauses = flaggedClauses;
        this.createdAt = createdAt;
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public String getTargetLanguage() {
        return targetLanguage;
    }

    public String getTranslatedText() {
        return translatedText;
    }

    public String getSummaryMustDo() {
        return summaryMustDo;
    }

    public String getSummaryByWhen() {
        return summaryByWhen;
    }

    public String getSummaryAgreeingTo() {
        return summaryAgreeingTo;
    }

    public String getSummaryConsequences() {
        return summaryConsequences;
    }

    public RiskScore getRiskScore() {
        return riskScore;
    }

    public List<FlaggedClause> getFlaggedClauses() {
        return flaggedClauses;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }
}
