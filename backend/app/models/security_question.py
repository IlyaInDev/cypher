import uuid
from sqlalchemy import Column, String, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base


class SecurityQuestion(Base):
    """Security question model for question-answer authentication."""
    
    __tablename__ = "security_questions"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    question = Column(Text, nullable=False)
    answer_hash = Column(String(255), nullable=False)
    
    user = relationship("User", back_populates="questions")
    
    def __repr__(self):
        return f"<SecurityQuestion(id={self.id}, user_id={self.user_id}, question='{self.question[:30]}...')>"
