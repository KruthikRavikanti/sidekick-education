"""Private homework decisions; transcription is always kept separately and verbatim."""
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, PrivateAttr


class Decision(BaseModel):
    model_config = ConfigDict(extra="forbid",strict=True)


class GradeDecision(Decision):
    correctness: Literal["correct", "incorrect", "ungraded"]
    source: Literal["deterministic", "model", "adult", "none"]
    confidence: float = Field(ge=0, le=1)
    explanation: str = Field(max_length=800)


class WorkCheck(Decision):
    """One problem worked out by the reader and compared with what the child wrote."""
    # The reader's own working and answer, written before it judges the child's. Order matters: the model writes
    # these fields first, so its verdict rests on an answer it has already worked out.
    working: str = Field(max_length=700)
    own_answer: str | None = Field(max_length=300)
    # False when several different answers would be right ("a number between 3 and 5", an estimate, an example).
    # Then the child's number is not held against the reader's own. True for checks saved before this was asked.
    one_answer: bool = True
    # The child's final answer as the reader sees it on the page. None for checks saved before this was asked.
    seen_answer: str | None = Field(default=None, max_length=300)
    # One mark for each written step, in the order the steps were read.
    step_marks: list[Literal["ok", "off", "unclear"]]
    verdict: Literal["correct", "incorrect", "cannot_tell"]
    # How far along a right path the child's work goes.
    reached: Literal["finished", "most", "some", "start", "none"]
    # The first place the work goes off, or what is missing, in one plain sentence. None when the answer is right.
    slip: str | None = Field(max_length=300)
    confidence: float = Field(ge=0, le=1)
    explanation: str = Field(max_length=500)


class ReviewedGrade(GradeDecision):
    """A verdict kept together with the reading of the child's work it came with, when there is one."""
    work: WorkCheck | None = None
    # How the verdict was reached, as a short label for the log (settle sets it). Never saved, never sent anywhere.
    _why: str = PrivateAttr("")


class MappingDecision(Decision):
    subskill_id: str | None
    confidence: float = Field(ge=0, le=1)
    explanation: str = Field(max_length=800)


class TopicDecision(Decision):
    """The subskills a whole worksheet practices, most central first. Ids come only from the supplied menu."""
    subskill_ids: list[str]
    explanation: str = Field(max_length=800)


class SignatureDecision(Decision):
    status: Literal["matched", "possible_slip", "other", "uncertain"]
    confidence: float = Field(ge=0, le=1)
    explanation: str = Field(max_length=800)


class VerificationDecision(Decision):
    verified: bool
    method: str
    explanation: str
    independent_answer: str | None
    model: str = ""
    prompt_version: str = "verify-v1"
    aligned_subskill: bool = False
    difficulty_match: bool = False


class TeacherMark(Decision):
    problem_id: str
    text: str | None
    uncertain: bool
    indicated_correctness: Literal["correct", "incorrect", "unknown"]


class TeacherMarks(Decision):
    marks: list[TeacherMark]


class SolverDecision(Decision):
    answer: str | None
    supported: bool
    context_grounded: bool
    aligned_subskill: bool = False
    difficulty_match: bool = False
    confidence: float = Field(ge=0, le=1)
    explanation: str


class GeneratedOption(Decision):
    id: str
    text: str


class GeneratedContext(Decision):
    passage: str | None
    table: str | None
    graphic_description: str | None


class GeneratedItem(Decision):
    question: str
    answer: str
    answer_type: Literal["number", "choice", "short_text", "adult"]
    options: list[GeneratedOption]
    context: GeneratedContext
    rubric: str | None
    unit: str | None
    representation: Literal["equivalent", "fraction", "decimal", "simplest_fraction", "integer"]
    adult_required: bool


class GeneratedItems(Decision):
    items: list[GeneratedItem]
