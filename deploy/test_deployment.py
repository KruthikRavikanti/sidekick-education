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

    def test_claude_can_be_the_model_provider_with_or_without_the_openai_settings(self):
        values = read_env(Path(__file__).parent / 'production.env.example')
        for name in ('TLS_CONTACT_EMAIL', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'ANTHROPIC_API_KEY'):
            values[name] = 'synthetic-test-value'
        self.assertEqual(validate(values, 'production'), [])
        # Chosen outright, each provider needs its own key.
        values['SIDEKICK_MODEL_PROVIDER'] = 'openai'
        self.assertTrue(any('VISION_API_KEY' in value for value in validate(values, 'production')))
        values['SIDEKICK_MODEL_PROVIDER'], values['ANTHROPIC_API_KEY'] = 'claude', ''
        self.assertTrue(any('ANTHROPIC_API_KEY' in value for value in validate(values, 'production')))
        values['SIDEKICK_MODEL_PROVIDER'], values['ANTHROPIC_API_KEY'] = 'gemini', 'synthetic-test-value'
        self.assertTrue(any('SIDEKICK_MODEL_PROVIDER' in value for value in validate(values, 'production')))
        values['SIDEKICK_MODEL_PROVIDER'], values['CLAUDE_EFFORT'] = '', 'turbo'
        self.assertTrue(any('CLAUDE_EFFORT' in value for value in validate(values, 'production')))
        # The voice lives on the OpenAI account, so asking for it without that key is caught.
        values['CLAUDE_EFFORT'], values['SIDEKICK_LESSON_VOICE'] = '', 'openai'
        self.assertTrue(any('SIDEKICK_LESSON_VOICE' in value for value in validate(values, 'production')))

    def test_duplicate_environment_settings_are_rejected(self):
        with tempfile.TemporaryDirectory() as temporary:
            path = Path(temporary) / 'test.env'
            path.write_text('COOKIE_SECURE=true\nCOOKIE_SECURE=false\n')
            with self.assertRaises(ValueError):
                read_env(path)


if __name__ == '__main__':
    unittest.main()
