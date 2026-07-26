from typing import List, Optional

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_user, require_analyst
from backend.database import get_db
from backend import models
from backend.schemas import (
    CrimeRecordIn, CrimeRecordOut,
    CrimeOverview, CrimeTrend, CrimeByType,
)

router = APIRouter()


@router.get("/overview", response_model=CrimeOverview)
def get_crime_overview(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    if not year:
        year = db.query(func.max(models.CrimeRecord.year)).scalar()

    q = db.query(models.CrimeRecord)
    if year:
        q = q.filter(models.CrimeRecord.year == year)

    total   = q.with_entities(func.sum(models.CrimeRecord.cases_registered)).scalar() or 0
    solved  = q.with_entities(func.sum(models.CrimeRecord.cases_solved)).scalar() or 0
    rate    = (float(solved) / float(total) * 100) if total else None

    top_row = (
        q.with_entities(models.CrimeRecord.crime_type, func.sum(models.CrimeRecord.cases_registered).label("cnt"))
        .group_by(models.CrimeRecord.crime_type)
        .order_by(func.sum(models.CrimeRecord.cases_registered).desc())
        .first()
    )

    return CrimeOverview(
        total_cases=int(total),
        total_solved=int(solved),
        detection_rate=round(rate, 1) if rate else None,
        top_crime_type=top_row.crime_type if top_row else None,
        reference_year=year,
    )


@router.get("/records", response_model=List[CrimeRecordOut])
def list_crime_records(
    year: Optional[int] = None,
    taluk_id: Optional[int] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.CrimeRecord)
    if year:
        q = q.filter(models.CrimeRecord.year == year)
    if taluk_id:
        q = q.filter(models.CrimeRecord.taluk_id == taluk_id)
    if category:
        q = q.filter(models.CrimeRecord.category == category)
    return q.order_by(models.CrimeRecord.year.desc(), models.CrimeRecord.cases_registered.desc()).all()


@router.post("/records", response_model=CrimeRecordOut, status_code=201)
def create_crime_record(body: CrimeRecordIn, db: Session = Depends(get_db), _: models.User = Depends(require_analyst)):
    r = models.CrimeRecord(**body.model_dump())
    db.add(r); db.commit(); db.refresh(r)
    return r


@router.get("/trends", response_model=List[CrimeTrend])
def get_crime_trends(
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    rows = (
        db.query(
            models.CrimeRecord.year,
            func.sum(models.CrimeRecord.cases_registered).label("total"),
            func.sum(models.CrimeRecord.cases_solved).label("solved"),
        )
        .group_by(models.CrimeRecord.year)
        .order_by(models.CrimeRecord.year)
        .all()
    )
    return [
        CrimeTrend(
            year=r.year,
            total_cases=int(r.total or 0),
            total_solved=int(r.solved or 0),
            detection_rate=round(float(r.solved) / float(r.total) * 100, 1) if r.total and r.solved else None,
        )
        for r in rows
    ]


@router.get("/by-type", response_model=List[CrimeByType])
def get_crime_by_type(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    if not year:
        year = db.query(func.max(models.CrimeRecord.year)).scalar()

    q = db.query(models.CrimeRecord)
    if year:
        q = q.filter(models.CrimeRecord.year == year)

    rows = (
        q.with_entities(
            models.CrimeRecord.crime_type,
            func.sum(models.CrimeRecord.cases_registered).label("registered"),
            func.sum(models.CrimeRecord.cases_solved).label("solved"),
        )
        .group_by(models.CrimeRecord.crime_type)
        .order_by(func.sum(models.CrimeRecord.cases_registered).desc())
        .all()
    )
    return [CrimeByType(crime_type=r.crime_type, cases_registered=int(r.registered or 0), cases_solved=int(r.solved or 0)) for r in rows]
