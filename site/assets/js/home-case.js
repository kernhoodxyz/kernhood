/* KERNHOOD home: the marquee, the case and the cursor (index.html only; loaded after home-desk.js, matter.js 0.20 already on the page).
   Real data only: every number comes from the shared Pons reader (window.KHDESK.radar, 10 s cache, never fetched here directly)
   or /api/prices. Nothing is a pick: sizes and colours only restate market cap, curve progress and age.
   1. marquee (#marquee): one giant lowercase line, filled and outlined phrases with live bits; its speed and direction follow the
      scroll velocity (Lenis when present, else the scroll delta), damped.
   2. the case (#case): every coin on the two live lists (newest + closest to graduating, capped) is a piece of metal type: a matter.js
      rectangle drawn as a DOM slug moved with a composited transform. They fall in once the section is in view, pile up, and the
      list is read again every 30 s while it is on screen: new coins drop in from the top with a one-line note, coins that left the
      lists fall out through the floor. Mouse: drag and throw (own constraint, no Matter.Mouse, so no wheel handlers). Click or tap
      without dragging scans the coin in the desk above. Touch never drags: the page keeps scrolling.
   3. cursor: a small white square (difference blend) that eases after the mouse and grows into a labelled box over coins, links,
      buttons and slugs. pointer-events: none, the native cursor stays.
   One rAF loop for all three; it stops when nothing moves, when the blocks are off screen and when the tab is hidden.
   prefers-reduced-motion: no physics (slugs set still in a wrapped grid), a still marquee, no custom cursor. */
