from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


# ── Auth ───────────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    email:     str = Field(..., description="Valid e-mail address")
    username:  str = Field(..., min_length=3, max_length=50)
    full_name: Optional[str] = None
    password:  str = Field(..., min_length=6)


class UserLogin(BaseModel):
    username: str
    password: str


class UserOut(BaseModel):
    id:         int
    email:      str
    username:   str
    full_name:  Optional[str]
    is_active:  bool
    role:       str
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type:   str = "bearer"
    user:         UserOut


class TokenPayload(BaseModel):
    """Shape of the decoded JWT payload."""
    sub: str
    exp: int
    iat: int


# ── Education ──────────────────────────────────────────────────────────────

class SchoolIn(BaseModel):
    taluk_id:       int
    name:           str
    type:           str = Field(..., pattern="^(government|private|aided)$")
    level:          str = Field(..., pattern="^(primary|secondary|higher_secondary)$")
    total_students: Optional[int] = None
    total_teachers: Optional[int] = None
    latitude:       Optional[float] = None
    longitude:      Optional[float] = None


class SchoolUpdate(BaseModel):
    name:           Optional[str]   = None
    type:           Optional[str]   = None
    level:          Optional[str]   = None
    total_students: Optional[int]   = None
    total_teachers: Optional[int]   = None
    latitude:       Optional[float] = None
    longitude:      Optional[float] = None


class SchoolOut(BaseModel):
    id:             int
    taluk_id:       int
    name:           Optional[str]
    type:           Optional[str]
    level:          Optional[str]
    total_students: Optional[int]
    total_teachers: Optional[int]
    latitude:       Optional[float]
    longitude:      Optional[float]
    created_at:     datetime

    model_config = {"from_attributes": True}


class EducationStatIn(BaseModel):
    taluk_id:               int
    year:                   int
    literacy_rate:          Optional[float] = None
    male_literacy_rate:     Optional[float] = None
    female_literacy_rate:   Optional[float] = None
    gross_enrollment_ratio: Optional[float] = None
    dropout_rate:           Optional[float] = None
    student_teacher_ratio:  Optional[float] = None


class EducationStatUpdate(BaseModel):
    literacy_rate:          Optional[float] = None
    male_literacy_rate:     Optional[float] = None
    female_literacy_rate:   Optional[float] = None
    gross_enrollment_ratio: Optional[float] = None
    dropout_rate:           Optional[float] = None
    student_teacher_ratio:  Optional[float] = None


class EducationStatOut(BaseModel):
    id:                     int
    taluk_id:               int
    year:                   int
    literacy_rate:          Optional[float]
    male_literacy_rate:     Optional[float]
    female_literacy_rate:   Optional[float]
    gross_enrollment_ratio: Optional[float]
    dropout_rate:           Optional[float]
    student_teacher_ratio:  Optional[float]
    created_at:             datetime

    model_config = {"from_attributes": True}


class LiteracyTrend(BaseModel):
    year:                 int
    literacy_rate:        Optional[float]
    male_literacy_rate:   Optional[float]
    female_literacy_rate: Optional[float]


class TalukEducationSummary(BaseModel):
    taluk_id:               int
    taluk_name:             str
    literacy_rate:          Optional[float]
    gross_enrollment_ratio: Optional[float]
    dropout_rate:           Optional[float]
    total_schools:          int
    total_students:         Optional[int]


class EducationOverview(BaseModel):
    total_schools:           int
    total_students:          Optional[int]
    total_teachers:          Optional[int]
    avg_literacy_rate:       Optional[float]
    avg_dropout_rate:        Optional[float]
    avg_enrollment_ratio:    Optional[float]
    government_schools:      int
    private_schools:         int
    aided_schools:           int


# ── Agriculture ────────────────────────────────────────────────────────────

class CropIn(BaseModel):
    name:   str = Field(..., min_length=1, max_length=100)
    type:   Optional[str] = Field(None, pattern="^(food_grain|cash_crop|horticulture)$")
    season: Optional[str] = Field(None, pattern="^(kharif|rabi|zaid)$")


class CropUpdate(BaseModel):
    name:   Optional[str]  = None
    type:   Optional[str]  = None
    season: Optional[str]  = None


class CropOut(BaseModel):
    id:     int
    name:   str
    type:   Optional[str]
    season: Optional[str]

    model_config = {"from_attributes": True}


