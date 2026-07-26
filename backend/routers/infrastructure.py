from typing import List, Optional

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_user, require_analyst
from backend.database import get_db
from backend import models
from backend.schemas import (
    InfrastructureStatIn, InfrastructureStatOut,
    InfrastructureOverview, TalukInfraSummary,
)

router = APIRouter()


@router.get("/overview", response_model=InfrastructureOverview)
def get_infrastructure_overview(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    if not year:
        year = db.query(func.max(models.InfrastructureStat.year)).scalar()

    q = db.query(models.InfrastructureStat)
    if year:
        q = q.filter(models.InfrastructureStat.year == year)

    total_roads   = q.with_entities(func.sum(models.InfrastructureStat.total_roads_km)).scalar()
    paved_roads   = q.with_entities(func.sum(models.InfrastructureStat.paved_roads_km)).scalar()
    elec_v        = q.with_entities(func.sum(models.InfrastructureStat.electrified_villages)).scalar()
    total_v       = q.with_entities(func.sum(models.InfrastructureStat.total_villages)).scalar()
    hh_water      = q.with_entities(func.sum(models.InfrastructureStat.households_with_water)).scalar()
    total_hh      = q.with_entities(func.sum(models.InfrastructureStat.total_households)).scalar()
    avg_internet  = q.with_entities(func.avg(models.InfrastructureStat.internet_coverage_pct)).scalar()

    paved_pct = (float(paved_roads) / float(total_roads) * 100) if paved_roads and total_roads else None
    elec_pct  = (float(elec_v) / float(total_v) * 100) if elec_v and total_v else None
    water_pct = (float(hh_water) / float(total_hh) * 100) if hh_water and total_hh else None

    return InfrastructureOverview(
        total_roads_km=round(float(total_roads), 2) if total_roads else None,
        paved_roads_pct=round(paved_pct, 1) if paved_pct else None,
        electrification_pct=round(elec_pct, 1) if elec_pct else None,
        water_coverage_pct=round(water_pct, 1) if water_pct else None,
        avg_internet_coverage_pct=round(float(avg_internet), 1) if avg_internet else None,
        reference_year=year,
    )


@router.get("/stats", response_model=List[InfrastructureStatOut])
def list_infra_stats(
    year: Optional[int] = None,
    taluk_id: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.InfrastructureStat)
    if year:
        q = q.filter(models.InfrastructureStat.year == year)
    if taluk_id:
        q = q.filter(models.InfrastructureStat.taluk_id == taluk_id)
    return q.order_by(models.InfrastructureStat.year.desc()).all()


@router.post("/stats", response_model=InfrastructureStatOut, status_code=201)
def create_infra_stat(body: InfrastructureStatIn, db: Session = Depends(get_db), _: models.User = Depends(require_analyst)):
    s = models.InfrastructureStat(**body.model_dump())
    db.add(s); db.commit(); db.refresh(s)
    return s


@router.get("/taluk-summary", response_model=List[TalukInfraSummary])
def get_taluk_infra_summary(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    if not year:
        year = db.query(func.max(models.InfrastructureStat.year)).scalar()

    taluks = db.query(models.Taluk).all()
    result = []
    for t in taluks:
        s = (
            db.query(models.InfrastructureStat)
            .filter(models.InfrastructureStat.taluk_id == t.id, models.InfrastructureStat.year == year)
            .first()
        )
        if not s:
            continue
        paved_pct = (float(s.paved_roads_km) / float(s.total_roads_km) * 100) if s.paved_roads_km and s.total_roads_km else None
        elec_pct  = (float(s.electrified_villages) / float(s.total_villages) * 100) if s.electrified_villages and s.total_villages else None
        water_pct = (float(s.households_with_water) / float(s.total_households) * 100) if s.households_with_water and s.total_households else None
        result.append(TalukInfraSummary(
            taluk_id=t.id,
            taluk_name=t.name,
            total_roads_km=float(s.total_roads_km) if s.total_roads_km else None,
            electrification_pct=round(elec_pct, 1) if elec_pct else None,
            water_coverage_pct=round(water_pct, 1) if water_pct else None,
            internet_coverage_pct=float(s.internet_coverage_pct) if s.internet_coverage_pct else None,
        ))
    return result
