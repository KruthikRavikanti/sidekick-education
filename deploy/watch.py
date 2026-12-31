#!/usr/bin/env python3
"""Tells the founders when something needs them, by opening a GitHub issue assigned to both. GitHub emails them about it.

GitHub runs this on a schedule (.github/workflows/watch.yml and packages.yml), so it also works when the server does not.
There is at most one open issue for each problem, and it is closed again by itself once the problem is gone. The repository
is public, so an issue never says more than what is wrong and where to look.

    python deploy/watch.py site https://app.sidekickedu.com
    python deploy/watch.py packages python-audit.json npm-audit.json
    python deploy/watch.py test
"""
import json
import subprocess
import sys
import time
import urllib.request

FOUNDERS = ['KruthikRavikanti', 'Deesha05']
TRIES, WAIT_SECONDS = 7, 30   # three minutes, so a deploy (the api is away for a minute or so) is no alarm
PROBLEMS = {
    'down': ('Sidekick is not answering', 'The app did not answer for three minutes. Look at the api and web services in Railway: are they online, and what do the newest log lines say?'),
    'disk': ('Sidekick: the disk is more than 80% full', 'When it is full, the app cannot save uploads or answers. See "Disk" in deploy/RUNBOOK.md.'),
    'backup': ('Sidekick: no new backup for a day and a half', "Search the api service's log in Railway for \"backup failed\". See \"Nightly backups\" in deploy/RUNBOOK.md."),
    'uploads': ('Sidekick: several pages could not be read in the last hour', 'They stopped on our side, not because of the photo. Search the api service\'s log in Railway for "upload paused". Is OpenAI down, or out of credit?'),
    'packages': ('Sidekick uses packages with known security problems', 'The weekly check found some. See "Package check" in deploy/RUNBOOK.md for how to list and update them.'),
}


def github(path, method='GET', **fields):
    """One call to GitHub, for the repository this runs in."""
    done = subprocess.run(['gh', 'api', '--method', method, 'repos/{owner}/{repo}/' + path, *(['--input', '-'] if fields else [])],
                          input=json.dumps(fields), check=True, capture_output=True, text=True)
    return json.loads(done.stdout)


def open_issues():
    """The open issues this script made: {title: number}. Someone else's issue with the same title does not count."""
    found = github('issues?state=open&creator=github-actions%5Bbot%5D&per_page=100')
    return {issue['title']: issue['number'] for issue in found}


def create(title, body):
    try:
        github('issues', 'POST', title=title, body=body, assignees=FOUNDERS)
    except subprocess.CalledProcessError:   # someone left the project: an issue without a name on it is better than none
        github('issues', 'POST', title=title, body=body)


def report(state):
    """`state` says for each problem that was looked at whether it is there now. The others are left as they are."""
    already = open_issues()
    for problem, there in state.items():
        title, body = PROBLEMS[problem]
        if there and title not in already:
            create(title, body)
        elif not there and title in already:
            github(f'issues/{already[title]}/comments', 'POST', body='This is fine again.')
            github(f'issues/{already[title]}', 'PATCH', state='closed', state_reason='completed')
        print(f'{problem}: {"PROBLEM" if there else "fine"}')


def ask(address):
    """What the app says about itself, or None when it does not say that it is ready."""
    try:
        with urllib.request.urlopen(address.rstrip('/') + '/api/ready', timeout=15) as response:
            answer = json.loads(response.read(10_000))
        return answer if answer['status'] == 'ready' else None
    except (OSError, ValueError, KeyError, TypeError):
        return None


def site(address, wait=time.sleep):
    for attempt in range(TRIES):
        if attempt:
            wait(WAIT_SECONDS)
        answer = ask(address)
        if answer:
            attention = answer.get('attention', [])
            return {'down': False, **{problem: problem in attention for problem in ('disk', 'backup', 'uploads')}}
    return {'down': True}   # nobody can say how the disk and the backups are


def packages(python_audit, npm_audit):
    """Reads what `pip-audit --format json` and `npm audit --json` wrote. A report that is not there or not whole raises."""
    with open(python_audit) as first, open(npm_audit) as second:
        python, npm = json.load(first)['dependencies'], json.load(second)['metadata']['vulnerabilities']
    return {'packages': any(package.get('vulns') for package in python) or npm['high'] + npm['critical'] > 0}


def main(arguments):
    if arguments[:1] == ['site'] and len(arguments) == 2:
        report(site(arguments[1]))
    elif arguments[:1] == ['packages'] and len(arguments) == 3:
        report(packages(*arguments[1:]))
    elif arguments == ['test']:
        create('Test: this is how Sidekick tells you something is wrong', 'Nothing is wrong. If you got an email about this, alerts reach you. You can close it.')
    else:
        raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
