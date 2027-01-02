"""Request shapes for the practice routes."""
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class Strict(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)


Name = r'^[A-Za-z0-9._-]+$'


class StartRequest(Strict):
    """A topic to practice, or Find my spot: from the last topic a child feels good about, or a whole grade when they aren't sure.
    `grade` is the next part of a check-up over that whole grade."""
    kind: Literal['topic', 'spot', 'grade']
    topicId: str | None = Field(default=None, min_length=1, max_length=40, pattern=Name)
    grade: str | None = Field(default=None, min_length=1, max_length=2, pattern=r'^[K1-7]$')
    # Set when the child was asked and chose to leave their unfinished puzzles for these.
    replace: bool = False


class AnswerRequest(Strict):
    position: int = Field(ge=1, le=10)
    answer: Any = None
    notLearned: bool = False


class SendRequest(Strict):
    """One unit, or the check-up over a whole grade."""
    unitId: str | None = Field(default=None, min_length=1, max_length=20, pattern=Name)
    grade: str | None = Field(default=None, min_length=1, max_length=2, pattern=r'^[K1-7]$')
