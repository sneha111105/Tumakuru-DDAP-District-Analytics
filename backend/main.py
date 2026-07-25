from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import IntegrityError

from backend.core.config import get_settings
from backend.core.exceptions import integrity_error_handler, unhandled_error_handler
from backend.database import Base, engine

# ── Routers ────────────────────────────────────────────────
from backend.routers import auth, education, agriculture, district_overview

# Remaining routers are imported as they are implemented
# from backend.routers import (
#     district_overview,
#     agriculture,
#     healthcare,
#     employment,
#     infrastructure,
#     environment,
#     crime,
#     tourism,
#     schemes,
#     etl,
#     ml,
#     ai_insights,
# )

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create all tables that don't yet exist
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown: nothing to clean up for now


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    debug=settings.debug,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

# ── Middleware ─────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Exception handlers ─────────────────────────────────────
app.add_exception_handler(IntegrityError, integrity_error_handler)
app.add_exception_handler(Exception,      unhandled_error_handler)

# ── Routes ─────────────────────────────────────────────────
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])

# Uncomment each router as its milestone is implemented:
app.include_router(district_overview.router,  prefix="/api/district",       tags=["District Overview"])
app.include_router(education.router,          prefix="/api/education",      tags=["Education"])
app.include_router(agriculture.router,        prefix="/api/agriculture",    tags=["Agriculture"])
# app.include_router(healthcare.router,        prefix="/api/healthcare",     tags=["Healthcare"])
# app.include_router(employment.router,        prefix="/api/employment",     tags=["Employment"])
# app.include_router(infrastructure.router,    prefix="/api/infrastructure", tags=["Infrastructure"])
# app.include_router(environment.router,       prefix="/api/environment",    tags=["Environment"])
# app.include_router(crime.router,             prefix="/api/crime",          tags=["Crime"])
# app.include_router(tourism.router,           prefix="/api/tourism",        tags=["Tourism"])
# app.include_router(schemes.router,           prefix="/api/schemes",        tags=["Government Schemes"])
# app.include_router(etl.router,               prefix="/api/etl",            tags=["ETL Pipeline"])
# app.include_router(ml.router,                prefix="/api/ml",             tags=["Machine Learning"])
# app.include_router(ai_insights.router,       prefix="/api/ai",             tags=["AI Insights"])


# ── Health check ───────────────────────────────────────────
@app.get("/api/healthz", tags=["Health"])
async def healthz():
    return {"status": "ok", "version": settings.app_version}
