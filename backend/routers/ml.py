from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_user
from backend.database import get_db
from backend import models
from backend.schemas import MLModelOut, MLPredictionOut

router = APIRouter()


@router.get("/models", response_model=List[MLModelOut])
def list_models(
    module: Optional[str] = None,
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.MLModelRegistry)
    if module:
        q = q.filter(models.MLModelRegistry.module == module)
    if is_active is not None:
        q = q.filter(models.MLModelRegistry.is_active == is_active)
    return q.order_by(models.MLModelRegistry.trained_at.desc()).all()


@router.get("/models/{model_id}", response_model=MLModelOut)
def get_model(model_id: int, db: Session = Depends(get_db), _: models.User = Depends(get_current_user)):
    m = db.query(models.MLModelRegistry).filter(models.MLModelRegistry.id == model_id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Model not found")
    return m


@router.get("/predictions", response_model=List[MLPredictionOut])
def list_predictions(
    model_id: Optional[int] = None,
    taluk_id: Optional[int] = None,
    year: Optional[int] = None,
    prediction_type: Optional[str] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.MLPrediction)
    if model_id:
        q = q.filter(models.MLPrediction.model_id == model_id)
    if taluk_id:
        q = q.filter(models.MLPrediction.taluk_id == taluk_id)
    if year:
        q = q.filter(models.MLPrediction.year == year)
    if prediction_type:
        q = q.filter(models.MLPrediction.prediction_type == prediction_type)
    return q.order_by(models.MLPrediction.year.desc(), models.MLPrediction.confidence.desc()).all()
