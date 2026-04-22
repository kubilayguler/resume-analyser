import os
import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from contextlib import asynccontextmanager

from src.core.ml_models import classification_model
from src.routers import classification, analyze, questions, similarity

logger = logging.getLogger(__name__)


# Lifespan: Model only loads once at startup
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load ML models (Random Forest + TF-IDF Vectorizer) from files/
    classification_model.load_models()
    yield


app = FastAPI(
    title="Resume Analysis API",
    description="FastAPI-based resume analysis and category prediction service.",
    version="2.0.0",
    lifespan=lifespan,
)

# CORS — all origins allowed for Docker/frontend compatibility
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Global Exception Handlers ---

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Return validation errors with a structured 422 response."""
    errors = [
        {"field": ".".join(str(loc) for loc in e["loc"]), "message": e["msg"]}
        for e in exc.errors()
    ]
    return JSONResponse(
        status_code=422,
        content={"detail": "Request validation failed.", "errors": errors},
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    """Centralized handler for all unhandled exceptions."""
    logger.exception(f"Unhandled exception on {request.method} {request.url}: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected server error occurred.", "error": str(exc)},
    )


# --- Routers ---
app.include_router(classification.router)
app.include_router(analyze.router)
app.include_router(questions.router)
app.include_router(similarity.router)


@app.get("/")
async def root():
    return {
        "message": "Resume Analysis API is running.",
        "docs": "/docs",
        "classification_model_loaded": classification_model.is_loaded,
    }


if __name__ == "__main__":
    import uvicorn
    from dotenv import load_dotenv
    load_dotenv()
    port = int(os.getenv("APP_PORT", 9000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
