CREATE TABLE scan_documents (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    target_language VARCHAR(100) NOT NULL,
    translated_text TEXT NOT NULL,
    summary_must_do TEXT NOT NULL,
    summary_by_when TEXT NOT NULL,
    summary_agreeing_to TEXT NOT NULL,
    summary_consequences TEXT NOT NULL,
    risk_score VARCHAR(20) NOT NULL,
    flagged_clauses JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_scan_documents_user_created ON scan_documents (user_id, created_at DESC);
