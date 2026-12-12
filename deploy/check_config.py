#!/usr/bin/env python3
"""Validate deployment settings without loading application code or printing secrets."""
import argparse
from pathlib import Path
import shlex
import sys
from urllib.parse import urlsplit

DOMAINS = {'production': 'www.sidekickedu.com', 'staging': 'staging.sidekickedu.com'}


def read_env(path):
    values = {}
    for number, line in enumerate(path.read_text().splitlines(), 1):
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        if line.startswith('export '):
            line = line[7:]
        key, separator, value = line.partition('=')
        if not separator or not key.strip().replace('_', '').isalnum():
            raise ValueError(f'Invalid setting on line {number}.')
        key = key.strip()
        if key in values:
            raise ValueError(f'{key} appears more than once.')
        words = shlex.split(value, comments=True, posix=True)
        if len(words) > 1:
            raise ValueError(f'{key} must quote whitespace.')
        values[key] = words[0] if words else ''
    return values


def validate(values, environment, allow_unconfigured=False):
    domain = DOMAINS[environment]
    origin = 'https://' + domain
    errors = []
    required = {
        'DEPLOYMENT_ENV': environment,
        'SITE_DOMAIN': domain,
        'APP_ENV': 'production',
        'APP_PUBLIC_URL': origin,
        'FRONTEND_ORIGIN': origin,
        'TRUSTED_ORIGINS': origin,
        'GOOGLE_REDIRECT_URI': origin + '/api/auth/google/callback',
        'COOKIE_SECURE': 'true',
        'PASSWORD_POLICY': 'strict',
        'REQUIRE_EMAIL_VERIFICATION': 'true',
        'SIDEKICK_PROCESSING_MODE': 'worker',
        'SIDEKICK_FIXTURE_MODE': 'false',
        'SIDEKICK_GAMES_REQUIRE_APPROVAL': 'true',
        'SIDEKICK_GAMES_NEW_EVERY_UPLOAD': 'false',
        'SIDEKICK_GAMES_PLAYGROUND': 'false',
        'DATABASE_URL': 'sqlite:////var/lib/sidekick/sidekick.db',
        'SIDEKICK_PRIVATE_UPLOAD_DIR': '/var/lib/sidekick/uploads',
        'BACKEND_URL': 'http://api:8000',
    }
    for name, expected in required.items():
        if values.get(name) != expected:
            errors.append(f'{name} must match the {environment} deployment template.')
    if values.get('COMPOSE_PROJECT_NAME') not in (None, '', 'sidekick-' + environment):
        errors.append('COMPOSE_PROJECT_NAME must not share another environment’s project.')
    if values.get('BACKEND_IMAGE_TARGET', 'runtime') not in {'runtime', 'robot'}:
        errors.append('BACKEND_IMAGE_TARGET must be runtime or robot.')
    if values.get('SIDEKICK_GAMES_AUTOGENERATE', 'false') == 'true' and values.get('BACKEND_IMAGE_TARGET') != 'robot':
        errors.append('Automatic game generation requires BACKEND_IMAGE_TARGET=robot.')
    if values.get('SIDEKICK_LESSONS_AUTOBUILD', 'false') == 'true' and values.get('BACKEND_IMAGE_TARGET') != 'robot':
        errors.append('Building guided lessons requires BACKEND_IMAGE_TARGET=robot.')
    if values.get('SIDEKICK_LESSONS_ENABLED', 'false') == 'true' and values.get('SIDEKICK_LESSONS_REVIEW', 'true') != 'true':
        errors.append('SIDEKICK_LESSONS_REVIEW must stay true while lessons are shown to families.')
    if values.get('SIDEKICK_LESSONS_SMOKE', 'false') not in {'', '0', 'false', 'no', 'off'}:
        errors.append('SIDEKICK_LESSONS_SMOKE spends model calls on every start. Switch it off once the check has run.')
    if values.get('SMTP_SECURITY') not in {'starttls', 'ssl'}:
        errors.append('SMTP_SECURITY must use starttls or ssl.')
    if values.get('PASSWORD_SIGNUP_ENABLED') not in {'true', 'false'}:
        errors.append('PASSWORD_SIGNUP_ENABLED must explicitly be true or false.')
    for name in ('SIDEKICK_UPLOADS_PER_DAY', 'SIDEKICK_MODEL_CALLS_PER_DAY',
                 'SIDEKICK_GAME_BUILDS_PER_DAY', 'SIDEKICK_STORAGE_MB_PER_FAMILY',
                 'SIDEKICK_PENDING_UPLOADS_PER_FAMILY'):
        try:
            if int(values.get(name, '0')) < 1:
                raise ValueError
        except ValueError:
            errors.append(f'{name} must set a positive hosted-use limit.')
    # The model provider. Claude answers when ANTHROPIC_API_KEY is set (or SIDEKICK_MODEL_PROVIDER says so); otherwise
    # the OpenAI-compatible VISION_* settings do. See backend/provider.py.
    asked = values.get('SIDEKICK_MODEL_PROVIDER', '').casefold()
    if asked not in {'', 'claude', 'anthropic', 'openai'}:
        errors.append('SIDEKICK_MODEL_PROVIDER must be claude, openai or empty.')
    for name in ('CLAUDE_EFFORT', 'CLAUDE_WRITING_EFFORT'):
        if values.get(name, '').casefold() not in {'', 'low', 'medium', 'high', 'xhigh', 'max'}:
            errors.append(f'{name} must be low, medium, high, xhigh, max or empty.')
    on_claude = asked in {'claude', 'anthropic'} or (asked == '' and bool(values.get('ANTHROPIC_API_KEY')))
    if not allow_unconfigured:
        needed = ('ANTHROPIC_API_KEY',) if on_claude else ('VISION_API_KEY', 'VISION_MODEL')
        for name in ('TLS_CONTACT_EMAIL', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET') + needed:
            if not values.get(name):
                errors.append(f'{name} still needs to be configured.')
        if on_claude and values.get('SIDEKICK_LESSON_VOICE', '').casefold() == 'openai' and not values.get('VISION_API_KEY'):
            errors.append('SIDEKICK_LESSON_VOICE=openai needs VISION_API_KEY: Claude has no speech models.')
        if values.get('PASSWORD_SIGNUP_ENABLED') == 'true' or values.get('SMTP_HOST'):
            for name in ('SMTP_HOST', 'SMTP_FROM'):
                if not values.get(name):
                    errors.append(f'{name} is required for password signup/email delivery.')
        if values.get('SMTP_USERNAME') and not values.get('SMTP_PASSWORD'):
            errors.append('SMTP_PASSWORD is required when SMTP_USERNAME is set.')
    base = urlsplit(values.get('VISION_BASE_URL', ''))
    if base.scheme != 'https' or not base.hostname or base.username or base.password:
        errors.append('VISION_BASE_URL must be a credential-free HTTPS endpoint.')
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--environment', required=True, choices=DOMAINS)
    parser.add_argument('--env-file', required=True, type=Path)
    parser.add_argument('--allow-unconfigured-secrets', action='store_true',
                        help='Validate a checked-in example only; never used by the launch command.')
    args = parser.parse_args()
    try:
        errors = validate(read_env(args.env_file), args.environment, args.allow_unconfigured_secrets)
    except (OSError, ValueError) as error:
        print(f'Configuration cannot be validated: {error}', file=sys.stderr)
        return 1
    if errors:
        for error in errors:
            print(error, file=sys.stderr)
        return 1
    print(f'{args.environment} configuration is valid' + (' (example values may be blank).' if args.allow_unconfigured_secrets else '.'))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
