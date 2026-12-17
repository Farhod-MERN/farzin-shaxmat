import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
import subprocess,time,sys
srv=subprocess.Popen(['python3','-m','http.server','8778'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  for W,H in [(1300,900),(390,844)]:
    pg=b.new_page(viewport={'width':W,'height':H})
    pg.route('**/fonts.googleapis.com/**',lambda r:r.abort());pg.route('**/gstatic.com/**',lambda r:r.abort())
    e=[];pg.on('pageerror',lambda x:e.append(str(x)))
    pg.goto('http://127.0.0.1:8778/');pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_timeout(1200)
    if W<500: pg.click('#burger');pg.wait_for_timeout(300)
    pg.click('#visBtn');pg.wait_for_timeout(300)
    pg.click('[data-bt=wood]');pg.click('[data-ps=merida]');pg.wait_for_timeout(600)
    pg.screenshot(path=f'/tmp/ace-vis_{W}.png')
    pg.click('#visX');pg.evaluate("startGame()");pg.wait_for_timeout(800)
    pg.screenshot(path=f'/tmp/ace-visg_{W}.png')
    pg.reload();pg.wait_for_timeout(1000)
    print(W,'persist',pg.evaluate("[document.documentElement.dataset.bt,document.getElementById('psStyle').textContent.length]"),'errs',e)
finally: srv.kill()
