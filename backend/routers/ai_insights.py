from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_user, require_analyst
from backend.database import get_db
from backend import models
from backend.schemas import AIInsightIn, AIInsightOut

router = APIRouter()


@router.get("/", response_model=List[AIInsightOut])
def list_insights(
    module: Optional[str] = None,
    severity: Optional[str] = None,
    is_read: Optional[bool] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.AIInsight)
    if module:
        q = q.filter(models.AIInsight.module == module)
    if severity:
        q = q.filter(models.AIInsight.severity == severity)
    if is_read is not None:
        q = q.filter(models.AIInsight.is_read == is_read)
    return q.order_by(models.AIInsight.generated_at.desc()).all()


@router.post("/", response_model=AIInsightOut, status_code=201)
def create_insight(body: AIInsightIn, db: Session = Depends(get_db), _: models.User = Depends(require_analyst)):
    ins = models.AIInsight(**body.model_dump())
    db.add(ins); db.commit(); db.refresh(ins)
    return ins


@router.patch("/{insight_id}/read", response_model=AIInsightOut)
def mark_read(insight_id: int, db: Session = Depends(get_db), _: models.User = Depends(get_current_user)):
    ins = db.query(models.AIInsight).filter(models.AIInsight.id == insight_id).first()
    if not ins:
        raise HTTPException(status_code=404, detail="Insight not found")
    ins.is_read = True
    db.commit(); db.refresh(ins)
    return ins
