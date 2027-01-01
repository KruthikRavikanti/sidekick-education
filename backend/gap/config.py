"""One versioned source for homework observations and mapping confidence."""
import json
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo


@dataclass(frozen=True)
class LearningConfig:
    timezone: str = 'America/New_York'
    # Wrong answers on one page, or in one finished set of practice puzzles, that mark a skill as needing support.
    # A single one only does when the page or set before it had one too.
    misses_for_support: int = 2
    # The part of a page's answers on a skill that has to be wrong before a miss is more than a slip.
    support_share: float = .2
    # The part of a set's puzzles on a skill that a child says they haven't learned yet before it reads "new to them".
    new_share: float = .33
    # Right answers since the latest miss that show a skill on track. One alone is not enough to say.
    correct_for_on_track: int = 2
    # Right answers, with no miss between them, that make a day count toward closing a gap.
    correct_to_close_gap: int = 2
    # With no gap open: different days on which a game on the skill was done well without hints.
    strong_plays_for_on_track: int = 2
    # A gap closes only after the skill is shown on this many different days after the work that marked it,
    # by a game done well without hints or by enough right answers.
    success_days_to_close_gap: int = 2
    # When a skill needs support, how many steps back the earlier skills it builds on are checked and practiced first.
    levels_back: int = 2
    mapping_confidence: float = .6

    def date(self, timestamp: float) -> str:
        return datetime.fromtimestamp(timestamp, ZoneInfo(self.timezone)).date().isoformat()


CONFIG = LearningConfig(**json.loads(Path(__file__).with_name('config.json').read_text()))
