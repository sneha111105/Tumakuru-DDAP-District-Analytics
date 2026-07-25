from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_user
from backend.database import get_db
from backend import models
from backend.schemas import (
    DistrictSummary,
    TalukDetail,
    PopulationTrend,
    TalukDemographicRow,
    UrbanRuralSplit,
)

router = APIRouter()


@router.get("/summary", response_model=DistrictSummary)
def get_district_summary(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    """Top-level district KPIs."""
    taluk_count = db.query(func.count(models.Taluk.id)).scalar() or 0
    total_area  = db.query(func.sum(models.Taluk.area_sq_km)).scalar()

    dem_q = db.query(models.Demographic)
    if year:
        dem_q = dem_q.filter(models.Demographic.year == year)
    else:
        # use the most recent year that has data
        latest = db.query(func.max(models.Demographic.year)).scalar()
        if latest:
            dem_q = dem_q.filter(models.Demographic.year == latest)
            year = latest

    total_pop = dem_q.with_entities(func.sum(models.Demographic.total_population)).scalar()
    avg_density = dem_q.with_entities(func.avg(models.Demographic.population_density)).scalar()
    avg_sex_ratio = dem_q.with_entities(func.avg(models.Demographic.sex_ratio)).scalar()
    urban_pop = dem_q.with_entities(func.sum(models.Demographic.urban_population)).scalar()
    rural_pop = dem_q.with_entities(func.sum(models.Demographic.rural_population)).scalar()

    school_count   = db.query(func.count(models.School.id)).scalar() or 0
    hospital_count = db.query(func.count(models.Hospital.id)).scalar() or 0

    return DistrictSummary(
        taluk_count=taluk_count,
        total_area_sq_km=round(float(total_area), 2) if total_area else None,
        total_population=int(total_pop) if total_pop else None,
        avg_population_density=round(float(avg_density), 2) if avg_density else None,
        avg_sex_ratio=round(float(avg_sex_ratio)) if avg_sex_ratio else None,
        urban_population=int(urban_pop) if urban_pop else None,
        rural_population=int(rural_pop) if rural_pop else None,
        total_schools=school_count,
        total_hospitals=hospital_count,
        reference_year=year,
    )


@router.get("/taluks", response_model=List[TalukDetail])
def list_taluks(
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    """All taluks with basic info."""
    return db.query(models.Taluk).order_by(models.Taluk.name).all()


@router.get("/population-trend", response_model=List[PopulationTrend])
def get_population_trend(
    taluk_id: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    """District-wide (or taluk-scoped) population totals per census year."""
    q = db.query(
        models.Demographic.year,
        func.sum(models.Demographic.total_population).label("total_population"),
        func.sum(models.Demographic.urban_population).label("urban_population"),
        func.sum(models.Demographic.rural_population).label("rural_population"),
    )
    if taluk_id:
        q = q.filter(models.Demographic.taluk_id == taluk_id)
    rows = q.group_by(models.Demographic.year).order_by(models.Demographic.year).all()
    return [
        PopulationTrend(
            year=r.year,
            total_population=int(r.total_population) if r.total_population else None,
            urban_population=int(r.urban_population) if r.urban_population else None,
            rural_population=int(r.rural_population) if r.rural_population else None,
        )
        for r in rows
    ]


@router.get("/taluk-demographics", response_model=List[TalukDemographicRow])
def get_taluk_demographics(
    year: int = Query(..., description="Census year"),
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    """Per-taluk demographics for a given year."""
    rows = (
        db.query(models.Taluk, models.Demographic)
        .outerjoin(
            models.Demographic,
            (models.Demographic.taluk_id == models.Taluk.id)
            & (models.Demographic.year == year),
        )
        .order_by(models.Taluk.name)
        .all()
    )
    result = []
    for taluk, dem in rows:
        result.append(
            TalukDemographicRow(
                taluk_id=taluk.id,
                taluk_name=taluk.name,
                taluk_code=taluk.code,
                area_sq_km=float(taluk.area_sq_km) if taluk.area_sq_km else None,
                year=year,
                total_population=dem.total_population if dem else None,
                male_population=dem.male_population if dem else None,
                female_population=dem.female_population if dem else None,
                urban_population=dem.urban_population if dem else None,
                rural_population=dem.rural_population if dem else None,
                sex_ratio=dem.sex_ratio if dem else None,
                population_density=float(dem.population_density) if dem and dem.population_density else None,
            )
        )
    return result


@router.get("/urban-rural-split", response_model=List[UrbanRuralSplit])
def get_urban_rural_split(
    year: int = Query(..., description="Census year"),
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    """Urban vs rural population split per taluk."""
    rows = (
        db.query(models.Taluk, models.Demographic)
        .join(
            models.Demographic,
            (models.Demographic.taluk_id == models.Taluk.id)
            & (models.Demographic.year == year),
        )
        .order_by(models.Taluk.name)
        .all()
    )
    return [
        UrbanRuralSplit(
            taluk_name=t.name,
            urban=dem.urban_population or 0,
            rural=dem.rural_population or 0,
        )
        for t, dem in rows
    ]
