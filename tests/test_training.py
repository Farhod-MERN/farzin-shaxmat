import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import subprocess,time,sys
W=int(sys.argv[1]) if len(sys.argv)>1 else 1300
srv=subprocess.Popen(['python3','-m','http.server','8781'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
def wait(pg,cond,t=60):
    for _ in range(t*5):
        if pg.evaluate(cond):return True
        pg.wait_for_timeout(200)
    return False
try:
 with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':W,'height':900 if W>500 else 844})
  pg.route('**/fonts.googleapis.com/**',lambda r:r.abort());pg.route('**/gstatic.com/**',lambda r:r.abort())
  e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.goto('http://127.0.0.1:8781/');pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1500)
  # validate data
  print('data check:',pg.evaluate("""(()=>{const F=FZ,bad=[];for(const o of TRAIN.OPENINGS)for(const[n,l]of o.lines){let st=F.fromFen(F.START);for(const u of l.split(' ')){const m=F.fromUci(st,u);if(!m){bad.push(o.id+':'+n+':'+u);break}st=F.make(st,m)}}
   for(const g of TRAIN.ENDGAMES){const st=F.fromFen(g.fen);const opp={...st,t:st.t==='w'?'b':'w'};if(F.inCheck(opp))bad.push('check '+g.id);if(!F.legal(st).length)bad.push('nomove '+g.id)}return bad})()"""))
  pg.click('.nav[data-mode=train]') if W>500 else (pg.click('#burger'),pg.wait_for_timeout(300),pg.click('.nav[data-mode=train]'))
  pg.wait_for_timeout(300);print('tabs:',pg.inner_text('.ttabs'))
  # opening trainer: sicilian as black
  pg.click('[data-tab=open]');pg.click('[data-open=sicilian]');pg.wait_for_timeout(900)
  for i in range(8):
    u=pg.evaluate("(()=>{const R=TRAIN;return null})()")
    st=pg.evaluate("FZ.G.st.t")
    want=pg.evaluate("(()=>{const L=TRAIN.OPENINGS.find(o=>o.id==='sicilian').lines[0][1].split(' ');let st=FZ.fromFen(FZ.START),i=0;return L})()")
    break
  # play the line by userMove
  line=pg.evaluate("TRAIN.OPENINGS.find(o=>o.id==='sicilian').lines[0][1].split(' ')")
  # first a wrong move
  pg.evaluate("userMove(FZ.legal(FZ.G.st).find(m=>FZ.uciOf(m)==='a7a6'))");pg.wait_for_timeout(200)
  print('wrong:',pg.inner_text('.tmsg')[:80])
  for k in range(1,len(line),2):
    wait(pg,f"FZ.G.st.t==='b'",5);pg.wait_for_timeout(500)
    pg.evaluate(f"userMove(FZ.fromUci(FZ.G.st,'{line[k]}'))");pg.wait_for_timeout(100)
  pg.wait_for_timeout(700);print('open done:',pg.inner_text('.tmsg')[:80])
  pg.screenshot(path=f'/tmp/ace-tr_open_{W}.png')
  pg.click('[data-a=back]');pg.wait_for_timeout(200)
  # board analysis via PGN
  pg.click('[data-tab=board]');pg.wait_for_timeout(200)
  pg.fill('#tPgn','[White "Siz"]\n[Black "Ali"]\n[Result "0-1"]\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4? 4. Nxe5 Qg5 5. Nxf7?? Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1')
  pg.click('[data-a=bpgn]');wait(pg,"FZ.G.rv&&FZ.G.rv.done>=FZ.G.rv.pos.length",90);pg.wait_for_timeout(400)
  print('review:',pg.inner_text('#msg')[:140])
  print('mist saved:',pg.evaluate("JSON.parse(localStorage.getItem('ace-mist')||'[]').length"))
  # mist trainer
  pg.click('.nav[data-mode=train]') if W>500 else (pg.click('#burger'),pg.wait_for_timeout(300),pg.click('.nav[data-mode=train]'))
  pg.wait_for_timeout(300);pg.click('[data-tab=mist]');pg.wait_for_timeout(200)
  print('mist tab:',pg.inner_text('.tstat').replace('\n',' '))
  pg.click('[data-a=mstart]');pg.wait_for_timeout(300);print('mist q:',pg.inner_text('.tmsg')[:100])
  pg.evaluate("(()=>{const e=JSON.parse(localStorage.getItem('ace-mist'))[0];userMove(FZ.fromUci(FZ.G.st,e.best))})()")
  wait(pg,"!document.querySelector('.tmsg').textContent.includes('tekshiril')",20);print('mist ok:',pg.inner_text('.tmsg')[:120])
  print('due:',pg.evaluate("JSON.parse(localStorage.getItem('ace-mist'))[0].due-Date.now()>80000000"))
  pg.screenshot(path=f'/tmp/ace-tr_mist_{W}.png')
  pg.click('[data-a=back]')
  # free board
  pg.click('[data-tab=board]');pg.click('[data-a=bfree]');wait(pg,"!!document.querySelector('.tlines')",20)
  print('board lines:',pg.inner_text('.tlines').replace('\n',' | ')[:150])
  pg.evaluate("userMove(FZ.fromUci(FZ.G.st,'e2e4'))");wait(pg,"!!document.querySelector('.tlines')&&FZ.G.st.t==='b'",20);pg.wait_for_timeout(1800)
  print('after e4:',pg.inner_text('.tev'))
  pg.screenshot(path=f'/tmp/ace-tr_board_{W}.png')
  pg.click('#tctl [data-a=bundo]');pg.wait_for_timeout(200);print('undo turn:',pg.evaluate("FZ.G.st.t"))
  pg.click('#tctl [data-a=back]');pg.wait_for_timeout(200)
  # endgame promote
  pg.click('[data-tab=end]');pg.click('[data-end=kp]');pg.wait_for_timeout(500)
  print('end title:',pg.inner_text('#title'),'| phase',pg.evaluate("FZ.G.phase"))
  for i in range(30):
    if pg.evaluate("!!FZ.G.over"):break
    wait(pg,"FZ.G.over||(FZ.G.st.t===FZ.G.me&&!FZ.G.busy)",15)
    if pg.evaluate("!!FZ.G.over"):break
    # use stockfish best for me
    pg.evaluate("(async()=>{const r=await FZ.sfGo(FZ.toFen(FZ.G.st),{movetime:300,depth:14});window._b=r&&r.best})()");pg.wait_for_timeout(700)
    pg.evaluate("userMove(FZ.fromUci(FZ.G.st,window._b))");pg.wait_for_timeout(300)
  pg.wait_for_timeout(800);print('end modal:',pg.inner_text('#ovT'),'|',pg.inner_text('#ovP'))
  pg.click('#ovB button:has-text("Mashg")');pg.wait_for_timeout(300)
  print('end list:',pg.inner_text('[data-end=kp]'))
  pg.click('[data-tab=arch]');pg.wait_for_timeout(200);print('arch:',pg.inner_text('.tlist')[:200].replace('\n',' '))
  pg.screenshot(path=f'/tmp/ace-tr_arch_{W}.png')
  pg.click('[data-arch]');wait(pg,"FZ.G.phase==='review'",5);print('arch review phase:',pg.evaluate("FZ.G.phase"))
  print('errs',e)
finally: srv.kill()
