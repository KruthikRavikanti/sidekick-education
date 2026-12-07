"""Strict shapes for model output and for what the browser may send back."""
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class Strict(BaseModel):
    model_config = ConfigDict(extra='forbid')


class GameDraft(Strict):
    ideas: list[str] = Field(min_length=3, max_length=3, description='Three different game ideas for this skill, one sentence each.')
    chosen: int = Field(ge=0, le=2, description='Index of the idea with the most play and the least quiz.')
    title: str = Field(min_length=3, max_length=60)
    emoji: str = Field(min_length=1, max_length=8)
    premise: str = Field(min_length=10, max_length=180)
    idea: str = Field(min_length=10, max_length=320, description='How the skill is the rule that makes this game work.')
    code: str = Field(min_length=200, max_length=60_000, description='The whole game: JavaScript that calls Sidekick.game once.')
    css: str = Field(max_length=8_000, description='Optional extra CSS, or an empty string.')


class GameReview(Strict):
    """What the model reviewer says. Only `blockers` stop a game; the rest is for the person who reviews it."""
    conceptIsTheRule: bool = Field(description='The skill is what wins the game, and the world shows why.')
    playNotQuiz: bool = Field(description='The child moves or changes things in a world. It could not be printed on paper.')
    contentCorrect: bool = Field(description='Every number, word and statement is correct. False only when a blocker says what is false.')
    kidAppropriate: bool = Field(description='Kind, simple language. False only when a blocker names the words.')
    soloIsFresh: bool = Field(description='The last round uses new numbers or words and gives no help.')
    mistakeIsRealistic: bool = Field(description='The declared mistakes are ones a real child makes on this skill.')
    blockers: list[str] = Field(default_factory=list, max_length=6, description='Defects that must be fixed before a person is asked to look. Empty when there are none.')
    issues: list[str] = Field(default_factory=list, max_length=6, description='Notes for the person who reviews the game. They never stop it.')

    def passed(self):
        # A person makes the call on how good the game is. The model stops only what is false or unkind.
        return not self.blockers and self.contentCorrect and self.kidAppropriate

    def problems(self):
        """What the writer must fix when the review did not pass."""
        return list(self.blockers) or list(self.issues) or ['the reviewer did not pass this game']


Tag = Annotated[str, Field(max_length=60)]


class UploadRef(Strict):
    uploadId: str = Field(min_length=1, max_length=64)


class StartRequest(Strict):
    """A game starts from an upload (the skill is picked from it) or straight from a skill on the child's practice list."""
    uploadId: str | None = Field(default=None, min_length=1, max_length=64)
    subskillId: str | None = Field(default=None, min_length=1, max_length=64)
    idempotencyKey: str = Field(min_length=8, max_length=64, pattern=r'^[A-Za-z0-9_-]+$')

    @model_validator(mode='after')
    def one_source(self):
        if (self.uploadId is None) == (self.subskillId is None):
            raise ValueError('Give an upload or a skill, not both.')
        return self


class NextRequest(Strict):
    """Pick for the active child; a browser never supplies the child or skill."""
    idempotencyKey: str = Field(min_length=8, max_length=64, pattern=r'^[A-Za-z0-9_-]+$')


class StarterRequest(UploadRef):
    """Start the server-selected welcome game for one owned, already read upload."""
    idempotencyKey: str = Field(min_length=8, max_length=64, pattern=r'^[A-Za-z0-9_-]+$')


class RoundResult(Strict):
    id: str = Field(max_length=40)
    phase: Literal['guided', 'solo']
    attempts: int = Field(ge=0, le=500)
    hints: int = Field(ge=0, le=500)
    solved: bool
    firstTry: bool | None
    mistakes: list[Tag] = Field(max_length=6)


class SoloResult(Strict):
    solved: bool
    firstTry: bool
    attempts: int = Field(ge=0, le=500)
    mistakes: list[Tag] = Field(max_length=6)


class GameResult(Strict):
    rounds: list[RoundResult] = Field(max_length=8)
    solo: SoloResult | None
    ms: int = Field(ge=0, le=86_400_000)


class GameCard(Strict):
    id: str
    title: str
    premise: str
    emoji: str


class GameSkill(Strict):
    id: str
    name: str
    subject: Literal['math', 'ela'] | None


class GameRunResponse(Strict):
    """The same public run projection returned by start and resume."""
    id: str
    status: Literal['in_progress', 'completed']
    uploadId: str | None
    game: GameCard
    targetSkill: GameSkill
    messageToken: str
    kitVersion: str
    result: GameResult | None


class NoNextGame(Strict):
    ready: Literal[False] = False


NextResponse = GameRunResponse | NoNextGame


class FinishRequest(Strict):
    token: str = Field(min_length=16, max_length=64)
    result: GameResult


class DecisionRequest(Strict):
    decision: Literal['approve', 'retire']
    note: str = Field(default='', max_length=300)
