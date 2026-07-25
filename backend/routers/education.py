from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_user, require_analyst, require_admin
from backend.database import get_db
from backend import models
from backend.schemas import (
    EducationOverview,
    EducationStatIn,
    EducationStatOut,
    EducationStatUpdate,
    LiteracyTrend,
    SchoolIn,
    SchoolOut,
    SchoolUpdate,
    TalukEducationSummary,
)

router = APIRouter()


# ── Overview ───────────────────────────────────────────────────────────────

@router.get("/overview", response_model=EducationOverview)
def get_education_overview(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    """District-wide education summary."""
    school_q = db.query(models.School)

    total_schools   = school_q.count()
    total_students  = db.query(func.sum(models.School.total_students)).scalar()
    total_teachers  = db.query(func.sum(models.School.total_teachers)).scalar()
    govt_schools    = school_q.filter(models.School.type == "government").count()
    private_schools = school_q.filter(models.School.type == "private").count()
    aided_schools   = school_q.filter(models.School.type == "aided").count()

    stat_q = db.query(models.EducationStat)
    if year:
        stat_q = stat_q.filter(models.EducationStat.year == year)

    avg_literacy   = db.query(func.avg(models.EducationStat.literacy_rate))
    avg_dropout    = db.query(func.avg(models.EducationStat.dropout_rate))
    avg_enrollment = db.query(func.avg(models.EducationStat.gross_enrollment_ratio))
    if year:
        avg_literacy   = avg_literacy.filter(models.EducationStat.year == year)
        avg_dropout    = avg_dropout.filter(models.EducationStat.year == year)
        avg_enrollment = avg_enrollment.filter(models.EducationStat.year == year)

    return EducationOverview(
        total_schools=total_schools,
        total_students=total_students,
        total_teachers=total_teachers,
        avg_literacy_rate=round(avg_literacy.scalar() or 0, 2),
        avg_dropout_rate=round(avg_dropout.scalar() or 0, 2),
        avg_enrollment_ratio=round(avg_enrollment.scalar() or 0, 2),
        government_schools=govt_schools,
        private_schools=private_schools,
        aided_schools=aided_schools,
    )


# ── Education Stats ────────────────────────────────────────────────────────

@router.get("/stats", response_model=List[EducationStatOut])
def list_education_stats(
    taluk_id: Optional[int] = None,
    year:     Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.EducationStat)
    if taluk_id:
        q = q.filter(models.EducationStat.taluk_id == taluk_id)
    if year:
        q = q.filter(models.EducationStat.year == year)
    return q.order_by(models.EducationStat.year.desc()).all()


@router.post("/stats", response_model=EducationStatOut, status_code=201)
def create_education_stat(
    body: EducationStatIn,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_analyst),
):
    if not db.query(models.Taluk).filter(models.Taluk.id == body.taluk_id).first():
        raise HTTPException(status_code=404, detail="Taluk not found")

    existing = (
        db.query(models.EducationStat)
        .filter_by(taluk_id=body.taluk_id, year=body.year)
        .first()
    )
    if existing:
        raise HTTPException(status_code=409, detail="Record for this taluk/year already exists")

    stat = models.EducationStat(**body.model_dump())
    db.add(stat)
    db.commit()
    db.refresh(stat)
    return stat


@router.put("/stats/{stat_id}", response_model=EducationStatOut)
def update_education_stat(
    stat_id: int,
    body: EducationStatUpdate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_analyst),
):
    stat = db.query(models.EducationStat).filter(models.EducationStat.id == stat_id).first()
    if not stat:
        raise HTTPException(status_code=404, detail="Stat record not found")

    for field, value in body.model_dump(exclude_none=True).items():
        setattr(stat, field, value)
    db.commit()
    db.refresh(stat)
    return stat


@router.delete("/stats/{stat_id}", status_code=204)
def delete_education_stat(
    stat_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin),
):
    stat = db.query(models.EducationStat).filter(models.EducationStat.id == stat_id).first()
    if not stat:
        raise HTTPException(status_code=404, detail="Stat record not found")
    db.delete(stat)
    db.commit()


