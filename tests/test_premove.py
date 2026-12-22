import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import subprocess,time
srv=subprocess.Popen(['python3','-m','http.server','8783'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
idx=lambda s:'abcdefgh'.index(s[0])+(8-int(s[1]))*8
try:
 with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':1300,'height':900})
  pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
  e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.goto('http://127.0.0.1:8783/');pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1500)
  pg.evaluate("()=>{FZ.G.mode='coach';FZ.G.pick='w';FZ.G.level=6;FZ.G.tcI=0}");pg.click("#playBtn");pg.wait_for_timeout(500);print("started via button:",pg.evaluate("FZ.G.phase"));assert pg.evaluate("FZ.G.phase")=="game"
  pg.click(f'.sq[data-i="{idx("e2")}"]');pg.click(f'.sq[data-i="{idx("e4")}"]');pg.wait_for_timeout(150)
  print('bot turn:',pg.evaluate("FZ.G.st.t"),'busy',pg.evaluate("FZ.G.busy"))
  pg.click(f'.sq[data-i="{idx("g1")}"]');pg.click(f'.sq[data-i="{idx("f3")}"]');pg.wait_for_timeout(50)
  print('pre set:',pg.evaluate("FZ.G.pre"),'pre squares:',pg.locator('.sq.pre').count())
  pg.wait_for_timeout(4000)
  print('moves:',pg.evaluate("FZ.G.sans.join(' ')"),'| pre now:',pg.evaluate("FZ.G.pre"))
  print('errs',e)
finally: srv.kill()
