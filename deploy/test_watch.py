"""The alerts: one open issue for each problem, closed again when it is gone, and none for a deploy."""
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest import mock

import watch


class FakeGitHub:
    def __init__(self, assignable=True):
        self.issues, self.assignable = [], assignable

    def __call__(self, path, method='GET', **fields):
        if method == 'GET':
            return [issue for issue in self.issues if issue['state'] == 'open']
        if path == 'issues':
            if fields.get('assignees') and not self.assignable:
                raise subprocess.CalledProcessError(1, 'gh')
            self.issues.append({'number': len(self.issues) + 1, 'state': 'open', **fields})
        elif method == 'PATCH':
            self.issues[int(path.split('/')[1]) - 1].update(fields)
        return {}


class WatchTests(unittest.TestCase):
    def setUp(self):
        self.github = FakeGitHub()
        patch = mock.patch.object(watch, 'github', lambda *a, **k: self.github(*a, **k))
        patch.start()
        self.addCleanup(patch.stop)

    def look(self, *answers):
        waits = []
        with mock.patch.object(watch, 'ask', side_effect=list(answers)):
            watch.report(watch.site('https://app.example', waits.append))
        return waits

    def titles(self):
        return [issue['title'] for issue in self.github.issues if issue['state'] == 'open']

    def test_an_app_that_is_well_opens_nothing(self):
        self.assertEqual(self.look({'status': 'ready'}), [])
        self.assertEqual(self.github.issues, [])

    def test_a_deploy_is_no_alarm(self):
        self.assertEqual(self.look(None, None, None, {'status': 'ready'}), [30, 30, 30])
        self.assertEqual(self.github.issues, [])

    def test_an_app_that_stays_away_opens_one_issue_and_closes_it_when_it_is_back(self):
        away = [None] * watch.TRIES
        self.look(*away)
        self.look(*away)
        self.assertEqual(self.titles(), [watch.PROBLEMS['down'][0]])
        self.assertEqual(self.github.issues[0]['assignees'], ['KruthikRavikanti', 'Deesha05'])
        self.look({'status': 'ready'})
        self.assertEqual(self.titles(), [])
        self.look(*away)   # the next time is a new issue, so a new email
        self.assertEqual(len(self.github.issues), 2)

    def test_the_disk_and_the_backup_are_looked_at_while_the_app_answers(self):
        self.look({'status': 'ready', 'attention': ['disk', 'backup']})
        self.assertEqual(self.titles(), [watch.PROBLEMS['disk'][0], watch.PROBLEMS['backup'][0]])
        self.look(*[None] * watch.TRIES)   # an app that is away says nothing about them, so they stay open
        self.assertEqual(len(self.titles()), 3)
        self.look({'status': 'ready', 'attention': ['backup']})
        self.assertEqual(self.titles(), [watch.PROBLEMS['backup'][0]])

    def test_a_founder_who_left_does_not_stop_the_alert(self):
        self.github = FakeGitHub(assignable=False)
        self.look(*[None] * watch.TRIES)
        self.assertEqual(self.titles(), [watch.PROBLEMS['down'][0]])

    def test_only_an_answer_that_says_ready_counts(self):
        for body, well in ((b'{"status":"ready"}', True), (b'{"status":"not_ready"}', False), (b'<html>', False), (b'[]', False)):
            answer = mock.MagicMock()
            answer.__enter__.return_value.read.return_value = body
            with mock.patch.object(watch.urllib.request, 'urlopen', return_value=answer):
                self.assertEqual(watch.ask('https://app.example/') is not None, well)

    def test_packages(self):
        with tempfile.TemporaryDirectory() as folder:
            python, npm = Path(folder) / 'python.json', Path(folder) / 'npm.json'

            def found(vulns, high):
                python.write_text(json.dumps({'dependencies': [{'name': 'one', 'version': '1', 'vulns': vulns}]}))
                npm.write_text(json.dumps({'metadata': {'vulnerabilities': {'low': 3, 'high': high, 'critical': 0}}}))
                return watch.packages(python, npm)['packages']
            self.assertFalse(found([], 0))
            self.assertTrue(found([{'id': 'CVE-1'}], 0))
            self.assertTrue(found([], 1))
            npm.write_text('')   # a check that did not run is not a check that found nothing
            with self.assertRaises(ValueError):
                watch.packages(python, npm)


if __name__ == '__main__':
    unittest.main()
