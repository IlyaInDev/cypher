from pydantic import BaseModel, Field


class SteganoEmbedRequest(BaseModel):
    """Request to embed secret message in text."""
    container_text: str = Field(..., min_length=1)
    secret_message: str = Field(..., min_length=1)
    filename: str = Field(..., min_length=1, max_length=100, pattern=r"^[a-zA-Z0-9_\-]+$")


class SteganoExtractRequest(BaseModel):
    """Request to extract secret from file."""
    filename: str = Field(..., min_length=1, max_length=100)


class SteganoEmbedResponse(BaseModel):
    """Response after embedding."""
    message: str = "Секрет успешно спрятан"


class SteganoExtractResponse(BaseModel):
    """Response with extracted secret."""
    secret_message: str
