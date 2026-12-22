import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
HERE = os.path.dirname(os.path.abspath(__file__))
# Yangi bosqichlar: masala mavzulari, import, «O'sishim», Chess960, strelkalar, natija rasmi,
# kirill yozuvi, Telegram Mini App, bulut sinxronlash, moderatsiya, bloklash
import json, threading, http.server, functools, time, re, urllib.parse
from playwright.sync_api import sync_playwright

class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.wasm': 'application/wasm'}
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8771), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:8771/'
store = {}; lock = threading.Lock()
def seg(p): return [s for s in p.split('/') if s]
def dget(p):
    n = store
    for s in seg(p):
        if not isinstance(n, dict) or s not in n: return None
        n = n[s]
    return n
def dset(p, v):
    ss = seg(p); n = store
    for s in ss[:-1]: n = n.setdefault(s, {})
    if v is None: n.pop(ss[-1], None)
    else: n[ss[-1]] = v
def g(p):
    with lock: return json.dumps(dget(p))
def st(p, j):
    with lock: dset(p, json.loads(j))
def cas(p, old, new):
    with lock:
        if json.dumps(dget(p), sort_keys=True) != json.dumps(json.loads(old), sort_keys=True): return False
        dset(p, json.loads(new)); return True
CFG = 'export const firebaseConfig={apiKey:"x",databaseURL:"https://x",projectId:"x",authDomain:"x",appId:"x"};'
MOCK = open(os.path.join(HERE, 'mock', 'mockfb.js')).read()
PGNS = json.load(open(os.path.join(HERE, 'fixtures', 'import_pgns.json')))
FAILS = []

def check(name, cond, info=''):
    print(('OK   ' if cond else 'FAIL ') + name + ((' :: ' + str(info)[:400]) if (info != '' and not cond) else ''))
    if not cond: FAILS.append(name)

def ctx(b, uid=None, name='Ali', extra='', mock=True, w=1300, h=880, mobile=False):
    c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=mobile, has_touch=mobile)
    if mock:
        c.expose_function('__dbGet', g); c.expose_function('__dbSet', st); c.expose_function('__dbCas', cas)
        c.add_init_script((f"window.__MOCK_USER__={{uid:'{uid}',email:'{name.lower()}@x.uz',displayName:'{name}'}};" if uid else '') + extra + MOCK)
        c.route('**/firebase-config.js', lambda r: r.fulfill(body=CFG, content_type='text/javascript'))
    c.route('**/fonts.googleapis.com/**', lambda r: r.abort()); c.route('**/fonts.gstatic.com/**', lambda r: r.abort())
    pg = c.new_page(); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e) + ' @ ' + str(getattr(e, 'stack', ''))[:400]))
    return c, pg

def text(pg, sel='body'): return pg.evaluate(f"document.querySelector({json.dumps(sel)}).innerText")
def bad_text(pg, sel):
    t = text(pg, sel); return [w for w in ['undefined', 'NaN', '[object', 'null '] if w in t]
idx = lambda s: 'abcdefgh'.index(s[0]) + (8 - int(s[1])) * 8
def sq_center(pg, i):
    bb = pg.locator(f'#board .sq[data-i="{i}"]').bounding_box(); return bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2

SEED = """(()=>{const now=Date.now(),D=864e5,acc=[],prh=[],arch=[];
  for(let i=0;i<15;i++)acc.push({id:'g'+i,d:now-(15-i)*D,acc:60+i*2,k:i%2?'coach':'online',me:'w',op:i%3?'Italyan partiyasi':'Sitsiliya himoyasi',n:30,ph:{o:[10,1,0],m:[12,2,1],e:[8,0,1]}});
  for(let i=0;i<20;i++)prh.push({t:now-(20-i)*D,r:1000+i*7});
  const mv='e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6'.split(' ');
  for(let i=0;i<6;i++)arch.push({d:now-i*D,k:'coach',t:'Usta',me:'w',res:['w','l','d'][i%3],why:'x',f0:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR',mv});
  localStorage.setItem('ace-acc',JSON.stringify(acc));localStorage.setItem('ace-prh',JSON.stringify(prh));localStorage.setItem('ace-arch',JSON.stringify(arch));
  localStorage.setItem('farzin-pz',JSON.stringify({r:1133,ts:{fork:{ok:2,n:8},pin:{ok:5,n:6},mateIn2:{ok:1,n:5}}}))})()"""

