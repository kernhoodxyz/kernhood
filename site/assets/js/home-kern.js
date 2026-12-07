/* KERNHOOD home: hero phrase (assembles on load, scatters as the first loop slides over it), lazy loops (only the one or two on
   screen play), the two physics worlds (home-physics.js), the CA line and the live strip.
   Real data only: the block number comes from Robinhood Chain (site worker /api/rpc, then the public nodes in config.js), the newest
   launch from Pons (/api/pons/radar). The CA shows only here, in the hero, and only once config.js has it. Times in UTC. */
(() => {
  'use strict';
  const D = document, W = window, CFG = W.KERNHOOD || {};
  const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DESK = matchMedia('(min-width: 1024px)');
  const ADDR = /^0x[0-9a-fA-F]{40}$/;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rem = () => parseFloat(getComputedStyle(D.documentElement).fontSize) || 10;
  const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const root = D.documentElement;
  const done = () => root.classList.remove('kh-js');

  /* ---------------- hero ---------------- */
  const hero = $('[data-hero]'), phrase = hero && $('[data-phrase]', hero), words = hero ? $$('.kh-w', hero) : [];
  let chars = [], intro = RM ? 0 : 1, introOn = false;
  function split() {
    const t = $('.kh-phrase__t', phrase), node = t && t.firstChild; if (!node) return;
    $$('.kh-ch', phrase).forEach((n) => n.remove());
    const pr = phrase.getBoundingClientRect(), R = D.createRange(), txt = node.textContent, rr = seeded(23);
    chars = [];
    for (let i = 0; i < txt.length; i++) {
      if (txt[i] === ' ') continue;
      R.setStart(node, i); R.setEnd(node, i + 1);
      const r = R.getBoundingClientRect(), el = D.createElement('span');
      el.className = 'kh-ch'; el.textContent = txt[i]; el.style.left = (r.left - pr.left).toFixed(2) + 'px';
      phrase.appendChild(el);
      // where this letter flies to (share of the viewport) when the phrase scatters
      chars.push({ el, dx: (rr() - .5) * 1.1, dy: (rr() - .5) * 1.3 - .15, rot: (rr() - .5) * 140, s: .5 + rr() * .4 });
    }
    phrase.classList.add('is-split');
  }
  const easeOut = (t) => 1 - Math.pow(1 - t, 4);
  function heroPaint() {
    if (!hero) return;
    const H = innerHeight, Wd = innerWidth, p = clamp(scrollY / H, 0, 1);
    const q = RM ? 0 : Math.max(easeOut(p) * .9, intro);
    for (const c of chars) {
      c.el.style.transform = q ? `translate3d(${(c.dx * Wd * q).toFixed(1)}px,${(c.dy * H * q).toFixed(1)}px,0) rotate(${(c.rot * q).toFixed(2)}deg) scale(${(1 - (1 - c.s) * q).toFixed(3)})` : '';
    }
    const wq = clamp(Math.max(p * 1.6, intro * 1.4 - .2), 0, 1);
    words.forEach((w, i) => { w.style.opacity = (1 - wq).toFixed(3); w.style.translate = wq ? `0 ${((i % 2 ? 1 : -1) * wq * 6).toFixed(2)}vh` : ''; });
  }
  function startIntro() {
    if (RM || introOn) { intro = 0; heroPaint(); done(); return; }
    introOn = true; const t0 = performance.now(), dur = 1700;
    const step = (t) => { const k = clamp((t - t0) / dur, 0, 1); intro = 1 - (1 - Math.pow(1 - k, 4)); heroPaint(); if (k < 1) requestAnimationFrame(step); else { intro = 0; heroPaint(); } };
    done(); requestAnimationFrame(step);
  }
  if (phrase) {
    const go = () => { split(); heroPaint(); startIntro(); };
    (D.fonts && D.fonts.load ? D.fonts.load('400 100px "KH Display"').then(() => D.fonts.ready) : Promise.resolve()).then(go, go);
    let rw = innerWidth;
    addEventListener('resize', () => { if (Math.abs(innerWidth - rw) < 2) return; rw = innerWidth; split(); heroPaint(); });
  } else done();

  /* ---------------- loops: lazy, only what is on screen plays ---------------- */
  const items = $$('[data-media]');
  function srcFor(v) { return DESK.matches ? v.dataset.src : v.dataset.srcP; }
  function setPlay(li, on) {
    const v = $('video', li); if (!v || RM) return;
    if (on) {
      if (!v.getAttribute('src') || v.dataset.cur !== srcFor(v)) { v.dataset.cur = srcFor(v); v.src = v.dataset.cur; li.classList.remove('is-live'); }
      if (v.paused) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); }
    } else if (!v.paused) v.pause();
  }
  items.forEach((li) => { const v = $('video', li); if (v) v.addEventListener('playing', () => li.classList.add('is-live')); });
  function mediaTick() {
    const H = innerHeight, vis = items.filter((li) => !li.hidden && li.offsetHeight), rs = vis.map((li) => li.getBoundingClientRect());
    items.forEach((li) => { if (!vis.includes(li)) setPlay(li, false); });
    vis.forEach((li, i) => { const r = rs[i], nx = rs[i + 1]; setPlay(li, r.top < H && r.bottom > 0 && !(nx && nx.top <= 0)); });
  }
  DESK.addEventListener('change', mediaTick);

  /* the source loop links to GitHub and is shown only while config.js has that link */
  const src = $('[data-media="source"]'), srcA = src && $('a[data-link="github"]', src);
  function syncSource() {
    if (!src) return;
    const url = W.HD && W.HD.linkFor ? W.HD.linkFor('github') : ((CFG.links || {}).github || '');
    if (url && url !== 'off') { srcA.href = url; srcA.target = '_blank'; srcA.rel = 'noopener noreferrer'; srcA.hidden = false; src.hidden = false; }
    else { src.hidden = true; }
  }
  if (srcA) new MutationObserver(() => { src.hidden = srcA.hidden; mediaTick(); }).observe(srcA, { attributes: true, attributeFilter: ['hidden'] });
  syncSource();

  /* ---------------- physics: k e r n h o o d over the loops, "proof & receipts" in the blue ---------------- */
  const KP = W.KernPhysics, lite = !DESK.matches || (navigator.hardwareConcurrency || 8) <= 4;
  const kw = $('.kw'), kb = $('.kb');
  const works = KP && kw && KP.mount($('[data-physics="works"]'), {
    observe: kw, lite, seed: 31,
    layout(Wd, H) {
      const u = rem(), desk = Wd >= 1024, base = desk ? Math.min(52 * u, 500) : 20 * u, R = seeded(31), word = 'kernhood';
      return {
        gravityX: desk ? .12 : .06, floorSink: base * .05, rightSink: base * .03, leftSink: base * .02, ceilGap: base * .12,
        items: [...word].map((ch, i) => ({ ch, size: base * (desk ? .58 + R() * .3 : .5 + R() * .22), x: .1 + i / (word.length - 1) * .8 + (R() - .5) * .08, delay: i * 150 + R() * 90, lift: R() * .5 })),
      };
    },
  });
  const blueP = $('.kb-p');
  const blue = KP && kb && KP.mount($('[data-physics="blue"]'), {
    observe: kb, lite, seed: 17,
    layout(Wd, H) {
      const u = rem(), desk = Wd >= 1024, R = seeded(17), GL = KP.glyphs;
      const adv = (t) => [...t].reduce((a, ch) => a + (ch === ' ' ? 250 : GL[ch][1]), 0) / 1000;   // em
      const from = desk ? .04 : .03, to = desk ? .96 : .97, avail = (to - from) * Wd;
      // the long word sets the size: it has to fit the width with a little air between the sorts
      const size = Math.min(desk ? 26 * u : 15 * u, avail / (adv('receipts') + (desk ? 1.4 : .8)));
      // set like type: each sort keeps its own width, the rest of the line is shared out as tracking (justified)
      const row = (text, kind, d0) => {
        const n = text.length, track = (avail - adv(text) * size) / Math.max(1, n - 1), out = [];
        let x = from * Wd;
        [...text].forEach((ch) => {
          const w = (ch === ' ' ? 250 : GL[ch][1]) / 1000 * size;
          if (ch !== ' ') out.push({ ch, row: kind, shape: 'sort', size: size * (desk ? .94 + R() * .12 : .98 + R() * .04), x: (x + w / 2 + (R() - .5) * track * .25) / Wd, delay: d0 + out.length * 115 + R() * 60, lift: R() * .3 });
          x += w + track;
        });
        return out;
      };
      const shelfY = (blueP ? blueP.offsetTop : H * .4) - size * .21 - (desk ? 10 : 6);   // the descender of p ends just above the text
      return { gravityX: 0, floorSink: 0, rightSink: 0, shelfY, items: [...row('proof &', 'top', 0), ...row('receipts', 'bot', 650)] };
    },
  });

  /* ---------------- one scroll loop: hero, loops, letters ---------------- */
  let lastY = scrollY, ticking = false;
  function tick() {
    ticking = false;
    const y = scrollY, v = y - lastY; lastY = y;
    heroPaint(); mediaTick();
    const H = innerHeight;
    if (works && kw) { const r = kw.getBoundingClientRect(); if (r.top < H * .38 && r.bottom > 0) { works.throw(); works.kick(v); } }
    if (blue && kb) { const r = kb.getBoundingClientRect(); if (r.top < H * .45 && r.bottom > 0) blue.throw(); }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  tick();

  /* ---------------- CA line (core.js does the same through [data-ca]; this keeps the hero right on its own) ---------------- */
  const box = $('[data-ca]');
  function setCa(ca) {
    if (!box) return;
    const q = new URLSearchParams(location.search).get('ca');
    if (q && ADDR.test(q)) ca = q;                       // preview only (?ca=0x…), never stored
    ca = ADDR.test(ca || '') ? ca : '';
    $('.ca-soon', box).hidden = !!ca; $('.ca-live', box).hidden = !ca;
    if (ca) $('.ca-addr', box).textContent = ca;
    const buy = $('[data-buy]', box);
    if (buy) {
      const own = (W.HD && W.HD.linkFor) ? W.HD.linkFor('pons') : ((CFG.links || {}).pons || '');
      const url = own || (ca ? 'https://ponsfamily.com/launchpad/' + ca : '');
      buy.hidden = !url; if (url) { buy.href = url; buy.target = '_blank'; buy.rel = 'noopener noreferrer'; }
    }
    box.dataset.ca = ca;
  }
  setCa(CFG.contractAddress || '');
  D.addEventListener('hd:ca', (e) => setCa(e.detail || ''));
  if (box && !W.HD) {   // core.js normally owns the copy button; this only runs if it is missing
    box.addEventListener('click', async (e) => {
      const b = e.target.closest('.ca-copy'), ca = box.dataset.ca; if (!b || !ca) return;
      let ok = false; try { await navigator.clipboard.writeText(ca); ok = true; } catch (_) { /* no clipboard */ }
      const s = $('span', b); b.classList.toggle('ok', ok); if (s) s.textContent = ok ? 'copied' : 'copy failed';
      clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove('ok'); if (s) s.textContent = 'copy'; }, 1600);
    });
  }

  /* ---------------- live strip (only polls while the blue block is on screen and the tab is visible) ---------------- */
  const live = $('[data-live]');
  if (live) {
    const CRUDE = /p[\W_]*[e3=][\W_]*n[\W_]*[i1!][\W_]*s|f[\W_]*u[\W_]*c[\W_]*k|n[i1]gg|porn|\bsex|\bcum\b|cock|dick|puss|rape|nazi|hitler|shit|t[o0]pl[e3]ss|nud[e3]|n[a4]k[e3]d|b[o0]{2}b|\bt[i1]ts?\b|hentai|onlyfans/i;
    const EXP = (CFG.explorer || 'https://robinhoodchain.blockscout.com').replace(/\/$/, '');
    const RPCS = ['/api/rpc', ...((CFG.rpc && CFG.rpc.length) ? CFG.rpc : ['https://robinhood-rpc.publicnode.com'])];
    const age = (s) => { if (!s) return ''; const d = Math.max(0, Date.now() / 1000 - s); return d < 60 ? Math.floor(d) + 's' : d < 3600 ? Math.floor(d / 60) + 'm' : d < 86400 ? Math.floor(d / 3600) + 'h' : Math.floor(d / 86400) + 'd'; };
    const bEl = $('[data-block]', live), bA = $('[data-blk]', live), nA = $('[data-newest]', live), nS = $('[data-newest-sym]', live), nT = $('[data-newest-age]', live);
    let on = false, newestAt = 0, tB = 0, tN = 0, exNote = '';
    async function block() {
      for (const u of RPCS) {
        try {
          const r = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_blockNumber', params: [] }), cache: 'no-store' });
          if (!r.ok) continue;
          const j = await r.json(); if (!j || !j.result) continue;
          const n = parseInt(j.result, 16); bEl.textContent = '#' + n.toLocaleString('en-US'); bA.href = EXP + '/block/' + n; return;
        } catch (e) { /* next node */ }
      }
    }
    async function newest() {
      try {
        const r = await fetch('/api/pons/radar', { cache: 'no-store' }); if (!r.ok) return;
        const ex = r.headers.get('x-kernhood-example') === '1', d = await r.json();
        const c = (d.items || []).filter((x) => x.ca && !CRUDE.test((x.symbol || '') + ' ' + (x.name || ''))).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))[0];
        if (!c) return;
        nS.textContent = '$' + String(c.symbol || '?').slice(0, 12); newestAt = c.createdAt || 0; exNote = ex ? ' · example' : '';
        nT.textContent = (newestAt ? ' · ' + age(newestAt) + ' ago' : '') + exNote;
        nA.href = '/app#xray/' + c.ca; nA.title = 'x-ray $' + String(c.symbol || '').slice(0, 12) + ' (' + c.ca + ')';
      } catch (e) { /* keep the last good one */ }
    }
    const loopB = async () => { clearTimeout(tB); if (on && !D.hidden) await block(); tB = setTimeout(loopB, 6000); };
    const loopN = async () => { clearTimeout(tN); if (on && !D.hidden) await newest(); tN = setTimeout(loopN, 20000); };
    setInterval(() => { if (on && newestAt) nT.textContent = ' · ' + age(newestAt) + ' ago' + exNote; }, 5000);
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { loopB(); loopN(); } }, { rootMargin: '200px 0px' }).observe(live);
    D.addEventListener('visibilitychange', () => { if (!D.hidden && on) { loopB(); loopN(); } });
  }
})();
