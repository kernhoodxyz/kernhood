/* KERNHOOD: big lowercase letters that fall with physics (matter.js 0.20, vendor/matter.min.js) inside a [data-fall="…"] block,
   like the reference's about page. Each glyph is DOM text (crisp at any size) riding a rectangle body cut to its ink box.
   Letters are thrown in from the top, tumble, collide, and either rest on the middle of the paragraph (a static shelf the size of
   its central part) or fall past its sides and pile at the bottom; the pointer pushes them. The loop pauses while the tab is
   hidden or the block is off screen; a real width change rebuilds the pile. prefers-reduced-motion: the pile is computed once,
   then shown still. */
(() => {
  'use strict';
  const host = document.querySelector('[data-fall]');
  const M = window.Matter;
  if (!host || !M) return;
  const layer = host.querySelector('.k-fall__layer') || host;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FAMILY = '"Inter Tight"';
  const glyphs = [...(host.dataset.fall || '')].filter((c) => c.trim()).slice(0, 16);
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  let stop = null, lastW = 0;
  async function start() {
    try { await document.fonts.load(`400 100px ${FAMILY}`); } catch (e) { /* fall back to whatever font is there */ }
    if (stop) stop();
    seed = 7; layer.textContent = '';
    const W = host.clientWidth, H = host.clientHeight;
    lastW = W;
    if (!W || !H) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
    const F = Math.min(W < 1024 ? 17 * rem : 30 * rem, H * 0.42);
    const cv = document.createElement('canvas').getContext('2d');
    const engine = M.Engine.create({ gravity: { x: 0, y: REDUCE ? 1 : 0.55 } });
    const wall = { isStatic: true, friction: 0.4 };
    const T = 200;
    M.Composite.add(engine.world, [
      M.Bodies.rectangle(W / 2, H + T / 2, W * 3, T, wall),
      M.Bodies.rectangle(-T / 2, H / 2 - H, T, H * 4, wall),
      M.Bodies.rectangle(W + T / 2, H / 2 - H, T, H * 4, wall),
    ]);
    // the paragraph is a shelf: its middle part holds letters, the sides let them through to the bottom
    const para = host.querySelector('.k-fall__p');
    if (para) {
      const hr = host.getBoundingClientRect(), pr = para.getBoundingClientRect(), top = pr.top - hr.top - 6, ph = Math.max(10, pr.height);
      const x0 = Math.max(pr.left - hr.left, W * 0.24), x1 = Math.min(pr.right - hr.left, W * 0.76);
      if (x1 > x0 && top > 0) M.Composite.add(engine.world, M.Bodies.rectangle((x0 + x1) / 2, top + ph / 2, x1 - x0, ph, { isStatic: true, friction: 0.6 }));
    }
    const items = glyphs.map((ch, i) => {
      const k = 0.58 + rnd() * 0.42, size = F * k;
      cv.font = `400 ${size}px ${FAMILY}`;
      const m = cv.measureText(ch);
      const w = Math.max(8, m.actualBoundingBoxLeft + m.actualBoundingBoxRight), h = Math.max(8, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
      const fa = m.fontBoundingBoxAscent || size * 0.97, fd = m.fontBoundingBoxDescent || size * 0.24;
      const base = (size - (fa + fd)) / 2 + fa;   // baseline from the top of a line-height:1 span
      const box = document.createElement('div'); box.className = 'k-fall__g'; box.style.width = w + 'px'; box.style.height = h + 'px';
      const sp = document.createElement('span'); sp.textContent = ch; sp.style.fontSize = size + 'px'; sp.style.left = m.actualBoundingBoxLeft + 'px'; sp.style.top = -(base - m.actualBoundingBoxAscent) + 'px';
      box.append(sp); layer.append(box);
      const x = W * (0.08 + 0.84 * ((i + 0.5) / glyphs.length)) + (rnd() - 0.5) * W * 0.06;
      const body = M.Bodies.rectangle(x, -h - rnd() * H * 0.9 - i * 40, w * 0.94, h * 0.94, { restitution: 0.18, friction: 0.35, frictionAir: 0.012, density: 0.002 });
      M.Body.setAngle(body, (rnd() - 0.5) * 1.6);
      M.Body.setAngularVelocity(body, (rnd() - 0.5) * 0.06);
      M.Composite.add(engine.world, body);
      return { box, body, w, h };
    });
    const paint = () => { for (const it of items) { const p = it.body.position; it.box.style.transform = `translate(${p.x - it.w / 2}px, ${p.y - it.h / 2}px) rotate(${it.body.angle}rad)`; } };
    if (REDUCE) { for (let i = 0; i < 900; i++) M.Engine.update(engine, 1000 / 60); paint(); host.classList.add('is-on'); stop = () => M.Engine.clear(engine); return; }

    // the pointer pushes letters: a kinematic disc that follows it inside the block
    const hand = M.Bodies.circle(-999, -999, Math.max(36, F * 0.16), { isStatic: true });
    M.Composite.add(engine.world, hand);
    let px = -999, py = -999;
    const onMove = (e) => { const r = host.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; if (x < 0 || y < 0 || x > r.width || y > r.height) { px = py = -999; } else { px = x; py = y; } };
    addEventListener('pointermove', onMove, { passive: true });
    let visible = true, raf = 0, last = 0, dead = false;
    const loop = (t) => {
      raf = 0;
      if (dead || !visible || document.hidden) return;
      const dt = Math.min(1000 / 60, last ? t - last : 1000 / 60); last = t;
      const hp = hand.position, cl = (v) => Math.max(-30, Math.min(30, v)); M.Body.setVelocity(hand, { x: cl(px - hp.x), y: cl(py - hp.y) }); M.Body.setPosition(hand, { x: px, y: py });
      M.Engine.update(engine, dt);
      paint();
      raf = requestAnimationFrame(loop);
    };
    const go = () => { if (!dead && !raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; go(); }); io.observe(host);
    document.addEventListener('visibilitychange', go);
    stop = () => { dead = true; if (raf) cancelAnimationFrame(raf); raf = 0; io.disconnect(); removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', go); M.Engine.clear(engine); };
    paint(); host.classList.add('is-on'); go();
  }
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(host.clientWidth - lastW) > 40) start(); }, 300); }, { passive: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