class CropProductionIn(BaseModel):
    taluk_id:             int
    crop_id:              int
    year:                 int
    area_hectares:        Optional[float] = None
    production_tonnes:    Optional[float] = None
    yield_kg_per_hectare: Optional[float] = None


class CropProductionUpdate(BaseModel):
    area_hectares:        Optional[float] = None
    production_tonnes:    Optional[float] = None
    yield_kg_per_hectare: Optional[float] = None


class CropProductionOut(BaseModel):
    id:                   int
    taluk_id:             int
    crop_id:              int
    year:                 int
    area_hectares:        Optional[float]
    production_tonnes:    Optional[float]
    yield_kg_per_hectare: Optional[float]
    created_at:           datetime

    model_config = {"from_attributes": True}


class RainfallIn(BaseModel):
    taluk_id:    int
    year:        int
    month:       int = Field(..., ge=1, le=12)
    rainfall_mm: Optional[float] = None


class RainfallUpdate(BaseModel):
    rainfall_mm: Optional[float] = None


class RainfallOut(BaseModel):
    id:          int
    taluk_id:    int
    year:        int
    month:       int
    rainfall_mm: Optional[float]
    created_at:  datetime

    model_config = {"from_attributes": True}


class YieldTrend(BaseModel):
    year:                 int
    crop_name:            str
    avg_area_hectares:    Optional[float]
    avg_production_tonnes: Optional[float]
    avg_yield_kg_per_ha:  Optional[float]


class TalukAgricultureSummary(BaseModel):
    taluk_id:              int
    taluk_name:            str
    total_area_hectares:   Optional[float]
    total_production_tonnes: Optional[float]
    avg_yield_kg_per_ha:   Optional[float]
    total_crops_grown:     int


class SeasonalBreakdown(BaseModel):
    season:                  Optional[str]
    total_area_hectares:     Optional[float]
    total_production_tonnes: Optional[float]
    crop_count:              int


class AgricultureOverview(BaseModel):
    total_crops:              int
    total_production_records: int
    total_area_hectares:      Optional[float]
    total_production_tonnes:  Optional[float]
    avg_yield_kg_per_ha:      Optional[float]
    food_grain_crops:         int
    cash_crops:               int
    horticulture_crops:       int


# ── District Overview ──────────────────────────────────────────────────────

class DistrictSummary(BaseModel):
    taluk_count:             int
    total_area_sq_km:        Optional[float]
    total_population:        Optional[int]
    avg_population_density:  Optional[float]
    avg_sex_ratio:           Optional[int]
    urban_population:        Optional[int]
    rural_population:        Optional[int]
    total_schools:           int
    total_hospitals:         int
    reference_year:          Optional[int]


class TalukDetail(BaseModel):
    id:           int
    name:         str
    code:         str
    area_sq_km:   Optional[float]
    headquarters: Optional[str]

    model_config = {"from_attributes": True}


class PopulationTrend(BaseModel):
    year:              int
    total_population:  Optional[int]
    urban_population:  Optional[int]
    rural_population:  Optional[int]


class TalukDemographicRow(BaseModel):
    taluk_id:           int
    taluk_name:         str
    taluk_code:         str
    area_sq_km:         Optional[float]
    year:               int
    total_population:   Optional[int]
    male_population:    Optional[int]
    female_population:  Optional[int]
    urban_population:   Optional[int]
    rural_population:   Optional[int]
    sex_ratio:          Optional[int]
    population_density: Optional[float]


class UrbanRuralSplit(BaseModel):
    taluk_name: str
    urban:      int
    rural:      int


# ── Healthcare ─────────────────────────────────────────────────────────────

class HospitalIn(BaseModel):
    taluk_id:  int
    name:      str
    type:      str = Field(..., pattern="^(PHC|CHC|district_hospital|private)$")
    beds:      Optional[int]   = None
    doctors:   Optional[int]   = None
    nurses:    Optional[int]   = None
    latitude:  Optional[float] = None
    longitude: Optional[float] = None

class HospitalOut(BaseModel):
    id:        int
    taluk_id:  int
    name:      Optional[str]
    type:      Optional[str]
    beds:      Optional[int]
    doctors:   Optional[int]
    nurses:    Optional[int]
    latitude:  Optional[float]
    longitude: Optional[float]
    created_at: datetime
    model_config = {"from_attributes": True}

