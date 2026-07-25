"""
Crop Yield Prediction Model
===========================
Trains a RandomForestRegressor on historical CropProduction + RainfallData
to predict yield_kg_per_hectare for each (taluk, crop, year) combination.

Features
--------
- area_hectares          — sown area for that record
- annual_rainfall_mm     — total rainfall in that taluk × year
- crop_type              — one-hot: food_grain, cash_crop, horticulture
- season                 — one-hot: kharif, rabi, zaid
- year                   — numeric trend signal

Target
------
- yield_kg_per_hectare
"""
from __future__ import annotations

import logging
import os
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sqlalchemy.orm import Session

from backend import models

logger = logging.getLogger(__name__)

MODEL_DIR = Path(__file__).parent.parent / "data" / "models"
MODEL_VERSION = "1.0"
MODEL_NAME = "crop_yield_rf"


# ── Data loading ────────────────────────────────────────────────────────────

def load_training_data(db: Session) -> pd.DataFrame:
    """
    Join CropProduction + Crops + aggregated annual RainfallData into a DataFrame.
    Returns an empty DataFrame (not None) if no data is available.
    """
    productions = db.query(
        models.CropProduction.taluk_id,
        models.CropProduction.crop_id,
        models.CropProduction.year,
        models.CropProduction.area_hectares,
        models.CropProduction.production_tonnes,
        models.CropProduction.yield_kg_per_hectare,
        models.Crop.name.label("crop_name"),
        models.Crop.type.label("crop_type"),
        models.Crop.season,
    ).join(models.Crop, models.CropProduction.crop_id == models.Crop.id).all()

    if not productions:
        logger.warning("No CropProduction records found — returning empty DataFrame.")
        return pd.DataFrame()

    prod_df = pd.DataFrame(productions, columns=[
        "taluk_id", "crop_id", "year",
        "area_hectares", "production_tonnes", "yield_kg_per_hectare",
        "crop_name", "crop_type", "season",
    ])
    prod_df = prod_df.dropna(subset=["yield_kg_per_hectare"])

    # Annual rainfall per taluk × year
    rainfall = db.query(
        models.RainfallData.taluk_id,
        models.RainfallData.year,
        models.RainfallData.rainfall_mm,
    ).all()

    if rainfall:
        rain_df = pd.DataFrame(rainfall, columns=["taluk_id", "year", "rainfall_mm"])
        rain_df["rainfall_mm"] = pd.to_numeric(rain_df["rainfall_mm"], errors="coerce")
        rain_agg = rain_df.groupby(["taluk_id", "year"])["rainfall_mm"].sum().reset_index()
        rain_agg.columns = ["taluk_id", "year", "annual_rainfall_mm"]
        prod_df = prod_df.merge(rain_agg, on=["taluk_id", "year"], how="left")
    else:
        prod_df["annual_rainfall_mm"] = np.nan

    for col in ["area_hectares", "production_tonnes", "yield_kg_per_hectare", "annual_rainfall_mm"]:
        prod_df[col] = pd.to_numeric(prod_df[col], errors="coerce")

    logger.info("Loaded %d training samples", len(prod_df))
    return prod_df


# ── Model building ──────────────────────────────────────────────────────────

NUMERIC_FEATURES = ["area_hectares", "annual_rainfall_mm", "year"]
CAT_FEATURES     = ["crop_type", "season"]
TARGET           = "yield_kg_per_hectare"


