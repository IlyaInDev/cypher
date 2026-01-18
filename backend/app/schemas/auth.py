from uuid import UUID
from pydantic import BaseModel, Field


class InitLoginRequest(BaseModel):
    """Request to initialize login - get random question."""
    username: str


class InitLoginResponse(BaseModel):
    """Response with random question for login."""
    question_id: UUID
    question: str


class LoginRequest(BaseModel):
    """Request to complete login with answer."""
    username: str
    question_id: UUID
    answer: str


class LoginResponse(BaseModel):
    """Successful login response."""
    message: str = "Успешный вход"
    user: dict


class LogoutResponse(BaseModel):
    """Logout response."""
    message: str = "Вы вышли из системы"


class MessageResponse(BaseModel):
    """Generic message response."""
    message: str
