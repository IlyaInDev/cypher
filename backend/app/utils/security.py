from datetime import datetime, timedelta, timezone
from uuid import UUID
from passlib.context import CryptContext
from jose import jwt, JWTError
from app.config import get_settings

settings = get_settings()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_answer(answer: str) -> str:
    """Hash an answer using bcrypt. Case-sensitive."""
    return pwd_context.hash(answer.strip())


def verify_answer(plain_answer: str, hashed_answer: str) -> bool:
    """Verify an answer against its hash. Case-sensitive."""
    return pwd_context.verify(plain_answer.strip(), hashed_answer)


def create_access_token(user_id: UUID) -> str:
    """Create a JWT access token."""
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes)
    to_encode = {
        "sub": str(user_id),
        "exp": expire
    }
    return jwt.encode(to_encode, settings.secret_key, algorithm=settings.algorithm)


def verify_token(token: str) -> UUID | None:
    """Verify a JWT token and return user_id (UUID) if valid."""
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        user_id_str = payload.get("sub")
        if user_id_str is None:
            return None
        return UUID(user_id_str)
    except (JWTError, ValueError):
        return None
