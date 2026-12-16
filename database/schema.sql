CREATE TABLE gyms (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  email_verified_at TIMESTAMPTZ,
  monthly_fee NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (monthly_fee >= 0)
);

CREATE TABLE managers (
  id SERIAL PRIMARY KEY,
  gym_id INT NOT NULL REFERENCES gyms(id),
  name VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL,
  password_hash TEXT NOT NULL,
  deleted_at TIMESTAMPTZ,
  UNIQUE (id, gym_id)
);
CREATE UNIQUE INDEX active_manager_username
  ON managers (gym_id, username) WHERE deleted_at IS NULL;

CREATE TABLE members (
  id SERIAL PRIMARY KEY,
  gym_id INT NOT NULL REFERENCES gyms(id),
  member_no INT NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address TEXT,
  nic_encrypted TEXT,
  date_of_birth DATE,
  fingerprint_encrypted TEXT,
  monthly_fee NUMERIC(10,2) NOT NULL CHECK (monthly_fee >= 0),
  status VARCHAR(10) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  joined_on DATE NOT NULL DEFAULT CURRENT_DATE,
  UNIQUE (id, gym_id),
  UNIQUE (gym_id, member_no),
  UNIQUE (gym_id, phone)
);

CREATE TABLE attendance (
  gym_id INT NOT NULL,
  member_id INT NOT NULL,
  day DATE NOT NULL,
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (member_id, day),
  FOREIGN KEY (member_id, gym_id) REFERENCES members(id, gym_id) ON DELETE CASCADE
);

CREATE TABLE closed_days (
  gym_id INT NOT NULL REFERENCES gyms(id),
  day DATE NOT NULL,
  PRIMARY KEY (gym_id, day)
);

CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  gym_id INT NOT NULL,
  member_id INT NOT NULL,
  billing_month DATE NOT NULL CHECK (EXTRACT(DAY FROM billing_month) = 1),
  amount NUMERIC(10,2) NOT NULL CHECK (amount > 0),
  paid_on DATE NOT NULL DEFAULT CURRENT_DATE,
  proof_file TEXT,
  manager_id INT,
  UNIQUE (member_id, billing_month),
  FOREIGN KEY (member_id, gym_id) REFERENCES members(id, gym_id),
  FOREIGN KEY (manager_id, gym_id) REFERENCES managers(id, gym_id)
);

CREATE TABLE activity_logs (
  id SERIAL PRIMARY KEY,
  gym_id INT NOT NULL REFERENCES gyms(id),
  actor_name VARCHAR(100) NOT NULL,
  action TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE email_tokens (
  id SERIAL PRIMARY KEY,
  gym_id INT NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  purpose VARCHAR(10) NOT NULL CHECK (purpose IN ('verify', 'reset')),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ
);

CREATE TABLE services (
  id SERIAL PRIMARY KEY,
  gym_id INT NOT NULL REFERENCES gyms(id),
  name VARCHAR(100) NOT NULL,
  price NUMERIC(10,2) NOT NULL CHECK (price > 0),
  deleted_at TIMESTAMPTZ,
  UNIQUE (id, gym_id)
);
CREATE UNIQUE INDEX active_service_name ON services (gym_id, lower(name)) WHERE deleted_at IS NULL;

CREATE TABLE member_services (
  member_id INT NOT NULL,
  service_id INT NOT NULL,
  gym_id INT NOT NULL,
  PRIMARY KEY (member_id, service_id),
  FOREIGN KEY (member_id, gym_id) REFERENCES members(id, gym_id) ON DELETE CASCADE,
  FOREIGN KEY (service_id, gym_id) REFERENCES services(id, gym_id)
);

CREATE TABLE payment_services (
  payment_id INT NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  service_id INT NOT NULL REFERENCES services(id),
  price NUMERIC(10,2) NOT NULL,
  PRIMARY KEY (payment_id, service_id)
);