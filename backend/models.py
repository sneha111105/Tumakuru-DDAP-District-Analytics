from sqlalchemy import (
    Boolean, Column, Date, Integer, Numeric, String,
    Text, ForeignKey, UniqueConstraint, CheckConstraint, Index
)
from sqlalchemy.dialects.postgresql import TIMESTAMPTZ
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from backend.database import Base


# ============================================================
# 1. AUTHENTICATION
# ============================================================

class User(Base):
    __tablename__ = "users"

    id              = Column(Integer, primary_key=True, index=True)
    email           = Column(String(255), unique=True, nullable=False)
    username        = Column(String(100), unique=True, nullable=False)
    full_name       = Column(String(255))
    hashed_password = Column(String(255), nullable=False)
    is_active       = Column(Boolean, default=True)
    role            = Column(String(50), default="viewer")  # admin, analyst, viewer
    created_at      = Column(TIMESTAMPTZ, server_default=func.now())


# ============================================================
# 2. DISTRICT OVERVIEW
# ============================================================

class Taluk(Base):
    __tablename__ = "taluks"

    id           = Column(Integer, primary_key=True, index=True)
    name         = Column(String(100), nullable=False)
    code         = Column(String(20), unique=True, nullable=False)
    area_sq_km   = Column(Numeric(10, 2))
    headquarters = Column(String(100))
    created_at   = Column(TIMESTAMPTZ, server_default=func.now())

    demographics        = relationship("Demographic",        back_populates="taluk", cascade="all, delete-orphan")
    schools             = relationship("School",             back_populates="taluk", cascade="all, delete-orphan")
    education_stats     = relationship("EducationStat",      back_populates="taluk", cascade="all, delete-orphan")
    crop_productions    = relationship("CropProduction",     back_populates="taluk", cascade="all, delete-orphan")
    rainfall_data       = relationship("RainfallData",       back_populates="taluk", cascade="all, delete-orphan")
    hospitals           = relationship("Hospital",           back_populates="taluk", cascade="all, delete-orphan")
    health_stats        = relationship("HealthStat",         back_populates="taluk", cascade="all, delete-orphan")
    disease_records     = relationship("DiseaseRecord",      back_populates="taluk", cascade="all, delete-orphan")
    employment_stats    = relationship("EmploymentStat",     back_populates="taluk", cascade="all, delete-orphan")
    industries          = relationship("Industry",           back_populates="taluk", cascade="all, delete-orphan")
    infrastructure_stats= relationship("InfrastructureStat",back_populates="taluk", cascade="all, delete-orphan")
    environment_stats   = relationship("EnvironmentStat",    back_populates="taluk", cascade="all, delete-orphan")
    crime_records       = relationship("CrimeRecord",        back_populates="taluk", cascade="all, delete-orphan")
    tourist_spots       = relationship("TouristSpot",        back_populates="taluk", cascade="all, delete-orphan")
    tourism_stats       = relationship("TourismStat",        back_populates="taluk", cascade="all, delete-orphan")
    scheme_progress     = relationship("SchemeProgress",     back_populates="taluk", cascade="all, delete-orphan")
    ml_predictions      = relationship("MLPrediction",       back_populates="taluk", cascade="all, delete-orphan")
    ai_insights         = relationship("AIInsight",          back_populates="taluk")


class Demographic(Base):
    __tablename__ = "demographics"
    __table_args__ = (UniqueConstraint("taluk_id", "year"),)

    id                 = Column(Integer, primary_key=True, index=True)
    taluk_id           = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    year               = Column(Integer, nullable=False)
    total_population   = Column(Integer)
    male_population    = Column(Integer)
    female_population  = Column(Integer)
    urban_population   = Column(Integer)
    rural_population   = Column(Integer)
    sex_ratio          = Column(Integer)
    population_density = Column(Numeric(10, 2))
    created_at         = Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="demographics")


# ============================================================
# 3. EDUCATION
# ============================================================

