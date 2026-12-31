"""Conservative exact math checking. Unsupported work never becomes a wrong answer."""
import re
from fractions import Fraction
from typing import Any

from .homework_models import GradeDecision



def ungraded(reason: str) -> GradeDecision:
    return GradeDecision(correctness="ungraded", source="none", confidence=0.0, explanation=reason)


def rational(value: Any) -> Fraction | None:
    """Parse exact scalars and the same safe fraction-aware grammar as practice."""
    if not isinstance(value,(str,int,float)) or isinstance(value,bool):
        return None
    from .items import _arithmetic, exact_fraction
    scalar=exact_fraction(value)
    if scalar is not None:
        return scalar
    text=str(value).strip().replace(",","")
    if len(text)>120:
        return None
    result=_arithmetic(text)
    if result is None or abs(result.numerator)>10**15 or result.denominator>10**12:
        return None
    return result


# A whole number, a space, then a proper fraction: 4 2/9.
MIXED_NUMBER = re.compile(r"(?<![\d./])(\d+)\s+(\d+)\s*/\s*(\d+)(?![\d./])")


def _mixed_as_sums(text: str) -> str:
    """Write each mixed number as a sum in parentheses, 4 2/9 as (4+2/9). Only a proper fraction after a whole counts."""
    def whole_and_part(match):
        whole, numerator, denominator = match.groups()
        if int(denominator) == 0 or int(numerator) >= int(denominator):
            return match.group(0)
        return f"({whole}+{numerator}/{denominator})"
    return MIXED_NUMBER.sub(whole_and_part, text)


def _question_candidates(text: str) -> list[str]:
    """The question as printed, then the arithmetic at its end when directions come first, as in
    "Evaluate. Show your thinking below.\n3/10 + 4/5 =". Each candidate must still match the whole safe grammar."""
    candidates = [text]
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    if len(lines) > 1:
        candidates.append(lines[-1])
    tail = re.split(r"(?<=[.:])\s+(?=[\d(])", text.strip())
    if len(tail) > 1:
        candidates.append(tail[-1])
    return list(dict.fromkeys(candidates))


def _solved_from(question: str) -> tuple[Fraction, str] | None:
    """The exact answer and the printed text it was worked out from."""
    for candidate in _question_candidates(question):
        answer = _solve_question(_mixed_as_sums(candidate))
        if answer is not None:
            return answer, candidate
    return None


def extract_math_answer(question: str) -> Fraction | None:
    """Use the same explicit safe grammar as practice-item content verification."""
    solved = _solved_from(question)
    return solved[0] if solved else None


# One number with nothing to work out, such as "3/4 = ___" or "1 3/4 =": the task is to write it another way.
LONE_NUMBER = re.compile(r"\s*(?:\d+[.)]\s+)?(?:(?:What is|Calculate|Compute|Evaluate|Solve)\s+)?-?\d+(?:\.\d+)?(?:\s*/\s*\d+|\s+\d+\s*/\s*\d+)?\s*(?:=\s*(?:\?|_+|□|\[\s*\])?)?\s*[?.]?\s*", re.I)


def _solve_question(question: str) -> Fraction | None:
    from .items import solve_numeric_question
    text=question.strip()
    text=re.sub(r"^\s*(?:\d+[.)]|\([a-z]\))\s+","",text)
    text=re.sub(r"(?<=\d)\s*x\s*(?=\d)"," × ",text)
    text=re.sub(r"=\s*(?:_+|□|\[\s*\])?\s*$","= ?",text)
    # Explicit unit-fraction questions from the catalog. This small grammar
    # establishes the answer independently instead of trusting a model key.
    pieces = re.fullmatch(r"How many 1/(\d{1,2}) pieces make (\d{1,2})/(\d{1,2})\??", text, re.I)
    if pieces:
        unit_denominator, numerator, denominator = map(int, pieces.groups())
        if 2 <= unit_denominator <= 12 and 0 <= numerator <= denominator <= 12:
            count = Fraction(numerator * unit_denominator, denominator)
            return count if count.denominator == 1 else None
        return None
    copies = re.fullmatch(r"(?:(\d{1,2}) copies of 1/(\d{1,2}) is what fraction|What fraction is (\d{1,2}) copies of 1/(\d{1,2}))\??", text, re.I)
    if copies:
        numerator, denominator = map(int, copies.groups()[:2] if copies.group(1) is not None else copies.groups()[2:])
        return Fraction(numerator, denominator) if 2 <= denominator <= 12 and 0 <= numerator <= denominator else None
    solved=solve_numeric_question(text)
    return solved[0] if solved and len(solved) == 1 else None