def build_pipeline() -> Pipeline:
    numeric_transformer = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
    ])
    categorical_transformer = Pipeline([
        ("imputer", SimpleImputer(strategy="constant", fill_value="unknown")),
        ("onehot",  OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
    ])
    preprocessor = ColumnTransformer([
        ("num", numeric_transformer, NUMERIC_FEATURES),
        ("cat", categorical_transformer, CAT_FEATURES),
    ])
    return Pipeline([
        ("preprocessor", preprocessor),
        ("regressor", RandomForestRegressor(
            n_estimators=200,
            max_depth=12,
            min_samples_leaf=2,
            random_state=42,
            n_jobs=-1,
        )),
    ])


# ── Training ────────────────────────────────────────────────────────────────

@dataclass
class TrainResult:
    pipeline:  Pipeline
    r2_score:  float
    mae:       float
    rmse:      float
    n_train:   int
    n_test:    int
    artifact_path: Path


def train(db: Session) -> Optional[TrainResult]:
    """
    Full training run.  Returns None if there is insufficient data.
    """
    df = load_training_data(db)
    if df.empty or len(df) < 10:
        logger.error("Not enough data to train — need at least 10 samples.")
        return None

    X = df[NUMERIC_FEATURES + CAT_FEATURES]
    y = df[TARGET]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    pipeline = build_pipeline()
    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    r2   = r2_score(y_test, y_pred)
    mae  = mean_absolute_error(y_test, y_pred)
    rmse = float(np.sqrt(np.mean((y_pred - y_test.values) ** 2)))

    logger.info("Training complete → R²=%.4f  MAE=%.2f  RMSE=%.2f", r2, mae, rmse)

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    artifact_path = MODEL_DIR / f"{MODEL_NAME}_v{MODEL_VERSION}.joblib"
    joblib.dump(pipeline, artifact_path)
    logger.info("Model saved to %s", artifact_path)

    return TrainResult(
        pipeline=pipeline,
        r2_score=round(r2, 6),
        mae=round(mae, 4),
        rmse=round(rmse, 4),
        n_train=len(X_train),
        n_test=len(X_test),
        artifact_path=artifact_path,
    )


# ── Registry + predictions ───────────────────────────────────────────────────

def register_model(result: TrainResult, db: Session) -> models.MLModelRegistry:
    """Deactivate old versions and register the new model."""
    db.query(models.MLModelRegistry).filter_by(name=MODEL_NAME).update({"is_active": False})

    entry = models.MLModelRegistry(
        name=MODEL_NAME,
        version=MODEL_VERSION,
        module="agriculture",
        algorithm="RandomForestRegressor",
        accuracy=result.r2_score,
        trained_at=datetime.now(timezone.utc),
        is_active=True,
        artifact_path=str(result.artifact_path),
    )
    db.add(entry)
    db.flush()
    logger.info("Registered model id=%d (R²=%.4f)", entry.id, result.r2_score)
    return entry


def generate_predictions(
    pipeline: Pipeline,
    model_entry: models.MLModelRegistry,
    db: Session,
    predict_year: int,
) -> int:
    """
    For every (taluk, crop) pair that appeared in training data,
    predict yield for ``predict_year`` and store in ml_predictions.
    Returns the number of predictions written.
    """
    df = load_training_data(db)
    if df.empty:
        return 0

    # Take median values per (taluk_id, crop_id) as representative inputs
    agg = df.groupby(["taluk_id", "crop_id", "crop_type", "season"]).agg(
        area_hectares=("area_hectares", "median"),
        annual_rainfall_mm=("annual_rainfall_mm", "median"),
    ).reset_index()
    agg["year"] = predict_year

    X_pred = agg[NUMERIC_FEATURES + CAT_FEATURES]
    preds  = pipeline.predict(X_pred)

    # Rough confidence proxy: inverse of relative feature importance spread (0.6–0.95)
    confidence = min(0.95, max(0.6, float(model_entry.accuracy or 0.75)))

    # Clear previous predictions for this model + year
    db.query(models.MLPrediction).filter_by(
        model_id=model_entry.id, year=predict_year
    ).delete()

    count = 0
    for i, row in agg.iterrows():
        db.add(models.MLPrediction(
            model_id=model_entry.id,
            taluk_id=int(row["taluk_id"]),
            year=predict_year,
            prediction_type="yield_kg_per_hectare",
            predicted_value=round(float(preds[i]), 4),
            confidence=round(confidence, 4),
        ))
        count += 1

    logger.info("Stored %d predictions for year %d", count, predict_year)
    return count
