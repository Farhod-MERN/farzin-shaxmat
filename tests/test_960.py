import os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
# Chess960 va oddiy shaxmat yurish generatorini python-chess bilan solishtirish (perft)
import json, http.server, functools, threading, random
try:
    import chess
except ImportError:
    print('SKIP: python-chess o‘rnatilmagan (pip install chess)'); sys.exit(0)
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8773), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
def py_perft(b, d):
    if d == 0: return 1
    n = 0
    for m in b.legal_moves:
        b.push(m); n += py_perft(b, d - 1); b.pop()
    return n
fails = 0
with sync_playwright() as p:
    br = p.chromium.launch(); pg = br.new_page()
    pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    pg.goto('http://127.0.0.1:8773/'); pg.wait_for_timeout(1200)
    pg.evaluate("""()=>{window.perft=(fen,d)=>{const F=FZ;const go=(st,d)=>{if(!d)return 1;let n=0;for(const m of F.legal(st))n+=go(F.make(st,m),d-1);return n};return go(F.parseFen(fen),d)}}""")
    for n in [0, 1, 518, 959, 100, 321, 777]:
        mine = pg.evaluate(f"FZ.c960({n}).fen").split(' ')[0]; ref = chess.Board.from_chess960_pos(n).fen().split(' ')[0]
        if mine != ref: fails += 1; print('FAIL numbering', n, mine, ref)
    random.seed(7); castled = 0
    for t in range(10):
        b = chess.Board(pg.evaluate(f"FZ.c960({random.randrange(960)}).fen"), chess960=True)
        for k in range(random.choice([0, 6, 12])):
            ms = list(b.legal_moves)
            if not ms: break
            b.push(random.choice(ms))
        f = b.fen(shredder=True)
        for d in [1, 2, 3]:
            mine = pg.evaluate(f"perft({json.dumps(f)},{d})"); ref = py_perft(b, d)
            if mine != ref: fails += 1; print('FAIL perft', f, d, mine, ref)
    for t in range(20):
        b = chess.Board(pg.evaluate(f"FZ.c960({random.randrange(960)}).fen"), chess960=True)
        for k in range(30):
            ms = list(b.legal_moves)
            if not ms: break
            cs = [m for m in ms if b.is_castling(m)]
            m = random.choice(cs) if cs and random.random() < .6 else random.choice(ms)
            got = pg.evaluate(f"(()=>{{const st=FZ.parseFen({json.dumps(b.fen(shredder=True))});const m=FZ.fromUci(st,{json.dumps(m.uci())});return m?FZ.toFen(FZ.make(st,m)):null}})()")
            if b.is_castling(m): castled += 1
            b.push(m)
            if got is None or got.split(' ')[:3] != b.fen(shredder=True).split(' ')[:3]:
                fails += 1; print('FAIL move', m.uci(), got, b.fen(shredder=True)); break
    for f, d, exp in [('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 4, 197281), ('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 3, 97862), ('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', 4, 43238)]:
        mine = pg.evaluate(f"perft({json.dumps(f)},{d})")
        if mine != exp: fails += 1; print('FAIL std perft', f, d, mine, exp)
    print(f'Chess960/perft: castlings={castled}, xatolar={fails}')
sys.exit(1 if fails else 0)
