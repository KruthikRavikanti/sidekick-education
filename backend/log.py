"""One short line for the server's log: labels and numbers only, never anything from a page, a name or an answer.

Railway files everything on stderr as an error and everything on stdout as information. So a running server writes to stdout,
as a line of JSON that says how serious it is, and an alert can be set on what is really wrong. A script that runs the same
code prints its result on stdout and reads it back, so there the line goes to stderr, as plain text.
"""
import json
import logging
import sys

_serving = False


def note(line, level='info'):
    """`level`: "info" for what is normal, "warn" for what was put right, "error" when a family lost something."""
    if _serving:
        print(json.dumps({'level': level, 'message': line}, ensure_ascii=False), flush=True)
    else:
        print(line, file=sys.stderr, flush=True)


def serve():
    """Called when the server starts on a real host."""
    global _serving
    _serving = True


def calm_uvicorn():
    """uvicorn sends "Application startup complete." to stderr. Its ordinary lines go to stdout instead, its warnings and errors stay."""
    for handler in logging.getLogger('uvicorn').handlers:
        if isinstance(handler, logging.StreamHandler) and handler.stream is sys.stderr:
            loud = logging.StreamHandler(sys.stderr)
            loud.setLevel(logging.WARNING)
            loud.setFormatter(handler.formatter)
            handler.setStream(sys.stdout)
            handler.addFilter(lambda record: record.levelno < logging.WARNING)
            logging.getLogger('uvicorn').addHandler(loud)
            return
