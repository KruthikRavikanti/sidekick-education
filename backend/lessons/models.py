"""Request shapes for the lesson routes."""
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class Strict(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)


class UploadRef(Strict):
    uploadId: str = Field(min_length=1, max_length=64, pattern=r'^[A-Za-z0-9_-]+$')


class TurnResult(Strict):
    type: str = Field(max_length=20, pattern=r'^[a-z]+$')
    tries: int = Field(ge=0, le=200)
    hints: int = Field(default=0, ge=0, le=200)
    alone: bool = False   # the new problem at the end, done without the picture


class LessonResultBody(Strict):
    turns: list[TurnResult] = Field(max_length=40)
    ms: int = Field(ge=0, le=86_400_000)
    whole: bool


class FinishRequest(Strict):
    token: str = Field(min_length=16, max_length=64)
    key: str = Field(min_length=8, max_length=64, pattern=r'^[A-Za-z0-9_-]+$')
    result: LessonResultBody


State = Literal['off', 'none', 'building', 'ready']