def undashed(answer: str) -> str:
    """An answer with a mixed number written with a dash, "1-1/2", as 1 1/2. Only for answers: in a question the dash takes away."""
    found = re.fullmatch(r"(\s*-?\d+)-(\d+)/(\d+)(?![\d./])(.*)", answer, re.S)
    return f"{found[1]} {found[2]}/{found[3]}{found[4]}" if found and int(found[2]) < int(found[3]) else answer


def split_quantity(value: str) -> tuple[Fraction | None, str | None]:
    value = undashed(value)
    match = re.fullmatch(r"\s*([\d.\s+*/()\-−×÷]+?)\s*([A-Za-z°²³%]+)?\s*", value)
    if not match:
        return None, None
    return rational(match.group(1)), match.group(2).lower() if match.group(2) else None


def equivalent(a: str, b: str) -> bool:
    av, au = split_quantity(a)
    bv, bu = split_quantity(b)
    if av is not None and bv is not None:
        return av == bv and au == bu
    return a.strip().casefold() == b.strip().casefold()


def representation_valid(value: str, representation: str) -> bool:
    raw = value.strip()
    if representation == "fraction":
        return bool(re.fullmatch(r"-?\d+\s*/\s*\d+", raw))
    if representation == "simplest_fraction":
        fraction = rational(raw)
        if fraction is None:
            return False
        compact = raw.replace(" ", "")
        if fraction.denominator == 1:   # 8/4 in simplest form is 2
            return compact in (str(fraction.numerator), f"{fraction.numerator}/1")
        return compact == f"{fraction.numerator}/{fraction.denominator}"
    if representation in ("fraction_or_mixed", "simplest_or_mixed"):
        # "Express as a fraction or mixed number": 11/10, 1 1/10 and a whole number all qualify.
        if not re.fullmatch(r"-?\d+(?:\s+\d+\s*/\s*\d+|\s*/\s*\d+)?", raw):
            return False
        if representation == "fraction_or_mixed":
            return True
        parts = re.findall(r"\d+", raw)
        if len(parts) == 3:   # a mixed number: proper and in lowest terms
            numerator, denominator = int(parts[1]), int(parts[2])
            return numerator < denominator and Fraction(numerator, denominator).numerator == numerator
        if len(parts) == 2:
            return Fraction(int(parts[0]), int(parts[1])).numerator == int(parts[0])
        return True
    if representation == "mixed":
        # "As a mixed number": a whole number and a proper fraction, or a whole number alone.
        mixed = re.fullmatch(r"-?\d+\s+(\d+)\s*/\s*(\d+)", raw)
        return bool(re.fullmatch(r"-?\d+", raw) or (mixed and int(mixed.group(1)) < int(mixed.group(2))))
    if representation == "decimal":
        return bool(re.fullmatch(r"-?\d+(?:\.\d+)?", raw))
    if representation == "integer":
        return bool(re.fullmatch(r"-?\d+", raw))
    return True


def grade_spec(spec: dict, response: Any) -> GradeDecision:
    kind = spec.get("kind")
    if response is None or response == "" or response == [] or response == {}:
        return ungraded("No identifiable final response was provided.")
    correct = None
    if kind == "number":
        expected = spec.get("expectedValues") or []
        if expected:
            values = response if isinstance(response, list) else [response]
            if len(values) != len(expected):
                return ungraded("The response does not contain all required values.")
            results = []
            for actual, field in zip(values, expected):
                target = field.get("exactFraction", field.get("value"))
                result = grade_spec({"kind": "number", "exactFraction": str(target), "unit": field.get("unit"), "representation": field.get("representation", spec.get("representation", "equivalent"))}, actual)
                if result.correctness == "ungraded":
                    return result
                results.append(result.correctness == "correct")
            correct = all(results)
        else:
            text = str(response.get("value", "")) if isinstance(response, dict) else str(response)
            text = undashed(text)
            actual, actual_unit = split_quantity(text)
            target = rational(spec.get("exactFraction"))
            if actual is None or target is None:
                return ungraded("This numeric response could not be checked safely.")
            required_unit = spec.get("unit")
            supplied_unit = response.get("unit", actual_unit) if isinstance(response, dict) else actual_unit
            if required_unit and not supplied_unit:
                return ungraded("The required unit is missing.")
            if supplied_unit and not required_unit:
                return ungraded("This response includes an unsupported unit.")
            correct = actual == target and (not required_unit or str(supplied_unit).casefold() == str(required_unit).casefold()) and representation_valid(text, spec.get("representation", "equivalent"))
    elif kind == "choice" and spec.get("correctOptionId"):
        if not isinstance(response, str):
            return ungraded("Choose one identifiable option.")
        correct = response == spec["correctOptionId"]
    elif kind == "ordering" and isinstance(response, list) and spec.get("expectedOrder"):
        if len(response) != len(spec["expectedOrder"]) or set(response) != set(spec["expectedOrder"]):
            return ungraded("The ordering response is incomplete.")
        correct = response == spec["expectedOrder"]
    elif kind == "matching" and isinstance(response, dict) and spec.get("expectedMatches"):
        if set(response) != set(spec["expectedMatches"]):
            return ungraded("The matching response is incomplete.")
        correct = response == spec["expectedMatches"]
    elif kind in {"graph", "number_line"} and isinstance(response, dict) and spec.get("expectedGraph"):
        expected = spec["expectedGraph"]
        # Only explicit points/value, never arbitrary visual interpretation.
        if set(expected) - {"points", "value"} or set(response) != set(expected):
            return ungraded("The graph response is not supported by this validator.")
        correct = response == expected
    elif kind == "short_text" and spec.get("acceptedText"):
        if not isinstance(response, str):
            return ungraded("A readable text response is required.")
        norm = lambda x: re.sub(r"\s+", " ", x.strip()).casefold().rstrip(".!?")
        correct = norm(response) in {norm(x) for x in spec["acceptedText"]}
    if correct is None:
        return ungraded("This response needs a supported rubric or adult review.")
    return GradeDecision(correctness="correct" if correct else "incorrect", source="deterministic", confidence=1.0, explanation="Checked against the exact required response and representation.")