class HealthStatIn(BaseModel):
    taluk_id:                int
    year:                    int
    infant_mortality_rate:   Optional[float] = None
    maternal_mortality_rate: Optional[float] = None
    birth_rate:              Optional[float] = None
    death_rate:              Optional[float] = None
    immunization_coverage:   Optional[float] = None

class HealthStatOut(BaseModel):
    id:                      int
    taluk_id:                int
    year:                    int
    infant_mortality_rate:   Optional[float]
    maternal_mortality_rate: Optional[float]
    birth_rate:              Optional[float]
    death_rate:              Optional[float]
    immunization_coverage:   Optional[float]
    created_at:              datetime
    model_config = {"from_attributes": True}

class HealthcareOverview(BaseModel):
    total_hospitals:   int
    total_phcs:        int
    total_beds:        Optional[int]
    total_doctors:     Optional[int]
    total_nurses:      Optional[int]
    avg_imr:           Optional[float]
    avg_mmr:           Optional[float]
    avg_immunization:  Optional[float]
    reference_year:    Optional[int]

class HealthTrend(BaseModel):
    year:           int
    avg_imr:        Optional[float]
    avg_mmr:        Optional[float]
    avg_birth_rate: Optional[float]
    avg_death_rate: Optional[float]

class DiseaseRecordOut(BaseModel):
    id:             int
    taluk_id:       int
    year:           int
    disease_name:   Optional[str]
    cases_reported: Optional[int]
    deaths:         Optional[int]
    created_at:     datetime
    model_config = {"from_attributes": True}

class TalukHealthSummary(BaseModel):
    taluk_id:      int
    taluk_name:    str
    hospitals:     int
    total_beds:    Optional[int]
    avg_imr:       Optional[float]
    avg_immunization: Optional[float]


# ── Employment ─────────────────────────────────────────────────────────────

class EmploymentStatIn(BaseModel):
    taluk_id:            int
    year:                int
    total_workforce:     Optional[int]   = None
    employed:            Optional[int]   = None
    unemployed:          Optional[int]   = None
    unemployment_rate:   Optional[float] = None
    agriculture_workers: Optional[int]   = None
    industry_workers:    Optional[int]   = None
    services_workers:    Optional[int]   = None

class EmploymentStatOut(BaseModel):
    id:                  int
    taluk_id:            int
    year:                int
    total_workforce:     Optional[int]
    employed:            Optional[int]
    unemployed:          Optional[int]
    unemployment_rate:   Optional[float]
    agriculture_workers: Optional[int]
    industry_workers:    Optional[int]
    services_workers:    Optional[int]
    created_at:          datetime
    model_config = {"from_attributes": True}

class IndustryIn(BaseModel):
    taluk_id:        int
    name:            str
    sector:          Optional[str]   = None
    type:            Optional[str]   = None
    employees:       Optional[int]   = None
    annual_turnover: Optional[float] = None

class IndustryOut(BaseModel):
    id:              int
    taluk_id:        int
    name:            Optional[str]
    sector:          Optional[str]
    type:            Optional[str]
    employees:       Optional[int]
    annual_turnover: Optional[float]
    created_at:      datetime
    model_config = {"from_attributes": True}

class EmploymentOverview(BaseModel):
    total_workforce:       Optional[int]
    total_employed:        Optional[int]
    avg_unemployment_rate: Optional[float]
    agriculture_share_pct: Optional[float]
    industry_share_pct:    Optional[float]
    services_share_pct:    Optional[float]
    total_industries:      int
    reference_year:        Optional[int]

class WorkforceTrend(BaseModel):
    year:              int
    total_workforce:   Optional[int]
    unemployment_rate: Optional[float]


# ── Infrastructure ─────────────────────────────────────────────────────────

class InfrastructureStatIn(BaseModel):
    taluk_id:              int
    year:                  int
    total_roads_km:        Optional[float] = None
    paved_roads_km:        Optional[float] = None
    electrified_villages:  Optional[int]   = None
    total_villages:        Optional[int]   = None
    households_with_water: Optional[int]   = None
    total_households:      Optional[int]   = None
    internet_coverage_pct: Optional[float] = None