class School(Base):
    __tablename__ = "schools"

    id             = Column(Integer, primary_key=True, index=True)
    taluk_id       = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    name           = Column(String(255))
    type           = Column(String(50))   # government, private, aided
    level          = Column(String(50))   # primary, secondary, higher_secondary
    total_students = Column(Integer)
    total_teachers = Column(Integer)
    latitude       = Column(Numeric(9, 6))
    longitude      = Column(Numeric(9, 6))
    created_at     = Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="schools")


class EducationStat(Base):
    __tablename__ = "education_stats"
    __table_args__ = (UniqueConstraint("taluk_id", "year"),)

    id                     = Column(Integer, primary_key=True, index=True)
    taluk_id               = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    year                   = Column(Integer, nullable=False)
    literacy_rate          = Column(Numeric(5, 2))
    male_literacy_rate     = Column(Numeric(5, 2))
    female_literacy_rate   = Column(Numeric(5, 2))
    gross_enrollment_ratio = Column(Numeric(5, 2))
    dropout_rate           = Column(Numeric(5, 2))
    student_teacher_ratio  = Column(Numeric(5, 2))
    created_at             = Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="education_stats")


# ============================================================
# 4. AGRICULTURE
# ============================================================

class Crop(Base):
    __tablename__ = "crops"

    id     = Column(Integer, primary_key=True, index=True)
    name   = Column(String(100), nullable=False)
    type   = Column(String(50))   # food_grain, cash_crop, horticulture
    season = Column(String(50))   # kharif, rabi, zaid

    productions = relationship("CropProduction", back_populates="crop", cascade="all, delete-orphan")


class CropProduction(Base):
    __tablename__ = "crop_production"

    id                   = Column(Integer, primary_key=True, index=True)
    taluk_id             = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    crop_id              = Column(Integer, ForeignKey("crops.id",  ondelete="CASCADE"), nullable=False)
    year                 = Column(Integer, nullable=False)
    area_hectares        = Column(Numeric(10, 2))
    production_tonnes    = Column(Numeric(12, 2))
    yield_kg_per_hectare = Column(Numeric(10, 2))
    created_at           = Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="crop_productions")
    crop  = relationship("Crop",  back_populates="productions")


class RainfallData(Base):
    __tablename__ = "rainfall_data"
    __table_args__ = (
        UniqueConstraint("taluk_id", "year", "month"),
        CheckConstraint("month BETWEEN 1 AND 12", name="chk_month"),
    )

    id          = Column(Integer, primary_key=True, index=True)
    taluk_id    = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    year        = Column(Integer, nullable=False)
    month       = Column(Integer, nullable=False)
    rainfall_mm = Column(Numeric(8, 2))
    created_at  = Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="rainfall_data")


# ============================================================
# 5. HEALTHCARE
# ============================================================

class Hospital(Base):
    __tablename__ = "hospitals"

    id        = Column(Integer, primary_key=True, index=True)
    taluk_id  = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    name      = Column(String(255))
    type      = Column(String(50))   # PHC, CHC, district_hospital, private
    beds      = Column(Integer)
    doctors   = Column(Integer)
    nurses    = Column(Integer)
    latitude  = Column(Numeric(9, 6))
    longitude = Column(Numeric(9, 6))
    created_at= Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="hospitals")


class HealthStat(Base):
    __tablename__ = "health_stats"
    __table_args__ = (UniqueConstraint("taluk_id", "year"),)

    id                      = Column(Integer, primary_key=True, index=True)
    taluk_id                = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    year                    = Column(Integer, nullable=False)
    infant_mortality_rate   = Column(Numeric(6, 2))
    maternal_mortality_rate = Column(Numeric(6, 2))
    birth_rate              = Column(Numeric(6, 2))
    death_rate              = Column(Numeric(6, 2))
    immunization_coverage   = Column(Numeric(5, 2))
    created_at              = Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="health_stats")


class DiseaseRecord(Base):
    __tablename__ = "disease_records"

    id             = Column(Integer, primary_key=True, index=True)
    taluk_id       = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    year           = Column(Integer, nullable=False)
    disease_name   = Column(String(100))
    cases_reported = Column(Integer)
    deaths         = Column(Integer)
    created_at     = Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="disease_records")


# ============================================================
# 6. EMPLOYMENT
# ============================================================

