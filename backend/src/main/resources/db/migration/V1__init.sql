-- V1: почетна шема. Овој фајл НИКОГАШ не се менува; промени = нов V2__..., V3__...

CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(100)  NOT NULL,
    email         VARCHAR(255)  NOT NULL UNIQUE,
    password_hash VARCHAR(255)  NOT NULL,
    phone         VARCHAR(30),
    created_at    TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE TABLE reports (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    type        VARCHAR(10)   NOT NULL CHECK (type IN ('LOST', 'FOUND')),
    species     VARCHAR(20)   NOT NULL,
    breed       VARCHAR(100),
    colors      VARCHAR(255),
    size        VARCHAR(20),
    features    TEXT,
    description TEXT,
    image_url   VARCHAR(500),
    lat         DOUBLE PRECISION NOT NULL,
    lng         DOUBLE PRECISION NOT NULL,
    address     VARCHAR(255),
    event_date  TIMESTAMPTZ   NOT NULL,
    status      VARCHAR(10)   NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'RESOLVED')),
    embedding   vector(1536),
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX idx_reports_search ON reports (type, species, status);
CREATE INDEX idx_reports_event_date ON reports (event_date);
CREATE INDEX idx_reports_user ON reports (user_id);

CREATE TABLE matches (
    id              BIGSERIAL PRIMARY KEY,
    lost_report_id  BIGINT        NOT NULL REFERENCES reports (id) ON DELETE CASCADE,
    found_report_id BIGINT        NOT NULL REFERENCES reports (id) ON DELETE CASCADE,
    score           DOUBLE PRECISION NOT NULL,
    distance_m      DOUBLE PRECISION NOT NULL,
    status          VARCHAR(10)   NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'CONFIRMED', 'REJECTED')),
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    UNIQUE (lost_report_id, found_report_id)
);

CREATE TABLE notifications (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    match_id   BIGINT        REFERENCES matches (id) ON DELETE CASCADE,
    message    VARCHAR(500)  NOT NULL,
    is_read    BOOLEAN       NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX idx_notifications_user_unread ON notifications (user_id, is_read);
