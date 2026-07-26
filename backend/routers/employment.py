from typing import List, Optional

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_user, require_analyst
from backend.database import get_db
from backend import models
from backend.schemas import (
    EmploymentStatIn, EmploymentStatOut,
    IndustryIn, IndustryOut,
    EmploymentOverview, WorkforceTrend,
)

router = APIRouter()


@router.get("/overview", response_model=EmploymentOverview)
def get_employment_overview(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    if not year:
        year = db.query(func.max(models.EmploymentStat.year)).scalar()

    q = db.query(models.EmploymentStat)
    if year:
        q = q.filter(models.EmploymentStat.year == year)

    total_wf  = q.with_entities(func.sum(models.EmploymentStat.total_workforce)).scalar()
    total_emp = q.with_entities(func.sum(models.EmploymentStat.employed)).scalar()
    avg_unemp = q.with_entities(func.avg(models.EmploymentStat.unemployment_rate)).scalar()
    ag_wf     = q.with_entities(func.sum(models.EmploymentStat.agriculture_workers)).scalar()
    ind_wf    = q.with_entities(func.sum(models.EmploymentStat.industry_workers)).scalar()
    svc_wf    = q.with_entities(func.sum(models.EmploymentStat.services_workers)).scalar()

    total = (float(ag_wf or 0) + float(ind_wf or 0) + float(svc_wf or 0)) or 1

    return EmploymentOverview(
        total_workforce=int(total_wf) if total_wf else None,
        total_employed=int(total_emp) if total_emp else None,
        avg_unemployment_rate=round(float(avg_unemp), 2) if avg_unemp else None,
        agriculture_share_pct=round(float(ag_wf or 0) / total * 100, 1) if ag_wf else None,
        industry_share_pct=round(float(ind_wf or 0) / total * 100, 1) if ind_wf else None,
        services_share_pct=round(float(svc_wf or 0) / total * 100, 1) if svc_wf else None,
        total_industries=db.query(models.Industry).count(),
        reference_year=year,
    )


@router.get("/stats", response_model=List[EmploymentStatOut])
def list_employment_stats(
    year: Optional[int] = None,
    taluk_id: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.EmploymentStat)
    if year:
        q = q.filter(models.EmploymentStat.year == year)
    if taluk_id:
        q = q.filter(models.EmploymentStat.taluk_id == taluk_id)
    return q.order_by(models.EmploymentStat.year.desc()).all()


@router.post("/stats", response_model=EmploymentStatOut, status_code=201)
def create_employment_stat(body: EmploymentStatIn, db: Session = Depends(get_db), _: models.User = Depends(require_analyst)):
    s = models.EmploymentStat(**body.model_dump())
    db.add(s); db.commit(); db.refresh(s)
    return s


@router.get("/trends", response_model=List[WorkforceTrend])
def get_workforce_trends(
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    rows = (
        db.query(
            models.EmploymentStat.year,
            func.sum(models.EmploymentStat.total_workforce).label("total_workforce"),
            func.avg(models.EmploymentStat.unemployment_rate).label("unemployment_rate"),
        )
        .group_by(models.EmploymentStat.year)
        .order_by(models.EmploymentStat.year)
        .all()
    )
    return [
        WorkforceTrend(
            year=r.year,
            total_workforce=int(r.total_workforce) if r.total_workforce else None,
            unemployment_rate=round(float(r.unemployment_rate), 2) if r.unemployment_rate else None,
        )
        for r in rows
    ]


@router.get("/industries", response_model=List[IndustryOut])
def list_industries(
    taluk_id: Optional[int] = None,
    sector: Optional[str] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.Industry)
    if taluk_id:
        q = q.filter(models.Industry.taluk_id == taluk_id)
    if sector:
        q = q.filter(models.Industry.sector == sector)
    return q.order_by(models.Industry.employees.desc()).all()


@router.post("/industries", response_model=IndustryOut, status_code=201)
def create_industry(body: IndustryIn, db: Session = Depends(get_db), _: models.User = Depends(require_analyst)):
    ind = models.Industry(**body.model_dump())
    db.add(ind); db.commit(); db.refresh(ind)
    return ind