def field_text(field: Any) -> str | None:
    return field.get("text") if isinstance(field, dict) else None


NUMBER_TOKEN = r"-?\d+(?:\.\d+)?(?:\s*/\s*\d+)?"


def _order_direction(text: str) -> bool | None:
    if re.search(r"\bleast\b\W*(?:to\W+)?greatest\b", text, re.I):
        return True
    if re.search(r"\bgreatest\b\W*(?:to\W+)?least\b", text, re.I):
        return False
    return None


def ordering_task(question: str, directions: str = "") -> tuple[list[Fraction], bool] | None:
    """A list of numbers to put in order, such as "13/12, 7/10, 5/8" under "Least ... Greatest".

    Returns (the numbers, True for least to greatest) or None. The direction comes from the question, or
    from the page directions when the question is only the list. A question that asks to explain the
    order, or one whose list has a mixed number or a repeated value, is left to a person.
    """
    if re.search(r"\b(?:explain|why|how|describe)\b", question, re.I):
        return None
    found = re.search(rf"(?<![\d/.])({NUMBER_TOKEN}(?:\s*,\s*{NUMBER_TOKEN}){{2,}})(?![\d/.])", question)
    if not found:
        return None
    ascending = _order_direction(question)
    if ascending is None and question.strip() == found.group(1).strip():
        ascending = _order_direction(directions)
    if ascending is None:
        return None
    if MIXED_NUMBER.search(found.group(1)):
        return None
    values = [rational(token.replace(" ", "")) for token in found.group(1).split(",")]
    if any(value is None for value in values) or len(set(values)) != len(values):
        return None
    return values, ascending


def grade_order(task: tuple[list[Fraction], bool], response: str) -> GradeDecision:
    values, ascending = task
    if MIXED_NUMBER.search(response):
        return ungraded("This ordered list needs adult review.")
    response = re.sub(r"\b(?:least|greatest|to|from)\b", " ", re.sub(r"\s*/\s*", "/", response), flags=re.I)
    tokens = [token for token in re.split(r"[\s,;<>]+", response.strip()) if token]
    answer = [rational(token) for token in tokens]
    if any(value is None for value in answer) or sorted(answer) != sorted(values):
        return ungraded("The ordered list does not use exactly the numbers given.")
    correct = answer == sorted(values, reverse=not ascending)
    return GradeDecision(correctness="correct" if correct else "incorrect", source="deterministic", confidence=1.0,
                         explanation="Checked the order of the listed numbers.")


