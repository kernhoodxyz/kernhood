/* KERNHOOD home, "race to graduate" (#race, the one white block). Real data only: the coins closest to graduating on Pons
   (KHDESK.radar('progress'), curve coins only) stand on one track from 0% to 100% at their curve progress (raised ÷ target, as
   the Pons API reports it), stacked in lanes so no two labels overlap; phones get one lane per coin. The leader's progress is a big
   odometer whose digits roll when it moves. One honest stat line from the 40 newest launches (KHDESK.radar('newest')).
   Polls every 30 s only while the block is on screen and the tab is visible (the shared 10 s cache in home-desk.js does the fetch).
   Moves are CSS transitions (no rAF of its own): positions slide, newcomers fade in, leavers fade out. A coin click runs the
   shield in the desk (KHDESK.scan). prefers-reduced-motion = final positions, no motion. */
(() => {
  'use strict';
  const D = document, W = window;
  const sec = D.getElementById('race');
  if (!sec) return;
  const $ = (s) => sec.querySelector(s);
  const field = $('[data-race-field]'), rowsEl = $('[data-race-rows]'), tip = $('[data-race-tip]'), empty = $('[data-race-empty]');
  const odo = $('[data-race-odo]'), sr = $('[data-race-sr]'), symEl = $('[data-race-sym]'), leadBtn = $('[data-race-leadbtn]'), meta = $('[data-race-meta]');
  const stat = $('[data-race-stat]'), at = $('[data-race-at]');
  const K = W.KHDESK;
  if (!field) return;
  if (!K) { if (empty) empty.textContent = 'the live reader did not load. reload the page.'; return; }
  const { usd, age, n0, sym, utc, esc } = K.fmt;
  const RMQ = matchMedia('(prefers-reduced-motion: reduce)'), PH = matchMedia('(max-width: 1023px)');
  const still = () => RMQ.matches;
  const N = 12, POLL = 30000;
  const rem = () => parseFloat(getComputedStyle(D.documentElement).fontSize) || 10;
  const clamp01 = (v) => Math.max(0, Math.min(1, Number(v) || 0));
  // one decimal, rounded like the board; a coin still on the curve never reads 100.0
  const p1 = (p) => Math.min(99.9, Math.round(clamp01(p) * 1000) / 10).toFixed(1);
  const amt = (v) => { v = Number(v); if (!Number.isFinite(v)) return '–'; return (v >= 100 ? v.toFixed(0) : v >= 1 ? v.toFixed(2) : v.toFixed(3)).replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1'); };
  const quote = (x) => String(x.quote || '').replace(/[^\w.$-]/g, '').slice(0, 12) || 'eth';

  const coins = new Map();
  let started = false, inView = false, tipFor = null, lead = null;

  /* ---------- coins ---------- */
  function make(x) {
    const el = D.createElement('button');
    el.type = 'button'; el.className = 'kr-c is-new'; el.dataset.ca = x.ca;
    el.innerHTML = '<i class="kr-c__s"></i><i class="kr-c__d"></i><span class="kr-c__f"><span class="kd-sym"></span><em></em></span>';
    field.appendChild(el);
    return { ca: x.ca, el, s: el.children[0], f: el.children[2], fs: el.querySelector('.kd-sym'), fp: el.querySelector('em'), fresh: true };
  }
  function fill(c, x, rank) {
    c.x = x; c.p = clamp01(x.progress); c.rank = rank;
    c.fs.textContent = sym(x.symbol);
    c.fp.textContent = p1(c.p) + '%';
    c.el.style.setProperty('--r', String(rank));
    c.el.classList.toggle('is-lead', rank === 0);
    c.el.setAttribute('aria-label', sym(x.symbol) + ', ' + p1(c.p) + '% of the way to graduating, market cap ' + usd(x.marketCapUsd) + '. run the shield on it');
  }
  function apply(list) {
    const seen = new Set();
    list.forEach((x, i) => {
      let c = coins.get(x.ca);
      if (c && c.out) { c.el.remove(); c = null; }
      if (!c) { c = make(x); coins.set(x.ca, c); }
      fill(c, x, i); seen.add(x.ca);
    });
    for (const [ca, c] of coins) {
      if (seen.has(ca) || c.out) continue;
      c.out = true; c.el.classList.add('is-out'); c.el.tabIndex = -1;
      if (tipFor === c) hideTip();
      setTimeout(() => { c.el.remove(); if (coins.get(ca) === c) coins.delete(ca); }, still() ? 0 : 800);
    }
    layout();
  }

  /* ---------- layout: desktop = one shared track, labels packed in lanes; phones = one lane per coin ---------- */
  function layout() {
    const tw = field.clientWidth; if (!tw) return;
    const r = rem(), phone = PH.matches;
    const live = [...coins.values()].filter((c) => !c.out).sort((a, b) => a.rank - b.rank);
    for (const c of live) { c.w = c.f.offsetWidth; c.h = c.f.offsetHeight; }
    const fh = live[0] ? live[0].h : r * 2.6;
    let H, ty;
    if (!phone) {
      const laneH = fh + r * 1.1, gap = r * 1.6, base = r * 1.8, lanes = [];
      const laneOf = (a0, a1) => { let L = 0; while (lanes[L] && lanes[L].some(([u, v]) => a0 < v + gap && a1 > u - gap)) L++; return L; };
      for (const c of live) {                                    // leader first: the closest coins get the lanes nearest the track
        const x = c.p * tw, canR = x + c.w <= tw - 1, canL = x - c.w >= 0;
        // the flag hangs right of its pole, or left when that sits lower (fewer lanes = a calmer track)
        const lr = canR || !canL ? laneOf(x, x + c.w) : 1e9, ll = canL ? laneOf(x - c.w, x) : 1e9;
        const flip = ll < lr, L = Math.min(lr, ll), a0 = flip ? x - c.w : x;
        (lanes[L] = lanes[L] || []).push([a0, a0 + c.w]);
        const up = base + L * laneH;
        Object.assign(c, { tx: x, fx: flip ? -c.w : 0, fy: -up, sy: up, z: 40 - L });
      }
      ty = r * 1.2 + fh + base + (Math.max(1, lanes.length) - 1) * laneH;
      H = ty + r * 6;
      for (const c of live) c.ty = ty;
      rowsEl.textContent = '';
    } else {
      const rowH = r * 4.6, head = r * 4.2;
      live.forEach((c, i) => {
        const x = c.p * tw, g = r * 1.2, left = x - g - c.w >= 0 && (x >= tw * 0.4 || x + g + c.w > tw);
        Object.assign(c, { tx: x, ty: head + i * rowH + rowH / 2, fx: left ? -c.w - r * 1.2 : r * 1.2, fy: c.h / 2, sy: 0, z: 40 - i });
      });
      ty = 0;
      H = head + live.length * rowH + r * 1.2;
      rowsEl.innerHTML = live.map((_, i) => '<i style="top:' + (head + i * rowH + rowH / 2).toFixed(1) + 'px"></i>').join('');
    }
    field.style.height = Math.round(H) + 'px';
    field.style.setProperty('--ty', ty.toFixed(1) + 'px');
    const fresh = live.filter((c) => c.fresh);
    const put = (c, atStart) => {
      c.el.style.transform = 'translate3d(' + (atStart ? 0 : c.tx).toFixed(1) + 'px,' + c.ty.toFixed(1) + 'px,0)';
      c.f.style.transform = 'translate3d(' + (atStart ? (phone ? r * 1.2 : 0) : c.fx).toFixed(1) + 'px,' + c.fy.toFixed(1) + 'px,0)';
      c.s.style.transform = 'scaleY(' + c.sy.toFixed(1) + ')';
      c.el.style.zIndex = String(c.z);                           // lower lanes paint over the longer poles behind them
    };
    if (!started) {
      if (still()) { started = true; live.forEach((c) => { put(c); c.el.classList.remove('is-new'); c.fresh = false; }); odoSet(); return; }
      // first show: every coin waits on the start line until the track scrolls into view, then they all run to their spot
      live.forEach((c) => put(c, true));
      if (inView) go();
      return;
    }
    // newcomers appear in place (no slide from the corner) and fade in; the rest slide
    fresh.forEach((c) => put(c));
    if (fresh.length) {
      void field.offsetWidth;
      fresh.forEach((c) => { c.el.classList.remove('is-new'); c.fresh = false; });
    }
    live.forEach((c) => { if (!fresh.includes(c)) put(c); });
    odoSet();
    if (tipFor && !tipFor.out) placeTip(tipFor);
  }
  function go() {
    if (started) return;
    const live = [...coins.values()].filter((c) => !c.out);
    if (!live.length) return;
    started = true;
    field.classList.add('is-go');
    void field.offsetWidth;
    live.forEach((c) => {
      c.el.classList.remove('is-new'); c.fresh = false;
      c.el.style.transform = 'translate3d(' + c.tx.toFixed(1) + 'px,' + c.ty.toFixed(1) + 'px,0)';
      c.f.style.transform = 'translate3d(' + c.fx.toFixed(1) + 'px,' + c.fy.toFixed(1) + 'px,0)';
    });
    odoSet();
    setTimeout(() => field.classList.remove('is-go'), 2900);
  }

  /* ---------- the leader: big odometer + who and how far ---------- */
  function odoSet() {
    if (!odo || !lead) return;
    const str = p1(lead.progress), shape = str.replace(/\d/g, 'd');
    if (odo.dataset.shape !== shape) {
      odo.dataset.shape = shape;
      let k = 0;
      odo.innerHTML = str.split('').map((ch) => /\d/.test(ch)
        ? '<span class="kr-od" style="--k:' + (k++) + '"><span class="kr-od__s"><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span>'
        : '<span class="kr-od__c">' + esc(ch) + '</span>').join('');
      void odo.offsetWidth;                                      // columns start at 0, then roll to the value
    }
    const cols = odo.querySelectorAll('.kr-od__s'), ds = str.replace(/\D/g, '');
    cols.forEach((col, i) => { col.style.transform = 'translate3d(0,' + (-Number(ds[i]) * 10) + '%,0)'; });
  }
  function setLead(x) {
    lead = x || null;
    if (!x) { leadBtn.hidden = true; meta.textContent = 'pons lists no coins on the curve right now.'; if (sr) sr.textContent = ''; return; }
    leadBtn.hidden = false; leadBtn.dataset.ca = x.ca;
    leadBtn.setAttribute('aria-label', 'run the shield on ' + sym(x.symbol));
    symEl.textContent = sym(x.symbol);
    const q = quote(x), raised = Number(x.raisedEth), target = Number(x.thresholdEth);
    const money = Number.isFinite(raised) && Number.isFinite(target) && target > 0
      ? 'raised ' + amt(raised) + ' of ' + amt(target) + ' <span class="kd-sym">' + esc(q) + '</span> · ' + amt(Math.max(0, target - raised)) + ' <span class="kd-sym">' + esc(q) + '</span> to go' : '';
    meta.innerHTML = [x.name ? '<span class="kd-sym">' + esc(String(x.name).slice(0, 40)) + '</span>' : '', money, 'mc ' + esc(usd(x.marketCapUsd)), n0(x.trades) + ' trades'].filter(Boolean).join(' · ');
    if (sr) sr.textContent = 'leader ' + sym(x.symbol) + ' at ' + p1(x.progress) + '% of its curve';
    if (started || still()) odoSet();
  }

  /* ---------- one honest stat line ---------- */
  function statLine(list, nw) {
    const bits = [];
    const items = nw && Array.isArray(nw.items) ? nw.items.filter((x) => Number(x.createdAt) > 0) : [];
    if (items.length) {
      const now = Date.now() / 1000, hr = items.filter((x) => now - x.createdAt < 3600).length, newest = Math.max(...items.map((x) => x.createdAt));
      bits.push('<b>' + hr + '</b> of the ' + items.length + ' newest pons launches came in the last hour');
      bits.push('the newest is <b>' + esc(age(newest)) + '</b> old');
    }
    if (list.length) bits.push('<b>' + list.filter((x) => Number(x.progress) >= 0.5).length + '</b> of these ' + list.length + ' are past halfway');
    stat.innerHTML = bits.join(' · ');
  }

  /* ---------- detail on hover / focus ---------- */
  function placeTip(c) {
    const tw = field.clientWidth, w = tip.offsetWidth, h = tip.offsetHeight, r = rem();
    let top;
    if (!PH.matches) top = c.ty + c.fy - c.h - h - r * 0.8;
    else { top = c.ty + c.h / 2 + r * 0.6; if (top + h > field.clientHeight) top = c.ty - c.h / 2 - h - r * 0.6; }
    const left = Math.max(0, Math.min(tw - w, c.tx + c.fx));
    tip.style.transform = 'translate3d(' + left.toFixed(1) + 'px,' + top.toFixed(1) + 'px,0)';
  }
  function showTip(c) {
    if (!c || c.out || c.tx == null) return hideTip();
    tipFor = c;
    const x = c.x, q = quote(x), raised = Number(x.raisedEth), target = Number(x.thresholdEth);
    tip.innerHTML = '<b class="kd-sym">' + esc(sym(x.symbol)) + '</b>' + (x.name ? '<span class="kd-sym">' + esc(String(x.name).slice(0, 36)) + '</span>' : '') +
      '<dl><dt>curve</dt><dd>' + p1(c.p) + '%</dd>' +
      (Number.isFinite(raised) && Number.isFinite(target) ? '<dt>raised</dt><dd>' + amt(raised) + ' of ' + amt(target) + ' <span class="kd-sym">' + esc(q) + '</span></dd>' : '') +
      '<dt>market cap</dt><dd>' + esc(usd(x.marketCapUsd)) + '</dd><dt>trades</dt><dd>' + esc(n0(x.trades)) + '</dd><dt>age</dt><dd>' + esc(age(x.createdAt)) + '</dd></dl>' +
      '<small>click to run the shield on it</small>';
    tip.hidden = false;
    placeTip(c);
  }
  function hideTip() { tipFor = null; tip.hidden = true; }
  field.addEventListener('pointerover', (e) => { const b = e.target.closest('.kr-c'); if (b) showTip(coins.get(b.dataset.ca)); });
  field.addEventListener('pointerout', (e) => { const b = e.target.closest('.kr-c'); if (b && !(e.relatedTarget && b.contains(e.relatedTarget))) hideTip(); });
  field.addEventListener('focusin', (e) => { const b = e.target.closest('.kr-c'); if (b) showTip(coins.get(b.dataset.ca)); });
  field.addEventListener('focusout', hideTip);
  field.addEventListener('click', (e) => { const b = e.target.closest('.kr-c'); if (b && !b.classList.contains('is-out')) { hideTip(); K.scan(b.dataset.ca, { scroll: true }); } });
  leadBtn.addEventListener('click', () => { if (leadBtn.dataset.ca) K.scan(leadBtn.dataset.ca, { scroll: true }); });

  /* ---------- data: every 30 s while on screen and the tab is visible ---------- */
  let on = false, tP = 0, busy = false;
  async function pull() {
    if (busy) return; busy = true;
    try {
      const [a, b] = await Promise.all([K.radar('progress'), K.radar('newest').catch(() => null)]);
      const list = a.items.filter((x) => x.stage !== 'graduated' && x.progress != null && Number.isFinite(Number(x.progress)))
        .sort((p, q) => Number(q.progress) - Number(p.progress)).slice(0, N);
      empty.hidden = !!list.length;
      if (!list.length) empty.textContent = 'pons lists no coins on the curve right now.';
      setLead(list[0]);
      apply(list);
      statLine(list, b);
      at.textContent = 'updated ' + utc(new Date()) + ' · pons api' + (a.example ? ' · example data' : '');
    } catch (e) {
      if (![...coins.values()].some((c) => !c.out)) { empty.textContent = 'pons did not answer just now. it retries by itself.'; empty.hidden = false; }
    } finally { busy = false; }
  }
  const loop = async () => { clearTimeout(tP); if (!on || D.hidden) return; await pull(); clearTimeout(tP); if (on && !D.hidden) tP = setTimeout(loop, POLL); };
  if ('IntersectionObserver' in W) {
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) loop(); if (!on) clearTimeout(tP); }, { rootMargin: '300px 0px' }).observe(sec);
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView && !started) go(); }, { threshold: 0.3 }).observe(field);
  } else { on = true; inView = true; loop(); }
  D.addEventListener('visibilitychange', () => { if (D.hidden) clearTimeout(tP); else if (on) loop(); });
  // the fixed nav is white-on-black: while this white block sits under it, it flips to black-on-white (home-race.css)
  if ('IntersectionObserver' in W) new IntersectionObserver(([e]) => D.documentElement.classList.toggle('kr-under', e.isIntersecting), { rootMargin: '0px 0px -93% 0px' }).observe(sec);
  // width changes re-pack the lanes (phones rotate, the window resizes, the face loads)
  let rw = 0, rT = 0;
  if ('ResizeObserver' in W) new ResizeObserver(() => { const w = field.clientWidth; if (Math.abs(w - rw) < 2) return; rw = w; clearTimeout(rT); rT = setTimeout(layout, 120); }).observe(field);
  PH.addEventListener && PH.addEventListener('change', () => { rowsEl.textContent = ''; layout(); });
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(() => layout());
})();
