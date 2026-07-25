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
