-- Dr. Cashless Database Schema
-- Run this file once to set up all tables

SET FOREIGN_KEY_CHECKS = 0;

-- ─── Master Data Tables ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS states (
  id   INT          NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS districts (
  id       INT          NOT NULL AUTO_INCREMENT,
  name     VARCHAR(100) NOT NULL,
  state_id INT          NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_district_state FOREIGN KEY (state_id) REFERENCES states (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS cities (
  id          INT          NOT NULL AUTO_INCREMENT,
  name        VARCHAR(100) NOT NULL,
  district_id INT          NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_city_district FOREIGN KEY (district_id) REFERENCES districts (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS insurance_companies (
  id        INT          NOT NULL AUTO_INCREMENT,
  name      VARCHAR(150) NOT NULL,
  logo_url  VARCHAR(255) DEFAULT NULL,
  is_active TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS tpas (
  id                   INT          NOT NULL AUTO_INCREMENT,
  name                 VARCHAR(150) NOT NULL,
  insurance_company_id INT          NOT NULL,
  is_active            TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  CONSTRAINT fk_tpa_insurance FOREIGN KEY (insurance_company_id) REFERENCES insurance_companies (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS specialities (
  id       INT          NOT NULL AUTO_INCREMENT,
  name     VARCHAR(100) NOT NULL,
  category VARCHAR(50)  DEFAULT NULL,
  icon_url VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS complaints (
  id           INT          NOT NULL AUTO_INCREMENT,
  name         VARCHAR(100) NOT NULL,
  speciality_id INT         NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_complaint_speciality FOREIGN KEY (speciality_id) REFERENCES specialities (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Core Data Tables ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
  id             INT         NOT NULL AUTO_INCREMENT,
  name           VARCHAR(100) DEFAULT NULL,
  mobile         VARCHAR(15)  NOT NULL,
  otp            VARCHAR(6)   DEFAULT NULL,
  otp_expires_at DATETIME     DEFAULT NULL,
  is_verified    TINYINT(1)   NOT NULL DEFAULT 0,
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_mobile (mobile)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS hospitals (
  id                INT          NOT NULL AUTO_INCREMENT,
  name              VARCHAR(200) NOT NULL,
  city_id           INT          NOT NULL,
  address           TEXT         DEFAULT NULL,
  contact_number    VARCHAR(20)  DEFAULT NULL,
  tpa_desk_number   VARCHAR(20)  DEFAULT NULL,
  is_cashless       TINYINT(1)   NOT NULL DEFAULT 1,
  is_active         TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  CONSTRAINT fk_hospital_city FOREIGN KEY (city_id) REFERENCES cities (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS hospital_insurance_map (
  hospital_id          INT NOT NULL,
  insurance_company_id INT NOT NULL,
  tpa_id               INT DEFAULT NULL,
  PRIMARY KEY (hospital_id, insurance_company_id),
  CONSTRAINT fk_him_hospital  FOREIGN KEY (hospital_id)          REFERENCES hospitals          (id) ON DELETE CASCADE,
  CONSTRAINT fk_him_insurance FOREIGN KEY (insurance_company_id) REFERENCES insurance_companies (id) ON DELETE CASCADE,
  CONSTRAINT fk_him_tpa       FOREIGN KEY (tpa_id)               REFERENCES tpas               (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS hospital_speciality_map (
  hospital_id   INT NOT NULL,
  speciality_id INT NOT NULL,
  PRIMARY KEY (hospital_id, speciality_id),
  CONSTRAINT fk_hsm_hospital   FOREIGN KEY (hospital_id)   REFERENCES hospitals   (id) ON DELETE CASCADE,
  CONSTRAINT fk_hsm_speciality FOREIGN KEY (speciality_id) REFERENCES specialities (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS doctors (
  id                   INT          NOT NULL AUTO_INCREMENT,
  name                 VARCHAR(150) NOT NULL,
  hospital_id          INT          DEFAULT NULL,
  speciality_id        INT          DEFAULT NULL,
  city_id              INT          DEFAULT NULL,
  qualification        VARCHAR(200) DEFAULT NULL,
  accepts_insurance    TINYINT(1)   NOT NULL DEFAULT 0,
  insurance_company_id INT          DEFAULT NULL,
  tpa_id               INT          DEFAULT NULL,
  is_active            TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  CONSTRAINT fk_doctor_hospital  FOREIGN KEY (hospital_id)          REFERENCES hospitals          (id) ON DELETE SET NULL,
  CONSTRAINT fk_doctor_spec      FOREIGN KEY (speciality_id)        REFERENCES specialities        (id) ON DELETE SET NULL,
  CONSTRAINT fk_doctor_city      FOREIGN KEY (city_id)              REFERENCES cities              (id) ON DELETE SET NULL,
  CONSTRAINT fk_doctor_insurance FOREIGN KEY (insurance_company_id) REFERENCES insurance_companies (id) ON DELETE SET NULL,
  CONSTRAINT fk_doctor_tpa       FOREIGN KEY (tpa_id)               REFERENCES tpas               (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Submission Tables ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS reimbursement_requests (
  id                   INT          NOT NULL AUTO_INCREMENT,
  user_id              INT          NOT NULL,
  patient_name         VARCHAR(100) DEFAULT NULL,
  mobile               VARCHAR(15)  DEFAULT NULL,
  email                VARCHAR(100) DEFAULT NULL,
  hospital_name        VARCHAR(200) DEFAULT NULL,
  hospital_address     TEXT         DEFAULT NULL,
  hospital_contact     VARCHAR(20)  DEFAULT NULL,
  tpa_desk_number      VARCHAR(20)  DEFAULT NULL,
  admission_date       DATE         DEFAULT NULL,
  discharge_date       DATE         DEFAULT NULL,
  mediclaim_card_url   VARCHAR(255) DEFAULT NULL,
  hospital_bill_url    VARCHAR(255) DEFAULT NULL,
  medicine_bill_url    VARCHAR(255) DEFAULT NULL,
  pathology_bill_url   VARCHAR(255) DEFAULT NULL,
  pathology_report_url VARCHAR(255) DEFAULT NULL,
  bank_cheque_url      VARCHAR(255) DEFAULT NULL,
  pan_card_url         VARCHAR(255) DEFAULT NULL,
  status               ENUM('pending','in_review','resolved') NOT NULL DEFAULT 'pending',
  created_at           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_reimb_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS leads (
  id                   INT         NOT NULL AUTO_INCREMENT,
  name                 VARCHAR(100) NOT NULL,
  mobile               VARCHAR(15)  NOT NULL,
  lead_type            ENUM('get_a_call','insurance_quote') NOT NULL,
  policy_type          VARCHAR(50)  DEFAULT NULL,
  ailment              VARCHAR(50)  DEFAULT NULL,
  city_id              INT          DEFAULT NULL,
  insurance_company_id INT          DEFAULT NULL,
  tpa_id               INT          DEFAULT NULL,
  status               ENUM('new','contacted','closed') NOT NULL DEFAULT 'new',
  created_at           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_lead_city      FOREIGN KEY (city_id)              REFERENCES cities              (id) ON DELETE SET NULL,
  CONSTRAINT fk_lead_insurance FOREIGN KEY (insurance_company_id) REFERENCES insurance_companies (id) ON DELETE SET NULL,
  CONSTRAINT fk_lead_tpa       FOREIGN KEY (tpa_id)               REFERENCES tpas               (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;
