"""
Crop Prediction Pipeline — CLI entry point

Usage:
    python -m backend.ml.run_crop_prediction
    python -m backend.ml.run_crop_prediction --predict-year 2025
    python -m backend.ml.run_crop_prediction --dry-run
"""
from __future__ import annotations

import argparse
import logging
import sys

from backend.database import SessionLocal
from backend.ml.crop_prediction import train, register_model, generate_predictions

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("crop_ml")


def run(predict_year: int, dry_run: bool = False) -> int:
    logger.info("=== Crop Yield Prediction Pipeline ===")
    logger.info("Predict year : %d", predict_year)
    logger.info("Dry run      : %s", dry_run)

    db = SessionLocal()
    try:
        result = train(db)
        if result is None:
            logger.error("Training failed — check data availability.")
            return 1

        logger.info(
            "Model metrics → R²=%.4f  MAE=%.2f kg/ha  RMSE=%.2f kg/ha",
            result.r2_score, result.mae, result.rmse,
        )
        logger.info(
            "Samples       → train=%d  test=%d",
            result.n_train, result.n_test,
        )

        if dry_run:
            logger.info("Dry run — model NOT registered and predictions NOT stored.")
            return 0

        model_entry = register_model(result, db)
        n = generate_predictions(result.pipeline, model_entry, db, predict_year)
        db.commit()

        logger.info("=== Pipeline complete ===")
        logger.info("Model id     : %d", model_entry.id)
        logger.info("Predictions  : %d records written for year %d", n, predict_year)
        return 0

    except Exception as exc:
        db.rollback()
        logger.error("Pipeline failed — rolled back: %s", exc, exc_info=True)
        return 1
    finally:
        db.close()


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Train and run the crop yield prediction model.",
    )
    parser.add_argument(
        "--predict-year",
        type=int,
        default=2025,
        help="Year to generate predictions for (default: 2025)",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Train and evaluate only — do not write to the database",
    )
    args = parser.parse_args()
    sys.exit(run(args.predict_year, dry_run=args.dry_run))


if __name__ == "__main__":
    main()
