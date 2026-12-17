import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':1300,'height':900})
  pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
  e=[];pg.on('pageerror',lambda x:e.append(str(x)))
  pg.goto('http://127.0.0.1:8776/');pg.evaluate("localStorage.clear();localStorage.setItem('ace-lang','en')");pg.reload();pg.wait_for_timeout(1500)
  print(pg.inner_text('.navwrap').replace('\n',' | '))
  print(pg.inner_text('#setup')[:300].replace('\n',' | '))
  pg.evaluate("startGame()");pg.wait_for_timeout(600);print('ctl:',pg.inner_text('#ctl').replace('\n',' '))
  pg.screenshot(path='/tmp/ace-i18n.png');print('errs',e)
