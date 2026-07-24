-- ============================================================
-- Tumakuru District Development Analytics Platform
-- PostgreSQL Database Schema
-- ============================================================

-- 1. AUTHENTICATION
CREATE TABLE IF NOT EXISTS users (
  id              SERIAL PRIMARY KEY,
  email           VARCHAR(255) UNIQUE NOT NULL,
  username        VARCHAR(100) UNIQUE NOT NULL,
  full_name       VARCHAR(255),
  hashed_password VARCHAR(255) NOT NULL,
  is_active       BOOLEAN DEFAULT TRUE,
  role            VARCHAR(50) DEFAULT 'viewer',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 2. DISTRICT OVERVIEW
CREATE TABLE IF NOT EXISTS taluks (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  code         VARCHAR(20) UNIQUE NOT NULL,
  area_sq_km   NUMERIC(10,2),
  headquarters VARCHAR(100),
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS demographics (
  id                 SERIAL PRIMARY KEY,
  taluk_id           INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  year               INTEGER NOT NULL,
  total_population   INTEGER,
  male_population    INTEGER,
  female_population  INTEGER,
  urban_population   INTEGER,
  rural_population   INTEGER,
  sex_ratio          INTEGER,
  population_density NUMERIC(10,2),
  created_at         TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (taluk_id, year)
);

-- 3. EDUCATION
CREATE TABLE IF NOT EXISTS schools (
  id             SERIAL PRIMARY KEY,
  taluk_id       INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  name           VARCHAR(255),
  type           VARCHAR(50),  -- government, private, aided
  level          VARCHAR(50),  -- primary, secondary, higher_secondary
  total_students INTEGER,
  total_teachers INTEGER,
  latitude       NUMERIC(9,6),
  longitude      NUMERIC(9,6),
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS education_stats (
  id                     SERIAL PRIMARY KEY,
  taluk_id               INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  year                   INTEGER NOT NULL,
  literacy_rate          NUMERIC(5,2),
  male_literacy_rate     NUMERIC(5,2),
  female_literacy_rate   NUMERIC(5,2),
  gross_enrollment_ratio NUMERIC(5,2),
  dropout_rate           NUMERIC(5,2),
  student_teacher_ratio  NUMERIC(5,2),
  created_at             TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (taluk_id, year)
);

-- 4. AGRICULTURE
CREATE TABLE IF NOT EXISTS crops (
  id     SERIAL PRIMARY KEY,
  name   VARCHAR(100) NOT NULL,
  type   VARCHAR(50),  -- food_grain, cash_crop, horticulture
  season VARCHAR(50)   -- kharif, rabi, zaid
);

CREATE TABLE IF NOT EXISTS crop_production (
  id                    SERIAL PRIMARY KEY,
  taluk_id              INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  crop_id               INTEGER REFERENCES crops(id) ON DELETE CASCADE,
  year                  INTEGER NOT NULL,
  area_hectares         NUMERIC(10,2),
  production_tonnes     NUMERIC(12,2),
  yield_kg_per_hectare  NUMERIC(10,2),
  created_at            TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rainfall_data (
  id          SERIAL PRIMARY KEY,
  taluk_id    INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  year        INTEGER NOT NULL,
  month       INTEGER CHECK (month BETWEEN 1 AND 12),
  rainfall_mm NUMERIC(8,2),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (taluk_id, year, month)
);

-- 5. HEALTHCARE
CREATE TABLE IF NOT EXISTS hospitals (
  id        SERIAL PRIMARY KEY,
  taluk_id  INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  name      VARCHAR(255),
  type      VARCHAR(50),  -- PHC, CHC, district_hospital, private
  beds      INTEGER,
  doctors   INTEGER,
  nurses    INTEGER,
  latitude  NUMERIC(9,6),
  longitude NUMERIC(9,6),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS health_stats (
  id                      SERIAL PRIMARY KEY,
  taluk_id                INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  year                    INTEGER NOT NULL,
  infant_mortality_rate   NUMERIC(6,2),
  maternal_mortality_rate NUMERIC(6,2),
  birth_rate              NUMERIC(6,2),
  death_rate              NUMERIC(6,2),
  immunization_coverage   NUMERIC(5,2),
  created_at              TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (taluk_id, year)
);

CREATE TABLE IF NOT EXISTS disease_records (
  id             SERIAL PRIMARY KEY,
  taluk_id       INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  year           INTEGER NOT NULL,
  disease_name   VARCHAR(100),
  cases_reported INTEGER,
  deaths         INTEGER,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- 6. EMPLOYMENT
CREATE TABLE IF NOT EXISTS employment_stats (
  id                  SERIAL PRIMARY KEY,
  taluk_id            INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  year                INTEGER NOT NULL,
  total_workforce     INTEGER,
  employed            INTEGER,
  unemployed          INTEGER,
  unemployment_rate   NUMERIC(5,2),
  agriculture_workers INTEGER,
  industry_workers    INTEGER,
  services_workers    INTEGER,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (taluk_id, year)
);

CREATE TABLE IF NOT EXISTS industries (
  id              SERIAL PRIMARY KEY,
  taluk_id        INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  name            VARCHAR(255),
  sector          VARCHAR(100),
  type            VARCHAR(50),  -- micro, small, medium, large
  employees       INTEGER,
  annual_turnover NUMERIC(15,2),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 7. INFRASTRUCTURE
CREATE TABLE IF NOT EXISTS infrastructure_stats (
  id                    SERIAL PRIMARY KEY,
  taluk_id              INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  year                  INTEGER NOT NULL,
  total_roads_km        NUMERIC(10,2),
  paved_roads_km        NUMERIC(10,2),
  electrified_villages  INTEGER,
  total_villages        INTEGER,
  households_with_water INTEGER,
  total_households      INTEGER,
  internet_coverage_pct NUMERIC(5,2),
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (taluk_id, year)
);

-- 8. ENVIRONMENT
CREATE TABLE IF NOT EXISTS environment_stats (
  id                  SERIAL PRIMARY KEY,
  taluk_id            INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  year                INTEGER NOT NULL,
  forest_cover_sq_km  NUMERIC(10,2),
  degraded_land_sq_km NUMERIC(10,2),
  water_bodies_count  INTEGER,
  aqi_average         NUMERIC(6,2),
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (taluk_id, year)
);

-- 9. CRIME
CREATE TABLE IF NOT EXISTS crime_records (
  id               SERIAL PRIMARY KEY,
  taluk_id         INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  year             INTEGER NOT NULL,
  category         VARCHAR(100),  -- IPC, SLL
  crime_type       VARCHAR(150),
  cases_registered INTEGER,
  cases_solved     INTEGER,
  arrests          INTEGER,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- 10. TOURISM
CREATE TABLE IF NOT EXISTS tourist_spots (
  id              SERIAL PRIMARY KEY,
  taluk_id        INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  name            VARCHAR(255),
  type            VARCHAR(100),  -- heritage, religious, nature, adventure
  description     TEXT,
  annual_visitors INTEGER,
  latitude        NUMERIC(9,6),
  longitude       NUMERIC(9,6),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tourism_stats (
  id                SERIAL PRIMARY KEY,
  taluk_id          INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  year              INTEGER NOT NULL,
  domestic_visitors INTEGER,
  foreign_visitors  INTEGER,
  revenue_lakhs     NUMERIC(12,2),
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (taluk_id, year)
);

-- 11. GOVERNMENT SCHEMES
CREATE TABLE IF NOT EXISTS schemes (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(255) NOT NULL,
  department   VARCHAR(150),
  category     VARCHAR(100),
  description  TEXT,
  budget_lakhs NUMERIC(15,2),
  start_date   DATE,
  end_date     DATE,
  status       VARCHAR(50) DEFAULT 'active',
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scheme_progress (
  id                   SERIAL PRIMARY KEY,
  scheme_id            INTEGER REFERENCES schemes(id) ON DELETE CASCADE,
  taluk_id             INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  year                 INTEGER NOT NULL,
  target_beneficiaries INTEGER,
  actual_beneficiaries INTEGER,
  funds_released_lakhs NUMERIC(12,2),
  funds_utilized_lakhs NUMERIC(12,2),
  completion_pct       NUMERIC(5,2),
  created_at           TIMESTAMPTZ DEFAULT NOW()
);

-- 12. ETL PIPELINE
CREATE TABLE IF NOT EXISTS etl_jobs (
  id             SERIAL PRIMARY KEY,
  name           VARCHAR(150) NOT NULL,
  source         VARCHAR(150),
  status         VARCHAR(50) DEFAULT 'pending',  -- pending, running, success, failed
  started_at     TIMESTAMPTZ,
  completed_at   TIMESTAMPTZ,
  rows_processed INTEGER,
  error_message  TEXT,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- 13. MACHINE LEARNING
CREATE TABLE IF NOT EXISTS ml_model_registry (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(150) NOT NULL,
  version       VARCHAR(20),
  module        VARCHAR(100),  -- education, agriculture, healthcare, etc.
  algorithm     VARCHAR(100),
  accuracy      NUMERIC(6,4),
  trained_at    TIMESTAMPTZ,
  is_active     BOOLEAN DEFAULT FALSE,
  artifact_path VARCHAR(500),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ml_predictions (
  id              SERIAL PRIMARY KEY,
  model_id        INTEGER REFERENCES ml_model_registry(id) ON DELETE CASCADE,
  taluk_id        INTEGER REFERENCES taluks(id) ON DELETE CASCADE,
  year            INTEGER NOT NULL,
  prediction_type VARCHAR(100),
  predicted_value NUMERIC(15,4),
  confidence      NUMERIC(5,4),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 14. AI INSIGHTS
CREATE TABLE IF NOT EXISTS ai_insights (
  id           SERIAL PRIMARY KEY,
  module       VARCHAR(100),
  taluk_id     INTEGER REFERENCES taluks(id) ON DELETE SET NULL,
  title        VARCHAR(255),
  insight      TEXT,
  severity     VARCHAR(50) DEFAULT 'info',  -- info, warning, critical
  generated_at TIMESTAMPTZ DEFAULT NOW(),
  is_read      BOOLEAN DEFAULT FALSE
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_demographics_taluk_year    ON demographics(taluk_id, year);
CREATE INDEX IF NOT EXISTS idx_education_stats_taluk_year ON education_stats(taluk_id, year);
CREATE INDEX IF NOT EXISTS idx_crop_production_taluk_year ON crop_production(taluk_id, year);
CREATE INDEX IF NOT EXISTS idx_rainfall_taluk_year        ON rainfall_data(taluk_id, year);
CREATE INDEX IF NOT EXISTS idx_health_stats_taluk_year    ON health_stats(taluk_id, year);
CREATE INDEX IF NOT EXISTS idx_disease_taluk_year         ON disease_records(taluk_id, year);
CREATE INDEX IF NOT EXISTS idx_employment_taluk_year      ON employment_stats(taluk_id, year);
CREATE INDEX IF NOT EXISTS idx_infra_taluk_year           ON infrastructure_stats(taluk_id, year);
CREATE INDEX IF NOT EXISTS idx_environment_taluk_year     ON environment_stats(taluk_id, year);
CREATE INDEX IF NOT EXISTS idx_crime_taluk_year           ON crime_records(taluk_id, year);
CREATE INDEX IF NOT EXISTS idx_tourism_stats_taluk_year   ON tourism_stats(taluk_id, year);
CREATE INDEX IF NOT EXISTS idx_ai_insights_module         ON ai_insights(module);
CREATE INDEX IF NOT EXISTS idx_etl_jobs_status            ON etl_jobs(status);
