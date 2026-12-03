CREATE TABLE IF NOT EXISTS payment_confirmation_outbox (
 reference TEXT PRIMARY KEY REFERENCES company_payment_orders(reference) ON DELETE CASCADE,
 recipient TEXT NOT NULL,
 plan TEXT NOT NULL,
 currency TEXT NOT NULL,
 amount_minor BIGINT NOT NULL,
 paid_until TIMESTAMPTZ NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 first_attempt_at TIMESTAMPTZ,
 next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 attempts INTEGER NOT NULL DEFAULT 0,
 accepted_at TIMESTAMPTZ,
 provider_id TEXT,
 needs_review_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS payment_confirmation_due
 ON payment_confirmation_outbox(next_attempt_at) WHERE accepted_at IS NULL AND needs_review_at IS NULL;
