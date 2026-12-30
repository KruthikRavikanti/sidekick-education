"""How an API error is answered: JSON for the app, and a small friendly page when a browser opened the address itself.

A parent opens their saved original in a new tab, and a game or a lesson loads in a frame. If parent mode has locked
or the file is gone, they should read a sentence there, not a line of JSON."""
from html import escape

from fastapi.responses import HTMLResponse, JSONResponse

NO_STORE = {'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer'}
PAGE = '''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Sidekick</title><style>
@font-face{{font-family:Fredoka;src:url(/fonts/fredoka-latin.woff2) format("woff2");font-weight:300 700}}
@font-face{{font-family:Nunito;src:url(/fonts/nunito-latin.woff2) format("woff2");font-weight:200 1000}}
body{{margin:0;min-height:100vh;display:grid;place-items:center;background:#fff9f0;color:#054a29;font:700 18px/1.5 Nunito,sans-serif;text-align:center}}
main{{padding:32px 24px;max-width:460px}}h1{{margin:20px 0 10px;font:600 34px/1.15 Fredoka,Nunito,sans-serif}}p{{margin:0}}
a{{display:inline-block;margin-top:26px;padding:16px 30px;border-radius:999px;background:#054a29;color:#fff9f0;text-decoration:none;font:600 20px/1.2 Fredoka,Nunito,sans-serif}}
</style></head><body><main><img src="/sidekick-mascot.svg" width="150" alt=""><h1>{title}</h1><p>{text}</p>{link}</main></body></html>'''


def friendly_page(title: str, text: str, status: int, *, link: bool = True):
    button = '<a href="/">Go to Sidekick</a>' if link else ''
    return HTMLResponse(PAGE.format(title=escape(title), text=escape(text), link=button), status_code=status, headers=NO_STORE)


def error_reply(request, code: str, message: str, status: int):
    if request.method == 'GET' and 'text/html' in request.headers.get('accept', ''):
        # Inside a frame the page around it already has the way back.
        framed = request.headers.get('sec-fetch-dest') in {'iframe', 'frame'}
        # Words for whoever runs the server stay in the reply to the app, which does not show them either.
        return friendly_page('This didn’t open.', message if status < 500 else 'Something went wrong on our end. Please try again in a few minutes.', status, link=not framed)
    return JSONResponse({'error': {'code': code, 'message': message}}, status_code=status, headers={'Cache-Control': 'no-store'})
