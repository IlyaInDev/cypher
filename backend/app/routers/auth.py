import random
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, SecurityQuestion
from app.schemas import (
    InitLoginRequest, InitLoginResponse, LoginRequest, LoginResponse,
    LogoutResponse, MessageResponse, UserResponse
)
from app.utils.security import verify_answer, create_access_token
from app.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/init-login", response_model=InitLoginResponse)
async def init_login(request: InitLoginRequest, db: Session = Depends(get_db)):
    """Initialize login - get random question for user."""
    user = db.query(User).filter(User.username == request.username).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Пользователь не найден"
        )
    
    questions = user.questions
    if not questions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="У пользователя нет вопросов безопасности"
        )
    
    question = random.choice(questions)
    
    return InitLoginResponse(
        question_id=question.id,
        question=question.question
    )


@router.post("/login", response_model=LoginResponse)
async def login(
    request: LoginRequest,
    response: Response,
    db: Session = Depends(get_db)
):
    """Complete login with answer."""
    user = db.query(User).filter(User.username == request.username).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверные данные"
        )
    
    question = db.query(SecurityQuestion).filter(
        SecurityQuestion.id == request.question_id,
        SecurityQuestion.user_id == user.id
    ).first()
    
    if not question:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверные данные"
        )
    
    if not verify_answer(request.answer, question.answer_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверный ответ"
        )
    
    access_token = create_access_token(user.id)
    
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="strict",
        max_age=60 * 60 * 24
    )
    
    return LoginResponse(
        message="Успешный вход",
        user={
            "id": user.id,
            "username": user.username,
            "is_admin": user.is_admin
        }
    )


@router.post("/logout", response_model=LogoutResponse)
async def logout(response: Response):
    """Logout - clear cookie."""
    response.delete_cookie(
        key="access_token",
        httponly=True,
        secure=True,
        samesite="strict"
    )
    return LogoutResponse()


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    """Get current user info."""
    return current_user
