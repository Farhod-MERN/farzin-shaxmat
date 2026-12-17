import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import http.server,functools,threading
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.wasm':'application/wasm','.webmanifest':'application/manifest+json'}
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8774),functools.partial(H,directory=ROOT))
threading.Thread(target=srv.serve_forever,daemon=True).start()
idx=lambda s:'abcdefgh'.index(s[0])+(8-int(s[1]))*8
with sync_playwright() as p:
    b=p.chromium.launch()
    for W,H_,tag in [(1400,860,'d'),(390,844,'m')]:
        c=b.new_context(viewport={'width':W,'height':H_},device_scale_factor=2 if tag=='m' else 1,is_mobile=tag=='m',has_touch=tag=='m')
        pg=c.new_page();e=[];pg.on('pageerror',lambda x:e.append(str(x)))
        pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        pg.goto('http://127.0.0.1:8774/');pg.wait_for_timeout(600)
        if tag=='d': pg.screenshot(path='/tmp/ace-x_setup.png')
        pg.evaluate("document.querySelector('.nav[data-mode=learn]').click()");pg.wait_for_timeout(300)
        pg.screenshot(path=f'/tmp/ace-x_{tag}_list.png',full_page=tag=='m')
        sq=lambda s: pg.locator(f'.sq[data-i="{idx(s)}"]')
        pg.click('.lles[data-l="rook"]');pg.wait_for_timeout(200)
        pg.screenshot(path=f'/tmp/ace-x_{tag}_rook.png',full_page=tag=='m')
        for f,t in [('a1','a8'),('a8','h8'),('h8','h1')]: sq(f).click();sq(t).click();pg.wait_for_timeout(120)
        print(tag,'rook:',pg.inner_text('#msg'))
        # mate lesson
        pg.evaluate("window.LEARN.open()");pg.click('.lles[data-l="mate"]');pg.wait_for_timeout(200)
        sq('a1').click();sq('a7').click();pg.wait_for_timeout(300);print(tag,'wrong:',pg.inner_text('#msg')[:70])
        pg.wait_for_timeout(1300);sq('a1').click();sq('a8').click();pg.wait_for_timeout(200);print(tag,'mate:',pg.inner_text('#msg'))
        # castle + demo
        pg.evaluate("window.LEARN.open()");pg.click('.lles[data-l="castle"]');sq('e1').click();sq('g1').click();pg.wait_for_timeout(200);print(tag,'castle:',pg.inner_text('#msg'))
        pg.evaluate("window.LEARN.open()");pg.click('.lles[data-l="italian"]');
        for k in range(6): pg.click('#lStep');pg.wait_for_timeout(80)
        print(tag,'demo:',pg.inner_text('#msg'))
        pg.screenshot(path=f'/tmp/ace-x_{tag}_demo.png',full_page=tag=='m')
        # puzzles: daily & rush
        pg.evaluate("document.querySelector('.nav[data-mode=puzzle]').click()");pg.wait_for_timeout(1500)
        pg.click('#ptabs button[data-m="daily"]');pg.wait_for_timeout(1500)
        print(tag,'daily id:',pg.evaluate('window.__P.cur&&window.__P.cur.id'),pg.inner_text('#pDaily').replace('\n',' | ')[:120])
        while True:
            st=pg.evaluate('[window.__P.state,window.__P.step,window.__P.cur.mv]')
            if st[0]=='done':break
            if st[0]!='play':pg.wait_for_timeout(150);continue
            u=st[2][st[1]];sq(u[:2]).click();sq(u[2:4]).click()
            if len(u)==5:pg.click('#promo button >> nth=0')
            pg.wait_for_timeout(400)
        print(tag,'daily done:',pg.inner_text('#msg'))
        pg.click('#ptabs button[data-m="rush"]');pg.wait_for_timeout(300);pg.click('#pNext');pg.wait_for_timeout(600)
        for k in range(3):
            pg.wait_for_function('window.__P.state==="play"',timeout=5000)
            st=pg.evaluate('[window.__P.step,window.__P.cur.mv]');u=st[1][st[0]]
            sq(u[:2]).click();sq(u[2:4]).click()
            if len(u)==5:pg.click('#promo button >> nth=0')
            pg.wait_for_timeout(500)
            while pg.evaluate('window.__P.state')=='play' and pg.evaluate('window.__P.step')>0 and pg.evaluate('window.__P.step')<len(st[1]):
                st=pg.evaluate('[window.__P.step,window.__P.cur.mv]');u=st[1][st[0]];sq(u[:2]).click();sq(u[2:4]).click();pg.wait_for_timeout(500)
        pg.wait_for_timeout(300);print(tag,'rush:',pg.inner_text('#pRush').replace('\n',' | ')[:120])
        pg.screenshot(path=f'/tmp/ace-x_{tag}_rush.png',full_page=tag=='m')
        pg.click('#pNext');pg.wait_for_timeout(300);print(tag,'rush end:',pg.inner_text('#msg'))
        print(tag,'errs',e)
