package com.leximate.document.scan;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

public interface ScanDocumentRepository extends JpaRepository<ScanDocument, UUID> {

    Page<ScanDocument> findByUserIdOrderByCreatedAtDesc(UUID userId, Pageable pageable);

    Optional<ScanDocument> findByIdAndUserId(UUID id, UUID userId);

    long countByUserIdAndCreatedAtAfter(UUID userId, OffsetDateTime since);
}
