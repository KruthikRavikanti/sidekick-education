# Synthetic extraction fixtures

These are original synthetic worksheets, not real student records. The PNG files live in the internal `fixtures/pages/` folder and are not served by the public site. The expected JSON is hand-authored ground truth for fixture mode and tests; it is not evidence of live vision accuracy.

- `math.json` matches `fixtures/pages/math-worksheet.png`. Problem 1 preserves the incorrect answer `2/5` and the steps `1 + 1 = 2`, `2 + 3 = 5`, and `1/2 + 1/3 = 2/5` exactly. Problem 2 is blank. Problem 3 has a partially readable `3/` step and an unreadable final answer, so it is unclear. Problem 4(a) references a recipe table and has choice B circled.
- `ela.json` matches `fixtures/pages/ela-worksheet.png`. Problem 1 preserves the incorrect response `The story happens in winter.` even though the passage says spring. Problem 2 is blank. Problem 3 has partly obscured question text and response text; it preserves `because she`, marks both affected fields uncertain, and leaves the final answer null. Problem 4(a) references the passage and has choice B circled.
- `game-math.json` and `game-ela.json` match `fixtures/pages/game-math-work.png` and `fixtures/pages/game-ela-work.png`. Each page has one answered question with an incorrect response (`4` unit-fraction pieces, or `mouses`). Browser tests upload these pages, finish the reading with an explicit synthetic skill decision (`3.NF.A.1-2` and `L.3.1-2`), and follow the page to the game for that skill.

Each full worksheet (`math`, `ela`) has four problems in page order, including a subpart. A blank response has null answer fields with `uncertain: false`; an unreadable response has `status: "unclear"` and uncertainty on the affected fields.

`manifest.json` maps the SHA-256 digest of each exact PNG file to its fixture name. Explicit fixture mode accepts these known files only. Regenerating an image also regenerates the manifest.

To regenerate, install Pillow in a Python environment and run `python scripts/generate_fixtures.py` from the repository root. Font rendering can vary across operating systems; the manifest always matches the generated images.

Regenerate the two one-question pages with `backend/.venv/bin/python scripts/generate_game_fixtures.py`.
