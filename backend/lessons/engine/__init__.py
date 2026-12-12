"""The lesson engine: one board, a kit of pieces, lessons as data.

    kit/        shared helpers and one file per piece; `python -m backend.lessons kit` rebuilds its generated files
    player/     the page that plays any lesson (frame.template.html is the locked page a child is served)
    checks.py   what a lesson script must pass: facts re-worked, words, pieces, room on the board
    intake.py   one page's findings -> what to teach and a brief for the writer
    prompts/    the instructions the model steps are given
    lessons/    sixteen hand-written lesson scripts, used only as test cases

The product side (who builds a lesson, when, and how it is stored and served) is in backend/lessons.
New pieces are still written and checked in the lesson lab, outside this repo, and copied into kit/pieces.
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
REPO = ROOT.parents[2]
