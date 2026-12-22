import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
import sys, json, time, http.server, functools, threading
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.wasm':'application/wasm','.webmanifest':'application/manifest+json'}
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8795),functools.partial(H,directory=ROOT))
threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE='http://127.0.0.1:8795/'
SKIP={'aIn','oIn','pIn','lIn','instBtn','ibarOk','xPush','visX','burger','sTg','oTg','sPush','shTg','shDl'}
def run(W,Hh,mobile):
    out={'errors':[],'bad_text':[],'clicked':0}
    with sync_playwright() as p:
        b=p.chromium.launch()
        c=b.new_context(viewport={'width':W,'height':Hh},is_mobile=mobile,has_touch=mobile)
        pg=c.new_page()
        pg.route('**/fonts.googleapis.com/**',lambda r:r.abort()); pg.route('**/fonts.gstatic.com/**',lambda r:r.abort())
        pg.on('pageerror',lambda x:out['errors'].append('PAGEERROR '+str(x)[:200]))
        pg.on('console',lambda m:(m.type=='error' and 'Failed to load resource' not in m.text) and out['errors'].append('CONSOLE '+m.text[:200]))
        sizes=[]
        pg.on('response',lambda r: sizes.append((r.url.replace(BASE,'/'), int(r.headers.get('content-length') or 0))))
        t0=time.time(); pg.goto(BASE); pg.wait_for_load_state('load'); tl=time.time()-t0
        pg.wait_for_timeout(2500)
        if not mobile:
            big=sorted([s for s in sizes if s[1]>50000],key=lambda x:-x[1])
            out['load']={'seconds':round(tl,2),'total_kb':sum(s[1] for s in sizes)//1024,'big':[(u,k//1024) for u,k in big]}
        def nav(mode):
            if mobile:
                if pg.locator('#burger').is_visible(): pg.click('#burger'); pg.wait_for_timeout(250)
            pg.locator(f'.nav[data-mode="{mode}"]').first.click(); pg.wait_for_timeout(400)
        def monkey(scope,limit=40):
            n=0
            for i in range(limit):
                btns=pg.locator(f'{scope} button:visible')
                cnt=btns.count()
                if i>=cnt: break
                bt=btns.nth(i)
                try:
                    bid=bt.get_attribute('id') or ''
                    if bid in SKIP: continue
                    bt.click(timeout=1500); n+=1; pg.wait_for_timeout(120)
                    if pg.locator('#ov.on').count():
                        pg.locator('#ov.on #ovB button').last.click(timeout=1500); pg.wait_for_timeout(100)
                except Exception as e:
                    pass
            out['clicked']+=n
        def text_check(where):
            t=pg.evaluate("document.querySelector('main').innerText+' '+document.querySelector('.side').innerText")
            for w in ['undefined','NaN','[object','null ']:
                if w in t: out['bad_text'].append(f'{where}: "{w}" -> '+t[max(0,t.find(w)-60):t.find(w)+40].replace('\n',' '))
        # 1 setup + game
        nav('play'); monkey('#setup',30); text_check('setup')
        nav('play'); pg.click('#playBtn'); pg.wait_for_timeout(800)
        ph=pg.evaluate('FZ.G.phase'); out['game_started']=ph
        # play a move by clicking squares
        idx=lambda s:'abcdefgh'.index(s[0])+(8-int(s[1]))*8
        me=pg.evaluate('FZ.G.me')
        if me=='w':
            pg.click(f'.sq[data-i="{idx("e2")}"]'); pg.click(f'.sq[data-i="{idx("e4")}"]')
        pg.wait_for_timeout(3500)
        out['moves_after']=pg.evaluate('FZ.G.moves.length')
        monkey('#ctl',10); text_check('game')
        # resign -> review
        if not pg.evaluate('!!FZ.G.over'):
            pg.evaluate("document.querySelector('#resignBtn')&&document.querySelector('#resignBtn').click()"); pg.wait_for_timeout(300)
            if pg.locator('#ov.on').count(): pg.locator('#ov.on #ovB button.pri').first.click(); pg.wait_for_timeout(600)
        if pg.locator('#ov.on').count(): pg.locator('#ov.on #ovB button.pri').first.click(); pg.wait_for_timeout(500)
        for _ in range(60):
            if pg.evaluate("FZ.G.phase==='review'&&FZ.G.rv&&FZ.G.rv.done>=FZ.G.rv.pos.length"): break
            pg.wait_for_timeout(250)
        out['review']=pg.evaluate('FZ.G.phase')
        monkey('#rnav',8); text_check('review')
        # other sections
        for mode,scope in [('puzzle','#puzzle'),('learn','#learn'),('train','#train'),('grow','#growPage'),('online','#online'),('profile','#profilePage'),('leader','#leaderPage')]:
            try:
                nav(mode); pg.wait_for_timeout(600); monkey(scope,25); text_check(mode)
                if pg.evaluate('FZ.G.phase')=='train':
                    pg.evaluate("document.querySelector('[data-a=back]')&&document.querySelector('[data-a=back]').click()")
            except Exception as e:
                out['errors'].append(f'NAV {mode}: {str(e)[:120]}')
        # appearance + language
        if mobile and pg.locator('#burger').is_visible(): pg.click('#burger'); pg.wait_for_timeout(250)
        pg.click('#visBtn'); pg.wait_for_timeout(300); monkey('#visOv',30)
        pg.evaluate("localStorage.setItem('ace-lang','uz')")
        pg.screenshot(path=f'/tmp/ace-end_{W}.png')
        b.close()
    return out
for W,Hh,m in [(1300,900,False),(390,844,True)]:
    r=run(W,Hh,m); print(W, json.dumps({k:v for k,v in r.items() if k!='load'},ensure_ascii=False)[:1500])
    if r['errors'] or r['bad_text']: print('FAIL smoke', W)
    print('errs', [])
srv.shutdown()
