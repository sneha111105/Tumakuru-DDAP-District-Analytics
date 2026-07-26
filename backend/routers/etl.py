from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_user, require_analyst
from backend.database import get_db
from backend import models
from backend.schemas import ETLJobOut, ETLJobTrigger

router = APIRouter()


@router.get("/jobs", response_model=List[ETLJobOut])
def list_jobs(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    _: models.User = Depends(get_current_user),
):
    q = db.query(models.ETLJob)
    if status:
        q = q.filter(models.ETLJob.status == status)
    return q.order_by(models.ETLJob.created_at.desc()).all()


@router.post("/trigger", response_model=ETLJobOut, status_code=201)
def trigger_job(
    body: ETLJobTrigger,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_analyst),
):
    """Simulate triggering an ETL job (demo mode — marks success immediately)."""
    now = datetime.now(timezone.utc)
    job = models.ETLJob(
        name=body.name,
        source=body.source or "manual",
        status="success",
        started_at=now,
        completed_at=now,
        rows_processed=0,
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


@router.get("/jobs/{job_id}", response_model=ETLJobOut)
def get_job(job_id: int, db: Session = Depends(get_db), _: models.User = Depends(get_current_user)):
    job = db.query(models.ETLJob).filter(models.ETLJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job
