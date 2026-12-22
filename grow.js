/* Ace Chess — «O‘sishim» sahifasi: aniqlik, reytinglar, debyutlar, o‘yin bosqichlari va masala mavzulari bo‘yicha rivojlanish */
(() => {
  const FZ = window.FZ, G = FZ.G, $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch (e) { return d; } };
  const CATN = { bullet: 'Bullet', blitz: 'Blits', rapid: 'Rapid', daily: 'Kunlik' };
  const KN = { coach: 'Murabbiy', guide: 'Yordamchi', online: 'Onlayn', import: 'Import', pgn: 'PGN', end: 'Endshpil', arch: 'Arxiv' };
  const PHN = { o: 'Debyut', m: 'O‘yin o‘rtasi', e: 'Endshpil' };
  // Ranglar: bitta qator uchun brend oltin rangi (qorong‘i fonda tekshirilgan), kontekst uchun kulrang
  const C = { line: '#b8921f', dot: '#7f8aa3', grid: '#26355a', axis: '#3a4a70', mut: '#9ba6bd', surf: '#16213a', w: '#4fae6f', d: '#7f8aa3', l: '#de3f2c' };
  const S = { cat: null, on: undefined, onBusy: false };
  const CH = {};
  const p2 = n => String(n).padStart(2, '0');
  const day = t => { const d = new Date(t); return `${p2(d.getDate())}.${p2(d.getMonth() + 1)}.${String(d.getFullYear()).slice(2)}`; };
  const avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const r1 = v => Math.round(v * 10) / 10;

  /* ---------- Grafiklar ---------- */
  function ticks(lo, hi, n = 4) {
    const span = hi - lo || 1, raw = span / n, p = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map(m => m * p).find(s => span / s <= n + 0.5) || 10 * p;
    const out = []; for (let v = Math.floor(lo / step) * step; v <= Math.ceil(hi / step) * step + 1e-9; v += step) out.push(+v.toFixed(6));
    return out;
  }
  // Chiziqli grafik: bir nechta qatlam (nuqtalar yoki chiziq), umumiy X (tartib raqami)
  function lineChart(key, o) {
    const W = o.w, H = o.h || 190, L = 42, R = 40, T = 12, B = 24;
    const n = Math.max(...o.layers.map(l => l.pts.length));
    const vals = o.layers.flatMap(l => l.pts.map(p => p.v)).filter(v => v != null);
    let lo = o.min != null ? o.min : Math.min(...vals), hi = o.max != null ? o.max : Math.max(...vals);
    if (hi - lo < (o.span || 20)) { const m = (hi + lo) / 2, h = (o.span || 20) / 2; lo = m - h; hi = m + h; }
    if (o.min != null) lo = Math.max(lo, o.min); if (o.max != null) hi = Math.min(hi, o.max);
    const tk = ticks(lo, hi); lo = Math.min(lo, tk[0]); hi = Math.max(hi, tk[tk.length - 1]);
    const x = i => L + (n <= 1 ? (W - L - R) / 2 : i * (W - L - R) / (n - 1));
    const y = v => T + (hi - v) / (hi - lo || 1) * (H - T - B);
    const f = o.fmt || (v => String(Math.round(v)));
    let g = '';
    for (const v of tk) g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${v === tk[0] ? C.axis : C.grid}" stroke-width="1"/><text x="${L - 7}" y="${y(v) + 4}" text-anchor="end" class="gt">${f(v)}</text>`;
    if (o.ref) g += `<line x1="${L}" x2="${W - R}" y1="${y(o.ref.v)}" y2="${y(o.ref.v)}" stroke="${C.mut}" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${W - R - 2}" y="${y(o.ref.v) - 5}" text-anchor="end" class="gt">${esc(o.ref.name)} ${f(o.ref.v)}</text>`;
    for (const l of o.layers) {
      const P = l.pts.map((p, i) => [x(i), p.v == null ? null : y(p.v)]).filter(p => p[1] != null);
      if (l.kind === 'dot') g += P.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" fill="${l.color}" stroke="${C.surf}" stroke-width="2"/>`).join('');
      else if (P.length) {
        g += `<path d="${P.map(([a, b], i) => (i ? 'L' : 'M') + a.toFixed(1) + ' ' + b.toFixed(1)).join('')}" fill="none" stroke="${l.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
        const [ea, eb] = P[P.length - 1], ev = l.pts[l.pts.length - 1].v;
        g += `<circle cx="${ea}" cy="${eb}" r="4.5" fill="${l.color}" stroke="${C.surf}" stroke-width="2"/>`;
        if (l.end !== false && ev != null) g += `<text x="${ea + 8}" y="${eb + 4}" class="gv">${f(ev)}</text>`;
      }
    }
    const fx = o.xl || [];
    if (fx[0]) g += `<text x="${L}" y="${H - 6}" class="gt">${esc(fx[0])}</text>`;
    if (fx[1]) g += `<text x="${W - R}" y="${H - 6}" text-anchor="end" class="gt">${esc(fx[1])}</text>`;
    CH[key] = { n, x, L, R, W, layers: o.layers, i: -1 };
    return `<div class="gch" data-ch="${key}" tabindex="0" aria-label="${esc(o.label || '')}. Qiymatlarni ko‘rish uchun strelka tugmalarini bosing.">
      <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || '')}">${g}<line class="gx" x1="0" x2="0" y1="${T}" y2="${H - B}" stroke="${C.mut}" stroke-width="1" visibility="hidden"/></svg><div class="gtip" hidden></div></div>`;
  }
  function showTip(el, i) {
    const c = CH[el.dataset.ch]; if (!c || !c.n) return;
    i = Math.max(0, Math.min(c.n - 1, i)); c.i = i;
    const X = c.x(i), ln = el.querySelector('.gx'), tip = el.querySelector('.gtip');
    ln.setAttribute('x1', X); ln.setAttribute('x2', X); ln.setAttribute('visibility', 'visible');
    const rows = c.layers.map(l => l.pts[i]).filter(p => p && p.v != null);
    tip.innerHTML = rows.map(p => p.tip).join('<hr>');
    tip.hidden = false;
    const w = tip.offsetWidth;
    tip.style.left = (X + 12 + w > c.W ? Math.max(0, X - 12 - w) : X + 12) + 'px';
  }
  function hideTip(el) { const c = CH[el.dataset.ch]; if (c) c.i = -1; el.querySelector('.gx').setAttribute('visibility', 'hidden'); el.querySelector('.gtip').hidden = true; }
  const pg = $('#growPage');
  pg.addEventListener('pointermove', e => {
    const el = e.target.closest('.gch'); if (!el) return;
    const c = CH[el.dataset.ch]; if (!c) return;
    const r = el.querySelector('svg').getBoundingClientRect(), px = e.clientX - r.left;
    showTip(el, c.n <= 1 ? 0 : Math.round((px - c.L) / (c.W - c.L - c.R) * (c.n - 1)));
  });
  pg.addEventListener('pointerout', e => { const el = e.target.closest('.gch'); if (el && !el.contains(e.relatedTarget) && document.activeElement !== el) hideTip(el); });
  pg.addEventListener('keydown', e => {
    const el = e.target.closest('.gch'); if (!el) return; const c = CH[el.dataset.ch];
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); showTip(el, c.i < 0 ? c.n - 1 : c.i + (e.key === 'ArrowRight' ? 1 : -1)); }
    if (e.key === 'Escape') hideTip(el);
  });
  pg.addEventListener('focusout', e => { const el = e.target.closest && e.target.closest('.gch'); if (el) hideTip(el); });

  // Ustunli grafik (o'yin bosqichlari): har bir ustun ≤24px, uchida qiymat
  function colChart(items, w) {
    const H = 170, T = 20, B = 26, max = Math.max(1, ...items.map(x => x.v || 0)) * 1.15;
    const slot = w / items.length;
    let g = `<line x1="0" x2="${w}" y1="${H - B}" y2="${H - B}" stroke="${C.axis}" stroke-width="1"/>`;
    items.forEach((it, i) => {
      const cx = slot * i + slot / 2, bw = 24;
      if (it.v == null) { g += `<text x="${cx}" y="${H - B - 8}" text-anchor="middle" class="gt">ma’lumot kam</text>`; }
      else {
        const h = Math.max(2, (it.v / max) * (H - T - B)), y0 = H - B, y1 = y0 - h, rr = Math.min(4, h);
        g += `<path d="M${cx - bw / 2} ${y0}V${y1 + rr}Q${cx - bw / 2} ${y1} ${cx - bw / 2 + rr} ${y1}H${cx + bw / 2 - rr}Q${cx + bw / 2} ${y1} ${cx + bw / 2} ${y1 + rr}V${y0}Z" fill="${C.line}"><title>${esc(it.tip)}</title></path>`;
        g += `<text x="${cx}" y="${y1 - 6}" text-anchor="middle" class="gv">${it.v.toFixed(1)}</text>`;
      }
      g += `<text x="${cx}" y="${H - 8}" text-anchor="middle" class="gn">${esc(it.name)}</text>`;
    });
    return `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" role="img" aria-label="O‘yin bosqichlari bo‘yicha har 10 yurishga to‘g‘ri keladigan xatolar">${g}</svg>`;
  }
  const table = (cols, rows) => `<details class="gtab"><summary>Jadval ko‘rinishi</summary><div class="gtw"><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;

  /* ---------- Ma'lumotlar ---------- */
  function data() {
    const acc = ld('ace-acc', []).filter(x => x && x.acc != null).sort((a, b) => a.d - b.d);
    const prh = ld('ace-prh', []).filter(x => x && x.r);
    const arch = ld('ace-arch', []);
    const mist = window.TRAIN ? window.TRAIN.mistAll() : ld('ace-mist', []);
    const ph = { o: [0, 0, 0], m: [0, 0, 0], e: [0, 0, 0] };
    for (const a of acc) if (a.ph) for (const k of 'ome') if (a.ph[k]) for (let j = 0; j < 3; j++) ph[k][j] += a.ph[k][j] || 0;
    const ops = {};
    for (const e of arch) {
      if (!e || e.f0 !== FZ.START || !e.mv || e.mv.length < 6 || !window.TRAIN) continue;
      const n = window.TRAIN.openingName(e.mv.slice(0, 12)); if (!n) continue;
      const o = ops[n] || (ops[n] = { n, w: 0, d: 0, l: 0, acc: [] }); o[e.res === 'w' ? 'w' : e.res === 'l' ? 'l' : 'd']++;
    }
    for (const a of acc) if (a.op && ops[a.op]) ops[a.op].acc.push(a.acc);
    return { acc, prh, arch, mist, ph, ops: Object.values(ops).sort((a, b) => (b.w + b.d + b.l) - (a.w + a.d + a.l)).slice(0, 8) };
  }
  async function loadOnline(tries = 0) {
    if (S.onBusy) return;
    // Onlayn modul va hisobga kirish biroz kechroq tayyor bo'lishi mumkin — bir necha marta kutamiz
    if (!FZ.on || !FZ.on.ratingHist || !FZ.on.signedIn()) {
      if (tries < 6) { setTimeout(() => { if (G.phase === 'grow' && S.on === undefined) loadOnline(tries + 1); }, 700); return; }
      S.on = null; if (G.phase === 'grow') render(); return;
    }
    S.onBusy = true;
    try { S.on = await FZ.on.ratingHist(); } catch (e) { console.error(e); S.on = null; }
    S.onBusy = false;
    if (G.phase === 'grow') render();
  }

  /* ---------- Sahifa ---------- */
  function open() {
    FZ.setPhase('grow');
    try { history.replaceState(null, '', '#osish'); } catch (e) {}
    render(); S.on = undefined; loadOnline();
  }
  function render() {
    const D = data(), P = FZ.P;
    const w = Math.max(260, Math.min(792, (pg.clientWidth || 360) - 28 - (innerWidth <= 600 ? 24 : 0)));
    let h = `<div class="phead"><div class="pav">📈</div><div><h1>Mening o‘sishim</h1><small>Tahlil qilingan o‘yinlaringiz va masalalar bo‘yicha rivojlanishingiz</small></div></div>`;

    // Asosiy ko'rsatkichlar
    const A = D.acc.map(a => a.acc), last10 = A.slice(-10), prev10 = A.slice(-20, -10);
    const aNow = avg(last10), aPrev = avg(prev10);
    const monthAgo = Date.now() - 30 * 864e5, pOld = D.prh.filter(x => x.t < monthAgo).pop() || D.prh[0];
    const pDelta = pOld && D.prh.length >= 2 ? P.rating - pOld.r : null;
    const due = window.TRAIN ? window.TRAIN.dueCount() : 0, learned = D.mist.filter(e => e.n >= 4).length;
    const dl = (v, s = '') => (v == null || !isFinite(v) || Math.round(v * 10) === 0 ? '' : `<em class="${v > 0 ? 'up' : 'dn'}">${v > 0 ? '▲ +' : '▼ '}${r1(v)}${s}</em>`);
    h += `<div class="pstats gstats">
      <div class="pstat"><span>O‘rtacha aniqlik</span><b>${aNow == null ? '—' : r1(aNow) + '%'}</b><small>oxirgi ${last10.length || 10} o‘yin ${aPrev != null ? dl(aNow - aPrev, '%') + ' oldingi 10 taga nisbatan' : ''}</small></div>
      <div class="pstat"><span>Tahlil qilingan o‘yinlar</span><b>${D.acc.length}</b><small>murabbiy, onlayn va import</small></div>
      <div class="pstat"><span>Masala reytingi</span><b>${P.rating}</b><small>${pDelta != null ? dl(pDelta) + ' 30 kunda' : 'reytingli masalalar'}</small></div>
      <div class="pstat"><span>Xatolarim</span><b>${D.mist.length}</b><small>${learned} tasi o‘zlashtirilgan${due ? ` · <b class="due">${due} tasi bugun</b>` : ''}</small></div></div>`;

    // Tavsiyalar
    const tips = [];
    const rate = k => (D.ph[k][0] >= 15 ? (D.ph[k][1] + D.ph[k][2]) / D.ph[k][0] * 10 : null);
    const rates = { o: rate('o'), m: rate('m'), e: rate('e') };
    const wp = Object.keys(rates).filter(k => rates[k] != null).sort((a, b) => rates[b] - rates[a])[0];
    if (wp && rates[wp] > 0.3) tips.push(wp === 'o' ? ['Ko‘p xato debyutda bo‘lyapti. Debyut trenerida o‘zingiz o‘ynaydigan debyutlarni yodlang.', 'open', 'Debyut trener']
      : wp === 'e' ? ['Ko‘p xato endshpilda bo‘lyapti. Endshpil trenerida asosiy pozitsiyalarni mashq qiling.', 'end', 'Endshpil trener']
      : ['Ko‘p xato o‘yin o‘rtasida — taktikada. Taktik masalalarni ko‘proq yeching.', 'th:', 'Masalalar']);
    const wt = FZ.weakThemes ? FZ.weakThemes()[0] : null;
    if (wt) tips.push([`«${FZ.THEMES[wt.k]}» mavzusidagi masalalarni ${wt.pct}% to‘g‘ri yechyapsiz — shu mavzuni mashq qiling.`, 'th:' + wt.k, FZ.THEMES[wt.k]]);
    if (due) tips.push([`Bugun ${due} ta xatoingizni takrorlash vaqti keldi.`, 'mist', 'Takrorlash']);
    if (D.acc.length < 5) tips.push(['Grafiklar to‘lishi uchun o‘yinlaringizni tahlil qiling. chess.com yoki lichess’dagi o‘yinlaringizni ham import qilishingiz mumkin.', 'imp', 'Import qilish']);
    if (tips.length) h += `<div class="psec"><h2>Tavsiyalar</h2>${tips.slice(0, 3).map(([t, go, b]) => `<div class="gtip2"><p>${esc(t)}</p><button data-go="${esc(go)}">${esc(b)} →</button></div>`).join('')}</div>`;

    // Aniqlik grafigi
    h += `<div class="psec"><h2>O‘yinlardagi aniqlik</h2>`;
    if (D.acc.length >= 2) {
      const L = D.acc.slice(-40), base = D.acc.length - L.length;
      const ma = L.map((_, i) => { const from = Math.max(0, base + i - 9); return avg(D.acc.slice(from, base + i + 1).map(a => a.acc)); });
      h += `<p class="gsub"><i class="kdot"></i>har bir o‘yin <i class="kline"></i>oxirgi 10 o‘yin o‘rtachasi</p>`;
      h += lineChart('acc', { w, min: 0, max: 100, span: 30, label: 'O‘yinlardagi aniqlik, foizda', fmt: v => Math.round(v) + '%', xl: [day(L[0].d), day(L[L.length - 1].d)],
        layers: [
          { kind: 'dot', color: C.dot, pts: L.map(a => ({ v: a.acc, tip: `<b>${r1(a.acc)}%</b> aniqlik<small>${day(a.d)} · ${esc(KN[a.k] || 'O‘yin')}${a.op ? ' · ' + esc(a.op) : ''}</small>` })) },
          { kind: 'line', color: C.line, pts: ma.map(v => ({ v, tip: `<b>${r1(v)}%</b> o‘rtacha (10 o‘yin)` })) }] });
      h += table(['Sana', 'Turi', 'Debyut', 'Aniqlik'], D.acc.slice(-20).reverse().map(a => [day(a.d), esc(KN[a.k] || '—'), esc(a.op || '—'), r1(a.acc) + '%']));
    } else h += `<p class="pnote">Kamida 2 ta o‘yinni tahlil qiling (o‘yin oxirida “Tahlil” tugmasi). Har bir tahlildan keyin aniqligingiz shu yerda chiziladi.</p>`;
    h += `</div>`;

    // Reyting grafiklari
    h += `<div class="psec"><h2>Masala reytingi</h2>`;
    if (D.prh.length >= 2) {
      const L = D.prh.slice(-80);
      h += lineChart('prh', { w, label: 'Masala reytingi tarixi', span: 60, xl: [day(L[0].t), day(L[L.length - 1].t)],
        layers: [{ kind: 'line', color: C.line, pts: L.map(x => ({ v: x.r, tip: `<b>${x.r}</b> masala reytingi<small>${day(x.t)}</small>` })) }] });
    } else h += `<p class="pnote">Reytingli masalalarni yechishni boshlang — reytingingiz o‘zgarishi shu yerda ko‘rinadi.</p>`;
    h += `</div><div class="psec"><h2>Onlayn reyting</h2>`;
    if (S.on === undefined) h += `<p class="pnote"><span class="spin"></span>Yuklanmoqda…</p>`;
    else if (S.on === null) h += `<p class="pnote">Onlayn o‘yinlar reytingi grafigi profilingizga kirganingizdan keyin ko‘rinadi.</p>`;
    else {
      const cats = Object.keys(CATN).filter(c => S.on[c] && S.on[c].length >= 2);
      if (!cats.length) h += `<p class="pnote">Hali reytingli onlayn o‘yin yo‘q. Onlayn bo‘limida o‘ynang — reytingingiz tarixi shu yerda chiziladi.</p>`;
      else {
        if (!cats.includes(S.cat)) S.cat = cats.slice().sort((a, b) => S.on[b].length - S.on[a].length)[0];
        const L = S.on[S.cat];
        h += `<div class="ttabs">${cats.map(c => `<button data-cat="${c}" class="${c === S.cat ? 'on' : ''}">${CATN[c]}</button>`).join('')}</div>`;
        h += lineChart('on', { w, label: `${CATN[S.cat]} reytingi tarixi`, span: 60, xl: [day(L[0].t), day(L[L.length - 1].t)],
          layers: [{ kind: 'line', color: C.line, pts: L.map(x => ({ v: x.r, tip: x.start ? `<b>${x.r}</b> boshlang‘ich reyting` : `<b>${x.r}</b> ${CATN[S.cat]} reytingi<small>${day(x.t)} · <bdi translate="no">${esc(x.opp)}</bdi> bilan · ${x.res === 'w' ? 'g‘alaba' : x.res === 'l' ? 'mag‘lubiyat' : 'durang'} (${x.d > 0 ? '+' : ''}${x.d})</small>` })) }] });
        h += table(['Sana', 'Raqib', 'Natija', 'Reyting'], L.filter(x => !x.start).slice(-20).reverse().map(x => [day(x.t), `<bdi translate="no">${esc(x.opp)}</bdi>`, x.res === 'w' ? 'G‘alaba' : x.res === 'l' ? 'Mag‘lubiyat' : 'Durang', `${x.r} (${x.d > 0 ? '+' : ''}${x.d})`]));
      }
    }
    h += `</div>`;

    // O'yin bosqichlari
    h += `<div class="psec"><h2>Xatolar qaysi bosqichda?</h2><p class="gsub">Har 10 ta yurishingizga to‘g‘ri keladigan xato va qo‘pol xatolar soni (kamroq — yaxshiroq)</p>`;
    if (Object.values(rates).some(v => v != null)) {
      h += `<div class="gcol">${colChart(['o', 'm', 'e'].map(k => ({ name: PHN[k], v: rates[k], tip: `${PHN[k]}: ${D.ph[k][0]} yurish, ${D.ph[k][1]} xato, ${D.ph[k][2]} qo‘pol xato` })), Math.min(w, 520))}</div>`;
      h += table(['Bosqich', 'Yurishlar', 'Xato', 'Qo‘pol xato', '10 yurishga'], ['o', 'm', 'e'].map(k => [PHN[k], D.ph[k][0], D.ph[k][1], D.ph[k][2], rates[k] == null ? '—' : rates[k].toFixed(1)]));
    } else h += `<p class="pnote">Bir nechta o‘yinni tahlil qilganingizdan keyin bu yerda debyut, o‘yin o‘rtasi va endshpildagi xatolaringiz solishtiriladi.</p>`;
    h += `</div>`;

    // Debyutlar
    h += `<div class="psec"><h2>Debyutlardagi natijalar</h2>`;
    if (D.ops.length) {
      h += `<div class="gops">${D.ops.map(o => { const t = o.w + o.d + o.l, a = avg(o.acc);
        return `<div class="gop"><b>${esc(o.n)}</b><small>${t} o‘yin · ${o.w} g‘alaba, ${o.d} durang, ${o.l} mag‘lubiyat${a != null ? ` · aniqlik ${r1(a)}%` : ''}</small>
          <div class="gseg2" role="img" aria-label="${o.w} g‘alaba, ${o.d} durang, ${o.l} mag‘lubiyat">${[['w', o.w], ['d', o.d], ['l', o.l]].filter(x => x[1]).map(([k, v]) => `<i style="flex:${v};background:${C[k]}"></i>`).join('')}</div></div>`; }).join('')}</div>
        <p class="gsub gkey"><i style="background:${C.w}"></i>g‘alaba <i style="background:${C.d}"></i>durang <i style="background:${C.l}"></i>mag‘lubiyat</p>`;
    } else h += `<p class="pnote">Murabbiy, onlayn yoki import qilingan o‘yinlaringiz arxivda to‘plangach, qaysi debyutda yaxshi va qaysida yomon o‘ynashingiz shu yerda ko‘rinadi.</p>`;
    h += `</div>`;

    // Masala mavzulari
    const th = Object.entries(P.ts || {}).filter(([k, x]) => FZ.THEMES[k] && !FZ.META_TH.includes(k) && x.n >= 3).map(([k, x]) => ({ k, n: x.n, ok: x.ok, pct: Math.round(x.ok / x.n * 100) })).sort((a, b) => a.pct - b.pct || b.n - a.n);
    h += `<div class="psec"><h2>Masala mavzulari</h2>`;
    if (th.length) h += `<p class="gsub">Birinchi urinishda to‘g‘ri yechilgan masalalar ulushi (eng zaifi tepada)</p><div class="hbars">${th.slice(0, 10).map(x => `<button class="hb" data-go="th:${x.k}" title="${esc(FZ.THEMES[x.k])}: ${x.pct}% to‘g‘ri (${x.ok}/${x.n})"><span class="hbn">${esc(FZ.THEMES[x.k])}<small>${x.ok}/${x.n}</small></span><span class="hbt"><i style="width:${Math.max(2, x.pct)}%"></i></span><b>${x.pct}%</b></button>`).join('')}</div>`;
    else h += `<p class="pnote">Reytingli masalalar yechganingiz sari har bir mavzu (vilka, bog‘lash, mot…) bo‘yicha natijangiz shu yerda chiqadi. Kamida 3 ta masala kerak.</p>`;
    h += `</div>`;

    pg.innerHTML = h;
  }
  pg.addEventListener('click', e => {
    const c = e.target.closest('[data-cat]'); if (c) { S.cat = c.dataset.cat; render(); return; }
    const b = e.target.closest('[data-go]'); if (!b) return;
    const go = b.dataset.go;
    if (go.startsWith('th:')) {
      const P = FZ.P; P.theme = go.slice(3); P.mode = 'rated'; FZ.pSave();
      const sel = $('#pTheme'); if (sel) sel.value = P.theme;
      const nb = $('.nav[data-mode="puzzle"]'); if (nb) nb.click(); return;
    }
    if (window.TRAIN) { try { history.replaceState(null, '', '#mashgulot'); } catch (x) {} window.TRAIN.open(go === 'imp' ? 'imp' : go); }
  });
  let rz = 0;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (G.phase === 'grow') render(); }, 200); });
  window.GROW = { open, render };
  if (location.hash === '#osish') setTimeout(open, 0);
})();
