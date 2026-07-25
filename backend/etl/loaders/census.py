"""
Census Loader
Upserts transformed census records into the PostgreSQL database.
Existing rows are updated; new rows are inserted.
"""
from __future__ import annotations

import logging
from dataclasses import dataclass

from sqlalchemy.orm import Session

from backend import models
from backend.etl.transformers.census import TransformResult

logger = logging.getLogger(__name__)


@dataclass
class LoadSummary:
    taluks_inserted:    int = 0
    taluks_updated:     int = 0
    demographics_inserted: int = 0
    demographics_updated:  int = 0
    education_inserted:    int = 0
    education_updated:     int = 0


def load(result: TransformResult, db: Session) -> LoadSummary:
    """
    Upsert all records from a TransformResult into the database.

    Args:
        result: The output of ``census.transformers.census.transform()``.
        db:     An open SQLAlchemy session.  The caller is responsible
                for committing or rolling back.

    Returns:
        LoadSummary with counts of inserted/updated rows.
    """
    summary = LoadSummary()

    # ── 1. Taluks ───────────────────────────────────────────────────────────
    taluk_map: dict[str, int] = {}  # code → id

    for rec in result.taluks:
        existing = db.query(models.Taluk).filter_by(code=rec.code).first()
        if existing:
            existing.name         = rec.name
            existing.area_sq_km   = rec.area_sq_km
            existing.headquarters = rec.headquarters
            taluk_map[rec.code]   = existing.id
            summary.taluks_updated += 1
        else:
            taluk = models.Taluk(
                name=rec.name,
                code=rec.code,
                area_sq_km=rec.area_sq_km,
                headquarters=rec.headquarters,
            )
            db.add(taluk)
            db.flush()          # get the auto-generated id
            taluk_map[rec.code] = taluk.id
            summary.taluks_inserted += 1

    logger.info("Taluks → inserted: %d, updated: %d", summary.taluks_inserted, summary.taluks_updated)

    # ── 2. Demographics ──────────────────────────────────────────────────────
    for rec in result.demographics:
        taluk_id = taluk_map.get(rec.taluk_code)
        if taluk_id is None:
            logger.warning("Skipping demographic record — no taluk for code %s", rec.taluk_code)
            continue

        existing = db.query(models.Demographic).filter_by(
            taluk_id=taluk_id, year=rec.year
        ).first()

        if existing:
            existing.total_population   = rec.total_population
            existing.male_population    = rec.male_population
            existing.female_population  = rec.female_population
            existing.urban_population   = rec.urban_population
            existing.rural_population   = rec.rural_population
            existing.sex_ratio          = rec.sex_ratio
            existing.population_density = rec.population_density
            summary.demographics_updated += 1
        else:
            db.add(models.Demographic(
                taluk_id=taluk_id,
                year=rec.year,
                total_population=rec.total_population,
                male_population=rec.male_population,
                female_population=rec.female_population,
                urban_population=rec.urban_population,
                rural_population=rec.rural_population,
                sex_ratio=rec.sex_ratio,
                population_density=rec.population_density,
            ))
            summary.demographics_inserted += 1

    logger.info(
        "Demographics → inserted: %d, updated: %d",
        summary.demographics_inserted, summary.demographics_updated,
    )

    # ── 3. Education Stats ───────────────────────────────────────────────────
    for rec in result.education_stats:
        taluk_id = taluk_map.get(rec.taluk_code)
        if taluk_id is None:
            logger.warning("Skipping education record — no taluk for code %s", rec.taluk_code)
            continue

        existing = db.query(models.EducationStat).filter_by(
            taluk_id=taluk_id, year=rec.year
        ).first()

        if existing:
            existing.literacy_rate          = rec.literacy_rate
            existing.male_literacy_rate     = rec.male_literacy_rate
            existing.female_literacy_rate   = rec.female_literacy_rate
            existing.gross_enrollment_ratio = rec.gross_enrollment_ratio
            existing.dropout_rate           = rec.dropout_rate
            existing.student_teacher_ratio  = rec.student_teacher_ratio
            summary.education_updated += 1
        else:
            db.add(models.EducationStat(
                taluk_id=taluk_id,
                year=rec.year,
                literacy_rate=rec.literacy_rate,
                male_literacy_rate=rec.male_literacy_rate,
                female_literacy_rate=rec.female_literacy_rate,
                gross_enrollment_ratio=rec.gross_enrollment_ratio,
                dropout_rate=rec.dropout_rate,
                student_teacher_ratio=rec.student_teacher_ratio,
            ))
            summary.education_inserted += 1

    logger.info(
        "Education stats → inserted: %d, updated: %d",
        summary.education_inserted, summary.education_updated,
    )

    return summary
