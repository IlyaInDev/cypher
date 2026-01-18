from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends
from app.models import User
from app.schemas import DateTimeResponse, CommandInfo, CommandsResponse
from app.dependencies import get_current_user

router = APIRouter(prefix="/utils", tags=["Utilities"])

MOSCOW_TZ = timezone(timedelta(hours=3))


@router.get("/datetime", response_model=DateTimeResponse)
async def get_datetime():
    """Get current date and time (public endpoint)."""
    now = datetime.now(MOSCOW_TZ)
    return DateTimeResponse(
        date=now.strftime("%Y-%m-%d"),
        time=now.strftime("%H:%M:%S"),
        datetime=now.isoformat(),
        timezone="MSK (UTC+3)"
    )


@router.get("/commands", response_model=CommandsResponse)
async def get_commands(current_user: User = Depends(get_current_user)):
    """Get list of available commands for current user."""
    commands = [
        CommandInfo(name="Профиль", endpoint="/users/me", method="GET"),
        CommandInfo(name="Дата/время", endpoint="/utils/datetime", method="GET"),
        CommandInfo(name="Смена вопросов", endpoint="/users/me/questions", method="PUT"),
    ]
    
    if current_user.is_admin:
        commands.extend([
            CommandInfo(name="Список пользователей", endpoint="/users", method="GET"),
            CommandInfo(name="Создать пользователя", endpoint="/users", method="POST"),
            CommandInfo(name="Шифр Цезаря", endpoint="/caesar/*", method="*"),
            CommandInfo(name="Стеганография", endpoint="/stegano/*", method="*"),
            CommandInfo(name="Хранилище", endpoint="/storage/*", method="*"),
        ])
    
    return CommandsResponse(commands=commands)
