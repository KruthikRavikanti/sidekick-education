"""Runs the lesson robot (scripts/lesson-robot.mjs) against one lesson page and returns its report.

The robot plays the page a child would get, in a real headless browser, under the same policy the app
serves it with: once answering every turn the right way, once taking a slip first, once missing every turn until
the lesson shows the answer, and once the right way on a small upright phone. It only does what a child would: it
presses what is on the screen and never undoes what the lesson put on the board. A lesson passes only when every run
reaches the end with no error, no network request, nothing cut off or covered, and nothing too small to read.
"""
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

from backend.games.robot import ONE_BROWSER, RobotUnavailable

from .frame import ROOT, build_document, content_security_policy, kit_bundle

ROBOT_SCRIPT = ROOT / 'scripts' / 'lesson-robot.mjs'
ROBOT_TIMEOUT_SECONDS = 240


def available():
    return bool(shutil.which('node')) and ROBOT_SCRIPT.exists()


def play(html, nonce, *, shots_dir=None, timeout=ROBOT_TIMEOUT_SECONDS, modes=None):
    """Play one built page. Returns the report dict; raises RobotUnavailable when the robot cannot run at all.
    `modes` keeps to some of the play-throughs (right, slip, help, phone); a new lesson always gets all of them."""
    node = shutil.which('node')
    if not node or not ROBOT_SCRIPT.exists():
        raise RobotUnavailable('Node.js and scripts/lesson-robot.mjs are required to check a lesson.')
    # frame-ancestors only matters when embedded; the robot loads the page as a top-level page.
    policy = content_security_policy(nonce).replace("; frame-ancestors 'self'", '')
    with tempfile.TemporaryDirectory(prefix='sidekick-lesson-') as work:
        page = Path(work) / 'lesson.html'
        page.write_text(html, encoding='utf-8')
        command = [node, str(ROBOT_SCRIPT), '--file', str(page), '--csp', policy]
        if modes:
            command += ['--modes', ','.join(modes)]
        if shots_dir:
            Path(shots_dir).mkdir(parents=True, exist_ok=True)
            command += ['--out', str(shots_dir)]
        env = {key: value for key, value in os.environ.items() if key in {'PATH', 'HOME', 'NODE_PATH', 'PLAYWRIGHT_BROWSERS_PATH', 'LANG', 'TMPDIR'}}
        env.setdefault('NODE_PATH', str(ROOT / 'node_modules'))
        try:
            with ONE_BROWSER:
                done = subprocess.run(command, cwd=str(ROOT), env=env, capture_output=True, text=True, timeout=timeout)
        except subprocess.TimeoutExpired:
            # The robot gives each play-through its own limit and reports a lesson that never ends itself.
            # Reaching this limit means the robot or its browser hung, which says nothing about the lesson.
            raise RobotUnavailable(f'The robot did not finish in {timeout} seconds.') from None
    if done.returncode != 0:
        raise RobotUnavailable((done.stderr or 'The robot exited without a report.').strip()[-400:])
    try:
        report = json.loads(done.stdout.strip().splitlines()[-1])
    except (ValueError, IndexError) as exc:
        raise RobotUnavailable('The robot did not return a readable report.') from exc
    if not isinstance(report, dict) or not isinstance(report.get('checks'), list) or not isinstance(report.get('passed'), bool):
        raise RobotUnavailable('The robot report has the wrong shape.')
    report['passed'] = bool(report['passed'] and report['checks'] and all(item.get('ok') is True for item in report['checks']))
    return report


def run_robot(lesson, bundle_js=None, *, shots_dir=None, timeout=ROBOT_TIMEOUT_SECONDS):
    """Build the page for a checked lesson (no sound: the robot plays fast and silent) and play it."""
    html, nonce = build_document(lesson, bundle_js or kit_bundle(lesson), next_label='Play the game')
    return play(html, nonce, shots_dir=shots_dir, timeout=timeout)


def failures(report):
    """What the writer is told when the robot stops a lesson: plain lines, the most useful first."""
    out = [f"{item['name']}: {item.get('detail') or 'failed'}" for item in report.get('checks', []) if not item.get('ok')]
    return out or ['robot: the lesson did not pass, and the robot gave no reason']
