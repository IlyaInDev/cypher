import os
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import Literal
from app.database import get_db
from app.models import User, StorageFile
from app.schemas import FileInfo, FilesListResponse, MessageResponse
from app.dependencies import require_admin

router = APIRouter(prefix="/storage", tags=["Storage"])


@router.get("/files", response_model=FilesListResponse)
async def list_files(
    type: Literal["all", "caesar", "stegano"] = Query("all"),
    search: str = Query("", description="Search by filename"),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """List all files in storage (admin only)."""
    query = db.query(StorageFile)
    
    if type != "all":
        query = query.filter(StorageFile.file_type == type)
    
    if search:
        query = query.filter(StorageFile.filename.ilike(f"%{search}%"))
    
    query = query.order_by(StorageFile.created_at.desc())
    
    file_records = query.all()
    
    files = []
    for record in file_records:
        files.append(FileInfo(
            id=record.id,
            filename=record.filename,
            file_type=record.file_type,
            owner_id=record.user_id,
            owner_username=record.user.username,
            created_at=record.created_at,
            size_bytes=record.size_bytes
        ))
    
    return FilesListResponse(files=files, total=len(files))


@router.delete("/files/{file_id}", response_model=MessageResponse)
async def delete_file(
    file_id: UUID,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Delete a file from storage (admin only)."""
    file_record = db.query(StorageFile).filter(StorageFile.id == file_id).first()
    
    if not file_record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Файл не найден"
        )
    
    if os.path.exists(file_record.file_path):
        os.remove(file_record.file_path)
    
    db.delete(file_record)
    db.commit()
    
    return MessageResponse(message="Файл удалён")
