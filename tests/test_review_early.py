import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
import http.server, functools, threading
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.wasm':'application/wasm'}
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8794),functools.partial(H,directory=ROOT))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1300,'height':900})
    pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
    e=[]; pg.on('pageerror',lambda x:e.append(str(x)))
    pg.goto('http://127.0.0.1:8794/'); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(1200)
    pg.click('#asBox button[data-c="b"]'); pg.click('#playBtn'); pg.wait_for_timeout(3500)
    print('moves before resign:',pg.evaluate('FZ.G.moves.length'),'me',pg.evaluate('FZ.G.me'))
    pg.click('#resignBtn'); pg.wait_for_timeout(300); pg.locator('#ov.on #ovB button.pri').first.click(); pg.wait_for_timeout(700)
    pg.locator('#ov.on #ovB button.pri').first.click()
    for _ in range(40):
        if pg.evaluate("FZ.G.phase==='review'&&FZ.G.rv&&FZ.G.rv.done>=FZ.G.rv.pos.length"): break
        pg.wait_for_timeout(250)
    pg.wait_for_timeout(300)
    print('review msg:',pg.inner_text('#msg')[:160]); print('accs:',pg.inner_text('#accs').replace('\n',' '))
    print('errs',e)
    if 'Tahlil tayyor' not in pg.inner_text('#msg'): print('FAIL review did not finish')
srv.shutdown()
