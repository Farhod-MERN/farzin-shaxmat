/* Ace Chess — Telegram Mini App ichida ishlash: kirish ma'lumotlari, orqaga tugmasi, tebranish, ulashish */
(function () {
  'use strict';
  var html = document.documentElement;
  var TG = { inTg: false, initData: '', startParam: null, user: null, ver: '0' };
  window.TG = TG;
  TG.haptic = function () {};
  TG.openTg = function (u) { window.open(u, '_blank', 'noopener'); };
  TG.openLink = function (u) { window.open(u, '_blank', 'noopener'); };
  TG.waitInitData = function () { return Promise.resolve(TG.initData); };
  TG.onPhase = function () {};
  if (!html.classList.contains('tg')) return;

  function parse(str) {
    var o = {};
    String(str || '').replace(/^[#?]/, '').split('&').forEach(function (kv) {
      var i = kv.indexOf('='); if (i < 0) return;
      try { o[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, '%20')); } catch (e) {}
    });
    return o;
  }
  var rawH = '', rawQ = '';
  try { rawH = sessionStorage.getItem('ace-tgh') || ''; rawQ = sessionStorage.getItem('ace-tgq') || ''; } catch (e) { rawH = location.hash; rawQ = location.search; }
  // Telegram heshga bo'lim nomini ham qo'shishi mumkin: #reyting?tgWebAppData=...
  var path = '', hq = rawH.replace(/^#/, '');
  var pm = hq.match(/^([^=&?]+)[?&](.*)$/);
  if (pm) { path = pm[1]; hq = pm[2]; }
  var hp = parse(hq), qp = parse(rawQ);
  var W = window.Telegram && window.Telegram.WebApp;
  TG.initData = (W && W.initData) || hp.tgWebAppData || '';
  TG.inTg = !!TG.initData;
  if (!TG.inTg) { html.classList.remove('tg'); try { sessionStorage.removeItem('ace-tgh'); sessionStorage.removeItem('ace-tgq'); } catch (e) {} return; }
  var idp = parse(TG.initData);
  try { TG.user = JSON.parse(idp.user || 'null'); } catch (e) {}
  TG.startParam = (W && W.initDataUnsafe && W.initDataUnsafe.start_param) || idp.start_param || qp.tgWebAppStartParam || hp.tgWebAppStartParam || null;
  TG.ver = (W && W.version) || hp.tgWebAppVersion || '6.0';
  var at = function (v) { return W && W.isVersionAtLeast ? W.isVersionAtLeast(v) : false; };

  // Qaysi bo'limni ochish: ?s=masalalar, #masalalar?tgWebApp..., yoki startapp=s_masalalar
  var SECS = ['masalalar', 'onlayn', 'profil', 'reyting', 'organish', 'mashgulot'];
  var sec = qp.s || path || '';
  if (!sec && TG.startParam && /^s_/.test(TG.startParam)) sec = TG.startParam.slice(2);
  if (SECS.indexOf(sec) < 0) sec = '';
  try {
    if (/tgWebApp/.test(location.hash) || /tgWebApp|(^|[?&])s=/.test(location.search)) {
      var keep = new URLSearchParams(location.search);
      ['tgWebAppStartParam', 's', 'tgWebAppData', 'tgWebAppVersion', 'tgWebAppPlatform', 'tgWebAppThemeParams'].forEach(function (k) { keep.delete(k); });
      var qs = keep.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + (sec ? '#' + sec : ''));
    }
  } catch (e) {}

  if (W) {
    try { W.ready(); } catch (e) {}
    try { W.expand(); } catch (e) {}
    try { if (at('7.7')) W.disableVerticalSwipes(); } catch (e) {}
    try { if (at('6.9')) W.setHeaderColor('#0c1421'); else if (at('6.1')) W.setHeaderColor('bg_color'); } catch (e) {}
    try { if (at('6.1')) W.setBackgroundColor('#0c1421'); } catch (e) {}
    try { if (at('7.10')) W.setBottomBarColor('#0c1421'); } catch (e) {}
    var setVh = function () { try { html.style.setProperty('--tgvh', (W.viewportStableHeight || innerHeight) + 'px'); } catch (e) {} };
    setVh(); try { W.onEvent('viewportChanged', setVh); } catch (e) {}
    TG.haptic = function (t) {
      try {
        if (!at('6.1') || !W.HapticFeedback) return;
        if (t === 'success' || t === 'error' || t === 'warning') W.HapticFeedback.notificationOccurred(t);
        else if (t === 'select') W.HapticFeedback.selectionChanged();
        else W.HapticFeedback.impactOccurred(t || 'light');
      } catch (e) {}
    };
    TG.openTg = function (u) { try { W.openTelegramLink(u); } catch (e) { window.open(u, '_blank'); } };
    // Bot xabar yubora olishi uchun ruxsat so'rash (eslatmalar uchun)
    TG.requestWrite = function (cb) { try { if (at('6.9') && W.requestWriteAccess) W.requestWriteAccess(function (ok) { cb && cb(!!ok); }); else cb && cb(true); } catch (e) { cb && cb(false); } };
    TG.openLink = function (u) { try { W.openLink(u); } catch (e) { window.open(u, '_blank'); } };
    // O'yin davom etayotganda tasodifan yopib qo'ymaslik uchun so'rash
    TG.confirmClose = function (on) { try { if (at('6.2')) on ? W.enableClosingConfirmation() : W.disableClosingConfirmation(); } catch (e) {} };
    // Telegram'ning "orqaga" tugmasi: bosh sahifadan boshqa joyda ko'rinadi
    TG.onPhase = function (p) {
      try {
        if (!at('6.1')) return;
        if (p === 'setup') W.BackButton.hide(); else W.BackButton.show();
        TG.confirmClose(p === 'game' || p === 'online');
      } catch (e) {}
    };
    try {
      if (at('6.1')) W.BackButton.onClick(function () {
        var side = document.querySelector('.side'); if (side && side.classList.contains('open')) { side.classList.remove('open'); return; }
        var ov = document.querySelector('.ov.on'); if (ov) { var x = ov.querySelector('#shX'); if (x) x.click(); else ov.classList.remove('on'); return; }
        var vo = document.querySelector('#visOv[style*="flex"]'); if (vo) { vo.style.display = 'none'; return; }
        var b = document.querySelector('.nav[data-mode="play"]'); if (b) b.click();
      });
    } catch (e) {}
  }
})();
