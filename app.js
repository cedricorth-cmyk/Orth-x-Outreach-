/* OrthXBizAI – kleine Hilfen. Kein Framework, keine externen Ressourcen.
   Alle Inhalte der Seite stehen auch ohne JavaScript im HTML. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Benachrichtigungen: kleines Hinweissystem (aria-live), auto-schließend, pausiert beim Überfahren */
  const host = document.createElement('div');
  host.className = 'toasts';
  host.setAttribute('role', 'status');
  host.setAttribute('aria-live', 'polite');
  document.body.appendChild(host);
  const toast = (msg, kind = 'ok') => {
    while (host.children.length >= 4) host.firstChild.remove();
    const t = document.createElement('div');
    t.className = 'toast ' + kind;
    const s = document.createElement('span'); s.textContent = msg;
    const x = document.createElement('button');
    x.type = 'button'; x.setAttribute('aria-label', 'Hinweis schließen'); x.textContent = '×';
    const bar = document.createElement('i'); bar.className = 'tbar';
    t.append(s, x, bar);
    host.appendChild(t);
    let timer;
    const close = () => { clearTimeout(timer); t.classList.add('out'); setTimeout(() => t.remove(), reduce ? 0 : 250); };
    const arm = (ms) => { timer = setTimeout(close, ms); };
    arm(4500);
    t.addEventListener('mouseenter', () => clearTimeout(timer));
    t.addEventListener('mouseleave', () => arm(2000));
    x.addEventListener('click', close);
  };


  /* Mobiles Menü: auf kleinen Bildschirmen klappt die Navigation hinter einer Schaltfläche auf */
  (() => {
    const nav = $('.site-header nav'), bar = $('.site-header .bar');
    if (!nav || !bar) return;
    document.documentElement.classList.add('js');
    nav.id = 'site-nav';
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'menu'; btn.id = 'menu';
    btn.setAttribute('aria-controls', 'site-nav'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="menu-ic" aria-hidden="true"></span><span>Menü</span>';
    bar.insertBefore(btn, $('#theme', bar));
    const set = (open) => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); } });
    matchMedia('(min-width: 46.01rem)').addEventListener('change', (e) => { if (e.matches) set(false); });
  })();

  /* 4b) Hell/Dunkel mit wachsendem Kreis (View Transitions) */
  const root = document.documentElement, tb = $('#theme');
  const stored = (() => { try { return localStorage.getItem('theme'); } catch (e) { return null; } })();
  if (stored) root.dataset.theme = stored;
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
  const sync = () => tb && tb.setAttribute('aria-pressed', String(isDark()));
  sync();
  if (tb) tb.addEventListener('click', (e) => {
    const next = isDark() ? 'light' : 'dark';
    const apply = () => { root.dataset.theme = next; try { localStorage.setItem('theme', next); } catch (err) { /* privat */ } sync(); };
    if (!document.startViewTransition || reduce) { apply(); return; }
    const r = tb.getBoundingClientRect();
    const x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
    ));
  });

  /* 5d) Outreach-Beispiel: Platzhalter live ersetzen (fiktiv, nichts wird gesendet) */
  const demo = $('[data-demo]');
  if (demo) {
    const chips = $$('.chip', demo), tpl = $('#tpl', demo), out = $('#out', demo), cnt = $('#cnt', demo), blk = $('#blk', demo);
    let cur = chips[0];
    const render = () => {
      const d = cur.dataset, map = { vorname: d.v, position: d.p, firma: d.f, branche: d.b };
      cnt.textContent = tpl.value.length;
      if (blk.checked) { out.textContent = 'Gesperrt: An ' + d.v + ' wird nichts gesendet.'; out.classList.add('blocked'); return; }
      out.classList.remove('blocked');
      out.textContent = tpl.value.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => (k in map ? map[k] : m));
    };
    chips.forEach((c) => c.addEventListener('click', () => { chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c))); cur = c; render(); }));
    const steps = $$('.stepbtn', demo);
    steps.forEach((s) => s.addEventListener('click', () => { steps.forEach((x) => x.setAttribute('aria-pressed', String(x === s))); tpl.value = s.dataset.t; render(); }));
    tpl.addEventListener('input', render);
    blk.addEventListener('change', () => { render(); toast(blk.checked ? 'Lead gesperrt (Demo).' : 'Sperre aufgehoben (Demo).', blk.checked ? 'warn' : 'ok'); });
    render();
  }

  /* 5e) Tastaturkürzel: ? zeigt die Hilfe, g + Buchstabe navigiert, t wechselt das Design,  */
  (() => {
    const go = { h: ['/', 'Start'], f: ['/funktionen.html', 'Funktionen'], a: ['/ablauf.html', 'Ablauf'], b: ['/beispiel.html', 'Beispiel'], q: ['/faq.html', 'FAQ'], l: ['/blog.html', 'Blog'], k: ['/kontakt.html', 'Kontakt'] };
    const rows = [
      ['?', 'Diese Hilfe öffnen oder schließen'],
      ['t', 'Helles oder dunkles Design'],
      ['g dann h', 'Start'], ['g dann f', 'Funktionen'], ['g dann a', 'Ablauf'], ['g dann b', 'Beispiel'],
      ['g dann q', 'FAQ'], ['g dann l', 'Blog'], ['g dann k', 'Kontakt'],
      ['Esc', 'Hilfe schließen'],
    ];
    const dlg = document.createElement('dialog');
    dlg.className = 'keys';
    dlg.setAttribute('aria-labelledby', 'keys-t');
    const h = document.createElement('h2'); h.id = 'keys-t'; h.textContent = 'Tastaturkürzel';
    const dl = document.createElement('dl');
    rows.forEach(([k, d]) => {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      k.split(' dann ').forEach((part, i) => {
        if (i) dt.append(' dann ');
        const kb = document.createElement('kbd'); kb.textContent = part; dt.append(kb);
      });
      dd.textContent = d; dl.append(dt, dd);
    });
    const close = document.createElement('button');
    close.type = 'button'; close.className = 'btn'; close.textContent = 'Schließen';
    close.addEventListener('click', () => dlg.close());
    dlg.append(h, dl, close);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    document.body.appendChild(dlg);
    const open = () => { if (!dlg.open && dlg.showModal) dlg.showModal(); };
    const foot = $('.site-footer .wrap');
    if (foot) {
      const p = document.createElement('p'); p.className = 'small';
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'linklike'; b.textContent = 'Tastaturkürzel anzeigen (?)';
      b.addEventListener('click', open);
      p.appendChild(b); foot.appendChild(p);
    }
    let armed = 0;
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (dlg.open) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === '?') { e.preventDefault(); open(); return; }
      if (armed) {
        armed = 0;
        if (go[k]) { e.preventDefault(); toast('Gehe zu ' + go[k][1] + ' …'); setTimeout(() => { location.href = go[k][0]; }, reduce ? 0 : 350); }
        return;
      }
      if (k === 'g') { armed = 1; setTimeout(() => { armed = 0; }, 1500); toast('g gedrückt: h f a b q l k wählt eine Seite.'); return; }
      if (k === 't') { const th = $('#theme'); if (th) th.click(); return; }
    });
  })();


  // Zeitrechner und Sticky-CTA
  (function () {
    var calc = document.querySelector('[data-calc]');
    if (calc) {
      var q = function (k) { return calc.querySelector('[data-c="' + k + '"]'); };
      var upd = function () {
        var n = Math.max(0, Math.min(2000, parseFloat(q('n').value) || 0));
        var m = Math.max(0, Math.min(120, parseFloat(q('m').value) || 0));
        var h = n * m * 4.33 / 60;
        q('h').textContent = Math.round(h);
        q('y').textContent = Math.round(h * 12);
      };
      calc.addEventListener('input', upd);
      upd();
    }
    if (location.pathname.indexOf('kontakt') === -1 && document.querySelector('.cta-band')) {
      var bar = document.createElement('div');
      bar.className = 'sticky-cta';
      bar.innerHTML = '<p>Mehr Kontakte, wenig Aufwand.</p><a class="btn" href="/kontakt.html">Demo anfragen</a>';
      document.body.appendChild(bar);
      var band = document.querySelector('.cta-band');
      var tick = function () {
        var past = window.scrollY > 700;
        var r = band.getBoundingClientRect();
        var atEnd = r.top < window.innerHeight;
        bar.classList.toggle('on', past && !atEnd);
      };
      addEventListener('scroll', tick, { passive: true });
      tick();
    }
  })();

})();
