"""Test only (branch bench/lesson-review, never merged): rebuild the lesson for one stored lesson job twice, with the
code on this branch, and record what the second reader said at every step. Everything about the page is encrypted to a
public key (SIDEKICK_BENCH_KEY) before it is printed; only ids, counts and timings are printed in the clear.

    python -m backend.lessons.bench_review
"""
import asyncio, base64, json, os, time

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

JOB = os.getenv('SIDEKICK_BENCH_JOB', 'ba2ecfeb')
RUNS = int(os.getenv('SIDEKICK_BENCH_RUNS', '2'))


def sealed(value):
    public = serialization.load_pem_public_key(base64.b64decode(os.environ['SIDEKICK_BENCH_KEY']))
    key, nonce = AESGCM.generate_key(bit_length=256), os.urandom(12)
    body = AESGCM(key).encrypt(nonce, json.dumps(value, ensure_ascii=False).encode(), None)
    wrapped = public.encrypt(key, padding.OAEP(mgf=padding.MGF1(hashes.SHA256()), algorithm=hashes.SHA256(), label=None))
    return base64.b64encode(json.dumps({'k': base64.b64encode(wrapped).decode(), 'n': base64.b64encode(nonce).decode(), 'b': base64.b64encode(body).decode()}).encode()).decode()


def say(tag, value):
    text = sealed(value)
    parts = [text[i:i + 3000] for i in range(0, len(text), 3000)]
    for i, part in enumerate(parts):
        print(f'BENCHENC {tag} {i + 1}/{len(parts)} {part}', flush=True)


class Watch:
    """The real lesson model, with every write, repair and review written down."""
    def __init__(self, real):
        self.real, self.model, self.events, self.t0 = real, real.model, [], time.monotonic()

    def __getattr__(self, name):
        return getattr(self.real, name)

    def _at(self):
        return round(time.monotonic() - self.t0)

    async def write(self, brief, kit_md):
        self.events.append({'at': self._at(), 'write': True, 'last_try_problems': brief.get('last_try_problems')})
        return await self.real.write(brief, kit_md)

    async def repair(self, brief, kit_md, script, problems, stage='checks'):
        self.events.append({'at': self._at(), 'repair': stage, 'problems': list(problems)})
        return await self.real.repair(brief, kit_md, script, problems, stage)

    async def review(self, brief, script, images=None):
        verdict = await self.real.review(brief, script, images)
        self.events.append({'at': self._at(), 'review': verdict.model_dump(), 'script_parts': [p.get('name') for p in (script or {}).get('parts', [])]})
        return verdict


def lines(lesson):
    """What the lesson says and asks, part by part."""
    clips = lesson.get('clips') or {}
    out = []
    for part in lesson.get('parts', []):
        said, asked = [], []
        for step in part.get('steps', []):
            for ref in step.get('say') if isinstance(step.get('say'), list) else ([step['say']] if step.get('say') else []):
                clip = clips.get(ref) if isinstance(ref, str) else None
                said += [s.get('t') for s in (clip or {}).get('s', [])] if clip else ([ref.get('t')] if isinstance(ref, dict) else [ref])
            if step.get('turn'):
                t = step['turn']; asked.append({'ask': t.get('ask'), 'type': t.get('type'), 'right': t.get('right'), 'options': [o.get('t') for o in t.get('options') or []]})
        out.append({'name': part.get('name'), 'said': said, 'turns': asked})
    return out


async def main():
    from backend.accounts.database import Database
    from . import build, findings, voice
    from .config import LessonSettings
    from .writer import ModelLessonAdapter
    settings = LessonSettings.from_env()
    db = Database(os.environ['DATABASE_URL'])
    with db.transaction() as conn:
        job = conn.execute('SELECT * FROM lesson_jobs WHERE id LIKE ?', (JOB + '%',)).fetchone()
        if not job:   # ids, statuses and times only
            for row in conn.execute('SELECT id,status,created_at,updated_at FROM lesson_jobs ORDER BY created_at DESC LIMIT 6').fetchall():
                print(f'BENCH recent job={str(row["id"])[:8]} status={row["status"]} created={row["created_at"]} updated={row["updated_at"]}', flush=True)
            last = conn.execute('SELECT MAX(created_at) AS t, COUNT(*) AS n FROM homework_uploads').fetchone()
            print(f'BENCH uploads={last["n"]} newest={last["t"]}', flush=True)
        found = findings.page_findings(conn, job['kid_id'], job['upload_id'], settings.subjects) if job else None
    print(f'BENCH job={JOB} found={bool(job)} items={len((found or {}).get("items", []))}', flush=True)
    if not found:
        return
    for run in range(1, RUNS + 1):
        adapter = Watch(ModelLessonAdapter(settings))
        started = time.monotonic()
        result = await build.build_lesson(found, adapter, voice.SilentVoice(), review=True, lesson_id=f'bench{run}', new_pieces=True)
        seconds = round(time.monotonic() - started)
        print(f'BENCH run={run} outcome={result.outcome} stages={",".join(h["stage"] for h in result.history) or "-"} model_calls={result.model_calls} robot_runs={result.robot_runs} seconds={seconds}', flush=True)
        say(f'run{run}', {'outcome': result.outcome, 'seconds': seconds, 'brief': {k: (result.brief or {}).get(k) for k in ('skill', 'item', 'slip', 'pieces', 'new_piece')},
                          'history': result.history, 'events': adapter.events, 'review': result.review, 'lesson': lines(result.lesson) if result.lesson else None,
                          'facts': (result.lesson or {}).get('facts'), 'trick': (result.lesson or {}).get('trick'), 'new_piece': result.new_piece})
    print('BENCH done', flush=True)


if __name__ == '__main__':
    asyncio.run(main())
