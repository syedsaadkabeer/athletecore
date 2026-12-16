ALTER TABLE gyms ADD COLUMN email_verified_at TIMESTAMPTZ;
UPDATE gyms SET email_verified_at = now();

CREATE TABLE email_tokens (
  id SERIAL PRIMARY KEY,
  gym_id INT NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  purpose VARCHAR(10) NOT NULL CHECK (purpose IN ('verify', 'reset')),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ
);