class InfrastructureStatOut(BaseModel):
    id:                    int
    taluk_id:              int
    year:                  int
    total_roads_km:        Optional[float]
    paved_roads_km:        Optional[float]
    electrified_villages:  Optional[int]
    total_villages:        Optional[int]
    households_with_water: Optional[int]
    total_households:      Optional[int]
    internet_coverage_pct: Optional[float]
    created_at:            datetime
    model_config = {"from_attributes": True}

class InfrastructureOverview(BaseModel):
    total_roads_km:           Optional[float]
    paved_roads_pct:          Optional[float]
    electrification_pct:      Optional[float]
    water_coverage_pct:       Optional[float]
    avg_internet_coverage_pct: Optional[float]
    reference_year:           Optional[int]

class TalukInfraSummary(BaseModel):
    taluk_id:             int
    taluk_name:           str
    total_roads_km:       Optional[float]
    electrification_pct:  Optional[float]
    water_coverage_pct:   Optional[float]
    internet_coverage_pct: Optional[float]


# ── Environment ────────────────────────────────────────────────────────────

class EnvironmentStatIn(BaseModel):
    taluk_id:             int
    year:                 int
    forest_cover_sq_km:   Optional[float] = None
    degraded_land_sq_km:  Optional[float] = None
    water_bodies_count:   Optional[int]   = None
    aqi_average:          Optional[float] = None

class EnvironmentStatOut(BaseModel):
    id:                   int
    taluk_id:             int
    year:                 int
    forest_cover_sq_km:   Optional[float]
    degraded_land_sq_km:  Optional[float]
    water_bodies_count:   Optional[int]
    aqi_average:          Optional[float]
    created_at:           datetime
    model_config = {"from_attributes": True}

class EnvironmentOverview(BaseModel):
    total_forest_cover_sq_km:  Optional[float]
    forest_cover_pct:          Optional[float]
    total_water_bodies:        Optional[int]
    avg_aqi:                   Optional[float]
    total_degraded_land_sq_km: Optional[float]
    reference_year:            Optional[int]

class EnvironmentTrend(BaseModel):
    year:                int
    forest_cover_sq_km:  Optional[float]
    avg_aqi:             Optional[float]
    water_bodies_count:  Optional[int]


# ── Crime ──────────────────────────────────────────────────────────────────

class CrimeRecordIn(BaseModel):
    taluk_id:         int
    year:             int
    category:         Optional[str] = None
    crime_type:       str
    cases_registered: Optional[int] = None
    cases_solved:     Optional[int] = None
    arrests:          Optional[int] = None

class CrimeRecordOut(BaseModel):
    id:               int
    taluk_id:         int
    year:             int
    category:         Optional[str]
    crime_type:       Optional[str]
    cases_registered: Optional[int]
    cases_solved:     Optional[int]
    arrests:          Optional[int]
    created_at:       datetime
    model_config = {"from_attributes": True}

class CrimeOverview(BaseModel):
    total_cases:       int
    total_solved:      int
    detection_rate:    Optional[float]
    top_crime_type:    Optional[str]
    reference_year:    Optional[int]

class CrimeTrend(BaseModel):
    year:             int
    total_cases:      int
    total_solved:     int
    detection_rate:   Optional[float]

class CrimeByType(BaseModel):
    crime_type:       str
    cases_registered: int
    cases_solved:     int


# ── Tourism ────────────────────────────────────────────────────────────────

class TouristSpotIn(BaseModel):
    taluk_id:        int
    name:            str
    type:            Optional[str]   = None
    description:     Optional[str]   = None
    annual_visitors: Optional[int]   = None
    latitude:        Optional[float] = None
    longitude:       Optional[float] = None

class TouristSpotOut(BaseModel):
    id:              int
    taluk_id:        int
    name:            Optional[str]
    type:            Optional[str]
    description:     Optional[str]
    annual_visitors: Optional[int]
    latitude:        Optional[float]
    longitude:       Optional[float]
    created_at:      datetime
    model_config = {"from_attributes": True}

class TourismStatIn(BaseModel):
    taluk_id:          int
    year:              int
    domestic_visitors: Optional[int]   = None
    foreign_visitors:  Optional[int]   = None
    revenue_lakhs:     Optional[float] = None

class TourismStatOut(BaseModel):
    id:                int
    taluk_id:          int
    year:              int
    domestic_visitors: Optional[int]
    foreign_visitors:  Optional[int]
    revenue_lakhs:     Optional[float]
    created_at:        datetime
    model_config = {"from_attributes": True}

