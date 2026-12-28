# Tagging a game world

Sidekick is a learning app. A child uploads homework, and within seconds the app must find a game world that fits and fill it with fresh numbers. Your tags are how it finds one.
Tag what is TRUE in the game, not what sounds nice. Ask yourself: "If a teacher typed this word, would they be glad to get this world?"

For every world on your list: read `/home/claude/tags/facts/<world>.txt` (its opening comment, its games, their rounds). If something is unclear, open the source
`/home/claude/kruthikravikanti/wt-m8/backend/games/kit/shells/<world>.js` (read only, never change it) or a picture `/home/claude/kruthikravikanti/wt-check/tools/m8/out/thumbs/<game>.jpg`.
Then write `/home/claude/tags/out/<world>.json`. The words for actions, models, topics, numbers, places, moods and tone come ONLY from
`/home/claude/kruthikravikanti/wt-m8/backend/games/kit/shells/vocab.json` (the meanings are there). Example:

{
  "name": "Goo Run",
  "oneLine": "A crowd of slimes runs through × and + gates to a bus with exactly enough seats.",
  "actions": ["steer", "find"],
  "models": ["equal-groups", "equation"],
  "topics": ["word-problems", "multiplication", "addition", "subtraction", "division"],
  "numbers": ["to-100"],
  "places": ["sky", "roads-vehicles"],
  "moods": ["silly", "fast"],
  "tone": "playful",
  "heroes": ["slimes", "a turtle who drives the bus"],
  "things": ["gate", "bus", "road", "seat"],
  "shows": "Times makes whole packs of the same size, plus adds only a few.",
  "bestFor": "choosing the operation in two-step stories",
  "notFor": "answers over 50, fractions, decimals",
  "swap": { "numbers": true, "story": true, "theme": true },
  "kinds": { "only": { "does": "Pick one gate for every step of a story, then see if everybody has a seat.", "keys": ["start", "gates", "tags", "trap"], "actions": ["steer"], "models": ["equal-groups"], "topics": ["word-problems"], "numbers": ["to-100"] } }
}

Rules
- `actions` 1 to 4, the main one first: what the child's hands DO. `models` 1 to 4: how the math is SEEN. `topics` 1 to 6. `numbers` 1 to 4: what can be put INTO the rounds. `places` 1 to 3, `moods` 1 or 2.
- `tone` is "sleek" when the world is made for grades 6 to 8 with the sleek look (the source says `sleek:`), else "playful".
- `heroes` 1 to 4 and `things` 2 to 8: short plain words, singular where you can. `things` are drawn parts another game could borrow.
- `oneLine` and `shows` at most 22 words, `bestFor` and `notFor` at most 14 words. `notFor` states the real limits from the opening comment (largest number, only whole numbers, at most 4 rows ...).
- `swap`: `numbers` false only when the rounds hold no numbers that can be changed; `story` true when a round takes its own `ask`; `theme` true when a game key changes the look (sky, place, toys, picks ...).
- `kinds`: one entry for EVERY sort of round the world can play, named exactly like the value of the round key that chooses it (`kind: 'ride'` gives "ride"; in a world where the key itself chooses, like `today: 'Monday'`, the key: "today").
  A world with one sort of round has just "only". `keys` are the round keys a writer must fill for that kind. List all kinds from the opening comment, also those no game uses yet.
- Plain warm English, no em dashes, none of these words: gap, behind (except for a place), wrong, incorrect, fail, dumb, stupid.
- When your list is done, run `python3 /home/claude/tags/check.py <your list file>` and mend everything it names. Then stop and report in 5 lines or fewer: how many done, and any world whose tags you doubt.
