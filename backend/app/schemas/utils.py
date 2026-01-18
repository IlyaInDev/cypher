from pydantic import BaseModel


class DateTimeResponse(BaseModel):
    """Response with current date and time."""
    date: str
    time: str
    datetime: str
    timezone: str


class CommandInfo(BaseModel):
    """Information about available command."""
    name: str
    endpoint: str
    method: str


class CommandsResponse(BaseModel):
    """Response with list of available commands."""
    commands: list[CommandInfo]
