import os
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, StorageFile
from app.schemas import (
    CaesarEncryptRequest, CaesarDecryptRequest,
    CaesarEncryptResponse, CaesarDecryptResponse
)
from app.services import caesar_encrypt, caesar_decrypt
from app.dependencies import require_admin
from app.config import get_settings

settings = get_settings()
router = APIRouter(prefix="/caesar", tags=["Caesar Cipher"])


def get_user_storage_path(user_id: UUID) -> str:
    """Get storage path for user's Caesar files."""
    path = os.path.join(settings.storage_path, "caesar", str(user_id))
    os.makedirs(path, exist_ok=True)
    return path


@router.post("/encrypt", response_model=CaesarEncryptResponse)
async def encrypt_text(
    request: CaesarEncryptRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Encrypt text using Caesar cipher and save to file."""
    existing = db.query(StorageFile).filter(
        StorageFile.user_id == admin.id,
        StorageFile.filename == f"{request.filename}.txt",
        StorageFile.file_type == "caesar"
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Файл с таким именем уже существует"
        )
    
    encrypted = caesar_encrypt(request.text, request.key)
    
    storage_path = get_user_storage_path(admin.id)
    filename = f"{request.filename}.txt"
    file_path = os.path.join(storage_path, filename)
    
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(encrypted)
    
    file_record = StorageFile(
        user_id=admin.id,
        filename=filename,
        file_type="caesar",
        file_path=file_path,
        size_bytes=os.path.getsize(file_path)
    )
    db.add(file_record)
    db.commit()
    
    return CaesarEncryptResponse()


@router.post("/decrypt", response_model=CaesarDecryptResponse)
async def decrypt_text(
    request: CaesarDecryptRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Decrypt text from file using Caesar cipher."""
    filename = request.filename
    if not filename.endswith(".txt"):
        filename += ".txt"
    
    file_record = db.query(StorageFile).filter(
        StorageFile.user_id == admin.id,
        StorageFile.filename == filename,
        StorageFile.file_type == "caesar"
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
        encrypted = f.read()
    
    decrypted = caesar_decrypt(encrypted, request.key)
    
    return CaesarDecryptResponse(decrypted_text=decrypted)