class TourismOverview(BaseModel):
    total_spots:         int
    total_domestic:      Optional[int]
    total_foreign:       Optional[int]
    total_revenue_lakhs: Optional[float]
    top_spot:            Optional[str]
    reference_year:      Optional[int]

class TourismTrend(BaseModel):
    year:              int
    domestic_visitors: Optional[int]
    foreign_visitors:  Optional[int]
    revenue_lakhs:     Optional[float]


# ── Government Schemes ──────────────────────────────────────────────────────

class SchemeIn(BaseModel):
    name:         str
    department:   Optional[str]   = None
    category:     Optional[str]   = None
    description:  Optional[str]   = None
    budget_lakhs: Optional[float] = None
    status:       Optional[str]   = "active"

class SchemeOut(BaseModel):
    id:           int
    name:         str
    department:   Optional[str]
    category:     Optional[str]
    description:  Optional[str]
    budget_lakhs: Optional[float]
    status:       Optional[str]
    created_at:   datetime
    model_config = {"from_attributes": True}

class SchemeProgressIn(BaseModel):
    scheme_id:            int
    taluk_id:             int
    year:                 int
    target_beneficiaries: Optional[int]   = None
    actual_beneficiaries: Optional[int]   = None
    funds_released_lakhs: Optional[float] = None
    funds_utilized_lakhs: Optional[float] = None
    completion_pct:       Optional[float] = None

class SchemeProgressOut(BaseModel):
    id:                   int
    scheme_id:            int
    taluk_id:             int
    year:                 int
    target_beneficiaries: Optional[int]
    actual_beneficiaries: Optional[int]
    funds_released_lakhs: Optional[float]
    funds_utilized_lakhs: Optional[float]
    completion_pct:       Optional[float]
    created_at:           datetime
    model_config = {"from_attributes": True}

class SchemesOverview(BaseModel):
    total_schemes:         int
    active_schemes:        int
    total_budget_lakhs:    Optional[float]
    total_beneficiaries:   Optional[int]
    avg_completion_pct:    Optional[float]
    reference_year:        Optional[int]

class SchemeWithProgress(BaseModel):
    scheme_id:            int
    scheme_name:          str
    department:           Optional[str]
    category:             Optional[str]
    status:               Optional[str]
    total_beneficiaries:  Optional[int]
    total_target:         Optional[int]
    avg_completion_pct:   Optional[float]
    total_funds_released: Optional[float]
    total_funds_utilized: Optional[float]


# ── ETL ────────────────────────────────────────────────────────────────────

class ETLJobOut(BaseModel):
    id:             int
    name:           str
    source:         Optional[str]
    status:         Optional[str]
    started_at:     Optional[datetime]
    completed_at:   Optional[datetime]
    rows_processed: Optional[int]
    error_message:  Optional[str]
    created_at:     datetime
    model_config = {"from_attributes": True}

class ETLJobTrigger(BaseModel):
    name:   str
    source: Optional[str] = None


# ── Machine Learning ───────────────────────────────────────────────────────

class MLModelOut(BaseModel):
    id:            int
    name:          str
    version:       Optional[str]
    module:        Optional[str]
    algorithm:     Optional[str]
    accuracy:      Optional[float]
    trained_at:    Optional[datetime]
    is_active:     bool
    artifact_path: Optional[str]
    created_at:    datetime
    model_config = {"from_attributes": True}

class MLPredictionOut(BaseModel):
    id:              int
    model_id:        int
    taluk_id:        int
    year:            int
    prediction_type: Optional[str]
    predicted_value: Optional[float]
    confidence:      Optional[float]
    created_at:      datetime
    model_config = {"from_attributes": True}


# ── AI Insights ────────────────────────────────────────────────────────────

class AIInsightIn(BaseModel):
    module:   str
    taluk_id: Optional[int] = None
    title:    str
    insight:  str
    severity: str = "info"

class AIInsightOut(BaseModel):
    id:           int
    module:       Optional[str]
    taluk_id:     Optional[int]
    title:        Optional[str]
    insight:      Optional[str]
    severity:     Optional[str]
    generated_at: datetime
    is_read:      bool
    model_config = {"from_attributes": True}
