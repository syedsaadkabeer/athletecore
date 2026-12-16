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