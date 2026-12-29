from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import APP_NAME
from app.database.db import init_db
from app.api.routes.leads import router as leads_router
from app.api.routes.scoring import router as scoring_router
from app.api.routes.tasks import router as tasks_router
from app.api.routes.recommendations import router as recommendations_router
from app.api.routes.activities import router as activities_router
from app.api.routes.documents import router as documents_router
from app.api.routes.knowledge import router as knowledge_router
from app.api.routes.workflows import router as workflows_router
from app.api.routes.approvals import router as approvals_router
from app.api.routes.webhooks import router as webhooks_router


# Initialize database
init_db()


app = FastAPI(
    title=APP_NAME,
    description="AI-powered business automation platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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
app.include_router(scoring_router, prefix="/api/leads")
app.include_router(tasks_router, prefix="/api/tasks")
app.include_router(recommendations_router, prefix="/api/leads")
app.include_router(activities_router, prefix="/api/leads")
app.include_router(documents_router, prefix="/api/documents")
app.include_router(knowledge_router, prefix="/api/knowledge")
app.include_router(workflows_router, prefix="/api/workflows")
app.include_router(approvals_router, prefix="/api/approvals")
app.include_router(webhooks_router, prefix="/api/webhooks")