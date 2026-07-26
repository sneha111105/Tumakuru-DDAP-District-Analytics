from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_user, require_analyst
from backend.database import get_db
from backend import models
from backend.schemas import (
    SchemeIn, SchemeOut,
    SchemeProgressIn, SchemeProgressOut,
    SchemesOverview, SchemeWithProgress,
)

router = APIRouter()


@router.get("/overview", response_model=SchemesOverview)
def get_schemes_overview(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    if not year:
        year = db.query(func.max(models.SchemeProgress.year)).scalar()

    prog_q = db.query(models.SchemeProgress)
    if year:
        prog_q = prog_q.filter(models.SchemeProgress.year == year)

    total_bene   = prog_q.with_entities(func.sum(models.SchemeProgress.actual_beneficiaries)).scalar()
    avg_comp     = prog_q.with_entities(func.avg(models.SchemeProgress.completion_pct)).scalar()
    total_budget = db.query(func.sum(models.Scheme.budget_lakhs)).scalar()

    return SchemesOverview(
        total_schemes=db.query(models.Scheme).count(),
        active_schemes=db.query(models.Scheme).filter(models.Scheme.status == "active").count(),
        total_budget_lakhs=round(float(total_budget), 2) if total_budget else None,
        total_beneficiaries=int(total_bene) if total_bene else None,
        avg_completion_pct=round(float(avg_comp), 1) if avg_comp else None,
        reference_year=year,
    )


@router.get("/", response_model=List[SchemeOut])
def list_schemes(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.Scheme)
    if status:
        q = q.filter(models.Scheme.status == status)
    return q.order_by(models.Scheme.name).all()


@router.post("/", response_model=SchemeOut, status_code=201)
def create_scheme(body: SchemeIn, db: Session = Depends(get_db), _: models.User = Depends(require_analyst)):
    s = models.Scheme(**body.model_dump())
    db.add(s); db.commit(); db.refresh(s)
    return s


@router.get("/progress", response_model=List[SchemeProgressOut])
def list_progress(
    scheme_id: Optional[int] = None,
    taluk_id: Optional[int] = None,
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.SchemeProgress)
    if scheme_id:
        q = q.filter(models.SchemeProgress.scheme_id == scheme_id)
    if taluk_id:
        q = q.filter(models.SchemeProgress.taluk_id == taluk_id)
    if year:
        q = q.filter(models.SchemeProgress.year == year)
    return q.order_by(models.SchemeProgress.completion_pct.desc()).all()


@router.post("/progress", response_model=SchemeProgressOut, status_code=201)
def create_progress(body: SchemeProgressIn, db: Session = Depends(get_db), _: models.User = Depends(require_analyst)):
    p = models.SchemeProgress(**body.model_dump())
    db.add(p); db.commit(); db.refresh(p)
    return p


@router.get("/summary", response_model=List[SchemeWithProgress])
def get_scheme_summary(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    if not year:
        year = db.query(func.max(models.SchemeProgress.year)).scalar()

    schemes = db.query(models.Scheme).all()
    result = []
    for s in schemes:
        prog_q = db.query(models.SchemeProgress).filter(models.SchemeProgress.scheme_id == s.id)
        if year:
            prog_q = prog_q.filter(models.SchemeProgress.year == year)
        bene     = prog_q.with_entities(func.sum(models.SchemeProgress.actual_beneficiaries)).scalar()
        target   = prog_q.with_entities(func.sum(models.SchemeProgress.target_beneficiaries)).scalar()
        avg_comp = prog_q.with_entities(func.avg(models.SchemeProgress.completion_pct)).scalar()
        released = prog_q.with_entities(func.sum(models.SchemeProgress.funds_released_lakhs)).scalar()
        utilized = prog_q.with_entities(func.sum(models.SchemeProgress.funds_utilized_lakhs)).scalar()
        result.append(SchemeWithProgress(
            scheme_id=s.id,
            scheme_name=s.name,
            department=s.department,
            category=s.category,
            status=s.status,
            total_beneficiaries=int(bene) if bene else None,
            total_target=int(target) if target else None,
            avg_completion_pct=round(float(avg_comp), 1) if avg_comp else None,
            total_funds_released=round(float(released), 2) if released else None,
            total_funds_utilized=round(float(utilized), 2) if utilized else None,
        ))
    return result
