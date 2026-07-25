from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_user, require_analyst, require_admin
from backend.database import get_db
from backend import models
from backend.schemas import (
    AgricultureOverview,
    CropIn,
    CropOut,
    CropProductionIn,
    CropProductionOut,
    CropProductionUpdate,
    CropUpdate,
    RainfallIn,
    RainfallOut,
    RainfallUpdate,
    SeasonalBreakdown,
    TalukAgricultureSummary,
    YieldTrend,
)

router = APIRouter()


# ── Overview ───────────────────────────────────────────────────────────────

@router.get("/overview", response_model=AgricultureOverview)
def get_agriculture_overview(
    year: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    """District-wide agriculture summary."""
    crop_q = db.query(models.Crop)
    prod_q = db.query(models.CropProduction)
    if year:
        prod_q = prod_q.filter(models.CropProduction.year == year)

    total_area       = prod_q.with_entities(func.sum(models.CropProduction.area_hectares)).scalar()
    total_production = prod_q.with_entities(func.sum(models.CropProduction.production_tonnes)).scalar()
    avg_yield        = prod_q.with_entities(func.avg(models.CropProduction.yield_kg_per_hectare)).scalar()

    return AgricultureOverview(
        total_crops=crop_q.count(),
        total_production_records=prod_q.count(),
        total_area_hectares=round(float(total_area), 2) if total_area else None,
        total_production_tonnes=round(float(total_production), 2) if total_production else None,
        avg_yield_kg_per_ha=round(float(avg_yield), 2) if avg_yield else None,
        food_grain_crops=crop_q.filter(models.Crop.type == "food_grain").count(),
        cash_crops=crop_q.filter(models.Crop.type == "cash_crop").count(),
        horticulture_crops=crop_q.filter(models.Crop.type == "horticulture").count(),
    )


# ── Crops ──────────────────────────────────────────────────────────────────

@router.get("/crops", response_model=List[CropOut])
def list_crops(
    type:   Optional[str] = Query(None, pattern="^(food_grain|cash_crop|horticulture)$"),
    season: Optional[str] = Query(None, pattern="^(kharif|rabi|zaid)$"),
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.Crop)
    if type:
        q = q.filter(models.Crop.type == type)
    if season:
        q = q.filter(models.Crop.season == season)
    return q.order_by(models.Crop.name).all()


@router.post("/crops", response_model=CropOut, status_code=201)
def create_crop(
    body: CropIn,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_analyst),
):
    if db.query(models.Crop).filter(models.Crop.name == body.name).first():
        raise HTTPException(status_code=409, detail="Crop with that name already exists")
    crop = models.Crop(**body.model_dump())
    db.add(crop)
    db.commit()
    db.refresh(crop)
    return crop