(() => {
  'use strict';
  const D = document, W = window, K = W.KHDESK;
  const $ = (s, r = D) => r.querySelector(s);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)');
  const rem = () => parseFloat(getComputedStyle(D.documentElement).fontSize) || 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const F = (K && K.fmt) || {};
  const esc = F.esc || ((s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

  /* ---------------- one rAF loop: each part subscribes while it has something to move, and drops out by returning false ---------------- */
  const subs = new Set();
  let raf = 0, lastT = 0;
  function loop(t) {
    raf = 0;
    const dt = lastT ? Math.min(64, t - lastT) : 1000 / 60; lastT = t;
    subs.forEach((f) => { if (f(t, dt) === false) subs.delete(f); });
    if (!subs.size) lastT = 0; else if (!raf) raf = requestAnimationFrame(loop);
  }
  const want = (f) => { subs.add(f); if (!raf) raf = requestAnimationFrame(loop); };

  /* ---------------- live data (shared reader) ---------------- */
  const ROUGH = /jizz|cunt|wh[o0]re|slut|\bfag|retard|kike|chink|cock|dick/i;   // the desk filters the worst; the biggest type on the page is a little stricter
  const okItem = (x) => x && x.ca && !ROUGH.test((x.symbol || '') + ' ' + (x.name || ''));
  async function lists() {
    const [a, b] = await Promise.all([K.radar('newest'), K.radar('progress')]);
    return {
      nw: a.items.filter(okItem).sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0)),
      pr: b.items.filter(okItem),
      example: !!(a.example || b.example),
    };
  }
  let ethC = { v: null, at: 0 };
  async function ethUsd() {
    if (Date.now() - ethC.at < 30000) return ethC.v;
    ethC.at = Date.now();
    try {
      const r = await fetch('/api/prices', { cache: 'no-store' });
      const j = r.ok ? await r.json() : null, p = j && j.prices && Number(j.prices['0x0000000000000000000000000000000000000000']);
      ethC.v = p > 0 ? p : null;
    } catch (e) { /* no price, no phrase */ }
    return ethC.v;
  }

  /* ================= 1. marquee ================= */
  const mq = $('#marquee'), track = mq && $('[data-mq-track]', mq);
  if (mq && track && K) {
    let setW = 0, x = 0, speed = 0, dir = -1, skew = 0, on = false, lastY = scrollY, sig = '', fedAt = 0, feeding = false, phrases = null;
    const html = (list) => '<span class="km-set">' + list.map((t, i) => '<span class="km-w' + (i % 2 ? ' km-w--o' : '') + '">' + esc(t) + '</span><i class="km-sq"></i>').join('') + '</span>';
    function build(list, force) {
      const key = list.join('|');
      if (!force && key === sig && setW) return;
      sig = key; phrases = list;
      track.style.transform = 'none';
      track.innerHTML = html(list);
      setW = track.firstElementChild.getBoundingClientRect().width;
      const n = Math.max(2, Math.ceil(innerWidth / Math.max(1, setW)) + 1);
      track.innerHTML = html(list).repeat(n);
      x = setW ? ((x % setW) - setW) % setW : 0;
      paint();
    }
    function paint() { track.style.transform = RM ? '' : 'translate3d(' + x.toFixed(2) + 'px,0,0) skewX(' + skew.toFixed(2) + 'deg)'; }
    async function feed() {
      if (feeding) return; feeding = true; fedAt = Date.now();
      const out = ['read the chain', 'not the chart'];
      try {
        const d = await lists(), now = Date.now() / 1000;
        const hour = d.nw.filter((c) => c.createdAt > now - 3600).length;
        const whole = d.nw.length && d.nw[d.nw.length - 1].createdAt <= now - 3600;   // the list reaches back past the hour: the count is exact
        if (hour) out.push(hour + (whole ? '' : '+') + ' pons launches in the last hour');
        const top = d.pr[0], p = top && F.pct(top.progress);
        if (p != null) out.push(F.sym(top.symbol) + ' ' + p + '% to graduate');
        if (d.nw[0]) out.push('newest ' + F.sym(d.nw[0].symbol) + ', ' + F.age(d.nw[0].createdAt) + ' old');
        out.push(new Set([...d.nw, ...d.pr].map((c) => c.ca.toLowerCase())).size + ' launches read');
        if (d.example) out.push('example data');
      } catch (e) { /* the two static phrases stay */ }
      const e = await ethUsd();
      if (e) out.push('eth $' + e.toLocaleString('en-US', { maximumFractionDigits: 0 }));
      if (out.length % 2) out.push('set in type');                  // even count: filled and outlined keep alternating across the seam
      feeding = false;
      build(out);
    }
    function step(t, dt) {
      if (!on || !setW) return false;
      const L = W.lenis;
      let v;
      if (L && typeof L.velocity === 'number') { v = L.velocity; lastY = scrollY; } else { v = scrollY - lastY; lastY = scrollY; }
      v = clamp(v, -140, 140);
      if (Math.abs(v) > .6) dir = v > 0 ? -1 : 1;                   // scrolling down runs it left, up runs it right; it keeps the last way
      const u = rem(), target = dir * 7 * u - v * 2.4 * u;          // px/s: a calm walk, and a rush while the page moves
      speed += (target - speed) * (1 - Math.exp(-dt / 240));
      x += speed * dt / 1000;
      x = ((x % setW) - setW) % setW;
      skew += (clamp(v * .28, -9, 9) - skew) * (1 - Math.exp(-dt / 160));
      paint();
      return true;
    }
    const io = new IntersectionObserver((es) => {
      on = es[es.length - 1].isIntersecting;
      if (on) { if (Date.now() - fedAt > 60000) feed(); if (!RM) want(step); }
    });
    (D.fonts && D.fonts.load ? D.fonts.load('400 100px "KH Display"').catch(() => {}) : Promise.resolve()).then(() => {
      build(['read the chain', 'not the chart'], true);
      io.observe(mq);
    });
    setInterval(() => { if (on && !D.hidden && Date.now() - fedAt > 60000) feed(); }, 15000);
    let rw = innerWidth;
    addEventListener('resize', () => { if (Math.abs(innerWidth - rw) < 2) return; rw = innerWidth; if (phrases) build(phrases, true); });
    D.addEventListener('visibilitychange', () => { if (!D.hidden && on && !RM) want(step); });
  }

  /* ================= 2. the case ================= */
  const sec = $('#case'), stage = sec && $('[data-case-stage]', sec);
  if (sec && stage && K) theCase();

  function theCase() {
    const M = W.Matter, still = RM || !M;
    const toastEl = $('[data-case-toast]', sec), atEl = $('[data-case-at]', sec), tip = $('[data-case-tip]', sec), hint = $('[data-case-hint]', sec);
    const STEP = 1000 / 60, CAT = { wall: 1, slug: 2, ceil: 4 };
    const S = new Map(), outs = new Set();
    let E = null, walls = [], Wd = 0, Ht = 0, on = false, seen = false, dropped = false, ready = null, fontsOk = false, pending = [], acc = 0, idle = 0, running = false;
    let drag = null, hover = null, tipW = 0, tipH = 0, noClickUntil = 0, pollT = 0, lastPoll = 0, polling = false, toastT = 0, toastT2 = 0;
    let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    sec.classList.add(still ? 'is-still' : 'is-live');
    if (hint) hint.textContent = !FINE.matches ? 'tap one to scan it.' : still ? 'click one to scan it.' : 'throw them around.';

    const cap = () => { const w = Wd || stage.clientWidth || innerWidth; return w < 600 ? 20 : w < 1024 ? 28 : 36; };
    const tierOf = (x) => { const m = Number(x.marketCapUsd) || 0; return m >= 15000 ? 3 : m >= 5000 ? 2 : 1; };
    const isNew = (x) => !!x.createdAt && Date.now() / 1000 - x.createdAt < 600;
    const isGrad = (x) => x.stage === 'graduated';
    const isHot = (x) => !isGrad(x) && Number(x.progress) >= .5;
    const symOf = (x) => F.sym(x.symbol).replace(/^\$/, '');

    // the case holds the newest launches and the ones closest to graduating, one slug per coin
    function pick(d) {
      const n = cap(), kn = Math.round(n * .55), out = new Map();
      const add = (x) => { const k = x.ca.toLowerCase(); if (out.size < n && !out.has(k)) out.set(k, x); };
      d.nw.slice(0, kn).forEach(add); d.pr.forEach(add); d.nw.slice(kn).forEach(add);
      return out;
    }

    /* ---- slugs ---- */
    function make(k, x) {
      const el = D.createElement('button');
      el.type = 'button'; el.className = 'kc-s'; el.dataset.kc = k;
      const s = { k, x, el, body: null, w: 0, h: 0, ext: 0, tier: 0, nw: null, hot: isHot(x), grad: isGrad(x), in: false, lid: false, drawn: false };
      paint(s);
      stage.appendChild(el);
      S.set(k, s);
      return s;
    }
    // classes + label from the coin; true when the slug's size changed (tier, or the "new" tag came or went)
    function paint(s) {
      const x = s.x, el = s.el, sy = symOf(x), t = tierOf(x), nw = isNew(x), hot = isHot(x), grad = isGrad(x);
      if (el.dataset.sym !== sy) {
        el.dataset.sym = sy;
        el.innerHTML = '<span class="kc-d" aria-hidden="true">$</span><span></span><i aria-hidden="true">new</i>';
        el.children[1].textContent = sy;
      }
      const changed = !!s.tier && (s.tier !== t || s.nw !== nw);
      el.classList.toggle('is-new', nw); el.classList.toggle('is-hot', hot); el.classList.toggle('is-grad', grad);
      if (s.tier !== t) { el.classList.remove('kc-s--1', 'kc-s--2', 'kc-s--3'); el.classList.add('kc-s--' + t); }
      const p = F.pct(x.progress);
      el.setAttribute('aria-label', 'scan $' + sy + ': market cap ' + F.usd(x.marketCapUsd) + ', ' + (grad ? 'graduated' : p == null ? 'curve unread' : p + '% to graduate') + ', launched ' + F.age(x.createdAt) + ' ago');
      s.tier = t; s.nw = nw;
      return changed;
    }
    function measure(s) {
      const el = s.el;
      el.style.fontSize = '';
      let w = el.offsetWidth;
      const h = el.offsetHeight, max = (Wd || stage.clientWidth) - 16;
      if (w > max && max > 40) { el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * max / w).toFixed(2) + 'px'; w = el.offsetWidth; }
      s.w = w; s.h = h; s.ext = Math.hypot(w, h) / 2;
    }

    /* ---- world ---- */
    function world() {
      Wd = stage.clientWidth; Ht = stage.clientHeight;
      if (!E) { E = M.Engine.create({ enableSleeping: true, positionIterations: 6, velocityIterations: 4 }); E.gravity.y = 1; E.gravity.scale = .0013; }
      if (walls.length) M.Composite.remove(E.world, walls);
      const T = 400, wall = (x, y, w, h, cat) => M.Bodies.rectangle(x, y, w, h, { isStatic: true, friction: .6, collisionFilter: { category: cat, mask: CAT.slug } });
      walls = [
        wall(Wd / 2, Ht + T / 2, Wd * 3, T, CAT.wall),            // floor: the bottom of the case, just above the legend
        wall(-T / 2, -Ht / 2, T, Ht * 5, CAT.wall),               // sides, tall: a thrown slug stays in
        wall(Wd + T / 2, -Ht / 2, T, Ht * 5, CAT.wall),
        wall(Wd / 2, -T / 2, Wd * 3, T, CAT.ceil),                // a lid at the top edge: a slug joins it only once it has fallen fully in
      ];
      M.Composite.add(E.world, walls);
    }
    function bodyFor(s, x, y, a) {
      const b = M.Bodies.rectangle(x, y, s.w, s.h, {
        friction: .45, frictionStatic: .9, restitution: .06, frictionAir: .014, density: .0016, slop: .04,
        collisionFilter: { category: CAT.slug, mask: CAT.wall | CAT.slug | (s.lid ? CAT.ceil : 0) },
      });
      if (a) M.Body.setAngle(b, a);
      return b;
    }
    // swap a slug's body for one of its new size, same place, same spin
    function refit(s, x, y) {
      if (!s.in || !s.body) { measure(s); return; }
      const o = s.body, v = o.velocity, a = o.angle, w = o.angularVelocity;
      measure(s);
      M.Composite.remove(E.world, o);
      s.body = bodyFor(s, x == null ? o.position.x : x, y == null ? o.position.y : y, a);
      M.Body.setVelocity(s.body, v); M.Body.setAngularVelocity(s.body, w);
      M.Composite.add(E.world, s.body);
      s.drawn = false;
      if (drag && drag.s === s) endDrag();
    }
    const wakeAll = () => { S.forEach((s) => { if (s.in && s.body.isSleeping) M.Sleeping.set(s.body, false); }); };

    function queue(s, delay) { pending.push({ s, at: performance.now() + delay }); }
    function spawn(now) {
      for (let i = 0; i < pending.length; i++) {
        const p = pending[i];
        if (now < p.at) continue;
        pending.splice(i--, 1);
        const s = p.s;
        if (S.get(s.k) !== s) continue;
        s.lid = false;
        s.body = bodyFor(s, s.w / 2 + 4 + rnd() * Math.max(1, Wd - s.w - 8), -s.h / 2 - 6 - rnd() * 50, (rnd() - .5) * .5);
        M.Body.setVelocity(s.body, { x: (rnd() - .5) * 2, y: 3 + rnd() * 3 });
        M.Body.setAngularVelocity(s.body, (rnd() - .5) * .04);
        M.Composite.add(E.world, s.body);
        s.in = true; s.drawn = false;
      }
    }
    function draw(s) {
      const b = s.body, p = b.position;
      s.el.style.transform = 'translate3d(' + (p.x - s.w / 2).toFixed(1) + 'px,' + (p.y - s.h / 2).toFixed(1) + 'px,0) rotate(' + b.angle.toFixed(4) + 'rad)';
      s.drawn = true;
    }
    function render(all) {
      S.forEach((s) => {
        if (!s.in || (!all && s.drawn && s.body.isSleeping)) return;
        draw(s);
        const p = s.body.position;
        if (!s.lid && p.y > s.ext + 2) { s.lid = true; s.body.collisionFilter.mask |= CAT.ceil; }
        if (p.y > Ht * 2 || p.y < -Ht * 1.5 || p.x < -Wd * .5 || p.x > Wd * 1.5) {   // a lost one: set it in again from the top
          s.lid = false; s.body.collisionFilter.mask &= ~CAT.ceil;
          M.Body.setPosition(s.body, { x: clamp(p.x, s.w / 2, Wd - s.w / 2), y: -s.h });
          M.Body.setVelocity(s.body, { x: 0, y: 2 });
        }
      });
      outs.forEach((s) => { draw(s); if (s.body.position.y > Ht + s.ext + 10) kill(s); });
      if (hover) placeTip();
    }
    function kill(s) { outs.delete(s); if (E && s.body) M.Composite.remove(E.world, s.body); s.el.remove(); }

    // a coin that left the lists: it drops out through the floor (no collisions), the pile settles into the gap
    function remove(s) {
      S.delete(s.k);
      if (hover === s) hideTip();
      if (drag && drag.s === s) endDrag();
      pending = pending.filter((p) => p.s !== s);
      if (still || !s.in || !on) { const was = s.in; kill(s); if (was && !still) wakeAll(); return; }
      outs.add(s);
      s.el.classList.add('is-out'); s.el.setAttribute('tabindex', '-1');
      s.body.collisionFilter.mask = 0;
      M.Sleeping.set(s.body, false);
      wakeAll(); wake();
    }

    function step(t, dt) {
      if (!running) return false;
      if (pending.length) spawn(t);
      acc += dt;
      let n = 0;
      while (acc >= STEP && n < 3) { M.Engine.update(E, STEP); acc -= STEP; n++; }
      if (n === 3) acc = 0;
      if (drag && drag.c) {
        if (++drag.f % 10 === 0) wakeAll();            // nothing may float when the slug under it is pulled away
        const b = drag.s.body, sp = Math.hypot(b.velocity.x, b.velocity.y);
        if (sp > 42) M.Body.setVelocity(b, { x: b.velocity.x * 42 / sp, y: b.velocity.y * 42 / sp });
      }
      render(false);
      let rest = !pending.length && !drag && !outs.size;
      if (rest) for (const s of S.values()) if (s.in && !s.body.isSleeping) { rest = false; break; }
      idle = rest ? idle + 1 : 0;
      if (idle > 30) { running = false; return false; }
      return true;
    }
    function wake() {
      if (still || !on || D.hidden || !E || !dropped) return;
      idle = 0;
      if (!running) { running = true; acc = 0; }
      want(step);
    }

    /* ---- first drop: once the data, the font and the reader are all there ---- */
    function maybeDrop() {
      if (dropped || !ready || !seen || !fontsOk) return;
      dropped = true;
      const order = [];
      ready.forEach((x, k) => order.push(make(k, x)));
      if (still) { order.forEach((s) => measure(s)); return; }
      world();
      order.forEach(measure);
      // big pieces first, the blue ones last so they land on top of the pile
      order.sort((a, b) => (a.nw - b.nw) || (b.tier - a.tier) || (rnd() - .5));
      order.forEach((s, i) => queue(s, 120 + i * 75 + rnd() * 40));
      wake();
    }

    /* ---- reading the lists ---- */
    function foot(d, n) {
      atEl.textContent = n + ' coins: the newest launches and the closest to graduating · read ' + F.utc(new Date()) + (d.example ? ' · example data' : '');
    }
    function apply(d) {
      const wantM = pick(d);
      foot(d, wantM.size);
      if (!dropped) { ready = wantM; maybeDrop(); return; }
      const notes = [], added = [];
      S.forEach((s, k) => {
        const x = wantM.get(k);
        if (!x) { remove(s); return; }
        const wasHot = s.hot, wasGrad = s.grad;
        s.x = x;
        if (paint(s) && !still) refit(s);
        s.hot = isHot(x); s.grad = isGrad(x);
        if (hover === s) showTip(s);
        if (wasGrad === false && s.grad) notes.push(F.sym(x.symbol) + ' graduated · mc ' + F.usd(x.marketCapUsd));
        else if (wasHot === false && s.hot) notes.push(F.sym(x.symbol) + ' is ' + F.pct(x.progress) + '% to graduate · mc ' + F.usd(x.marketCapUsd));
      });
      wantM.forEach((x, k) => { if (!S.has(k)) added.push(make(k, x)); });
      if (still) {
        added.forEach((s) => { measure(s); stage.insertBefore(s.el, stage.querySelector('.kc-s')); });
      } else {
        added.forEach(measure);
        added.sort((a, b) => (a.x.createdAt || 0) - (b.x.createdAt || 0)).forEach((s, i) => queue(s, 200 + i * 380));
        wake();
      }
      const fresh = added.filter((s) => isNew(s.x)).sort((a, b) => (b.x.createdAt || 0) - (a.x.createdAt || 0));
      if (fresh.length) {
        const x = fresh[0].x, ago = Date.now() / 1000 - (x.createdAt || 0);
        notes.unshift(F.sym(x.symbol) + (ago < 120 ? ' just launched' : ' launched ' + F.age(x.createdAt) + ' ago') + ' · mc ' + F.usd(x.marketCapUsd) + (fresh.length > 1 ? ' · +' + (fresh.length - 1) + ' more new' : ''));
      }
      if (notes.length) toast(notes[0]);
    }
    async function poll() {
      clearTimeout(pollT); pollT = 0;
      if (polling) return;
      polling = true;
      try { apply(await lists()); lastPoll = Date.now(); }
      catch (e) { lastPoll = Date.now(); if (!S.size) atEl.textContent = 'pons did not answer just now. it reads again by itself.'; }
      polling = false;
      if (on && !D.hidden) pollT = setTimeout(poll, 30000);
    }
    function schedule() {
      if (pollT || polling) return;
      const since = Date.now() - lastPoll;
      if (since >= 30000) poll(); else pollT = setTimeout(poll, 30000 - since);
    }

    function toast(msg) {
      clearTimeout(toastT); clearTimeout(toastT2);
      // symbols keep their case, the rest of the line is lowercase
      toastEl.innerHTML = esc(msg).replace(/\$[^\s·]+/g, (m) => '<span class="kc-q">' + m + '</span>');
      toastEl.hidden = false; toastEl.classList.remove('is-in'); void toastEl.offsetWidth; toastEl.classList.add('is-in');
      toastT = setTimeout(() => { toastEl.classList.remove('is-in'); toastT2 = setTimeout(() => { toastEl.hidden = true; }, 400); }, 5600);
    }

    /* ---- the note next to a slug ---- */
    function showTip(s) {
      hover = s;
      const x = s.x, p = F.pct(x.progress), rows = [];
      rows.push('mc ' + F.usd(x.marketCapUsd));
      rows.push(isGrad(x) ? 'graduated' : p == null ? 'curve unread' : 'curve ' + p + '% to graduate');
      rows.push('launched ' + F.age(x.createdAt) + ' ago · ' + F.n0(x.trades) + ' trades');
      let q = '';
      if (x.quote && String(x.quote).toUpperCase() !== 'ETH') q = '<span>paired with <span class="kc-q">' + esc(String(x.quote).slice(0, 12)) + '</span></span>';
      tip.innerHTML = '<b>' + esc(F.sym(x.symbol)) + '</b>' + rows.map((r) => '<span>' + esc(r) + '</span>').join('') + q +
        '<span>' + (FINE.matches ? (still ? 'click to scan it' : 'click to scan · drag to throw') : 'tap to scan it') + '</span>';
      tip.hidden = false;
      tipW = tip.offsetWidth; tipH = tip.offsetHeight;
      placeTip();
    }
    function hideTip() { hover = null; tip.hidden = true; }
    function placeTip() {
      const s = hover;
      if (!s) return;
      let l, r, tp, bt;
      if (s.in && s.body) { const b = s.body.bounds; l = b.min.x; r = b.max.x; tp = b.min.y; bt = b.max.y; }
      else { l = s.el.offsetLeft; r = l + s.el.offsetWidth; tp = s.el.offsetTop; bt = tp + s.el.offsetHeight; }
      const sw = stage.clientWidth, sh = stage.scrollHeight;
      let x = r + 10;
      if (x + tipW > sw - 8) x = l - 10 - tipW;
      x = clamp(x, 8, Math.max(8, sw - tipW - 8));
      const y = clamp((tp + bt) / 2 - tipH / 2, 8, Math.max(8, sh - tipH - 8));
      tip.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
    }

    /* ---- pointer: drag + throw with a mouse or pen; a press without a drag is a click (scan) ---- */
    const slugOf = (t) => { const el = t && t.closest && t.closest('.kc-s'); return el ? S.get(el.dataset.kc) : null; };
    function local(e) { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function endDrag() {
      if (!drag) return;
      if (drag.c) {
        M.Composite.remove(E.world, drag.c);
        drag.s.el.classList.remove('is-drag');
        noClickUntil = performance.now() + 350;
        wakeAll();
      }
      try { drag.s.el.releasePointerCapture(drag.id); } catch (e) { /* already released */ }
      drag = null;
      wake();
    }
    if (!still) {
      stage.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch' || e.button !== 0 || !FINE.matches) return;
        const s = slugOf(e.target);
        if (!s || !s.in) return;
        e.preventDefault();                                   // no text selection while dragging; the click still fires
        try { s.el.setPointerCapture(e.pointerId); } catch (er) { /* fine without */ }
        drag = { s, id: e.pointerId, x0: e.clientX, y0: e.clientY, c: null, f: 0 };
      });
      stage.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const q = local(e), b = drag.s.body;
        if (!drag.c) {
          if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5) return;
          M.Sleeping.set(b, false);
          drag.c = M.Constraint.create({ pointA: q, bodyB: b, pointB: { x: q.x - b.position.x, y: q.y - b.position.y }, stiffness: .2, damping: .1, length: 0 });
          M.Composite.add(E.world, drag.c);
          drag.s.el.classList.add('is-drag');
          hideTip();
        }
        drag.c.pointA = q;
        if (b.isSleeping) M.Sleeping.set(b, false);
        wake();
      });
      const up = (e) => { if (drag && e.pointerId === drag.id) endDrag(); };
      stage.addEventListener('pointerup', up);
      stage.addEventListener('pointercancel', up);
      stage.addEventListener('lostpointercapture', up);
    }
    stage.addEventListener('click', (e) => {
      const s = slugOf(e.target);
      if (!s) return;
      if (performance.now() < noClickUntil) { noClickUntil = 0; return; }
      if (W.KHDESK && W.KHDESK.scan) W.KHDESK.scan(s.x.ca, { scroll: true });
    });
    stage.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse' || drag) return;
      const s = slugOf(e.target);
      if (s && s !== hover && S.get(s.k) === s) showTip(s);
    });
    stage.addEventListener('pointerout', (e) => {
      if (e.pointerType !== 'mouse' || !hover) return;
      const el = e.target.closest && e.target.closest('.kc-s');
      if (el && el === hover.el && !(e.relatedTarget && el.contains(e.relatedTarget))) hideTip();
    });
    stage.addEventListener('focusin', (e) => { const s = slugOf(e.target); if (s && S.get(s.k) === s) showTip(s); });
    stage.addEventListener('focusout', () => { if (hover) hideTip(); });

    /* ---- on screen / off screen, tab hidden, resize ---- */
    new IntersectionObserver((es) => {
      const e = es[es.length - 1];
      on = e.isIntersecting;
      if (on) {
        if (e.intersectionRatio >= .35 && !seen) { seen = true; maybeDrop(); }
        wake(); schedule();
      } else {
        running = false; clearTimeout(pollT); pollT = 0; hideTip();
        if (drag) endDrag();
      }
    }, { threshold: [0, .35] }).observe(sec);
    // read ahead a little before the case arrives, so the drop starts the moment it is in view
    const pre = new IntersectionObserver((es) => { if (es[es.length - 1].isIntersecting) { pre.disconnect(); if (!lastPoll && !polling) poll(); } }, { rootMargin: '900px 0px' });
    pre.observe(sec);
    D.addEventListener('visibilitychange', () => {
      if (D.hidden) { running = false; clearTimeout(pollT); pollT = 0; if (drag) endDrag(); }
      else if (on) { wake(); schedule(); }
    });
    (D.fonts && D.fonts.load ? D.fonts.load('400 40px "Inter Tight"').catch(() => {}) : Promise.resolve()).then(() => { fontsOk = true; maybeDrop(); });
    // the blue "new" goes back to plain type ten minutes after launch, even between two reads
    setInterval(() => {
      if (!dropped || D.hidden) return;
      let moved = false;
      S.forEach((s) => { if (s.nw && !isNew(s.x) && paint(s) && !still) { refit(s); moved = true; } });
      if (moved) wake();
    }, 15000);

    let rw = 0, rh = 0, rt = 0;
    addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        const w = stage.clientWidth, h = stage.clientHeight;
        if (Math.abs(w - rw) < 40 && Math.abs(h - rh) < 120) return;   // a phone's url bar: keep the pile
        rw = w; rh = h;
        if (!dropped) return;
        if (still) { S.forEach(measure); return; }
        const ow = Wd || w, oh = Ht || h;
        if (drag) endDrag();
        world();
        outs.forEach(kill);
        S.forEach((s) => {
          if (!s.in) { measure(s); return; }
          const p = s.body.position;
          measure(s);
          refit(s, clamp(p.x / ow * Wd, s.w / 2 + 2, Wd - s.w / 2 - 2), Math.min(p.y / oh * Ht, Ht - s.h / 2 - 2));
        });
        wakeAll(); render(true); wake();
      }, 250);
    });
    rw = stage.clientWidth; rh = stage.clientHeight;

    W.KHCASE = { poll, get size() { return S.size; } };
  }

  /* ================= 3. cursor ================= */
  if (!RM && FINE.matches && W.PointerEvent) {
    const dot = D.createElement('div'), tag = D.createElement('div');
    dot.className = 'kx-dot'; dot.setAttribute('aria-hidden', 'true'); dot.innerHTML = '<i></i>';
    tag.className = 'kx-tag'; tag.setAttribute('aria-hidden', 'true'); tag.innerHTML = '<span></span>';
    D.body.append(dot, tag);
    const txt = tag.firstChild;
    let mx = 0, my = 0, cx = 0, cy = 0, shown = false, label = '', recheck = false;
    const labelFor = (el) => {
      if (!el || !el.closest) return '';
      if (el.closest('.kc-s')) return D.querySelector('.kc.is-live') ? 'drag' : 'scan';
      if (el.closest('[data-ca]:not([data-ca=""])')) return 'scan';
      if (el.closest('a[href]')) return 'open';
      if (el.closest('button:not([disabled]), [role="button"], summary, select, label[for]')) return 'click';
      return '';
    };
    function setLabel(l) {
      if (l === label) return;
      label = l;
      if (l) txt.textContent = l;
      tag.classList.toggle('is-on', !!l); dot.classList.toggle('is-tag', !!l);
    }
    function show() { shown = true; dot.classList.add('is-on'); }
    function hide() { shown = false; dot.classList.remove('is-on'); setLabel(''); }
    function step(t, dt) {
      if (!shown) return false;
      if (recheck) { recheck = false; setLabel(labelFor(D.elementFromPoint(mx, my))); }
      const k = 1 - Math.exp(-dt / 55);
      cx += (mx - cx) * k; cy += (my - cy) * k;
      const tr = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      dot.style.transform = tr; tag.style.transform = tr;
      return Math.abs(mx - cx) + Math.abs(my - cy) > .2;
    }
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') { if (shown) hide(); return; }
      mx = e.clientX; my = e.clientY;
      if (!shown) { cx = mx; cy = my; show(); }
      setLabel(labelFor(e.target));
      want(step);
    }, { passive: true });
    addEventListener('scroll', () => { if (shown) { recheck = true; want(step); } }, { passive: true });
    D.documentElement.addEventListener('mouseleave', hide);
    addEventListener('blur', hide);
    D.addEventListener('visibilitychange', () => { if (D.hidden) hide(); });
  }
})();
