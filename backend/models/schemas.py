from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from enum import Enum


class TicketType(str, Enum):
    transit = "transit"
    cinema = "cinema"
    performance = "performance"
    travel = "travel"


class TicketCreate(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    name: str = Field(..., min_length=1, max_length=200)
    type: TicketType
    date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")
    story: Optional[str] = Field(None, max_length=500)
    image_url: str = Field(..., min_length=1, alias="imageUrl")
    audio_url: Optional[str] = Field(None, alias="audioUrl")


class TicketUpdate(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    type: Optional[TicketType] = None
    date: Optional[str] = Field(None, pattern=r"^\d{4}-\d{2}-\d{2}$")
    story: Optional[str] = Field(None, max_length=500)
    image_url: Optional[str] = Field(None, alias="imageUrl")
    audio_url: Optional[str] = Field(None, alias="audioUrl")


class TicketResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    id: str
    name: str
    type: str
    date: str
    story: Optional[str]
    image_url: str = Field(alias="imageUrl")
    audio_url: Optional[str] = Field(None, alias="audioUrl")
    created_at: str = Field(alias="createdAt")
    updated_at: str = Field(alias="updatedAt")


class TicketListResponse(BaseModel):
    tickets: list[TicketResponse]


class StatsResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    total: int
    by_type: dict[str, int] = Field(alias="byType")


class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    token: str


class UploadTokenResponse(BaseModel):
    token: str
    domain: str
    key: str
