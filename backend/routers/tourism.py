from typing import List, Optional

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_user, require_analyst
from backend.database import get_db
from backend import models
from backend.schemas import (
    TouristSpotIn, TouristSpotOut,
    TourismStatIn, TourismStatOut,
    TourismOverview, TourismTrend,
)

router = APIRouter()


@router.get("/overview", response_model=TourismOverview)
def get_tourism_overview(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    if not year:
        year = db.query(func.max(models.TourismStat.year)).scalar()

    q = db.query(models.TourismStat)
    if year:
        q = q.filter(models.TourismStat.year == year)

    dom  = q.with_entities(func.sum(models.TourismStat.domestic_visitors)).scalar()
    frn  = q.with_entities(func.sum(models.TourismStat.foreign_visitors)).scalar()
    rev  = q.with_entities(func.sum(models.TourismStat.revenue_lakhs)).scalar()

    top_spot = (
        db.query(models.TouristSpot)
        .order_by(models.TouristSpot.annual_visitors.desc())
        .first()
    )

    return TourismOverview(
        total_spots=db.query(models.TouristSpot).count(),
        total_domestic=int(dom) if dom else None,
        total_foreign=int(frn) if frn else None,
        total_revenue_lakhs=round(float(rev), 2) if rev else None,
        top_spot=top_spot.name if top_spot else None,
        reference_year=year,
    )


@router.get("/spots", response_model=List[TouristSpotOut])
def list_tourist_spots(
    taluk_id: Optional[int] = None,
    type: Optional[str] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.TouristSpot)
    if taluk_id:
        q = q.filter(models.TouristSpot.taluk_id == taluk_id)
    if type:
        q = q.filter(models.TouristSpot.type == type)
    return q.order_by(models.TouristSpot.annual_visitors.desc()).all()


@router.post("/spots", response_model=TouristSpotOut, status_code=201)
def create_tourist_spot(body: TouristSpotIn, db: Session = Depends(get_db), _: models.User = Depends(require_analyst)):
    s = models.TouristSpot(**body.model_dump())
    db.add(s); db.commit(); db.refresh(s)
    return s


@router.get("/stats", response_model=List[TourismStatOut])
def list_tourism_stats(
    year: Optional[int] = None,
    taluk_id: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.TourismStat)
    if year:
        q = q.filter(models.TourismStat.year == year)
    if taluk_id:
        q = q.filter(models.TourismStat.taluk_id == taluk_id)
    return q.order_by(models.TourismStat.year.desc()).all()


@router.post("/stats", response_model=TourismStatOut, status_code=201)
def create_tourism_stat(body: TourismStatIn, db: Session = Depends(get_db), _: models.User = Depends(require_analyst)):
    s = models.TourismStat(**body.model_dump())
    db.add(s); db.commit(); db.refresh(s)
    return s


@router.get("/trends", response_model=List[TourismTrend])
def get_tourism_trends(
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    rows = (
        db.query(
            models.TourismStat.year,
            func.sum(models.TourismStat.domestic_visitors).label("dom"),
            func.sum(models.TourismStat.foreign_visitors).label("frn"),
            func.sum(models.TourismStat.revenue_lakhs).label("rev"),
        )
        .group_by(models.TourismStat.year)
        .order_by(models.TourismStat.year)
        .all()
    )
    return [
        TourismTrend(
            year=r.year,
            domestic_visitors=int(r.dom) if r.dom else None,
            foreign_visitors=int(r.frn) if r.frn else None,
            revenue_lakhs=round(float(r.rev), 2) if r.rev else None,
        )
        for r in rows
    ]
