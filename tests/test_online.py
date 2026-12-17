import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
import json, threading, http.server, functools, sys, time
from playwright.sync_api import sync_playwright
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8766),functools.partial(http.server.SimpleHTTPRequestHandler,directory=ROOT,))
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
    A=mk(b,'uA','Ali'); B=mk(b,'uB','Vali')
    A.goto('http://127.0.0.1:8766/'); A.wait_for_timeout(500)
    A.click('.nav[data-mode=profile]'); A.wait_for_selector('#pIn',timeout=8000); A.click('#pIn')
    A.wait_for_selector('#pNick',timeout=8000); print('suggested nick:',A.input_value('#pNick'))
    A.fill('#pNick','Ali_1'); A.click('#pSave'); A.wait_for_selector('#pEdit',timeout=8000)
    A.screenshot(path='/tmp/ace-prof_new.png')
    B.goto('http://127.0.0.1:8766/#onlayn'); B.wait_for_selector('#oIn',timeout=8000); B.click('#oIn')
    B.wait_for_selector('#oNick'); B.fill('#oNick','ali_1'); B.click('#oSave'); B.wait_for_selector('.err',timeout=5000); print('taken msg:',B.inner_text('.err'))
    B.fill('#oNick','Vali_2'); B.click('#oSave'); B.wait_for_selector('#oSeek',timeout=8000)
    A.click('.nav[data-mode=online]'); A.wait_for_selector('#oSeek',timeout=8000)
    # nick taken check
    A.screenshot(path='/tmp/ace-o_lobby.png')
    A.click('#oSeek'); A.wait_for_selector('#oCancel'); time.sleep(0.5)
    B.click('#oSeek')
    A.wait_for_selector('#cRes',timeout=8000); B.wait_for_selector('#cRes',timeout=8000)
    gid=list(store['games'].keys())[0]; gm=store['games'][gid]
    white=A if gm['w']['uid']=='uA' else B; black=B if white is A else A
    print('white',gm['w']['nick'],'black',gm['b']['nick'], 'lobby', store.get('lobby'))
    seq=['e2e4','e7e5','f1c4','b8c6','d1h5','g8f6','h5f7']
    for i,u in enumerate(seq):
        pg=white if i%2==0 else black
        pg.wait_for_function(f'window.FZ.G.moves.length==={i} && window.FZ.on.canMove()',timeout=8000)
        pg.locator(f'.sq[data-i="{idx(u[:2])}"]').click(); pg.locator(f'.sq[data-i="{idx(u[2:])}"]').click()
        if i==1: time.sleep(1.2)
    for pg in (white,black): pg.wait_for_selector('#ov.on',timeout=8000)
    print('W modal:',white.inner_text('#ovT'),'|',white.inner_text('#ovP'))
    print('B modal:',black.inner_text('#ovT'),'|',black.inner_text('#ovP'))
    print('clocks',store['games'][gid]['clock'],'result',store['games'][gid]['result'])
    white.screenshot(path='/tmp/ace-o_over.png')
    print('users',{k:(v['nick'],v['rating'],v['w'],v['l']) for k,v in store['fs']['users'].items()})
    # review
    white.click('#ovB button.pri'); white.wait_for_function('document.querySelector("#prog").hidden',timeout=60000)
    print('review:',white.inner_text('#msg')[:120])
    white.click('#rNew'); white.wait_for_selector('#oSeek',timeout=5000)
    print('hist rows', white.locator('.hrow').count())
    # invite + resign + timeout game
    black.click('#ovB button:has-text("Yangi o‘yin")'); black.wait_for_selector('#oInv')
    A.wait_for_selector('#oInv'); A.click('#oInv')
    A.wait_for_selector('#oUrl'); url=A.input_value('#oUrl'); print('url',url)
    B.goto(url); B.wait_for_selector('#cRes',timeout=10000); A.wait_for_selector('#cRes',timeout=8000)
    gid2=[k for k in store['games'] if k!=gid][0]; g2=store['games'][gid2]
    W=A if g2['w']['uid']=='uA' else B; Bk=B if W is A else A
    W.wait_for_function('window.FZ.on.canMove()'); W.locator(f'.sq[data-i="{idx("d2")}"]').click(); W.locator(f'.sq[data-i="{idx("d4")}"]').click()
    Bk.wait_for_function('window.FZ.G.moves.length===1'); print('abort btn text:',Bk.inner_text('#cRes'))
    # timeout: black clock -> tiny
    with lock: store['games'][gid2]['clock']['b']=500
    W.wait_for_selector('#ov.on',timeout=8000); print('timeout:',W.inner_text('#ovT'),'|',W.inner_text('#ovP'))
    Bk.wait_for_selector('#ov.on',timeout=8000); print('loser:',Bk.inner_text('#ovP'))
    print('users',{k:(v['nick'],v['rating'],v['w'],v['l']) for k,v in store['fs']['users'].items()})
    Bk.screenshot(path='/tmp/ace-o_mobile.png')
    # profile after games + nick change
    A.goto('http://127.0.0.1:8766/#profil'); A.reload(); A.wait_for_selector('#pEdit',timeout=8000); A.wait_for_timeout(800)
    print('profile stats:',A.inner_text('.pstats').replace(chr(10),' | '))
    print('profile games:',A.locator('#profilePage .hrow').count())
    A.click('#pEdit'); A.fill('#pNick','Vali_2'); A.click('#pNickOk'); A.wait_for_selector('.err'); print('change taken:',A.inner_text('.err'))
    A.fill('#pNick','AliPro'); A.click('#pNickOk'); A.wait_for_selector('#pEdit',timeout=5000)
    print('new nick:',A.inner_text('.phead h1'), '| nicks:',sorted(store['fs']['nicks'].keys()))
    A.set_viewport_size({'width':390,'height':844}); A.wait_for_timeout(300); A.screenshot(path='/tmp/ace-prof_mob.png',full_page=True)
    A.set_viewport_size({'width':1300,'height':860}); A.screenshot(path='/tmp/ace-prof_desk.png')
    print('errs',A.errs,B.errs)
