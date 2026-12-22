"""Ace Chess avtomatik testlari. Ishga tushirish: python tests/run_all.py
Kerak: pip install playwright && python -m playwright install chromium; Node.js + npm (server tekshiruvlari uchun)."""
import os, sys, subprocess, re, ast, http.server, functools, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json'}
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8776), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
TESTS = ['test_verdict.js', 'test_rules_rtdb.js', 'test_server.js', 'test_960.py', 'test_learn_puzzles.py', 'test_guide.py', 'test_training.py', 'test_premove.py', 'test_appearance.py', 'test_i18n.py',
         'test_online.py', 'test_friends.py', 'test_daily_tour.py', 'test_review_early.py', 'test_stages.py', 'test_smoke.py']
ok = True
for t in (sys.argv[1:] or TESTS):
    t0 = time.time()
    cmd = ['node', os.path.join(HERE, t)] if t.endswith('.js') else [sys.executable, os.path.join(HERE, t)]
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=900, cwd=ROOT)
        out = p.stdout + p.stderr
    except subprocess.TimeoutExpired:
        out, p = 'TIMEOUT', None
    bad = p is None or p.returncode != 0 or 'Traceback' in out or re.search(r'^FAIL ', out, re.M) is not None
    for line in out.splitlines():
        if line.startswith('errs'):
            for part in re.findall(r"\[[^\]]*\]", line):
                try: items = ast.literal_eval(part)
                except Exception: items = [part]
                if any(not str(x).startswith('Failed to load resource') for x in items): bad = True
    ok &= not bad
    print(f"{'XATO ' if bad else 'OK   '} {t} ({time.time() - t0:.0f} s)")
    if bad: print(f'    returncode={p.returncode if p else None}'); print('\n'.join('    ' + l for l in out.splitlines()[-25:]))
srv.shutdown()
print('HAMMASI OK' if ok else 'XATOLAR BOR'); sys.exit(0 if ok else 1)
