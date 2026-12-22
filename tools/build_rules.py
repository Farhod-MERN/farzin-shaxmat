"""Realtime Database qoidalarini yig'adi: database.rules.json ni yaratadi.
O'yin (games/$gid) uchun bitta .write ifodasi barcha o'zgarishlarni tekshiradi:
navbat, soat, presence, durang taklifi, holat o'zgarishi va o'yinchi o'rinlari."""
import json, os

def c(path, src='data'):            # data.child('a/b').val()
    return f"{src}.child('{path}').val()"
D = lambda p: c(p, 'data'); N = lambda p: c(p, 'newData')
same = lambda p: f"{N(p)} === {D(p)}"
ME_W = f"{D('w/uid')} === auth.uid"
ME_B = f"{D('b/uid')} === auth.uid"
FRESH = f"({N('lastAt')} > now - 15000 && {N('lastAt')} < now + 15000)"

create = ("(!data.exists() && " + f"{N('status')} === 'waiting' && {N('turn')} === 'w' && {N('moves')} === ''"
          f" && ({N('w/uid')} === auth.uid || {N('b/uid')} === auth.uid))")

join = ("(" + f"{D('status')} === 'waiting' && {N('status')} === 'active' && {same('tc/base')} && {same('tc/inc')} && {same('tc/daily')}"
        f" && {N('moves')} === '' && {N('turn')} === 'w' && {N('clock/w')} === {D('tc/base')} && {N('clock/b')} === {D('tc/base')} && {FRESH}"
        f" && ((!data.child('w').exists() && {N('w/uid')} === auth.uid && {same('b/uid')})"
        f" || (!data.child('b').exists() && {N('b/uid')} === auth.uid && {same('w/uid')})))")

delete = f"(!newData.exists() && {D('status')} === 'waiting' && ({ME_W} || {ME_B}))"

immut = " && ".join(same(p) for p in ['w/uid', 'b/uid', 'tc/base', 'tc/inc', 'tc/daily', 't', 'p'])
WHY = "newData.child('result/why')"
el = f"(now - {D('lastAt')})"
result_ok = " && ".join([
    f"{WHY}.isString()",
    # vaqt tugashi: navbatdagi tomonning vaqti server soati bo'yicha haqiqatan tugagan bo'lishi kerak
    f"(!{WHY}.val().beginsWith('Vaqt tugadi') || ({D('turn')} === 'w' && {el} >= {D('clock/w')} - 2000) || ({D('turn')} === 'b' && {el} >= {D('clock/b')} - 2000))",
    # raqib chiqib ketdi: raqib kamida 45 soniya oflayn bo'lishi kerak
    f"(!({WHY}.val().contains('tark etdi') || {WHY}.val().contains('uzilib')) || ({ME_W} && {D('pres/b/on')} === false && now - {D('pres/b/at')} >= 45000) || ({ME_B} && {D('pres/w/on')} === false && now - {D('pres/w/at')} >= 45000))",
    # taslim: faqat o'zi taslim bo'ladi
    f"(!{WHY}.val().contains('taslim') || ({ME_W} && {N('result/win')} === 'b') || ({ME_B} && {N('result/win')} === 'w'))",
    # kelishuv bo'yicha durang: taklifni raqib qilgan bo'lishi kerak
    f"(!{WHY}.val().beginsWith('Kelishuv') || ({ME_W} && {D('draw')} === 'b') || ({ME_B} && {D('draw')} === 'w'))",
    # bekor qilish: faqat 2-yurishgacha
    f"({N('result/abort')} !== true || !{D('moves')}.contains(' '))",
])
status_ok = (f"(({same('status')}) || ({D('status')} === 'active' && {N('status')} === 'over' && newData.child('result').exists() && {result_ok}))")
draw_ok = (f"(!newData.child('draw').exists() || {same('draw')} || {N('draw')} === 'w' && {ME_W} || {N('draw')} === 'b' && {ME_B})")
pres_ok = " && ".join(f"(({same(f'pres/{k}/on')} && {same(f'pres/{k}/at')}) || {me})" for k, me in [('w', ME_W), ('b', ME_B)])
nomove = " && ".join(same(p) for p in ['moves', 'turn', 'lastAt', 'clock/w', 'clock/b'])