class EmploymentStat(Base):
    __tablename__ = "employment_stats"
    __table_args__ = (UniqueConstraint("taluk_id", "year"),)

    id                  = Column(Integer, primary_key=True, index=True)
    taluk_id            = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    year                = Column(Integer, nullable=False)
    total_workforce     = Column(Integer)
    employed            = Column(Integer)
    unemployed          = Column(Integer)
    unemployment_rate   = Column(Numeric(5, 2))
    agriculture_workers = Column(Integer)
    industry_workers    = Column(Integer)
    services_workers    = Column(Integer)
    created_at          = Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="employment_stats")


class Industry(Base):
    __tablename__ = "industries"

    id              = Column(Integer, primary_key=True, index=True)
    taluk_id        = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    name            = Column(String(255))
    sector          = Column(String(100))
    type            = Column(String(50))   # micro, small, medium, large
    employees       = Column(Integer)
    annual_turnover = Column(Numeric(15, 2))
    created_at      = Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="industries")


# ============================================================
# 7. INFRASTRUCTURE
# ============================================================

class InfrastructureStat(Base):
    __tablename__ = "infrastructure_stats"
    __table_args__ = (UniqueConstraint("taluk_id", "year"),)

    id                    = Column(Integer, primary_key=True, index=True)
    taluk_id              = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    year                  = Column(Integer, nullable=False)
    total_roads_km        = Column(Numeric(10, 2))
    paved_roads_km        = Column(Numeric(10, 2))
    electrified_villages  = Column(Integer)
    total_villages        = Column(Integer)
    households_with_water = Column(Integer)
    total_households      = Column(Integer)
    internet_coverage_pct = Column(Numeric(5, 2))
    created_at            = Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="infrastructure_stats")


# ============================================================
# 8. ENVIRONMENT
# ============================================================

class EnvironmentStat(Base):
    __tablename__ = "environment_stats"
    __table_args__ = (UniqueConstraint("taluk_id", "year"),)

    id                  = Column(Integer, primary_key=True, index=True)
    taluk_id            = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    year                = Column(Integer, nullable=False)
    forest_cover_sq_km  = Column(Numeric(10, 2))
    degraded_land_sq_km = Column(Numeric(10, 2))
    water_bodies_count  = Column(Integer)
    aqi_average         = Column(Numeric(6, 2))
    created_at          = Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="environment_stats")


# ============================================================
# 9. CRIME
# ============================================================

class CrimeRecord(Base):
    __tablename__ = "crime_records"

    id               = Column(Integer, primary_key=True, index=True)
    taluk_id         = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    year             = Column(Integer, nullable=False)
    category         = Column(String(100))  # IPC, SLL
    crime_type       = Column(String(150))
    cases_registered = Column(Integer)
    cases_solved     = Column(Integer)
    arrests          = Column(Integer)
    created_at       = Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="crime_records")


# ============================================================
# 10. TOURISM
# ============================================================

class TouristSpot(Base):
    __tablename__ = "tourist_spots"

    id              = Column(Integer, primary_key=True, index=True)
    taluk_id        = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    name            = Column(String(255))
    type            = Column(String(100))  # heritage, religious, nature, adventure
    description     = Column(Text)
    annual_visitors = Column(Integer)
    latitude        = Column(Numeric(9, 6))
    longitude       = Column(Numeric(9, 6))
    created_at      = Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="tourist_spots")


class TourismStat(Base):
    __tablename__ = "tourism_stats"
    __table_args__ = (UniqueConstraint("taluk_id", "year"),)

    id                = Column(Integer, primary_key=True, index=True)
    taluk_id          = Column(Integer, ForeignKey("taluks.id", ondelete="CASCADE"), nullable=False)
    year              = Column(Integer, nullable=False)
    domestic_visitors = Column(Integer)
    foreign_visitors  = Column(Integer)
    revenue_lakhs     = Column(Numeric(12, 2))
    created_at        = Column(TIMESTAMPTZ, server_default=func.now())

    taluk = relationship("Taluk", back_populates="tourism_stats")


# ============================================================
# 11. GOVERNMENT SCHEMES
# ============================================================

