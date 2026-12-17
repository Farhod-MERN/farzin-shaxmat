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
    for pg,nick in [(A,'Ali_1'),(B,'Vali_2')]:
        pg.goto('http://127.0.0.1:8766/'); pg.wait_for_timeout(400)
        pg.click('.nav[data-mode=profile]'); pg.wait_for_selector('#pIn',timeout=8000); pg.click('#pIn')
        pg.wait_for_selector('#pNick',timeout=8000); pg.fill('#pNick',nick); pg.click('#pSave'); pg.wait_for_selector('#pEdit',timeout=8000)
    print('status store:',{k:v.get('on') for k,v in store.get('status',{}).items()})
    # 1) do'st qo'shish
    A.fill('#fNick','vali_2'); A.click('#fAdd'); A.wait_for_selector('.frow',timeout=8000); A.wait_for_timeout(500)
    print('friend row:',A.inner_text('.frow').replace(chr(10),' '), '| online dot:',A.locator('.frow .dot2.on').count())
    A.fill('#fNick','Nobody'); A.click('#fAdd'); A.wait_for_selector('.err'); print('unknown:',A.inner_text('.err'))
    # 2) chaqirish
    A.click('.frow [data-c]'); A.wait_for_timeout(400)
    print('A waiting:',A.inner_text('#online h3'))
    B.wait_for_selector('#ov.on',timeout=8000); print('B invite modal:',B.inner_text('#ovP'))
    B.click('#ovB button.pri'); A.wait_for_selector('#cRes',timeout=8000); B.wait_for_selector('#cRes',timeout=8000)
    gid=[k for k,v in store['games'].items() if v.get('status')=='active'][0]; g=store['games'][gid]
    print('inbox after accept:',store.get('inbox'))
    cA='w' if g['w']['uid']=='uA' else 'b'; cB='b' if cA=='w' else 'w'
    print('presence:',{k:v.get('on') for k,v in g.get('pres',{}).items()})
    # 3) tayyor xabar
    A.click('#chips button[data-k="1"]'); B.wait_for_selector('.chatb',timeout=5000); print('B sees chat:',B.inner_text('.chatb'))
    B.screenshot(path='/tmp/ace-n_chat.png')
    # 4) raqib uzildi
    import time
    with lock: store['games'][gid]['pres'][cA]={'on':False,'at':int(time.time()*1000)-61000}
    B.wait_for_selector('#gWin',timeout=8000); print('B disc box:',B.inner_text('.offer')[:80])
    B.screenshot(path='/tmp/ace-n_disc.png')
    B.click('#gWin'); B.wait_for_selector('#ov.on',timeout=8000); print('B result:',B.inner_text('#ovT'),'|',B.inner_text('#ovP'))
    A.wait_for_selector('#ov.on',timeout=8000)
    # 5) qayta o'ynash
    B.click('#ovB button:has-text("Qayta o‘ynash")'); A.click('#ovB button:has-text("Yangi o‘yin")') if False else A.evaluate("document.querySelector('#ov').classList.remove('on')")
    A.wait_for_selector('#rmYes',timeout=8000); print('A rematch offer:',A.inner_text('.offer')[:70])
    A.click('#rmYes'); A.wait_for_function("document.querySelector('#cRes')&&!document.querySelector('#cAn')",timeout=8000); B.wait_for_function("document.querySelector('#cRes')&&!document.querySelector('#cAn')",timeout=8000)
    g2=[v for k,v in store['games'].items() if v.get('status')=='active' and k!=gid][0]
    print('rematch colors: A was',cA,'now',('w' if g2['w']['uid']=='uA' else 'b'),'| mode',g2.get('mode'))
    A.click('#cRes'); A.wait_for_timeout(300)
    # 6) reyting jadvali
    A.evaluate("document.querySelector('#ov').classList.remove('on')")
    A.evaluate("window.FZ.on.busy=()=>false"); A.evaluate("document.querySelector('.nav[data-mode=leader]').click()")
    A.wait_for_selector('.lrow',timeout=8000); print('leader rows:',A.locator('.lrow').count(),'|',A.inner_text('.lb').replace(chr(10),' ')[:120])
    A.screenshot(path='/tmp/ace-n_lead.png')
    A.click('.lrow:not(.me)'); A.wait_for_selector('#pvCh',timeout=8000); print('public profile:',A.inner_text('.phead h1'),'| buttons:',A.inner_text('.pact').replace(chr(10),' '))
    A.set_viewport_size({'width':390,'height':844}); A.wait_for_timeout(300); A.screenshot(path='/tmp/ace-n_pub_m.png',full_page=True)
    print('errs',A.errs,B.errs)