def grade_homework(problem: dict, context: list[dict] | None = None) -> GradeDecision:
    work = problem.get("student_work", {})
    if work.get("status") != "answered":
        return ungraded("The response is blank." if work.get("status") == "blank" else "The response is unreadable or uncertain.")
    question = problem.get("question", {})
    if question.get("uncertain") or not field_text(question):
        return ungraded("The printed question is incomplete or uncertain.")
    answer = work.get("final_answer", {})
    selected = work.get("selected_choice", {})
    if any(field.get("uncertain") for field in [answer, selected]):
        return ungraded("The final response is uncertain.")
    # A readable sequence of steps without a final answer is incomplete.
    if not field_text(answer) and not field_text(selected):
        return ungraded("The work does not identify a completed final response.")
    if field_text(selected):
        choices = problem.get("answer_choices", [])
        matching = [choice for choice in choices if field_text(choice.get("label")) == field_text(selected)]
        if len(matching) != 1 or matching[0].get("text", {}).get("uncertain"):
            return ungraded("The selected option cannot be resolved safely.")
        value = field_text(matching[0].get("text"))
    else:
        value = field_text(answer)
    directions = [item for item in context or [] if item.get("id","").startswith("sidekick:worksheet-directions")]
    instructions=" ".join(field_text(item.get("content",{})) or "" for item in directions)
    unsure = any(item.get("content",{}).get("uncertain") for item in directions)
    order = ordering_task(field_text(question), "" if unsure else instructions)
    if order:
        return grade_order(order, value or "")
    solved = _solved_from(field_text(question))
    if solved is None:
        return ungraded("This question needs a supported rubric or adult review.")
    expected, printed = solved
    if unsure:
        return ungraded("The worksheet directions are uncertain.")
    source=field_text(question)+" "+instructions
    requirements=set()
    if re.search(r"\b(?:as (?:a )?decimals?|decimal (?:form|notation)|answers? (?:in|as) decimals?)\b",source,re.I):
        requirements.add("decimal")
    if re.search(r"\b(?:as (?:an? )?(?:improper )?fractions?|fraction (?:form|notation)|answers? (?:in|as) fractions?)\b",source,re.I):
        requirements.add("fraction")
    if re.search(r"\b(?:simplest(?: fraction)?(?: form)?|lowest terms|reduced fractions?)\b",source,re.I):
        requirements.discard("fraction")
        requirements.add("simplest_fraction")
    elif re.search(r"\bsimplif(?:y|ied)\b",source,re.I) and not requirements:
        requirements.add("simplest_or_mixed")
    if re.search(r"\b(?:as (?:an? )?integers?|integer (?:form|answers?))\b",source,re.I):
        requirements.add("integer")
    either = re.search(r"\bfractions?\s+or\s+(?:an?\s+)?mixed numbers?\b|\bmixed numbers?\s+or\s+(?:an?\s+)?(?:improper\s+)?fractions?\b",source,re.I)
    if either and requirements & {"fraction","simplest_fraction"}:
        # "As a fraction or mixed number": either form is right, 11/10 or 1 1/10.
        requirements = {"simplest_or_mixed" if "simplest_fraction" in requirements else "fraction_or_mixed"}
    elif re.search(r"\b(?:as|into)\s+(?:an?\s+)?mixed numbers?\b",source,re.I):
        requirements.add("mixed")
    # Directions can sit in the question itself ("Round to the nearest tenth. 2.35 + 1.12 ="), not only on the page.
    if len(requirements)>1 or re.search(r"\b(?:round|rounding|nearest|estimate|truncate|remainder)\b",source,re.I):
        return ungraded("These combined or rounding directions need a supported rubric.")
    if not requirements and LONE_NUMBER.fullmatch(printed):
        # Rewriting one number ("3/4 = ___") is checked only against a named form: otherwise copying it
        # would look right, and an equivalent fraction task has many right answers.
        return ungraded("Writing a number another way needs the form named in the directions.")
    return grade_spec({"kind":"number","exactFraction":str(expected),"representation":next(iter(requirements),"equivalent")},value)


def language_task_supported(problem,context):
    question=field_text(problem.get("question",{})) or ""
    if re.search(r"\b(?:write|compose|create)\s+(?:(?:your|a|an|the)\s+)?(?:own\s+)?(?:story|essay|paragraph|poem)\b|\b(?:draw|sing|read aloud|your best day)\b",question,re.I):
        return False
    has_context=bool(context.get("passages") or context.get("tables") or context.get("graphics")) if isinstance(context,dict) else any(item.get("content",{}).get("text") for item in context if not item.get("id","").startswith("sidekick:worksheet-directions"))
    refers=re.search(r"\b(?:character|author|central message|main idea|text evidence|find the sentence)\b|\b(?:the|this|that|a|an)\s+(?:passage|poem|article|story|text|paragraph)\b|\b(?:in|from|after|about)\s+(?:(?:the|this|that|a|an)\s+)?(?:passage|poem|article|story|text|paragraph)\b",question,re.I)
    embedded=bool(re.search(r'["“].+?["”]',question))
    return bool(not refers or has_context or embedded)
