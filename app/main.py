
from fastapi import FastAPI

from app.core.config import APP_NAME
from app.database.db import init_db
from app.api.routes.leads import router as leads_router


# Initialize database
init_db()


app = FastAPI(
    title=APP_NAME,
    description="AI-powered business automation platform",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Welcome to BizFlow AI",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": APP_NAME
    }


app.include_router(leads_router, prefix="/api/leads")
