#!/usr/bin/env python3
"""Check a built frontend/API without creating accounts or making provider calls."""
import argparse
import json
import time
import urllib.error
import urllib.request


def get(base, path):
    with urllib.request.urlopen(base.rstrip('/') + path, timeout=5) as response:
        if response.status != 200:
            raise ValueError(f'{path} returned an unexpected status.')
        return response.read(), response.headers


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('base_url')
    args = parser.parse_args()
    deadline = time.monotonic() + 90
    while True:
        try:
            body, headers = get(args.base_url, '/api/health')
            if json.loads(body).get('status') != 'ok':
                raise ValueError('The API did not report readiness.')
            if headers.get('Cache-Control') != 'no-store':
                raise ValueError('The health response was unexpectedly cacheable.')
            break
        except (OSError, ValueError, urllib.error.URLError):
            if time.monotonic() >= deadline:
                raise SystemExit('The container API did not become ready before the deadline.')
            time.sleep(1)
    login, _ = get(args.base_url, '/login')
    if b'Sidekick' not in login or b'Log in' not in login:
        raise SystemExit('The production frontend did not render its login page.')
    providers, _ = get(args.base_url, '/api/auth/providers')
    if json.loads(providers).get('google') is not False:
        raise SystemExit('The smoke container unexpectedly has Google credentials.')
    readiness, _ = get(args.base_url, '/api/ready')
    if json.loads(readiness).get('status') != 'ready':
        raise SystemExit('Database/worker readiness was not confirmed.')
    print('Production frontend, private API rewrite, login page, and credential-free provider discovery passed.')


if __name__ == '__main__':
    main()
