import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
import json, threading, http.server, functools, sys, time
from playwright.sync_api import sync_playwright
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8782),functools.partial(http.server.SimpleHTTPRequestHandler,directory=ROOT,))
srv.RequestHandlerClass.log_message=lambda *a:None
threading.Thread(target=srv.serve_forever,daemon=True).start()
store={}
def seg(p): return [s for s in p.split('/') if s]
def dget(p):
    n=store
    for s in seg(p):
        if not isinstance(n,dict) or s not in n: return None
        n=n[s]
    return n
def dset(p,v):
    ss=seg(p); n=store
    for s in ss[:-1]: n=n.setdefault(s,{})
    if v is None: n.pop(ss[-1],None)
    else: n[ss[-1]]=v
lock=threading.Lock()
def g(p):
    with lock: return json.dumps(dget(p))
def st(p,j):
    with lock: dset(p,json.loads(j))
def cas(p,old,new):
    with lock:
        if json.dumps(dget(p),sort_keys=True)!=json.dumps(json.loads(old),sort_keys=True): return False
        dset(p,json.loads(new)); return True
CFG='export const firebaseConfig={apiKey:"x",databaseURL:"https://x",projectId:"x",authDomain:"x",appId:"x"};'
MOCK=open(os.path.join(HERE,'mock','mockfb.js')).read()
def mk(b,uid,name):
    c=b.new_context(viewport={'width':1300,'height':860})
    c.expose_function('__dbGet',g); c.expose_function('__dbSet',st); c.expose_function('__dbCas',cas)
    c.add_init_script(f"window.__MOCK_USER__={{uid:'{uid}',email:'{name}@x.uz',displayName:'{name}'}};"+MOCK)
    c.route('**/firebase-config.js',lambda r:r.fulfill(body=CFG,content_type='text/javascript'))
    c.route('**/fonts.googleapis.com/**',lambda r:r.abort())
    pg=c.new_page(); pg.errs=[]; pg.on('pageerror',lambda e:pg.errs.append(str(e)))
    return pg
