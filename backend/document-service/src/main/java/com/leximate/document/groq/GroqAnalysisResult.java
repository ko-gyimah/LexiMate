package com.leximate.document.groq;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.leximate.document.scan.FlaggedClause;
import com.leximate.document.scan.RiskScore;
import com.leximate.document.scan.dto.SummaryDto;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record GroqAnalysisResult(
        String translatedText,
        SummaryDto summary,
        RiskScore riskScore,
        List<FlaggedClause> flaggedClauses
) {
}
