package com.leximate.document.scan;

import com.leximate.document.scan.dto.ScanDocumentResponse;
import com.leximate.document.scan.dto.ScanRequest;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/documents")
public class ScanController {

    private final ScanService scanService;

    public ScanController(ScanService scanService) {
        this.scanService = scanService;
    }

    @PostMapping("/scan")
    public ScanDocumentResponse scan(@AuthenticationPrincipal UUID userId,
                                      @RequestHeader("Authorization") String authorizationHeader,
                                      @Valid @RequestBody ScanRequest request) {
        return scanService.scan(userId, authorizationHeader, request);
    }

    @GetMapping
    public Page<ScanDocumentResponse> history(@AuthenticationPrincipal UUID userId, Pageable pageable) {
        return scanService.history(userId, pageable);
    }

    @GetMapping("/{id}")
    public ScanDocumentResponse get(@AuthenticationPrincipal UUID userId, @PathVariable UUID id) {
        return scanService.get(userId, id);
    }
}