TG_STUB = """window.__TGCALLS__=[];(function(){var L=function(n){return function(){window.__TGCALLS__.push(n)}};
  var h=location.hash,m=/tgWebAppData=([^&]*)/.exec(h);window.Telegram={WebApp:{initData:m?decodeURIComponent(m[1]):'',initDataUnsafe:{start_param:'s_masalalar'},version:'7.10',
  isVersionAtLeast:function(v){var a=v.split('.').map(Number),b=[7,10];return a[0]<b[0]||(a[0]===b[0]&&(a[1]||0)<=b[1])},ready:L('ready'),expand:L('expand'),disableVerticalSwipes:L('disableVerticalSwipes'),setHeaderColor:L('setHeaderColor'),
  setBackgroundColor:L('setBackgroundColor'),setBottomBarColor:L('setBottomBarColor'),onEvent:L('onEvent'),enableClosingConfirmation:L('closeOn'),disableClosingConfirmation:L('closeOff'),
  BackButton:{show:L('back.show'),hide:L('back.hide'),onClick:function(f){window.__TGBACK__=f}},HapticFeedback:{impactOccurred:L('haptic'),notificationOccurred:L('haptic'),selectionChanged:L('haptic')},
  openTelegramLink:function(u){window.__TGCALLS__.push('link:'+u)},openLink:L('openLink'),viewportStableHeight:700}}})();"""
INIT = 'user=%7B%22id%22%3A1%2C%22first_name%22%3A%22Ali%22%2C%22username%22%3A%22ali_tg%22%7D&auth_date=1766400000&hash=abc'

