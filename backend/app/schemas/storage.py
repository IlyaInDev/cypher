from uuid import UUID
from datetime import datetime
from pydantic import BaseModel


class FileInfo(BaseModel):
    """File information for storage listing."""
    id: UUID
    filename: str
    file_type: str
    owner_id: UUID
    owner_username: str
    created_at: datetime
    size_bytes: int
    
    class Config:
        from_attributes = True


class FilesListResponse(BaseModel):
    """Response with list of files."""
    files: list[FileInfo]
    total: int
