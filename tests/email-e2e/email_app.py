"""Synthetic account email delivery, available only on an isolated browser-test database."""
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'e2e'))
# This import validates APP_ENV, the disposable database path, and private upload path.
from browser_app import app
from backend.accounts import SecurityContext
from backend.accounts.api import PUBLIC
from backend.accounts.security import AccountError
from fastapi import Request


class Clock:
    offset = 0
    def now(self):
        return time.time() + self.offset


security = SecurityContext.from_env()
security.clock = Clock()
app.state.security = security
messages = []


def record_email(recipient, subject, body):
    if not recipient.endswith('@example.com'):
        raise RuntimeError('Browser email fixtures accept synthetic addresses only.')
    messages.append({'recipient':recipient, 'subject':subject, 'body':body})


app.state.account_email_sender = record_email
PUBLIC.update({'/api/test/email', '/api/test/clock'})


def require_fixture(request):
    if request.headers.get('x-sidekick-email-test') != 'synthetic-email-fixture':
        raise AccountError('not_found', 'Not found.', 404)


@app.get('/api/test/email')
def latest_email(request: Request, email: str):
    require_fixture(request)
    return next((row for row in reversed(messages) if row['recipient'] == email), {})


@app.post('/api/test/clock')
def advance_clock(request: Request):
    require_fixture(request)
    security.clock.offset += 3601
    return {'ok':True}
