from typing import List, Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_user, require_analyst
from backend.database import get_db
from backend import models
from backend.schemas import (
    HospitalIn, HospitalOut,
    HealthStatIn, HealthStatOut,
    HealthcareOverview, HealthTrend,
    DiseaseRecordOut, TalukHealthSummary,
)

router = APIRouter()


@router.get("/overview", response_model=HealthcareOverview)
def get_healthcare_overview(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    if not year:
        year = db.query(func.max(models.HealthStat.year)).scalar()

    stat_q = db.query(models.HealthStat)
    if year:
        stat_q = stat_q.filter(models.HealthStat.year == year)

    avg_imr  = stat_q.with_entities(func.avg(models.HealthStat.infant_mortality_rate)).scalar()
    avg_mmr  = stat_q.with_entities(func.avg(models.HealthStat.maternal_mortality_rate)).scalar()
    avg_immu = stat_q.with_entities(func.avg(models.HealthStat.immunization_coverage)).scalar()

    hosp_q = db.query(models.Hospital)
    return HealthcareOverview(
        total_hospitals=hosp_q.count(),
        total_phcs=hosp_q.filter(models.Hospital.type == "PHC").count(),
        total_beds=hosp_q.with_entities(func.sum(models.Hospital.beds)).scalar(),
        total_doctors=hosp_q.with_entities(func.sum(models.Hospital.doctors)).scalar(),
        total_nurses=hosp_q.with_entities(func.sum(models.Hospital.nurses)).scalar(),
        avg_imr=round(float(avg_imr), 2) if avg_imr else None,
        avg_mmr=round(float(avg_mmr), 2) if avg_mmr else None,
        avg_immunization=round(float(avg_immu), 2) if avg_immu else None,
        reference_year=year,
    )


@router.get("/hospitals", response_model=List[HospitalOut])
def list_hospitals(
    taluk_id: Optional[int] = None,
    type: Optional[str] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.Hospital)
    if taluk_id:
        q = q.filter(models.Hospital.taluk_id == taluk_id)
    if type:
        q = q.filter(models.Hospital.type == type)
    return q.order_by(models.Hospital.name).all()


@router.post("/hospitals", response_model=HospitalOut, status_code=201)
def create_hospital(body: HospitalIn, db: Session = Depends(get_db), _: models.User = Depends(require_analyst)):
    h = models.Hospital(**body.model_dump())
    db.add(h); db.commit(); db.refresh(h)
    return h


@router.get("/stats", response_model=List[HealthStatOut])
def list_health_stats(
    year: Optional[int] = None,
    taluk_id: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.HealthStat)
    if year:
        q = q.filter(models.HealthStat.year == year)
    if taluk_id:
        q = q.filter(models.HealthStat.taluk_id == taluk_id)
    return q.order_by(models.HealthStat.year.desc()).all()


@router.post("/stats", response_model=HealthStatOut, status_code=201)
def create_health_stat(body: HealthStatIn, db: Session = Depends(get_db), _: models.User = Depends(require_analyst)):
    s = models.HealthStat(**body.model_dump())
    db.add(s); db.commit(); db.refresh(s)
    return s


@router.get("/trends", response_model=List[HealthTrend])
def get_health_trends(
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    rows = (
        db.query(
            models.HealthStat.year,
            func.avg(models.HealthStat.infant_mortality_rate).label("avg_imr"),
            func.avg(models.HealthStat.maternal_mortality_rate).label("avg_mmr"),
            func.avg(models.HealthStat.birth_rate).label("avg_birth_rate"),
            func.avg(models.HealthStat.death_rate).label("avg_death_rate"),
        )
        .group_by(models.HealthStat.year)
        .order_by(models.HealthStat.year)
        .all()
    )
    return [
        HealthTrend(
            year=r.year,
            avg_imr=round(float(r.avg_imr), 2) if r.avg_imr else None,
            avg_mmr=round(float(r.avg_mmr), 2) if r.avg_mmr else None,
            avg_birth_rate=round(float(r.avg_birth_rate), 2) if r.avg_birth_rate else None,
            avg_death_rate=round(float(r.avg_death_rate), 2) if r.avg_death_rate else None,
        )
        for r in rows
    ]


@router.get("/taluk-summary", response_model=List[TalukHealthSummary])
def get_taluk_health_summary(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    if not year:
        year = db.query(func.max(models.HealthStat.year)).scalar()

    taluks = db.query(models.Taluk).all()
    result = []
    for t in taluks:
        stat = (
            db.query(models.HealthStat)
            .filter(models.HealthStat.taluk_id == t.id, models.HealthStat.year == year)
            .first()
        )
        beds = db.query(func.sum(models.Hospital.beds)).filter(models.Hospital.taluk_id == t.id).scalar()
        result.append(TalukHealthSummary(
            taluk_id=t.id,
            taluk_name=t.name,
            hospitals=db.query(models.Hospital).filter(models.Hospital.taluk_id == t.id).count(),
            total_beds=int(beds) if beds else None,
            avg_imr=round(float(stat.infant_mortality_rate), 2) if stat and stat.infant_mortality_rate else None,
            avg_immunization=round(float(stat.immunization_coverage), 2) if stat and stat.immunization_coverage else None,
        ))
    return result


@router.get("/diseases", response_model=List[DiseaseRecordOut])
def list_diseases(
    year: Optional[int] = None,
    taluk_id: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.DiseaseRecord)
    if year:
        q = q.filter(models.DiseaseRecord.year == year)
    if taluk_id:
        q = q.filter(models.DiseaseRecord.taluk_id == taluk_id)
    return q.order_by(models.DiseaseRecord.year.desc(), models.DiseaseRecord.cases_reported.desc()).all()