idx=lambda s:'abcdefgh'.index(s[0])+(8-int(s[1]))*8
with sync_playwright() as p:
    b=p.chromium.launch()
    A=mk(b,'uA','Ali'); B=mk(b,'uB','Vali'); C=mk(b,'uC','Soli')
    for pg,nick in [(A,'Ali_1'),(B,'Vali_2'),(C,'Soli_3')]:
        pg.goto('http://127.0.0.1:8782/'); pg.wait_for_timeout(400)
        pg.click('.nav[data-mode=profile]'); pg.wait_for_selector('#pIn',timeout=8000); pg.click('#pIn')
        pg.wait_for_selector('#pNick',timeout=8000); pg.fill('#pNick',nick); pg.click('#pSave'); pg.wait_for_selector('#pEdit',timeout=8000)
    def online(pg): pg.click('.nav[data-mode=online]'); pg.wait_for_selector('#oTcs',timeout=8000); pg.wait_for_timeout(300)
    def mv(pg,u): pg.evaluate(f"FZ.on.move(FZ.fromUci(FZ.G.st,'{u}'))"); pg.wait_for_timeout(500)
    # ---- 1) Kunlik o'yin
    for pg in (A,B):
        online(pg); pg.click('#oTcs button:has-text("1 kun")'); pg.wait_for_timeout(200)
    A.click('#oSeek'); A.wait_for_timeout(600); B.click('#oSeek')
    A.wait_for_selector('#cRes',timeout=10000); B.wait_for_selector('#cRes',timeout=10000)
    gid=[k for k,v in store['games'].items() if v.get('status')=='active'][0]; g=store['games'][gid]
    W,Bl=(A,B) if g['w']['uid']=='uA' else (B,A)
    print('daily tc:',g['tc'],'| clock text:',W.inner_text('.clk'))
    mv(W,'e2e4'); W.wait_for_timeout(500)
    print('after move clock w:',store['games'][gid]['clock'],'udaily:',sorted(store.get('udaily',{}).keys()))
    W.click('#cOut'); W.wait_for_timeout(800)
    print('W lobby daily:',W.inner_text('#online').split('Kunlik o‘yinlarim')[1][:80].replace('\n',' '))
    Bl.click('#cOut'); Bl.wait_for_timeout(800)
    print('Bl lobby daily:',Bl.inner_text('#online').split('Kunlik o‘yinlarim')[1][:80].replace('\n',' '))
    Bl.click('[data-dg]'); Bl.wait_for_selector('#cRes',timeout=8000); mv(Bl,'e7e5'); print('daily moves:',store['games'][gid]['moves'])
    Bl.click('#cOut'); Bl.wait_for_timeout(300)
    # ---- 2) Jonli o'yin + tomosha
    for pg in (A,B): pg.click('#oTcs button:has-text("3+2")'); pg.wait_for_timeout(100)
    A.click('#oSeek'); A.wait_for_timeout(600); B.click('#oSeek'); A.wait_for_selector('#cRes',timeout=10000)
    lid=[k for k,v in store['games'].items() if v.get('status')=='active' and k!=gid][0]
    print('live index:',list(store.get('live',{}).keys())==[lid])
    online(C); C.wait_for_timeout(500); print('C sees live:',C.locator('[data-sp]').count())
    C.click('[data-sp]'); C.wait_for_selector('#cOut',timeout=8000)
    print('C spectator view:',C.inner_text('#online')[:60].replace('\n',' '),'| ctl:',C.inner_text('#octl').replace('\n',' '))
    g2=store['games'][lid]; W2,B2=(A,B) if g2['w']['uid']=='uA' else (B,A)
    mv(W2,'d2d4'); C.wait_for_timeout(700); print('C sees move:',C.evaluate("FZ.G.moves.length"))
    B2.click('#cRes'); B2.click('#ovB button.pri'); W2.wait_for_timeout(1200)
    print('live after over:',store.get('live')); C.wait_for_timeout(500); print('C msg:',C.inner_text('#msg')[:60])
    C.click('#cOut'); C.wait_for_timeout(300)
    for pg in (A,B):
        if pg.locator('#ov.on').count(): pg.click('#ovB button:has-text("Yangi")')
        pg.wait_for_timeout(300)
    # ---- 3) Turnir
    online(A); A.fill('#xTName','Test turnir'); A.click('#xTNew'); A.wait_for_selector('#xTid',timeout=8000)
    tid=A.input_value('#xTid'); print('tour created:',tid)
    online(B); B.fill('#xTCode',tid); B.click('#xTJoin'); B.wait_for_selector('#xTid',timeout=8000)
    A.click('#xTRef'); A.wait_for_timeout(600); A.click('#xTStart'); A.wait_for_timeout(800)
    print('A tour:',A.inner_text('#online')[:200].replace('\n',' | '))
    A.click('[data-pp]'); A.wait_for_timeout(800)
    B.wait_for_selector('#ov.on',timeout=8000); print('B invite:',B.inner_text('#ovP')); B.click('#ovB button.pri')
    A.wait_for_selector('#cRes',timeout=8000); B.wait_for_selector('#cRes',timeout=8000)
    for u,pg in [('f2f3',A),('e7e5',B),('g2g4',A),('d8h4',B)]: mv(pg,u)
    A.wait_for_timeout(1500)
    T=store['fs']['tournaments'][tid]; print('tour pair:',T['pairs'],'status',T['status'])
    for pg in (A,B):
        if pg.locator('#ov.on').count(): pg.click('#ovB button:has-text("Yangi")')
    A.wait_for_timeout(400); A.click(f'[data-tv="{tid}"]'); A.wait_for_timeout(800)
    print('standings:',A.inner_text('.psec.lb').replace('\n',' '))
    A.screenshot(path='/tmp/ace-b3_tour.png')
    A.click('#xTBack'); A.wait_for_timeout(200)
    # ---- 4) Bloklash
    A.evaluate("FZ.on.openProfile('uC')"); A.wait_for_selector('#pvBlock',timeout=8000); A.click('#pvBlock'); A.wait_for_timeout(500)
    print('blocked doc:','uC' in store['fs']['users']['uA'].get('blocked',{}),'| btn:',A.inner_text('#pvBlock'))
    A.click('#pvRep'); A.click('#ovB button:has-text("Spam")'); A.wait_for_timeout(500); print('reports:',len(store['fs'].get('reports',{})))
    online(A)
    C.evaluate("FZ.on.openProfile('uA')"); C.wait_for_selector('#pvCh',timeout=8000); C.click('#pvCh'); C.wait_for_timeout(1500)
    print('A got modal:',A.locator('#ov.on').count(),'| inbox uA:',store.get('inbox',{}).get('uA'))
    A.screenshot(path='/tmp/ace-b3_lobby.png',full_page=True)
    print('errs',A.errs,B.errs,C.errs)
