"""What families read as the name of a skill."""
import json
import re

from backend.gap.catalog import DEFAULT_CATALOG
from backend.gap.names import SHOWN, shown


def test_no_skill_of_a_younger_child_is_shown_as_a_formula():
    rows = {row['subskill_id']: row for row in json.loads(DEFAULT_CATALOG.read_text())}
    assert set(SHOWN) <= set(rows)
    letters = re.compile(r'\b[a-z] ?[/×x=+] ?[a-z0-9]\b|\b[0-9]/[a-z]\b')
    math = [(key, row['subskill']) for key, row in rows.items() if row['subject'] == 'Math' and str(row['grade']) in 'K12345']
    assert [shown(*item) for item in math if letters.search(shown(*item))] == []
