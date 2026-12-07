"""Finish the upload's own game even when the child leaves to play the starter."""
from backend.gap.service import authorize

from .config import GameSettings


async def after_upload(security, kid_id, upload_id, active, *, adapter=None, robot=None, durable=False):
    """Queue through the normal gates after a live upload finishes analysis.

    This runs outside extraction's failure checkpoint: an unavailable game writer
    must not turn successfully read work into a failed upload. Fixture pages never
    call a provider. Accepted worker authority remains fenced by its upload lease.
    """
    from . import jobs, service
    settings = GameSettings.from_env()
    if not (settings.enabled and settings.autogenerate and settings.new_every_upload and service.model_configured()):
        return dict(queued=False, state='off')
    try:
        with security.db.transaction() as conn:
            authorize(security, conn, kid_id, active)
            upload = conn.execute('SELECT source,state FROM homework_uploads WHERE id=? AND kid_id=?', (upload_id, kid_id)).fetchone()
            if not upload or upload['source'] != 'live' or upload['state'] != 'completed':
                return dict(queued=False, state='none')
        result = service.request_build(security, kid_id, upload_id, active)
        if result['queued']:
            from backend.processing import processing_mode, synchronize_games
            if durable or processing_mode(security) == 'worker':
                synchronize_games(security)
            else:
                await jobs.drain(security.db, security.clock, adapter, robot)
        return result
    except Exception:
        # Queue/build checkpoints retain safe errors; no worksheet, provider
        # payload, browser credential, or exception text is emitted here.
        return dict(queued=False, state='unavailable')
