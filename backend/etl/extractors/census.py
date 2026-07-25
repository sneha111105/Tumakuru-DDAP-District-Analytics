"""
Census Extractor
Reads the raw census CSV and returns a validated DataFrame.
Supports both file-path strings and file-like objects.
"""
from __future__ import annotations

import logging
from pathlib import Path
from typing import Union

import pandas as pd

logger = logging.getLogger(__name__)

REQUIRED_COLUMNS = {
    "taluk_name", "taluk_code", "area_sq_km", "headquarters",
    "year",
    "total_population", "male_population", "female_population",
    "urban_population", "rural_population", "sex_ratio", "population_density",
    "literacy_rate", "male_literacy_rate", "female_literacy_rate",
    "gross_enrollment_ratio", "dropout_rate", "student_teacher_ratio",
}

NUMERIC_COLUMNS = [
    "area_sq_km", "year",
    "total_population", "male_population", "female_population",
    "urban_population", "rural_population", "sex_ratio", "population_density",
    "literacy_rate", "male_literacy_rate", "female_literacy_rate",
    "gross_enrollment_ratio", "dropout_rate", "student_teacher_ratio",
]


def extract(source: Union[str, Path]) -> pd.DataFrame:
    """
    Load a census CSV into a DataFrame.

    Args:
        source: Path to a CSV file.

    Returns:
        Raw DataFrame with all census columns present.

    Raises:
        FileNotFoundError: If the file does not exist.
        ValueError: If required columns are missing.
    """
    path = Path(source)
    if not path.exists():
        raise FileNotFoundError(f"Census file not found: {path}")

    suffix = path.suffix.lower()
    if suffix in (".xlsx", ".xls"):
        df = pd.read_excel(path, dtype=str)
    else:
        df = pd.read_csv(path, dtype=str)

    df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")

    missing = REQUIRED_COLUMNS - set(df.columns)
    if missing:
        raise ValueError(f"Census file is missing required columns: {sorted(missing)}")

    logger.info("Extracted %d rows from %s", len(df), path.name)
    return df
