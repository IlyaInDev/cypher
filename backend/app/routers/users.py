from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, SecurityQuestion
from app.schemas import (
    UserCreate, UserUpdate, UserResponse, UserWithQuestionsResponse,
    QuestionsUpdate, MessageResponse
)
from app.utils.security import hash_answer
from app.dependencies import get_current_user, require_admin

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserWithQuestionsResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user with their questions."""
    return current_user


@router.put("/me/questions", response_model=MessageResponse)
async def update_my_questions(
    request: QuestionsUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update current user's security questions."""
    db.query(SecurityQuestion).filter(
        SecurityQuestion.user_id == current_user.id
    ).delete()
    
    for q in request.questions:
        question = SecurityQuestion(
            user_id=current_user.id,
            question=q.question,
            answer_hash=hash_answer(q.answer)
        )
        db.add(question)
    
    db.commit()
    return MessageResponse(message="Вопросы обновлены")


@router.get("", response_model=list[UserResponse])
async def list_users(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """List all users (admin only)."""
    users = db.query(User).all()
    return users


@router.post("", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user(
    request: UserCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Create a new user (admin only)."""
    existing = db.query(User).filter(User.username == request.username).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Пользователь с таким именем уже существует"
        )
    
    user = User(
        username=request.username,
        is_admin=request.is_admin
    )
    db.add(user)
    db.flush()
    
    for q in request.questions:
        question = SecurityQuestion(
            user_id=user.id,
            question=q.question,
            answer_hash=hash_answer(q.answer)
        )
        db.add(question)
    
    db.commit()
    db.refresh(user)
    return user


@router.get("/{user_id}", response_model=UserWithQuestionsResponse)
async def get_user(
    user_id: UUID,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Get user by ID (admin only)."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Пользователь не найден"
        )
    return user


@router.put("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: UUID,
    request: UserUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Update user (admin only)."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Пользователь не найден"
        )
    
    if request.username is not None:
        existing = db.query(User).filter(
            User.username == request.username,
            User.id != user_id
        ).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Пользователь с таким именем уже существует"
            )
        user.username = request.username
    
    if request.is_admin is not None:
        if user.is_admin and not request.is_admin:
            admin_count = db.query(User).filter(User.is_admin == True).count()
            if admin_count <= 1:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Нельзя убрать права администратора: это последний админ в системе"
                )
        user.is_admin = request.is_admin
    
    db.commit()
    db.refresh(user)
    return user


@router.put("/{user_id}/questions", response_model=MessageResponse)
async def update_user_questions(
    user_id: UUID,
    request: QuestionsUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Update user's security questions (admin only)."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Пользователь не найден"
        )
    
    db.query(SecurityQuestion).filter(
        SecurityQuestion.user_id == user_id
    ).delete()
    
    for q in request.questions:
        question = SecurityQuestion(
            user_id=user_id,
            question=q.question,
            answer_hash=hash_answer(q.answer)
        )
        db.add(question)
    
    db.commit()
    return MessageResponse(message="Вопросы обновлены")


@router.delete("/{user_id}", response_model=MessageResponse)
async def delete_user(
    user_id: UUID,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Delete user (admin only)."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Пользователь не найден"
        )
    
    if user.id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Нельзя удалить самого себя"
        )
    
    if user.is_admin:
        admin_count = db.query(User).filter(User.is_admin == True).count()
        if admin_count <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Нельзя удалить последнего администратора"
            )
    
    db.delete(user)
    db.commit()
    return MessageResponse(message="Пользователь удалён")
