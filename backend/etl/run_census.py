"""
Census ETL Pipeline — CLI entry point

Usage:
    python -m backend.etl.run_census --file backend/data/csv/census_sample.csv
    python -m backend.etl.run_census --file mydata.csv --dry-run
"""
from __future__ import annotations

import argparse
import logging
import sys
from pathlib import Path

from backend.database import SessionLocal
from backend.etl.extractors.census import extract
from backend.etl.transformers.census import transform
from backend.etl.loaders.census import load

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("census_etl")


def run_pipeline(file: Path, dry_run: bool = False) -> int:
    """
    Execute the full Extract → Transform → Load pipeline.

    Args:
        file:    Path to the census CSV/Excel file.
        dry_run: If True, transform and validate but do not write to the DB.

    Returns:
        0 on success, 1 on error.
    """
    logger.info("=== Census ETL Pipeline started ===")
    logger.info("Source file : %s", file)
    logger.info("Dry run     : %s", dry_run)

    # ── Extract ──────────────────────────────────────────────────────────────
    try:
        raw_df = extract(file)
    except (FileNotFoundError, ValueError) as exc:
        logger.error("Extraction failed: %s", exc)
        return 1

    # ── Transform ────────────────────────────────────────────────────────────
    result = transform(raw_df)

    if result.errors:
        logger.warning("%d validation warning(s) — see above", len(result.errors))

    # ── Dry-run exit ─────────────────────────────────────────────────────────
    if dry_run:
        logger.info("Dry run complete — no data written to the database.")
        logger.info(
            "Would load: %d taluks, %d demographic records, %d education records",
            len(result.taluks),
            len(result.demographics),
            len(result.education_stats),
        )
        return 0

    # ── Load ─────────────────────────────────────────────────────────────────
    db = SessionLocal()
    try:
        summary = load(result, db)
        db.commit()
        logger.info("=== Pipeline complete ===")
        logger.info(
            "Taluks        → %d inserted, %d updated",
            summary.taluks_inserted, summary.taluks_updated,
        )
        logger.info(
            "Demographics  → %d inserted, %d updated",
            summary.demographics_inserted, summary.demographics_updated,
        )
        logger.info(
            "Education     → %d inserted, %d updated",
            summary.education_inserted, summary.education_updated,
        )
    except Exception as exc:
        db.rollback()
        logger.error("Load failed — transaction rolled back: %s", exc)
        return 1
    finally:
        db.close()

    return 0


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Load Tumakuru census data into the analytics database.",
    )
    parser.add_argument(
        "--file",
        required=True,
        type=Path,
        help="Path to the census CSV or Excel file",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Validate and transform only — do not write to the database",
    )
    args = parser.parse_args()

    sys.exit(run_pipeline(args.file, dry_run=args.dry_run))


if __name__ == "__main__":
    main()
