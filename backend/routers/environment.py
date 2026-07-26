from typing import List, Optional

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_user, require_analyst
from backend.database import get_db
from backend import models
from backend.schemas import (
    EnvironmentStatIn, EnvironmentStatOut,
    EnvironmentOverview, EnvironmentTrend,
)

router = APIRouter()

DISTRICT_AREA_SQ_KM = 10598.0


@router.get("/overview", response_model=EnvironmentOverview)
def get_environment_overview(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    if not year:
        year = db.query(func.max(models.EnvironmentStat.year)).scalar()

    q = db.query(models.EnvironmentStat)
    if year:
        q = q.filter(models.EnvironmentStat.year == year)

    forest   = q.with_entities(func.sum(models.EnvironmentStat.forest_cover_sq_km)).scalar()
    degraded = q.with_entities(func.sum(models.EnvironmentStat.degraded_land_sq_km)).scalar()
    wb       = q.with_entities(func.sum(models.EnvironmentStat.water_bodies_count)).scalar()
    avg_aqi  = q.with_entities(func.avg(models.EnvironmentStat.aqi_average)).scalar()

    forest_pct = (float(forest) / DISTRICT_AREA_SQ_KM * 100) if forest else None

    return EnvironmentOverview(
        total_forest_cover_sq_km=round(float(forest), 2) if forest else None,
        forest_cover_pct=round(forest_pct, 2) if forest_pct else None,
        total_water_bodies=int(wb) if wb else None,
        avg_aqi=round(float(avg_aqi), 1) if avg_aqi else None,
        total_degraded_land_sq_km=round(float(degraded), 2) if degraded else None,
        reference_year=year,
    )


@router.get("/stats", response_model=List[EnvironmentStatOut])
def list_environment_stats(
    year: Optional[int] = None,
    taluk_id: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.EnvironmentStat)
    if year:
        q = q.filter(models.EnvironmentStat.year == year)
    if taluk_id:
        q = q.filter(models.EnvironmentStat.taluk_id == taluk_id)
    return q.order_by(models.EnvironmentStat.year.desc()).all()


@router.post("/stats", response_model=EnvironmentStatOut, status_code=201)
def create_environment_stat(body: EnvironmentStatIn, db: Session = Depends(get_db), _: models.User = Depends(require_analyst)):
    s = models.EnvironmentStat(**body.model_dump())
    db.add(s); db.commit(); db.refresh(s)
    return s


@router.get("/trends", response_model=List[EnvironmentTrend])
def get_environment_trends(
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    rows = (
        db.query(
            models.EnvironmentStat.year,
            func.sum(models.EnvironmentStat.forest_cover_sq_km).label("forest"),
            func.avg(models.EnvironmentStat.aqi_average).label("avg_aqi"),
            func.sum(models.EnvironmentStat.water_bodies_count).label("water_bodies"),
        )
        .group_by(models.EnvironmentStat.year)
        .order_by(models.EnvironmentStat.year)
        .all()
    )
    return [
        EnvironmentTrend(
            year=r.year,
            forest_cover_sq_km=round(float(r.forest), 2) if r.forest else None,
            avg_aqi=round(float(r.avg_aqi), 1) if r.avg_aqi else None,
            water_bodies_count=int(r.water_bodies) if r.water_bodies else None,
        )
        for r in rows
    ]