class Scheme(Base):
    __tablename__ = "schemes"

    id           = Column(Integer, primary_key=True, index=True)
    name         = Column(String(255), nullable=False)
    department   = Column(String(150))
    category     = Column(String(100))
    description  = Column(Text)
    budget_lakhs = Column(Numeric(15, 2))
    start_date   = Column(Date)
    end_date     = Column(Date)
    status       = Column(String(50), default="active")  # active, completed, suspended
    created_at   = Column(TIMESTAMPTZ, server_default=func.now())

    progress = relationship("SchemeProgress", back_populates="scheme", cascade="all, delete-orphan")


class SchemeProgress(Base):
    __tablename__ = "scheme_progress"

    id                   = Column(Integer, primary_key=True, index=True)
    scheme_id            = Column(Integer, ForeignKey("schemes.id",  ondelete="CASCADE"), nullable=False)
    taluk_id             = Column(Integer, ForeignKey("taluks.id",   ondelete="CASCADE"), nullable=False)
    year                 = Column(Integer, nullable=False)
    target_beneficiaries = Column(Integer)
    actual_beneficiaries = Column(Integer)
    funds_released_lakhs = Column(Numeric(12, 2))
    funds_utilized_lakhs = Column(Numeric(12, 2))
    completion_pct       = Column(Numeric(5, 2))
    created_at           = Column(TIMESTAMPTZ, server_default=func.now())

    scheme = relationship("Scheme", back_populates="progress")
    taluk  = relationship("Taluk",  back_populates="scheme_progress")


# ============================================================
# 12. ETL PIPELINE
# ============================================================

class ETLJob(Base):
    __tablename__ = "etl_jobs"

    id             = Column(Integer, primary_key=True, index=True)
    name           = Column(String(150), nullable=False)
    source         = Column(String(150))
    status         = Column(String(50), default="pending")  # pending, running, success, failed
    started_at     = Column(TIMESTAMPTZ)
    completed_at   = Column(TIMESTAMPTZ)
    rows_processed = Column(Integer)
    error_message  = Column(Text)
    created_at     = Column(TIMESTAMPTZ, server_default=func.now())


# ============================================================
# 13. MACHINE LEARNING
# ============================================================

class MLModelRegistry(Base):
    __tablename__ = "ml_model_registry"

    id            = Column(Integer, primary_key=True, index=True)
    name          = Column(String(150), nullable=False)
    version       = Column(String(20))
    module        = Column(String(100))  # education, agriculture, healthcare, etc.
    algorithm     = Column(String(100))
    accuracy      = Column(Numeric(6, 4))
    trained_at    = Column(TIMESTAMPTZ)
    is_active     = Column(Boolean, default=False)
    artifact_path = Column(String(500))
    created_at    = Column(TIMESTAMPTZ, server_default=func.now())

    predictions = relationship("MLPrediction", back_populates="model", cascade="all, delete-orphan")


class MLPrediction(Base):
    __tablename__ = "ml_predictions"

    id              = Column(Integer, primary_key=True, index=True)
    model_id        = Column(Integer, ForeignKey("ml_model_registry.id", ondelete="CASCADE"), nullable=False)
    taluk_id        = Column(Integer, ForeignKey("taluks.id",            ondelete="CASCADE"), nullable=False)
    year            = Column(Integer, nullable=False)
    prediction_type = Column(String(100))
    predicted_value = Column(Numeric(15, 4))
    confidence      = Column(Numeric(5, 4))
    created_at      = Column(TIMESTAMPTZ, server_default=func.now())

    model = relationship("MLModelRegistry", back_populates="predictions")
    taluk = relationship("Taluk",           back_populates="ml_predictions")


# ============================================================
# 14. AI INSIGHTS
# ============================================================

class AIInsight(Base):
    __tablename__ = "ai_insights"

    id           = Column(Integer, primary_key=True, index=True)
    module       = Column(String(100))
    taluk_id     = Column(Integer, ForeignKey("taluks.id", ondelete="SET NULL"), nullable=True)
    title        = Column(String(255))
    insight      = Column(Text)
    severity     = Column(String(50), default="info")  # info, warning, critical
    generated_at = Column(TIMESTAMPTZ, server_default=func.now())
    is_read      = Column(Boolean, default=False)

    taluk = relationship("Taluk", back_populates="ai_insights")