with sync_playwright() as p:
    b = p.chromium.launch()

    # ---------- 1. Masala mavzulari ----------
    c, pg = ctx(b, mock=False); pg.goto(BASE); pg.wait_for_timeout(800)
    pg.click('.nav[data-mode="puzzle"]'); pg.wait_for_function('FZ.P.list&&FZ.P.cur', timeout=15000)
    pg.click('#ptabs button[data-m="themes"]'); pg.wait_for_timeout(300)
    nb = pg.locator('#pThemes .thgrid button').count()
    check('themes tab visible', pg.locator('#pThemes').is_visible() and nb >= 20, nb)
    pg.click('#pThemes [data-th="fork"]'); pg.wait_for_timeout(1500)
    th = pg.evaluate('({m:FZ.P.mode,t:FZ.P.theme,cur:FZ.P.cur&&FZ.P.cur.th,sel:document.querySelector("#pTheme").value})')
    check('theme puzzle started', th['m'] == 'rated' and th['t'] == 'fork' and 'fork' in (th['cur'] or []) and th['sel'] == 'fork', th)
    n0 = pg.evaluate("(FZ.P.ts.fork||{n:0}).n"); prh0 = pg.evaluate("JSON.parse(localStorage.getItem('ace-prh')||'[]').length")
    pg.wait_for_function("FZ.P.state==='play'", timeout=8000)
    pg.click('#pSol'); pg.wait_for_function("FZ.P.state==='done'", timeout=15000)
    n1 = pg.evaluate("(FZ.P.ts.fork||{n:0}).n"); prh1 = pg.evaluate("JSON.parse(localStorage.getItem('ace-prh')||'[]').length")
    check('theme stats + rating history recorded', n1 == n0 + 1 and prh1 == prh0 + 1, (n0, n1, prh0, prh1))
    pg.click('#ptabs button[data-m="themes"]'); pg.wait_for_timeout(200); pg.click('#pNext'); pg.wait_for_timeout(800)
    check('mixed puzzles resets theme', pg.evaluate("FZ.P.mode") == 'rated' and pg.evaluate("FZ.P.theme") == '')
    check('no page errors (themes)', not pg.errs, pg.errs)
    c.close()

    # ---------- 2. Import + tez tahlil + O'sishim ----------
    c, pg = ctx(b, mock=False)
    games = [{'id': f'https://lichess.org/t{i}', 'pgn': PGNS[i], 'white': ['TestUser', 'Opp2', 'TestUser'][i], 'black': ['Opp1', 'TestUser', 'Opp3'][i],
              'wr': 1500, 'br': 1480, 'res': ['1-0', '0-1', '1/2-1/2'][i], 'at': 1766000000000 + i * 86400000, 'tc': 'blitz'} for i in range(3)]
    calls = []
    def imp(route):
        calls.append(route.request.url); route.fulfill(status=200, content_type='application/json', body=json.dumps({'games': games}))
    c.route('**/api/import**', imp)
    pg.goto(BASE + '#mashgulot'); pg.wait_for_timeout(900)
    pg.click('#train [data-tab="imp"]'); pg.wait_for_timeout(200)
    pg.click('#train [data-isite="lichess"]'); pg.fill('#iUser', 'TestUser'); pg.click('#train [data-a="iload"]')
    pg.wait_for_selector('#train [data-imp="2"]', timeout=8000)
    check('import list shown', pg.locator('#train [data-imp]').count() == 3 and calls and 'site=lichess' in calls[0], calls)
    pg.click('#train [data-a="ibatch"]')
    pg.wait_for_selector('#train [data-a="igrow"]', timeout=240000)
    acc = pg.evaluate("JSON.parse(localStorage.getItem('ace-acc')||'[]')"); arch = pg.evaluate("JSON.parse(localStorage.getItem('ace-arch')||'[]')")
    impd = pg.evaluate("JSON.parse(localStorage.getItem('ace-imp')||'{}')")
    check('batch analysis recorded 3 games', len(acc) == 3 and all(a['k'] == 'import' for a in acc) and len([a for a in arch if a['k'] == 'import']) == 3, (len(acc), len(arch)))
    check('import done marks saved', len(impd.get('done', {})) == 3 and impd.get('user') == 'TestUser' and impd.get('site') == 'lichess', impd)
    check('sides detected', sorted(a['me'] for a in acc) == ['b', 'w', 'w'], [a['me'] for a in acc])
    mist = pg.evaluate("JSON.parse(localStorage.getItem('ace-mist')||'[]')")
    check('mistakes have phase', len(mist) > 0 and all(m.get('ph') in ('o', 'm', 'e') for m in mist), len(mist))
    pg.click('#train [data-a="igrow"]'); pg.wait_for_timeout(600)
    check('grow page opened', pg.evaluate("FZ.G.phase") == 'grow' and pg.locator('#growPage .gch svg').count() >= 1)
    check('grow page text clean', not bad_text(pg, '#growPage'), bad_text(pg, '#growPage'))
    pg.goto(BASE + '#mashgulot'); pg.wait_for_timeout(700); pg.click('#train [data-tab="imp"]'); pg.wait_for_timeout(150)
    pg.click('#train [data-a="iload"]'); pg.wait_for_selector('#train [data-imp="0"]', timeout=8000)
    pg.click('#train [data-imp="1"]'); pg.wait_for_timeout(500)
    check('single import review opens as black', pg.evaluate("FZ.G.phase") == 'review' and pg.evaluate("FZ.G.me") == 'b' and pg.evaluate("FZ.G.flip") == True)
    check('no page errors (import)', not pg.errs, pg.errs)
    c.close()

    # ---------- 3. O'sishim: tayyor ma'lumotlar bilan grafiklar ----------
    c, pg = ctx(b, mock=False); c.add_init_script(SEED)
    pg.goto(BASE + '#osish'); pg.wait_for_timeout(1000)
    check('grow via hash', pg.evaluate("FZ.G.phase") == 'grow')
    nch = pg.locator('#growPage .gch').count(); ncol = pg.locator('#growPage .gcol svg path').count(); nhb = pg.locator('#growPage .hb').count(); nops = pg.locator('#growPage .gop').count()
    check('grow charts rendered', nch >= 2 and ncol == 3 and nhb == 3 and nops >= 1, (nch, ncol, nhb, nops))
    t = text(pg, '#growPage')
    check('grow stats', '1133' in t and 'Italyan partiyasi' in t and 'Vilka' in t and 'Tavsiyalar' in t, t[:500])
    check('grow text clean', not bad_text(pg, '#growPage'), bad_text(pg, '#growPage'))
    bb = pg.locator('#growPage .gch[data-ch="acc"] svg').bounding_box()
    pg.mouse.move(bb['x'] + bb['width'] * 0.6, bb['y'] + bb['height'] / 2); pg.wait_for_timeout(150)
    tip = pg.locator('#growPage .gch[data-ch="acc"] .gtip')
    check('chart hover tooltip', tip.is_visible() and '%' in tip.inner_text(), tip.inner_text() if tip.count() else '')
    pg.locator('#growPage .gch[data-ch="prh"]').focus(); pg.keyboard.press('ArrowLeft'); pg.wait_for_timeout(100)
    check('chart keyboard tooltip', pg.locator('#growPage .gch[data-ch="prh"] .gtip').is_visible())
    pg.screenshot(path='/tmp/ace-grow.png', full_page=True)
    pg.click('#growPage .hb[data-go="th:mateIn2"]'); pg.wait_for_function("FZ.G.phase==='puzzle'&&FZ.P.cur", timeout=15000)
    check('weak theme opens themed puzzles', pg.evaluate("FZ.P.theme") == 'mateIn2' and 'mateIn2' in pg.evaluate("FZ.P.cur.th"))
    c2, pm = ctx(b, mock=False, w=390, h=820, mobile=True); c2.add_init_script(SEED); pm.goto(BASE + '#osish'); pm.wait_for_timeout(1000)
    ow = pm.evaluate("Math.max(...[...document.querySelectorAll('#growPage .gch svg, #growPage .gcol svg')].map(s=>s.getBoundingClientRect().right))")
    sw = pm.evaluate("document.documentElement.scrollWidth")
    check('grow fits mobile width', ow <= 390 and sw <= 392, (ow, sw)); pm.screenshot(path='/tmp/ace-grow-m.png', full_page=True)
    check('no page errors (grow)', not pg.errs and not pm.errs, pg.errs + pm.errs)
    c2.close(); c.close()

    # ---------- 4. Chess960 ----------
    c, pg = ctx(b, mock=False); pg.goto(BASE); pg.wait_for_timeout(800)
    fen = 'rk2r3/pppppppp/8/8/8/8/PPPPPPPP/RK2R3 w EAea - 0 1'
    pg.evaluate(f"FZ.startGame({{id:'t960',fen:'{fen}',title:'960 test',goal:'win',intro:'x'}})"); pg.wait_for_timeout(400)
    lg = pg.evaluate("FZ.G.legal.filter(m=>m.cs).map(m=>FZ.uciOf(m)+':'+m.cs)")
    check('960 castling moves generated', sorted(lg) == ['b1a1:Q', 'b1e1:K'], lg)
    x, y = sq_center(pg, idx('b1')); pg.mouse.click(x, y); x, y = sq_center(pg, idx('g1')); pg.mouse.click(x, y); pg.wait_for_timeout(300)
    after = pg.evaluate("({k:FZ.G.st.b[62],r:FZ.G.st.b[61],e1:FZ.G.st.b[60],san:FZ.G.sans[0],fen:FZ.toFen(FZ.G.st)})")
    check('960 O-O by clicking king->g1', after['k'] == 'K' and after['r'] == 'R' and after['e1'] is None and after['san'] == 'O-O', after)
    pg.wait_for_function('FZ.G.moves.length>=2', timeout=30000)
    check('engine replies in 960', pg.evaluate("FZ.G.moves.length") >= 2 and not pg.errs, pg.errs)
    pg.evaluate("FZ.toSetup()"); pg.wait_for_timeout(200)
    pg.check('#x960'); pg.click('#asBox [data-c="b"]'); pg.click('#playBtn'); pg.wait_for_timeout(300)
    g960 = pg.evaluate("({n:FZ.G.n960,f0:FZ.G.f0,t:document.querySelector('#title').textContent})")
    check('random 960 game', isinstance(g960['n'], int) and re.search(r' w [A-H]{2}[a-h]{2} ', g960['f0']) is not None and 'Chess960' in g960['t'], g960)
    pg.wait_for_function('FZ.G.moves.length>=1', timeout=30000)
    pg.evaluate("localStorage.removeItem('farzin-game')")
    # To'liq FEN (qora yuradi) to'g'ri o'qiladi: Filidor endshpili va "Xatolarim"dagi qora pozitsiya
    ph = pg.evaluate("(()=>{const e=TRAIN.ENDGAMES.find(x=>x.id==='philidor');FZ.startGame({id:e.id,fen:e.fen,title:e.title,goal:e.goal,hold:e.hold,intro:e.d});return {me:FZ.G.me,t:FZ.G.st.t,c:FZ.G.st.c}})()")
    check('black-to-move endgame: user plays black', ph['me'] == 'b' and ph['t'] == 'b' and ph['c'] == {'K': 0, 'Q': 0, 'k': 0, 'q': 0}, ph)
    pg.evaluate("localStorage.removeItem('farzin-game')")
    pg.evaluate("localStorage.setItem('ace-mist',JSON.stringify([{id:'x',fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',best:'b8c6',ev:{cp:0},played:'f6',cls:'mist',due:0,n:0,at:1,u:1}]));TRAIN.reload();TRAIN.open('mist')")
    pg.click('#train [data-a="mstart"]'); pg.wait_for_timeout(300)
    mm = pg.evaluate("({me:FZ.G.me,t:FZ.G.st.t,can:FZ.G.legal.some(m=>FZ.uciOf(m)==='b8c6')})")
    check('black mistake position playable', mm['me'] == 'b' and mm['t'] == 'b' and mm['can'], mm)
    check('no page errors (960)', not pg.errs, pg.errs)
    c.close()

    # ---------- 5. Strelka va doiralar, animatsiya, natija rasmi ----------
    c, pg = ctx(b, mock=False); pg.goto(BASE); pg.wait_for_timeout(800)
    pg.click('#asBox [data-c="w"]'); pg.click('#playBtn'); pg.wait_for_timeout(300)
    x1, y1 = sq_center(pg, idx('e2')); x2, y2 = sq_center(pg, idx('e4'))
    pg.mouse.move(x1, y1); pg.mouse.down(button='right'); pg.mouse.move(x2, y2, steps=4); pg.mouse.up(button='right'); pg.wait_for_timeout(100)
    pg.mouse.move(x2, y2); pg.mouse.down(button='right'); pg.mouse.up(button='right'); pg.wait_for_timeout(100)
    d = pg.evaluate("({lines:document.querySelectorAll('#board svg.arrow line').length,circ:document.querySelectorAll('#board svg.arrow circle').length})")
    check('user arrow + circle drawn', d['lines'] >= 1 and d['circ'] == 1, d)
    x, y = sq_center(pg, idx('a6')); pg.mouse.click(x, y); pg.wait_for_timeout(100)
    d = pg.evaluate("document.querySelectorAll('#board svg.arrow').length")
    check('left click clears drawings', d == 0, d)
    pg.mouse.click(x1, y1); pg.mouse.click(x2, y2); pg.wait_for_timeout(40)
    trn = pg.evaluate("(()=>{const e=document.querySelector('#board .sq[data-i=\"%d\"] .pc');return e?e.getAnimations().length:-1})()" % idx('e4'))
    check('click move animates', trn >= 1, trn)
    pg.wait_for_function('FZ.G.moves.length>=2', timeout=20000)
    pg.evaluate("document.querySelector('#resignBtn').click()"); pg.wait_for_timeout(300)
    if pg.locator('#ov.on').count(): pg.locator('#ov.on #ovB button.pri').first.click(); pg.wait_for_timeout(300)
    if pg.locator('#ov.on').count(): pg.locator('#ov.on #ovB button.pri').first.click()
    pg.wait_for_function("FZ.G.phase==='review'&&FZ.G.rv&&FZ.G.rv.done>=FZ.G.rv.pos.length", timeout=60000)
    pg.wait_for_function("!document.querySelector('#rShare').disabled", timeout=5000)
    pg.click('#rShare'); pg.wait_for_selector('#shOv.on', timeout=15000); pg.wait_for_timeout(300)
    sz = pg.evaluate("(()=>{const i=document.querySelector('#shImg');return [i.naturalWidth,i.naturalHeight,i.src.slice(0,5)]})()")
    check('share image generated', sz[0] == 1080 and sz[1] == 1350 and sz[2] == 'blob:', sz)
    pg.screenshot(path='/tmp/ace-share.png'); pg.click('#shX')
    acc = pg.evaluate("JSON.parse(localStorage.getItem('ace-acc')||'[]')")
    check('review recorded accuracy', len(acc) == 1 and acc[0]['k'] == 'coach' and acc[0]['res'] == 'l', acc[:1])
    check('no page errors (draw/share)', not pg.errs, pg.errs)
    c.close()

    # ---------- 6. O'zbek kirill yozuvi ----------
    c, pg = ctx(b, mock=False); c.add_init_script("localStorage.setItem('ace-lang','uzc')"); pg.goto(BASE); pg.wait_for_timeout(1200)
    nav = pg.evaluate("[...document.querySelectorAll('.nav span')].map(s=>s.textContent)")
    t = text(pg, '.side')
    check('cyrillic nav', 'Ўйнаш' in nav and 'Масалалар' in nav and 'Ўсишим' in nav, nav)
    check('brand kept latin', 'CHESS' in t and 'Stockfish' in text(pg, 'body'), t[:200])
    check('coach text cyrillic', re.search('[а-яўқғҳ]', text(pg, '#msg')) is not None, text(pg, '#msg'))
    trl = pg.evaluate("['Telegram’ga bog‘lash','ma’lumot','e4 yoki d4','Yangi o‘yin','Yechim','3-qatorga','chess.com’dagi','Shoh','Eng yaxshi','Vilka','Qo‘pol xato','Debyut: Italyan','https://t.me'].map(ACE_TR)")
    check('transliteration rules', trl == ['Telegram’га боғлаш', 'маълумот', 'e4 ёки d4', 'Янги ўйин', 'Ечим', '3-қаторга', 'chess.com’даги', 'Шоҳ', 'Энг яхши', 'Вилка', 'Қўпол хато', 'Дебют: Италян', 'https://t.me'], trl)
    pg.click('.nav[data-mode="puzzle"]'); pg.wait_for_timeout(1500)
    check('board coords untouched', pg.evaluate("[...document.querySelectorAll('#board .fl')].map(e=>e.textContent).join('')") in ('abcdefgh', 'hgfedcba'))
    check('no page errors (uzc)', not pg.errs, pg.errs)
    c.close()

    # ---------- 7. Telegram Mini App ----------
    c, pg = ctx(b, uid='tg_1', name='Ali', extra="window.__TG_BOT__='AceTestBot';")
    c.route('https://telegram.org/**', lambda r: r.fulfill(body=TG_STUB, content_type='text/javascript'))
    pg.goto(BASE + '#tgWebAppData=' + urllib.parse.quote(INIT, safe='') + '&tgWebAppVersion=7.10&tgWebAppPlatform=android'); pg.wait_for_timeout(2500)
    s = pg.evaluate("({tg:document.documentElement.classList.contains('tg'),inTg:TG.inTg,sp:TG.startParam,hash:location.hash,ph:FZ.G.phase,calls:window.__TGCALLS__,api:(window.__API_CALLS__||[]).map(x=>x[0]+':'+(x[1].a||x[1].action||''))})")
    check('mini app detected', s['tg'] and s['inTg'], s)
    check('mini app init calls', all(k in s['calls'] for k in ['ready', 'expand', 'disableVerticalSwipes']), s['calls'])
    check('start_param opens section', s['hash'] == '#masalalar' and s['ph'] == 'puzzle', s)
    check('auto telegram sign-in', 'tg:auth' in s['api'], s['api'])
    check('back button shown off-home', 'back.show' in s['calls'], s['calls'])
    pg.click('.nav[data-mode="profile"]'); pg.wait_for_selector('#pNick', timeout=8000)
    check('nick prefilled from telegram', pg.input_value('#pNick') == 'ali_tg', pg.input_value('#pNick'))
    pg.evaluate("window.__TGBACK__&&window.__TGBACK__()"); pg.wait_for_timeout(300)
    check('telegram back -> home', pg.evaluate("FZ.G.phase") == 'setup')
    check('no install prompt in telegram', not pg.locator('#instBtn').is_visible())
    check('no page errors (tg)', not pg.errs, pg.errs)
    c.close()
    c, pg = ctx(b, uid='tg_2', name='Vali'); c.route('https://telegram.org/**', lambda r: r.abort())
    pg.goto(BASE + '?tgWebAppStartParam=o_none#tgWebAppData=' + urllib.parse.quote(INIT, safe='') + '&tgWebAppVersion=7.0'); pg.wait_for_timeout(2000)
    s = pg.evaluate("({inTg:TG.inTg,id:TG.initData.slice(0,5),url:location.search+location.hash,sp:TG.startParam})")
    check('mini app fallback without telegram script', s['inTg'] and s['id'] == 'user=' and 'tgWebApp' not in s['url'], s)
    check('no page errors (tg fallback)', not pg.errs, pg.errs)
    c.close()

    # ---------- 8. Bulutda sinxronlash (ikki qurilma) ----------
    store.clear()
    c, pg = ctx(b, uid='uS', name='Sara'); pg.goto(BASE); pg.wait_for_timeout(500)
    pg.click('.nav[data-mode=profile]'); pg.wait_for_selector('#pIn', timeout=8000); pg.click('#pIn')
    pg.wait_for_selector('#pNick', timeout=8000); pg.fill('#pNick', 'Sara_1'); pg.click('#pSave'); pg.wait_for_selector('#pEdit', timeout=8000)
    pg.evaluate("""(()=>{const A=JSON.parse(localStorage.getItem('ace-arch')||'[]');A.push({d:1765000000000,k:'coach',t:'Usta',me:'w',res:'w',why:'mot',f0:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR',mv:['e2e4','e7e5']});localStorage.setItem('ace-arch',JSON.stringify(A));
      localStorage.setItem('ace-learn',JSON.stringify({'l1':1,'l2':1}));localStorage.setItem('ace-vis',JSON.stringify({bt:'green',ps:'merida',snd:true,co:true,pre:true,anim:true}))})()""")
    pg.wait_for_timeout(6500)
    sy = ((store.get('fs', {}).get('users', {}).get('uS', {}) or {}).get('sync', {}))
    check('local data uploaded', all(k in sy for k in ['ace-arch', 'ace-learn', 'ace-vis']), list(sy.keys()))
    c2, p2 = ctx(b, uid='uS', name='Sara', extra="localStorage.setItem('mockSigned','1');if(!localStorage.getItem('ace-learn'))localStorage.setItem('ace-learn',JSON.stringify({'l3':1}));")
    p2.goto(BASE); p2.wait_for_timeout(2500)
    r = p2.evaluate("({arch:JSON.parse(localStorage.getItem('ace-arch')||'[]').length,learn:Object.keys(JSON.parse(localStorage.getItem('ace-learn')||'{}')).sort(),bt:document.documentElement.dataset.bt||''})")
    check('second device pulled + merged', r['arch'] == 1 and r['learn'] == ['l1', 'l2', 'l3'], r)
    p2.wait_for_timeout(1500)
    sy = store['fs']['users']['uS']['sync']
    check('merged result uploaded back', sorted(json.loads(sy['ace-learn']['v']).keys()) == ['l1', 'l2', 'l3'], sy.get('ace-learn'))
    check('no page errors (sync)', not pg.errs and not p2.errs, pg.errs + p2.errs)
    c2.close(); c.close()

    # ---------- 9. Moderatsiya sahifasi va bloklash ----------
    store.clear()
    rep = [{'target': 'uX', 'from': 2, 'reasons': {'haqorat': 2}, 'user': {'uid': 'uX', 'nick': 'Bad_Guy', 'rating': 1300, 'rt': {'blitz': 1300}, 'w': 1, 'l': 2, 'd': 0, 'banned': False, 'games': []}}]
    st('fs/users/uAdm', json.dumps({'nick': 'Boss', 'rating': 1200, 'w': 0, 'l': 0, 'd': 0}))
    c, pg = ctx(b, uid='uAdm', name='Admin', extra="window.__ADMIN__=true;window.__REPORTS__=" + json.dumps(rep) + ";")
    pg.goto(BASE); pg.wait_for_timeout(400)
    pg.click('.nav[data-mode=profile]'); pg.wait_for_selector('#pIn', timeout=8000); pg.click('#pIn'); pg.wait_for_selector('#pAdm', timeout=8000)
    pg.click('#pAdm'); pg.wait_for_selector('.acard', timeout=8000)
    check('admin reports listed', 'Bad_Guy' in text(pg, '#profilePage'))
    pg.once('dialog', lambda d: d.accept()); pg.click('[data-ad="ban"]'); pg.wait_for_timeout(500)
    calls = pg.evaluate("(window.__API_CALLS__||[]).filter(x=>x[0]==='admin').map(x=>x[1])")
    check('ban action sent', any(x.get('action') == 'ban' and x.get('uid') == 'uX' and x.get('on') == True for x in calls), calls)
    pg.click('[data-at="errors"]'); pg.wait_for_timeout(300); pg.click('#aBack'); pg.wait_for_selector('#pAdm', timeout=5000)
    check('no page errors (admin)', not pg.errs, pg.errs)
    c.close()
    st('fs/users/uBan', json.dumps({'nick': 'Banned1', 'rating': 1200, 'w': 0, 'l': 0, 'd': 0, 'banned': True}))
    c, pg = ctx(b, uid='uBan', name='Ban'); pg.goto(BASE); pg.wait_for_timeout(400)
    pg.click('.nav[data-mode=profile]'); pg.wait_for_selector('#pIn', timeout=8000); pg.click('#pIn'); pg.wait_for_timeout(1500)
    check('banned user signed out', 'bloklangan' in text(pg, '#profilePage') and pg.locator('#pIn').count() == 1, text(pg, '#profilePage')[:200])
    c.close()
    # ---------- 10. Profil: Telegram'ni bog'lash (xabarlar ko'rinadi) va chap menyu joyida ----------
    store.clear(); st('fs/users/uL', json.dumps({'nick': 'Link_1', 'rating': 1200, 'w': 0, 'l': 0, 'd': 0}))
    c, pg = ctx(b, uid='uL', name='Link', extra="window.__TG_BOT__='AceTestBot';window.__TG_LINK_FAIL__='server sozlanmagan (Vercel’da FIREBASE_SERVICE_ACCOUNT kiritilmagan)';", w=1397, h=919)
    pg.goto(BASE); pg.wait_for_timeout(300); pg.click('.nav[data-mode=profile]'); pg.wait_for_selector('#pIn', timeout=8000); pg.click('#pIn')
    pg.wait_for_selector('#sTg', timeout=8000)
    side = pg.evaluate("[document.querySelector('.side').getBoundingClientRect().top, document.documentElement.scrollHeight > innerHeight]")
    check('sidebar at top on tall profile page', abs(side[0]) < 1 and side[1], side)
    pg.evaluate("scrollTo(0, 400)"); pg.wait_for_timeout(100)
    sy = pg.evaluate("[document.querySelector('.side').getBoundingClientRect().top, scrollY]")
    check('sidebar sticky while scrolling', abs(sy[0]) < 1 and sy[1] > 100, sy)
    pg.click('#sTg'); pg.wait_for_selector('#sBox .smsg.err', timeout=5000)
    em = pg.inner_text('#sBox .smsg.err')
    check('link error shown on page', 'FIREBASE_SERVICE_ACCOUNT' in em and '/api/tg?a=health' in em, em)
    pg.evaluate("window.__TG_LINK_FAIL__=''")
    with c.expect_page() as pop: pg.click('#sTg')
    pop.value.close()
    pg.wait_for_selector('#sTgOpen', timeout=5000)
    check('bot link shown', pg.get_attribute('#sTgOpen', 'href') == 'https://t.me/AceTestBot?start=link_abc')
    pg.click('#sTgCheck'); pg.wait_for_selector('#sBox .smsg.err', timeout=5000)
    check('not linked yet message', 'Hali bog‘lanmagan' in pg.inner_text('#sBox .smsg.err'))
    pg.evaluate("window.__TG_LINKED__=true"); pg.click('#sTgCheck'); pg.wait_for_selector('#sBox .smsg.ok', timeout=5000)
    t = pg.inner_text('#sBox')
    check('linked message', 'muvaffaqiyatli bog‘landi' in t and '@linked_user' in t, t[:300])
    pg.click('#sRemind'); pg.wait_for_timeout(400)
    check('remind feedback visible', 'eslatma' in pg.inner_text('#sBox .smsg').lower())
    check('no page errors (settings)', not pg.errs, pg.errs)
    c.close()
    b.close()
print('XULOSA:', 'hammasi OK' if not FAILS else 'xatolar: ' + ', '.join(FAILS))
sys.exit(1 if FAILS else 0)