def moves_ok():
    m0, m1 = D('moves'), N('moves')
    return (f"(({m0} === '' && {m1}.length >= 4 && {m1}.length <= 5)"
            f" || ({m0} !== '' && {m1}.beginsWith({m0} + ' ') && {m1}.length - {m0}.length >= 5 && {m1}.length - {m0}.length <= 6))")

def clock_ok(k):
    old, new, base, inc = D(f'clock/{k}'), N(f'clock/{k}'), D('tc/base'), D('tc/inc')
    elapsed = f"(now - {D('lastAt')})"
    daily = (f"({D('tc/daily')} === true && {new} <= {base} && {new} > 0"
             f" && ({D('moves')} === '' || {elapsed} <= {old} + 3000))")
    live = (f"({D('tc/daily')} !== true && {new} >= 0 && (({D('moves')} === '' && {new} <= {base} + {inc})"
            f" || ({D('moves')} !== '' && {new} <= {old} - {elapsed} + {inc} + 3000)))")
    return f"({daily} || {live})"

def mover(k, me, other):
    return (f"({D('turn')} === '{k}' && {me} && {N('turn')} === '{other}' && {same(f'clock/{other}')} && {clock_ok(k)})")

move = (f"({D('status')} === 'active' && {FRESH} && {moves_ok()} && ({mover('w', ME_W, 'b')} || {mover('b', ME_B, 'w')}))")
player = f"(({ME_W} || {ME_B}) && (!data.child('turn').exists() || ({immut} && {status_ok} && {draw_ok} && {pres_ok} && (({nomove}) || {move}))))"
GAME_WRITE = f"auth != null && ({create} || {join} || {delete} || {player})"

rules = {"rules": {
    "lobby": {"$tc": {".read": "auth != null", ".write": "auth != null"}},
    "games": {"$gid": {
        ".read": "auth != null",
        ".write": GAME_WRITE,
        "result": {".validate": "data.exists() ? (newData.child('why').val() === data.child('why').val() && newData.child('by').val() === data.child('by').val() && newData.child('win').val() === data.child('win').val()) : newData.child('by').val() === auth.uid"},
        "chat": {"$cid": {".validate": "(data.exists() && newData.child('c').val() === data.child('c').val() && newData.child('k').val() === data.child('k').val()) || (!data.exists() && newData.child('k').isNumber() && newData.child('k').val() >= 0 && newData.child('k').val() < 8 && ((newData.child('c').val() === 'w' && root.child('games').child($gid).child('w/uid').val() === auth.uid) || (newData.child('c').val() === 'b' && root.child('games').child($gid).child('b/uid').val() === auth.uid)))"}},
    }},
    "status": {"$uid": {".read": "auth != null", ".write": "auth != null && auth.uid === $uid"}},
    "inbox": {"$uid": {".read": "auth != null && auth.uid === $uid",
                       "$gid": {".write": "auth != null && (auth.uid === $uid || (!data.exists() && newData.child('from').val() === auth.uid) || data.child('from').val() === auth.uid)"}}},
    "live": {".read": "auth != null", "$gid": {".read": "auth != null",
             ".write": "auth != null && (root.child('games').child($gid).child('w/uid').val() === auth.uid || root.child('games').child($gid).child('b/uid').val() === auth.uid)"}},
    "udaily": {"$uid": {".read": "auth != null && auth.uid === $uid", ".write": "auth != null && auth.uid === $uid"}},
}}
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
json.dump(rules, open(os.path.join(root, 'database.rules.json'), 'w'), indent=2, ensure_ascii=False)
print('games .write length:', len(GAME_WRITE))
