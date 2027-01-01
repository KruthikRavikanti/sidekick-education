"""Public request contracts. Child responses are deliberately constructed without keys."""
from typing import Literal, Any
from pydantic import BaseModel, ConfigDict, Field
from backend.accounts.models import KidView


class Input(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)


class SkillName(Input):
    id: str
    name: str


class SkillPractice(Input):
    testId: str
    at: float
    right: int
    asked: int
    notLearned: int = 0


class SkillLesson(Input):
    id: str
    title: str
    watchedAt: float | None = None


class ParentSkill(Input):
    id: str
    subskillId: str
    name: str
    subject: Literal['math', 'ela']
    commonCoreCode: str
    status: Literal['unassessed', 'on_track', 'needs_support', 'check_again', 'new_to_them']
    # The part of the grade this skill sits in, in a parent's words ("Fractions").
    area: str = ''
    # Where the status comes from: 'work' (uploaded work), 'play' (games done well without hints), or 'mixed' (both).
    basis: Literal['work', 'play', 'mixed'] | None = None
    # True when earlier work showed a gap and newer work or play has closed it.
    closedGap: bool = False
    # Days with a game on this skill done well without hints, since the latest miss that counted.
    strongPlays: int = 0
    # Different days, since the work that marked a gap, that showed the skill (games done well or right work),
    # and how many it takes to close a gap.
    shownDays: int = 0
    shownDaysNeeded: int = 2
    # Every answer that counted on this skill so far, so a parent is never told "missed one" about many.
    missed: int = 0
    gotRight: int = 0
    # When it was last shown right, in work, practice or a game done well.
    lastShownAt: float | None = None
    parentExplanation: str | None = None
    observedPattern: str | None = None
    homeTip: str | None = None
    # The earlier skill the child works on before this one, because this one builds on it. And, when a game marked this skill, the
    # later skill it was a check for.
    workingOnFirst: SkillName | None = None
    checkedFor: SkillName | None = None
    # Finished practice puzzles that asked about this skill, newest first, and the one the newest miss came from.
    practiceTests: list[SkillPractice] = Field(default_factory=list)
    practiceNoticed: SkillPractice | None = None
    # Lessons made for the child on this skill, newest first.
    lessons: list[SkillLesson] = Field(default_factory=list)
    evidence: list[dict[str, Any]] = Field(default_factory=list)


class ParentAnalytics(Input):
    problemsAttempted: int
    problemsCorrect: int
    problemsUngraded: int


class ParentDashboardView(Input):
    profile: KidView
    skills: list[ParentSkill]
    analytics: ParentAnalytics
