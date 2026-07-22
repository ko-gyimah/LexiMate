package com.leximate.document.scan.dto;

import jakarta.validation.constraints.NotBlank;

public record ScanRequest(
        @NotBlank String imageBase64,
        @NotBlank String targetLanguage
) {
}
