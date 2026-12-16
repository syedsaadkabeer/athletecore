ALTER TABLE gyms ADD COLUMN monthly_fee NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (monthly_fee >= 0);
UPDATE gyms g SET monthly_fee = COALESCE((SELECT MAX(monthly_fee) FROM members m WHERE m.gym_id = g.id), 0);
ALTER TABLE members DROP COLUMN monthly_fee;