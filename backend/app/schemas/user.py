from uuid import UUID
from pydantic import BaseModel, Field
from datetime import datetime


class QuestionBase(BaseModel):
    """Base schema for security question."""
    question: str = Field(..., min_length=5, max_length=200)


class QuestionCreate(QuestionBase):
    """Schema for creating a security question with answer."""
    answer: str = Field(..., min_length=1, max_length=100)


class QuestionResponse(QuestionBase):
    """Schema for question response (without answer)."""
    id: UUID
    
    class Config:
        from_attributes = True


class UserBase(BaseModel):
    """Base schema for user."""
    username: str = Field(..., min_length=3, max_length=50, pattern=r"^[a-zA-Z0-9_]+$")


class UserCreate(UserBase):
    """Schema for creating a user."""
    is_admin: bool = False
    questions: list[QuestionCreate] = Field(..., min_length=3)


class UserUpdate(BaseModel):
    """Schema for updating a user (admin only)."""
    username: str | None = Field(None, min_length=3, max_length=50, pattern=r"^[a-zA-Z0-9_]+$")
    is_admin: bool | None = None


class UserResponse(UserBase):
    """Schema for user response."""
    id: UUID
    is_admin: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class UserWithQuestionsResponse(UserResponse):
    """Schema for user response with questions."""
    questions: list[QuestionResponse]


class QuestionsUpdate(BaseModel):
    """Schema for updating user's questions."""
    questions: list[QuestionCreate] = Field(..., min_length=3)
