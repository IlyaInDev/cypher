import os
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, StorageFile
from app.schemas import (
    SteganoEmbedRequest, SteganoExtractRequest,
    SteganoEmbedResponse, SteganoExtractResponse
)
from app.services import stegano_embed, stegano_extract
from app.dependencies import require_admin
from app.config import get_settings

settings = get_settings()
router = APIRouter(prefix="/stegano", tags=["Steganography"])


def get_user_storage_path(user_id: UUID) -> str:
    """Get storage path for user's stegano files."""
    path = os.path.join(settings.storage_path, "stegano", str(user_id))
    os.makedirs(path, exist_ok=True)
    return path


@router.post("/embed", response_model=SteganoEmbedResponse)
async def embed_secret(
    request: SteganoEmbedRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Embed secret message into container text and save to file."""
    existing = db.query(StorageFile).filter(
        StorageFile.user_id == admin.id,
        StorageFile.filename == f"{request.filename}.txt",
        StorageFile.file_type == "stegano"
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Файл с таким именем уже существует"
        )
    
    try:
        result = stegano_embed(request.container_text, request.secret_message)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    
    storage_path = get_user_storage_path(admin.id)
    filename = f"{request.filename}.txt"
    file_path = os.path.join(storage_path, filename)
    
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(result)
    
    file_record = StorageFile(
        user_id=admin.id,
        filename=filename,
        file_type="stegano",
        file_path=file_path,
        size_bytes=os.path.getsize(file_path)
    )
    db.add(file_record)
    db.commit()
    
    return SteganoEmbedResponse()


@router.post("/extract", response_model=SteganoExtractResponse)
async def extract_secret(
    request: SteganoExtractRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Extract secret message from file."""
    filename = request.filename
    if not filename.endswith(".txt"):
        filename += ".txt"
    
    file_record = db.query(StorageFile).filter(
        StorageFile.user_id == admin.id,
        StorageFile.filename == filename,
        StorageFile.file_type == "stegano"
    ).first()
    
    if not file_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Файл не найден"
        )
    
    if not os.path.exists(file_record.file_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Файл не найден на диске"
        )
    
    with open(file_record.file_path, "r", encoding="utf-8") as f:
        text = f.read()
    
    try:
        secret = stegano_extract(text)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    
    return SteganoExtractResponse(secret_message=secret)