@router.get("/crops/{crop_id}", response_model=CropOut)
def get_crop(
    crop_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    crop = db.query(models.Crop).filter(models.Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found")
    return crop


@router.put("/crops/{crop_id}", response_model=CropOut)
def update_crop(
    crop_id: int,
    body: CropUpdate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_analyst),
):
    crop = db.query(models.Crop).filter(models.Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found")
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(crop, field, value)
    db.commit()
    db.refresh(crop)
    return crop


@router.delete("/crops/{crop_id}", status_code=204)
def delete_crop(
    crop_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin),
):
    crop = db.query(models.Crop).filter(models.Crop.id == crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found")
    db.delete(crop)
    db.commit()


# ── Crop Production ────────────────────────────────────────────────────────

@router.get("/production", response_model=List[CropProductionOut])
def list_production(
    taluk_id: Optional[int] = None,
    crop_id:  Optional[int] = None,
    year:     Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.CropProduction)
    if taluk_id:
        q = q.filter(models.CropProduction.taluk_id == taluk_id)
    if crop_id:
        q = q.filter(models.CropProduction.crop_id == crop_id)
    if year:
        q = q.filter(models.CropProduction.year == year)
    return q.order_by(models.CropProduction.year.desc()).all()


@router.post("/production", response_model=CropProductionOut, status_code=201)
def create_production(
    body: CropProductionIn,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_analyst),
):
    if not db.query(models.Taluk).filter(models.Taluk.id == body.taluk_id).first():
        raise HTTPException(status_code=404, detail="Taluk not found")
    if not db.query(models.Crop).filter(models.Crop.id == body.crop_id).first():
        raise HTTPException(status_code=404, detail="Crop not found")

    existing = (
        db.query(models.CropProduction)
        .filter_by(taluk_id=body.taluk_id, crop_id=body.crop_id, year=body.year)
        .first()
    )
    if existing:
        raise HTTPException(status_code=409, detail="Record for this taluk/crop/year already exists")

    record = models.CropProduction(**body.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.put("/production/{record_id}", response_model=CropProductionOut)
def update_production(
    record_id: int,
    body: CropProductionUpdate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_analyst),
):
    record = db.query(models.CropProduction).filter(models.CropProduction.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Production record not found")
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(record, field, value)
    db.commit()
    db.refresh(record)
    return record


@router.delete("/production/{record_id}", status_code=204)
def delete_production(
    record_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin),
):
    record = db.query(models.CropProduction).filter(models.CropProduction.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Production record not found")
    db.delete(record)
    db.commit()


# ── Rainfall ───────────────────────────────────────────────────────────────

@router.get("/rainfall", response_model=List[RainfallOut])
def list_rainfall(
    taluk_id: Optional[int] = None,
    year:     Optional[int] = None,
    month:    Optional[int] = Query(None, ge=1, le=12),
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.RainfallData)
    if taluk_id:
        q = q.filter(models.RainfallData.taluk_id == taluk_id)
    if year:
        q = q.filter(models.RainfallData.year == year)
    if month:
        q = q.filter(models.RainfallData.month == month)
    return q.order_by(models.RainfallData.year.desc(), models.RainfallData.month).all()


@router.post("/rainfall", response_model=RainfallOut, status_code=201)
def create_rainfall(
    body: RainfallIn,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_analyst),
):
    if not db.query(models.Taluk).filter(models.Taluk.id == body.taluk_id).first():
        raise HTTPException(status_code=404, detail="Taluk not found")

    existing = (
        db.query(models.RainfallData)
        .filter_by(taluk_id=body.taluk_id, year=body.year, month=body.month)
        .first()
    )
    if existing:
        raise HTTPException(status_code=409, detail="Rainfall record for this taluk/year/month already exists")

    record = models.RainfallData(**body.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.put("/rainfall/{record_id}", response_model=RainfallOut)
def update_rainfall(
    record_id: int,
    body: RainfallUpdate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_analyst),
):
    record = db.query(models.RainfallData).filter(models.RainfallData.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Rainfall record not found")
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(record, field, value)
    db.commit()
    db.refresh(record)
    return record


@router.delete("/rainfall/{record_id}", status_code=204)
def delete_rainfall(
    record_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_admin),
):
    record = db.query(models.RainfallData).filter(models.RainfallData.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Rainfall record not found")
    db.delete(record)
    db.commit()


# ── Analytics ──────────────────────────────────────────────────────────────

@router.get("/yield-trends", response_model=List[YieldTrend])
def get_yield_trends(
    crop_id:  Optional[int] = None,
    taluk_id: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    """Year-over-year yield trends, optionally filtered by crop and/or taluk."""
    q = (
        db.query(
            models.CropProduction.year,
            models.Crop.name.label("crop_name"),
            func.avg(models.CropProduction.area_hectares).label("avg_area"),
            func.avg(models.CropProduction.production_tonnes).label("avg_production"),
            func.avg(models.CropProduction.yield_kg_per_hectare).label("avg_yield"),
        )
        .join(models.Crop, models.CropProduction.crop_id == models.Crop.id)
    )
    if crop_id:
        q = q.filter(models.CropProduction.crop_id == crop_id)
    if taluk_id:
        q = q.filter(models.CropProduction.taluk_id == taluk_id)

    rows = (
        q.group_by(models.CropProduction.year, models.Crop.name)
        .order_by(models.CropProduction.year)
        .all()
    )
    return [
        YieldTrend(
            year=r.year,
            crop_name=r.crop_name,
            avg_area_hectares=round(float(r.avg_area), 2) if r.avg_area else None,
            avg_production_tonnes=round(float(r.avg_production), 2) if r.avg_production else None,
            avg_yield_kg_per_ha=round(float(r.avg_yield), 2) if r.avg_yield else None,
        )
        for r in rows
    ]


@router.get("/taluk-comparison", response_model=List[TalukAgricultureSummary])
def get_taluk_comparison(
    year:    int = Query(..., description="Year to compare"),
    crop_id: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    """Compare all taluks on agriculture metrics for a given year."""
    taluks = db.query(models.Taluk).all()
    result = []
    for taluk in taluks:
        q = db.query(
            func.sum(models.CropProduction.area_hectares).label("area"),
            func.sum(models.CropProduction.production_tonnes).label("production"),
            func.avg(models.CropProduction.yield_kg_per_hectare).label("yield"),
            func.count(models.CropProduction.id).label("count"),
        ).filter(
            models.CropProduction.taluk_id == taluk.id,
            models.CropProduction.year == year,
        )
        if crop_id:
            q = q.filter(models.CropProduction.crop_id == crop_id)

        agg = q.one()
        result.append(
            TalukAgricultureSummary(
                taluk_id=taluk.id,
                taluk_name=taluk.name,
                total_area_hectares=round(float(agg.area), 2) if agg.area else None,
                total_production_tonnes=round(float(agg.production), 2) if agg.production else None,
                avg_yield_kg_per_ha=round(float(agg.yield_), 2) if agg.yield_ else None,
                total_crops_grown=agg.count or 0,
            )
        )
    return result


@router.get("/seasonal-breakdown", response_model=List[SeasonalBreakdown])
def get_seasonal_breakdown(
    year:     int = Query(..., description="Year to break down"),
    taluk_id: Optional[int] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    """Production totals grouped by crop season (kharif / rabi / zaid)."""
    q = (
        db.query(
            models.Crop.season,
            func.sum(models.CropProduction.area_hectares).label("area"),
            func.sum(models.CropProduction.production_tonnes).label("production"),
            func.count(models.Crop.id.distinct()).label("crop_count"),
        )
        .join(models.Crop, models.CropProduction.crop_id == models.Crop.id)
        .filter(models.CropProduction.year == year)
    )
    if taluk_id:
        q = q.filter(models.CropProduction.taluk_id == taluk_id)

    rows = q.group_by(models.Crop.season).all()
    return [
        SeasonalBreakdown(
            season=r.season,
            total_area_hectares=round(float(r.area), 2) if r.area else None,
            total_production_tonnes=round(float(r.production), 2) if r.production else None,
            crop_count=r.crop_count or 0,
        )
        for r in rows
    ]
