"""Bounded SMTP delivery for account links; no provider response or bearer link is logged."""
import logging
import os
import smtplib
import ssl
from dataclasses import dataclass
from email.message import EmailMessage
from email.utils import parseaddr
from urllib.parse import urlsplit

from .security import AccountError


def public_origin(security):
    local = security.settings.app_env in {'development', 'test'}
    value = os.getenv('APP_PUBLIC_URL', '').strip().rstrip('/')
    if not value and local:
        value = security.settings.trusted_origins[0]
    try:
        parsed = urlsplit(value)
        if (parsed.username or parsed.password or parsed.path or parsed.query or parsed.fragment
                or not parsed.hostname or value not in security.settings.trusted_origins
                or (parsed.scheme != 'https' and not (local and parsed.scheme == 'http'
                    and parsed.hostname in {'localhost', '127.0.0.1', '::1', 'testserver'}))):
            raise ValueError
    except ValueError:
        raise AccountError('mail_not_configured', 'Account email is not connected yet. Please contact Sidekick support.', 503) from None
    return value


@dataclass(frozen=True)
class SMTPSettings:
    host: str
    port: int
    username: str
    password: str
    sender: str
    security: str
    timeout: float

    @classmethod
    def from_env(cls, security):
        host = os.getenv('SMTP_HOST', '').strip()
        username, password = os.getenv('SMTP_USERNAME', ''), os.getenv('SMTP_PASSWORD', '')
        sender = os.getenv('SMTP_FROM', '').strip()
        transport = os.getenv('SMTP_SECURITY', 'starttls').strip().lower()
        try:
            port = int(os.getenv('SMTP_PORT', '465' if transport == 'ssl' else '587'))
            timeout = float(os.getenv('SMTP_TIMEOUT_SECONDS', '10'))
            address = parseaddr(sender)[1]
            local_cleartext = (security.settings.app_env in {'development', 'test'}
                               and host in {'localhost', '127.0.0.1', '::1'})
            if (not host or not sender or '\n' in sender or '\r' in sender or not address
                    or '@' not in address or not address.isascii() or not 1 <= port <= 65535
                    or not 1 <= timeout <= 30 or transport not in {'starttls', 'ssl', 'none'}
                    or (transport == 'none' and not local_cleartext)
                    or bool(username) != bool(password)):
                raise ValueError
        except (ValueError, TypeError):
            raise AccountError('mail_not_configured', 'Account email is not connected yet. Please contact Sidekick support.', 503) from None
        return cls(host, port, username, password, sender, transport, timeout)


def smtp_sender(security):
    settings = SMTPSettings.from_env(security)

    def send(recipient, subject, body):
        message = EmailMessage()
        message['From'], message['To'], message['Subject'] = settings.sender, recipient, subject
        message.set_content(body)
        context = ssl.create_default_context()
        connector = smtplib.SMTP_SSL if settings.security == 'ssl' else smtplib.SMTP
        options = {'timeout': settings.timeout}
        if settings.security == 'ssl':
            options['context'] = context
        with connector(settings.host, settings.port, **options) as client:
            if settings.security == 'starttls':
                client.starttls(context=context)
            if settings.username:
                client.login(settings.username, settings.password)
            client.send_message(message)
    return send


def sender_for(request, security):
    public_origin(security)
    injected = getattr(request.app.state, 'account_email_sender', None)
    return injected if injected is not None else smtp_sender(security)


def available(request, security):
    try:
        sender_for(request, security)
        return True
    except AccountError:
        return False


def safe_send(sender, recipient, subject, body):
    try:
        sender(recipient, subject, body)
    except Exception:
        # Parents can resend after transient delivery failure. Never log the address,
        # message/link, SMTP credentials, or the provider's exception body.
        logging.getLogger(__name__).warning('Account email delivery failed; resend is available.')


def queue_action(request, security, background, sender, recipient, purpose, token):
    origin = public_origin(security)
    verify = purpose == 'verify'
    link = origin + ('/verify-email' if verify else '/reset-password') + '#token=' + token
    subject = 'Verify your Sidekick email' if verify else 'Reset your Sidekick password'
    text = ('Confirm this email address to finish setting up your family account.' if verify
            else 'Use this link to choose a new Sidekick password. Your parent PIN stays the same.')
    body = f'{text}\n\n{link}\n\nThis link expires in {"60" if verify else "30"} minutes and can be used once.\nIf you did not request this email, you can ignore it.\n'
    background.add_task(safe_send, sender, recipient, subject, body)
