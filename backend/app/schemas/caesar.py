from pydantic import BaseModel, Field


class CaesarEncryptRequest(BaseModel):
    """Request to encrypt text with Caesar cipher."""
    text: str = Field(..., min_length=1)
    key: int
    filename: str = Field(..., min_length=1, max_length=100, pattern=r"^[a-zA-Z0-9_\-]+$")


class CaesarDecryptRequest(BaseModel):
    """Request to decrypt text from file."""
    filename: str = Field(..., min_length=1, max_length=100)
    key: int
    

class CaesarEncryptResponse(BaseModel):
    """Response after encryption."""
    message: str = "Текст зашифрован и сохранён"


class CaesarDecryptResponse(BaseModel):
    """Response with decrypted text."""
    decrypted_text: str