# ── Schools ────────────────────────────────────────────────────────────────

@router.get("/schools", response_model=List[SchoolOut])
def list_schools(
    taluk_id: Optional[int] = None,
    type:     Optional[str] = Query(None, pattern="^(government|private|aided)$"),
    level:    Optional[str] = Query(None, pattern="^(primary|secondary|higher_secondary)$"),
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.School)
    if taluk_id:
        q = q.filter(models.School.taluk_id == taluk_id)
    if type:
        q = q.filter(models.School.type == type)
    if level:
        q = q.filter(models.School.level == level)
    return q.order_by(models.School.name).all()


@router.post("/schools", response_model=SchoolOut, status_code=201)
def create_school(
    body: SchoolIn,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_analyst),
):
    if not db.query(models.Taluk).filter(models.Taluk.id == body.taluk_id).first():
        raise HTTPException(status_code=404, detail="Taluk not found")

    school = models.School(**body.model_dump())
    db.add(school)
    db.commit()
    db.refresh(school)
    return school


@router.get("/schools/{school_id}", response_model=SchoolOut)
def get_school(
    school_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    school = db.query(models.School).filter(models.School.id == school_id).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")
    return school


@router.put("/schools/{school_id}", response_model=SchoolOut)
def update_school(
    school_id: int,
    body: SchoolUpdate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_analyst),
):
    school = db.query(models.School).filter(models.School.id == school_id).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")

    for field, value in body.model_dump(exclude_none=True).items():
        setattr(school, field, value)
    db.commit()
    db.refresh(school)
    return school


@router.delete("/schools/{school_id}", status_code=204)
def delete_school(
    school_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin),
):
    school = db.query(models.School).filter(models.School.id == school_id).first()
    if not school:
        raise HTTPException(status_code=404, detail="School not found")
    db.delete(school)
    db.commit()


# ── Analytics ──────────────────────────────────────────────────────────────

@router.get("/literacy-trends", response_model=List[LiteracyTrend])
def get_literacy_trends(
    taluk_id: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    """Literacy rate trend over all recorded years (optionally scoped to one taluk)."""
    q = db.query(
        models.EducationStat.year,
        func.avg(models.EducationStat.literacy_rate).label("literacy_rate"),
        func.avg(models.EducationStat.male_literacy_rate).label("male_literacy_rate"),
        func.avg(models.EducationStat.female_literacy_rate).label("female_literacy_rate"),
    )
    if taluk_id:
        q = q.filter(models.EducationStat.taluk_id == taluk_id)

    rows = q.group_by(models.EducationStat.year).order_by(models.EducationStat.year).all()
    return [
        LiteracyTrend(
            year=r.year,
            literacy_rate=round(r.literacy_rate or 0, 2),
            male_literacy_rate=round(r.male_literacy_rate or 0, 2),
            female_literacy_rate=round(r.female_literacy_rate or 0, 2),
        )
        for r in rows
    ]


@router.get("/taluk-comparison", response_model=List[TalukEducationSummary])
def get_taluk_comparison(
    year: int = Query(..., description="Year to compare taluks"),
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    """Compare all taluks on education metrics for a given year."""
    taluks = db.query(models.Taluk).all()
    result = []

    for taluk in taluks:
        stat = (
            db.query(models.EducationStat)
            .filter_by(taluk_id=taluk.id, year=year)
            .first()
        )
        school_agg = (
            db.query(
                func.count(models.School.id).label("count"),
                func.sum(models.School.total_students).label("students"),
            )
            .filter(models.School.taluk_id == taluk.id)
            .one()
        )
        result.append(
            TalukEducationSummary(
                taluk_id=taluk.id,
                taluk_name=taluk.name,
                literacy_rate=float(stat.literacy_rate) if stat and stat.literacy_rate else None,
                gross_enrollment_ratio=float(stat.gross_enrollment_ratio) if stat and stat.gross_enrollment_ratio else None,
                dropout_rate=float(stat.dropout_rate) if stat and stat.dropout_rate else None,
                total_schools=school_agg.count or 0,
                total_students=school_agg.students,
            )
        )
    return result
