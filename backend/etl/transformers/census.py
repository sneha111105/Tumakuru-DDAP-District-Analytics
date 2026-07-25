"""
Census Transformer
Cleans and validates a raw census DataFrame, returning
typed, normalised records ready for DB upsert.
"""
from __future__ import annotations

import logging
from dataclasses import dataclass, field
from typing import Optional

import pandas as pd

logger = logging.getLogger(__name__)


@dataclass
class TalukRecord:
    name:         str
    code:         str
    area_sq_km:   Optional[float]
    headquarters: Optional[str]


@dataclass
class DemographicRecord:
    taluk_code:         str
    year:               int
    total_population:   Optional[int]
    male_population:    Optional[int]
    female_population:  Optional[int]
    urban_population:   Optional[int]
    rural_population:   Optional[int]
    sex_ratio:          Optional[int]
    population_density: Optional[float]


@dataclass
class EducationStatRecord:
    taluk_code:             str
    year:                   int
    literacy_rate:          Optional[float]
    male_literacy_rate:     Optional[float]
    female_literacy_rate:   Optional[float]
    gross_enrollment_ratio: Optional[float]
    dropout_rate:           Optional[float]
    student_teacher_ratio:  Optional[float]


@dataclass
class TransformResult:
    taluks:          list[TalukRecord]          = field(default_factory=list)
    demographics:    list[DemographicRecord]    = field(default_factory=list)
    education_stats: list[EducationStatRecord]  = field(default_factory=list)
    errors:          list[str]                  = field(default_factory=list)


def _coerce_float(val, col: str, row_idx: int, errors: list[str]) -> Optional[float]:
    try:
        return float(val) if pd.notna(val) and str(val).strip() != "" else None
    except (ValueError, TypeError):
        errors.append(f"Row {row_idx}: cannot coerce '{val}' to float for column '{col}'")
        return None


def _coerce_int(val, col: str, row_idx: int, errors: list[str]) -> Optional[int]:
    try:
        return int(float(val)) if pd.notna(val) and str(val).strip() != "" else None
    except (ValueError, TypeError):
        errors.append(f"Row {row_idx}: cannot coerce '{val}' to int for column '{col}'")
        return None


def transform(df: pd.DataFrame) -> TransformResult:
    """
    Parse and validate a raw census DataFrame.

    - Deduplicates taluks (taluk info is the same across all years for a given code)
    - Emits one DemographicRecord and one EducationStatRecord per (taluk_code, year) row
    - Records validation errors without raising — inspect result.errors after the call
    """
    result = TransformResult()
    seen_taluks: set[str] = set()

    for idx, row in df.iterrows():
        code = str(row.get("taluk_code", "")).strip().upper()
        name = str(row.get("taluk_name", "")).strip().title()

        if not code or not name:
            result.errors.append(f"Row {idx}: missing taluk_code or taluk_name — skipped")
            continue

        year_raw = row.get("year", "")
        year = _coerce_int(year_raw, "year", idx, result.errors)
        if year is None:
            continue

        # ── Taluk (upsert once per code) ──
        if code not in seen_taluks:
            seen_taluks.add(code)
            result.taluks.append(
                TalukRecord(
                    name=name,
                    code=code,
                    area_sq_km=_coerce_float(row.get("area_sq_km"), "area_sq_km", idx, result.errors),
                    headquarters=str(row.get("headquarters", "")).strip() or None,
                )
            )

        # ── Demographics ──
        result.demographics.append(
            DemographicRecord(
                taluk_code=code,
                year=year,
                total_population=_coerce_int(row.get("total_population"),   "total_population",   idx, result.errors),
                male_population=_coerce_int(row.get("male_population"),     "male_population",    idx, result.errors),
                female_population=_coerce_int(row.get("female_population"), "female_population",  idx, result.errors),
                urban_population=_coerce_int(row.get("urban_population"),   "urban_population",   idx, result.errors),
                rural_population=_coerce_int(row.get("rural_population"),   "rural_population",   idx, result.errors),
                sex_ratio=_coerce_int(row.get("sex_ratio"),                 "sex_ratio",          idx, result.errors),
                population_density=_coerce_float(row.get("population_density"), "population_density", idx, result.errors),
            )
        )

        # ── Education stats ──
        result.education_stats.append(
            EducationStatRecord(
                taluk_code=code,
                year=year,
                literacy_rate=_coerce_float(row.get("literacy_rate"),           "literacy_rate",          idx, result.errors),
                male_literacy_rate=_coerce_float(row.get("male_literacy_rate"),  "male_literacy_rate",     idx, result.errors),
                female_literacy_rate=_coerce_float(row.get("female_literacy_rate"), "female_literacy_rate", idx, result.errors),
                gross_enrollment_ratio=_coerce_float(row.get("gross_enrollment_ratio"), "gross_enrollment_ratio", idx, result.errors),
                dropout_rate=_coerce_float(row.get("dropout_rate"),             "dropout_rate",           idx, result.errors),
                student_teacher_ratio=_coerce_float(row.get("student_teacher_ratio"), "student_teacher_ratio", idx, result.errors),
            )
        )

    if result.errors:
        logger.warning("%d transform error(s) encountered", len(result.errors))
        for err in result.errors:
            logger.warning("  %s", err)

    logger.info(
        "Transformed → %d taluks, %d demographic records, %d education records",
        len(result.taluks),
        len(result.demographics),
        len(result.education_stats),
    )
    return result
