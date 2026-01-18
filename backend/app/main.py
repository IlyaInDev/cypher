from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base, SessionLocal
from app.models import User, SecurityQuestion
from app.routers import (
    auth_router, users_router, caesar_router,
    stegano_router, storage_router, utils_router
)
from app.utils.security import hash_answer
from app.config import get_settings

settings = get_settings()


def create_admin_if_not_exists():
    """Create default admin user if no users exist."""
    db = SessionLocal()
    try:
        user_count = db.query(User).count()
        if user_count > 0:
            return
        
        admin = User(
            username=settings.admin_username,
            is_admin=True
        )
        db.add(admin)
        db.flush()
        
        for question_text in settings.admin_default_questions:
            question = SecurityQuestion(
                user_id=admin.id,
                question=question_text,
                answer_hash=hash_answer(settings.admin_default_answer)
            )
            db.add(question)
        
        db.commit()
        print(f"Created default admin user: {settings.admin_username}")
        print(f"Default answer for all questions: {settings.admin_default_answer}")
        print("WARNING: Change the admin answers after first login!")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    Base.metadata.create_all(bind=engine)
    create_admin_if_not_exists()
    yield
    pass


app = FastAPI(
    title="Cypher Security API",
    description="API для системы безопасности с аутентификацией вопрос-ответ, шифрованием и стеганографией",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api")
app.include_router(users_router, prefix="/api")
app.include_router(caesar_router, prefix="/api")
app.include_router(stegano_router, prefix="/api")
app.include_router(storage_router, prefix="/api")
app.include_router(utils_router, prefix="/api")


@app.get("/")
async def root():
    """Root endpoint."""
    return {"message": "Cypher Security API", "docs": "/docs"}


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "ok"}
