"""Deployment examples fail closed for mixed environments and unsafe launch settings."""
from pathlib import Path
import tempfile
import unittest

from check_config import read_env, validate


class DeploymentTests(unittest.TestCase):
    def test_examples_are_valid_but_not_launchable_without_credentials(self):
        for environment in ('production', 'staging'):
            values = read_env(Path(__file__).parent / f'{environment}.env.example')
            self.assertEqual(validate(values, environment, allow_unconfigured=True), [])
            self.assertTrue(validate(values, environment))

    def test_staging_rejects_production_domain_and_unbounded_usage(self):
        values = read_env(Path(__file__).parent / 'staging.env.example')
        values['TRUSTED_ORIGINS'] = 'https://www.sidekickedu.com'
        values['SIDEKICK_UPLOADS_PER_DAY'] = '0'
        errors = validate(values, 'staging', allow_unconfigured=True)
        self.assertTrue(any('TRUSTED_ORIGINS' in value for value in errors))
        self.assertTrue(any('SIDEKICK_UPLOADS_PER_DAY' in value for value in errors))

    def test_password_signup_requires_mail_but_google_only_can_start_without_it(self):
        values = read_env(Path(__file__).parent / 'production.env.example')
        for name in ('TLS_CONTACT_EMAIL', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'VISION_API_KEY', 'VISION_MODEL'):
            values[name] = 'synthetic-test-value'
        self.assertEqual(validate(values, 'production'), [])
        values['PASSWORD_SIGNUP_ENABLED'] = 'true'
        self.assertTrue(any('SMTP_HOST' in value for value in validate(values, 'production')))

    def test_duplicate_environment_settings_are_rejected(self):
        with tempfile.TemporaryDirectory() as temporary:
            path = Path(temporary) / 'test.env'
            path.write_text('COOKIE_SECURE=true\nCOOKIE_SECURE=false\n')
            with self.assertRaises(ValueError):
                read_env(path)


if __name__ == '__main__':
    unittest.main()
