import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import sys
W=int(sys.argv[1]) if len(sys.argv)>1 else 1300
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':W,'height':900 if W>500 else 844})
    pg.route('**/fonts.googleapis.com/**',lambda r:r.abort());pg.route('**/gstatic.com/**',lambda r:r.abort())
    e=[];pg.on('pageerror',lambda x:e.append(str(x)));pg.on('console',lambda m:m.type=='error' and e.append(m.text))
    pg.goto('http://127.0.0.1:8776/');pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1500)
    pg.evaluate("()=>{FZ.G.mode='guide';FZ.G.pick='w';FZ.G.level=2;FZ.G.tcI=0}")
    pg.evaluate("startGame()")
    def waitsf():
        for _ in range(100):
            if pg.evaluate("!!(FZ.G.map&&FZ.G.map.sfTop&&!FZ.G.map.src.includes('hisoblanmoqda')&&FZ.G.st.t===FZ.G.me&&!FZ.G.busy)"):return True
            pg.wait_for_timeout(150)
        return False
    print('sf ready',waitsf())
    cnt=lambda: pg.evaluate("[document.querySelectorAll('#board .gd,#board .gr').length,document.querySelectorAll('#board .gpk').length,document.querySelectorAll('#board svg.arrow').length]")
    print('eye0 dots/gpk/arrows',cnt(),'|',pg.inner_text('#gInfo')[:70])
    for k in range(3):
        pg.click('#eyeBtn');pg.wait_for_timeout(150)
        print(f'eye{k+1}',cnt(),pg.inner_text('#eyeN'),'|',pg.inner_text('#gInfo')[:90].replace('\n',' '))
    pg.screenshot(path=f'/tmp/ace-eye3_{W}.png')
    print('btn disabled at 3:',pg.evaluate("document.querySelector('#eyeBtn').disabled"),'hintBtn:',pg.inner_text('#hintBtn'))
    # play best move, check reset
    pg.evaluate("userMove(FZ.G.map.list[0].m)")
    pg.wait_for_timeout(300);print('fb:',pg.inner_text('#msg')[:80])
    waitsf();print('next turn eye',pg.inner_text('#eyeN'),cnt())
    # play a couple of decent moves then a terrible one
    pg.evaluate("userMove(FZ.G.map.list[0].m)");waitsf()
    worst=pg.evaluate("(()=>{const L=FZ.G.map.list;const x=L[L.length-1];return FZ.san(FZ.G.st,x.m,FZ.G.legal)+' '+x.v})()")
    print('worst',worst)
    pg.evaluate("window._W=FZ.G.map.list[FZ.G.map.list.length-1].m;userMove(window._W)")
    for _ in range(40):
        if pg.evaluate("!!FZ.G.pend||(!FZ.G.busy&&FZ.G.st.t===FZ.G.me)"):break
        pg.wait_for_timeout(150)
    print('pend?',pg.evaluate("!!FZ.G.pend"),'|',pg.inner_text('#gInfo')[:160].replace('\n',' '))
    pg.screenshot(path=f'/tmp/ace-pend_{W}.png')
    nm=pg.evaluate("FZ.G.moves.length")
    pg.click('[data-a=retry]');pg.wait_for_timeout(200)
    print('after retry moves',nm,'->',pg.evaluate("FZ.G.moves.length"),'retry',pg.evaluate("FZ.G.gs.retry"),'canMove',pg.evaluate("!FZ.G.busy&&FZ.G.st.t===FZ.G.me&&(FZ.G.phase!=='review'||FZ.G.fix.state==='play')"),'eye',pg.inner_text('#eyeN'))
    pg.evaluate("userMove(FZ.fromUci(FZ.G.st,FZ.uciOf(window._W)))")
    for _ in range(40):
        if pg.evaluate("!!FZ.G.pend"):break
        pg.wait_for_timeout(150)
    pg.click('[data-a=go]');pg.wait_for_timeout(100);print('continue msg:',pg.inner_text('#msg')[:120])
    waitsf();print('gs',pg.evaluate("JSON.stringify(FZ.G.gs)"))
    pg.wait_for_timeout(1500)
    if not pg.evaluate("!!FZ.G.over"):
        pg.click('#resignBtn');pg.wait_for_timeout(200);pg.click('#ovB button.pri')
    pg.wait_for_timeout(900)
    print('modal:',pg.inner_text('#ovP')[-150:])
    pg.screenshot(path=f'/tmp/ace-sum_{W}.png')
    pg.click('#ovB button.pri')  # O'yin tahlili
    for _ in range(120):
        if pg.evaluate("FZ.G.rv&&FZ.G.rv.done>=FZ.G.rv.pos.length"):break
        pg.wait_for_timeout(250)
    pg.wait_for_timeout(200)
    print('fixbox:',pg.inner_text('#fixBox'))
    if pg.locator('.fixgo').count():
        pg.click('.fixgo');pg.wait_for_timeout(200);print('fix1:',pg.inner_text('#fixBox')[:200].replace('\n',' '),'canMove',pg.evaluate("!FZ.G.busy&&FZ.G.st.t===FZ.G.me&&(FZ.G.phase!=='review'||FZ.G.fix.state==='play')"))
        # wrong move: pick a random legal move not best
        pg.evaluate("(()=>{const R=FZ.G.rv,j=FZ.G.fix.L[FZ.G.fix.k];const b=R.an[j].best;const L=FZ.legal(FZ.G.st);const m=L.find(x=>FZ.uciOf(x)!==b&&FZ.uciOf(x)!==FZ.uciOf(R.moves[j]))||L[0];userMove(m)})()")
        for _ in range(40):
            if pg.evaluate("FZ.G.fix.state!=='wait'"):break
            pg.wait_for_timeout(150)
        print('wrong:',pg.inner_text('#fixBox')[:200].replace('\n',' '))
        pg.evaluate("(()=>{const R=FZ.G.rv,j=FZ.G.fix.L[FZ.G.fix.k];if(FZ.G.fix.state==='play')userMove(FZ.fromUci(FZ.G.st,R.an[j].best))})()")
        for _ in range(40):
            if pg.evaluate("FZ.G.fix.state!=='wait'"):break
            pg.wait_for_timeout(150)
        print('best:',pg.inner_text('#fixBox')[:200].replace('\n',' '))
        pg.screenshot(path=f'/tmp/ace-fix_{W}.png')
        while pg.evaluate("FZ.G.fix&&FZ.G.fix.state!=='end'"):
            if pg.evaluate("FZ.G.fix.state==='play'"):pg.click('[data-f=show]')
            pg.wait_for_timeout(100);pg.click('[data-f=next]');pg.wait_for_timeout(100)
        print('end:',pg.inner_text('#fixBox').replace('\n',' '))
        pg.click('[data-f=end]');pg.wait_for_timeout(200);print('after end fix',pg.evaluate("FZ.G.fix"),pg.evaluate("FZ.G.st===FZ.G.rv.pos[FZ.G.rv.pos.length-1]"))
    pg.evaluate("toSetup()");pg.wait_for_timeout(200)
    print('ghist:',pg.inner_text('#gHist')[:200].replace('\n',' '))
    pg.screenshot(path=f'/tmp/ace-setup_{W}.png',full_page=False)
    print('errs',e)
