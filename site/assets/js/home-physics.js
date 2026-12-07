/* KERNHOOD home physics: big white letters that are thrown in, tumble, collide and pile up (matter.js 0.20, MIT, vendor/matter.min.js).
   The letters are our own outlines of Inter Tight (OFL), drawn by kernhood-tools/art/glyphs.py into the table below:
   char → [svg path d, advance, box [x0,y0,x1,y1], convex hull [[x,y]…]], 1000-unit em, y down, baseline at 0.
   Each body is the glyph's convex hull; the element is one <svg> moved with a composited transform (no repaint per frame).
   Calm by design: ≤ 16 bodies per world, the loop sleeps when every letter rests, pauses when the world is off screen or the tab is
   hidden, and under prefers-reduced-motion the pile is settled once off-screen and drawn still (no loop, no pointer, no scroll kicks).
   Public: window.KernPhysics.mount(stage, { layout(W, H) → { items, shelfY, gravityX, floorSink, rightSink }, observe, lite }) */
(() => {
  'use strict';
  const G = /*@glyphs*/{"k":["M131.8 -199.2 129.9 -302.7H147.5L385.7 -545.9H489.3L235.4 -288.1H227.5ZM53.7 0V-727.5H136.7V0ZM399.4 0 186.5 -269.5 246.1 -328.1 506.8 0Z",497.1,[53.7,-727.5,506.8,0.0],[[53.7,-727.5],[136.7,-727.5],[489.3,-545.9],[506.8,0.0],[53.7,0.0]]],"e":["M282.2 11.7Q203.6 11.7 146.2 -23.4Q88.9 -58.6 58.1 -121.8Q27.3 -185.1 27.3 -268.6Q27.3 -352.5 57.6 -416.5Q87.9 -480.5 142.8 -516.6Q197.8 -552.7 271.5 -552.7Q314 -552.7 356 -538.6Q397.9 -524.4 432.4 -492.7Q466.8 -460.9 487.3 -408.7Q507.8 -356.4 507.8 -280.3V-244.1H86.9V-316.4H462.4L423.8 -289.1Q423.8 -343.8 406.7 -386.2Q389.6 -428.7 355.7 -453.1Q321.8 -477.5 271.5 -477.5Q221.2 -477.5 185.3 -452.9Q149.4 -428.2 130.4 -388.7Q111.3 -349.1 111.3 -303.7V-255.9Q111.3 -193.8 132.8 -150.9Q154.3 -107.9 192.9 -85.7Q231.4 -63.5 282.2 -63.5Q314.9 -63.5 341.8 -73Q368.7 -82.5 388.2 -101.8Q407.7 -121.1 418 -149.4L499 -126Q486.3 -85 456.3 -54Q426.3 -22.9 381.8 -5.6Q337.4 11.7 282.2 11.7Z",533.2,[27.3,-552.7,507.8,11.7],[[27.3,-268.6],[34.9,-347.5],[83.8,-460.6],[142.8,-516.6],[218.8,-547.7],[334.9,-544.8],[405.5,-514.0],[456.2,-466.0],[502.7,-350.5],[499.0,-126.0],[431.8,-32.6],[358.9,2.0],[262.9,11.2],[192.3,-2.0],[95.5,-65.6],[44.6,-154.7]]],"r":["M53.7 0V-545.9H133.8V-462.9H139.6Q154.8 -503.4 194.1 -528.6Q233.4 -553.7 282.2 -553.7Q291.5 -553.7 305.2 -553.5Q318.8 -553.2 326.2 -552.7V-467.8Q321.8 -468.8 306.6 -470.7Q291.5 -472.7 274.4 -472.7Q234.9 -472.7 203.6 -456.1Q172.4 -439.5 154.5 -410.6Q136.7 -381.8 136.7 -344.7V0Z",325.2,[53.7,-553.7,326.2,0.0],[[53.7,-545.9],[270.2,-553.3],[282.2,-553.7],[289.8,-553.7],[298.6,-553.6],[305.2,-553.5],[317.3,-553.2],[319.8,-553.1],[322.1,-553.0],[324.2,-552.9],[326.2,-552.7],[326.2,-467.8],[136.7,0.0],[53.7,0.0]]],"n":["M136.7 -328.1V0H53.7V-545.9H133.8V-460H141.6Q160.6 -502 199.7 -527.3Q238.8 -552.7 300.8 -552.7Q356 -552.7 397.5 -530.3Q439 -507.8 462.2 -462.2Q485.4 -416.5 485.4 -346.7V0H402.3V-340.8Q402.3 -404.8 368.7 -441.2Q335 -477.5 276.9 -477.5Q236.8 -477.5 205.1 -460Q173.3 -442.4 155 -409.2Q136.7 -376 136.7 -328.1Z",539.1,[53.7,-552.7,485.4,0.0],[[53.7,-545.9],[300.8,-552.7],[340.2,-549.6],[364.4,-544.0],[397.5,-530.3],[417.1,-517.6],[426.0,-510.2],[442.2,-493.1],[456.1,-473.2],[467.6,-450.4],[472.3,-437.8],[479.6,-410.5],[483.9,-380.1],[485.4,-346.7],[485.4,0.0],[53.7,0.0]]],"h":["M136.7 -328.1V0H53.7V-727.5H136.7V-460H144.5Q163.6 -502.4 201.9 -527.6Q240.2 -552.7 304.7 -552.7Q360.4 -552.7 402.3 -530.5Q444.3 -508.3 467.8 -462.6Q491.2 -417 491.2 -346.7V0H407.2V-340.8Q407.2 -406.2 373.5 -441.9Q339.8 -477.5 280.3 -477.5Q238.8 -477.5 206.5 -460Q174.3 -442.4 155.5 -409.2Q136.7 -376 136.7 -328.1Z",544.9,[53.7,-727.5,491.2,0.0],[[53.7,-727.5],[136.7,-727.5],[422.2,-517.9],[431.2,-510.6],[447.6,-493.6],[454.9,-484.0],[467.8,-462.6],[473.3,-450.8],[482.1,-424.9],[485.4,-410.8],[487.9,-395.9],[489.7,-380.3],[490.8,-363.9],[491.2,-346.7],[491.2,0.0],[53.7,0.0]]],"o":["M274.4 11.7Q200.7 11.7 145 -23.4Q89.4 -58.6 58.3 -122.1Q27.3 -185.5 27.3 -269.5Q27.3 -355 58.3 -418.7Q89.4 -482.4 145 -517.6Q200.7 -552.7 274.4 -552.7Q348.6 -552.7 404.3 -517.6Q460 -482.4 491.2 -418.7Q522.5 -355 522.5 -269.5Q522.5 -185.5 491.2 -122.1Q460 -58.6 404.3 -23.4Q348.6 11.7 274.4 11.7ZM274.4 -63.5Q331.1 -63.5 367.2 -92.3Q403.3 -121.1 420.9 -168.2Q438.5 -215.3 438.5 -269.5Q438.5 -324.7 420.9 -372.1Q403.3 -419.4 367.2 -448.5Q331.1 -477.5 274.4 -477.5Q218.8 -477.5 182.6 -448.5Q146.5 -419.4 128.9 -372.1Q111.3 -324.7 111.3 -269.5Q111.3 -215.3 128.9 -168.2Q146.5 -121.1 182.6 -92.3Q218.8 -63.5 274.4 -63.5Z",549.8,[27.3,-552.7,522.5,11.7],[[31.7,-330.6],[58.3,-418.7],[145.0,-517.6],[221.7,-547.8],[375.3,-533.0],[453.9,-475.3],[510.3,-367.9],[522.0,-290.6],[510.3,-172.6],[474.1,-92.1],[390.1,-15.2],[327.5,6.8],[189.3,-2.0],[106.7,-53.8],[58.3,-122.1],[31.7,-209.4]]],"d":["M258.8 11.7Q190.4 11.7 138.2 -22.9Q85.9 -57.6 56.6 -121.3Q27.3 -185.1 27.3 -271.5Q27.3 -357.4 56.9 -420.7Q86.4 -483.9 138.7 -518.3Q190.9 -552.7 259.8 -552.7Q313.5 -552.7 344.5 -535.2Q375.5 -517.6 392.1 -495.4Q408.7 -473.1 418 -459H424.8V-727.5H507.8V0H427.7V-84H418Q408.7 -69.3 391.6 -46.6Q374.5 -23.9 343 -6.1Q311.5 11.7 258.8 11.7ZM269.5 -63.5Q320.3 -63.5 355 -90.1Q389.6 -116.7 407.7 -163.8Q425.8 -210.9 425.8 -272.5Q425.8 -334 408.2 -380.1Q390.6 -426.3 355.7 -451.9Q320.8 -477.5 269.5 -477.5Q216.8 -477.5 181.6 -450.2Q146.5 -422.9 128.9 -376.5Q111.3 -330.1 111.3 -272.5Q111.3 -214.4 129.2 -167Q147 -119.6 182.1 -91.6Q217.3 -63.5 269.5 -63.5Z",561.5,[27.3,-727.5,507.8,11.7],[[27.3,-271.5],[34.7,-351.7],[44.0,-387.6],[64.6,-436.0],[92.1,-476.7],[126.0,-509.3],[424.8,-727.5],[507.8,-727.5],[507.8,0.0],[271.6,11.4],[225.6,9.6],[179.6,-1.8],[138.2,-22.9],[81.8,-77.6],[56.6,-121.3],[34.7,-190.7]]],"p":["M53.7 204.1V-545.9H133.8V-459H143.6Q152.8 -473.1 169.4 -495.4Q186 -517.6 217.3 -535.2Q248.5 -552.7 301.8 -552.7Q370.6 -552.7 422.9 -518.3Q475.1 -483.9 504.6 -420.7Q534.2 -357.4 534.2 -271.5Q534.2 -185.1 504.9 -121.3Q475.6 -57.6 423.3 -22.9Q371.1 11.7 302.7 11.7Q250.5 11.7 218.8 -6.1Q187 -23.9 169.9 -46.6Q152.8 -69.3 143.6 -84H136.7V204.1ZM292 -63.5Q344.2 -63.5 379.4 -91.6Q414.6 -119.6 432.4 -167Q450.2 -214.4 450.2 -272.5Q450.2 -330.1 432.6 -376.5Q415 -422.9 380.1 -450.2Q345.2 -477.5 292 -477.5Q240.7 -477.5 206.1 -451.9Q171.4 -426.3 153.6 -380.1Q135.7 -334 135.7 -272.5Q135.7 -210.9 153.8 -163.8Q171.9 -116.7 206.8 -90.1Q241.7 -63.5 292 -63.5Z",561.5,[53.7,-552.7,534.2,204.1],[[53.7,-545.9],[288.8,-552.5],[351.1,-547.9],[409.5,-526.4],[447.6,-499.3],[496.9,-436.0],[517.6,-387.6],[526.8,-351.7],[533.7,-292.6],[533.7,-250.2],[526.9,-190.7],[504.9,-121.3],[479.7,-77.6],[436.0,-32.1],[136.7,204.1],[53.7,204.1]]],"f":["M295.9 -545.9V-474.6H2V-545.9ZM89.8 0V-621.1Q89.8 -668 112.1 -699.2Q134.3 -730.5 169.4 -746.1Q204.6 -761.7 243.2 -761.7Q274.4 -761.7 294.2 -756.6Q314 -751.5 323.2 -747.1L298.8 -674.8Q292.5 -677.2 281.5 -680.4Q270.5 -683.6 252 -683.6Q210.4 -683.6 191.7 -662.4Q172.9 -641.1 172.9 -600.6V0Z",313.5,[2.0,-761.7,323.2,0.0],[[2.0,-545.9],[112.1,-699.2],[130.5,-720.5],[144.9,-732.2],[160.8,-741.9],[178.3,-749.8],[196.3,-755.6],[214.7,-759.5],[233.6,-761.5],[265.0,-761.0],[289.1,-757.8],[323.2,-747.1],[295.9,-474.6],[172.9,0.0],[89.8,0.0],[2.0,-474.6]]],"c":["M274.4 11.7Q198.2 11.7 142.8 -24.7Q87.4 -61 57.4 -124.5Q27.3 -188 27.3 -269.5Q27.3 -353 58.1 -416.7Q88.9 -480.5 144.3 -516.6Q199.7 -552.7 273.4 -552.7Q331.1 -552.7 377.2 -531.5Q423.3 -510.3 452.9 -471.7Q482.4 -433.1 489.3 -381.8H405.3Q398.9 -406.7 382.3 -428.7Q365.7 -450.7 338.6 -464.1Q311.5 -477.5 274.4 -477.5Q225.6 -477.5 189 -452.1Q152.3 -426.8 131.8 -380.6Q111.3 -334.5 111.3 -272.5Q111.3 -209.5 131.3 -162.4Q151.4 -115.2 188.2 -89.4Q225.1 -63.5 274.4 -63.5Q323.7 -63.5 358.9 -89.1Q394 -114.7 405.3 -159.2H489.3Q482.4 -110.8 454.3 -72.3Q426.3 -33.7 380.6 -11Q335 11.7 274.4 11.7Z",514.6,[27.3,-552.7,489.3,11.7],[[27.8,-290.1],[44.6,-383.7],[75.0,-446.9],[158.4,-525.1],[220.7,-547.7],[365.5,-536.5],[428.4,-498.2],[471.8,-441.0],[489.3,-381.8],[489.3,-159.2],[467.1,-92.2],[412.4,-30.2],[303.8,10.3],[171.8,-8.7],[83.5,-80.7],[44.2,-157.4]]],"i":["M53.7 0V-545.9H136.7V0ZM95.7 -636.7Q71.3 -636.7 53.7 -653.3Q36.1 -669.9 36.1 -693.4Q36.1 -716.8 53.7 -733.4Q71.3 -750 95.7 -750Q120.1 -750 137.7 -733.4Q155.3 -716.8 155.3 -693.4Q155.3 -669.9 137.7 -653.3Q120.1 -636.7 95.7 -636.7Z",190.4,[36.1,-750.0,155.3,0.0],[[36.1,-693.4],[37.2,-704.7],[40.5,-715.1],[46.0,-724.7],[53.7,-733.4],[62.9,-740.7],[78.4,-747.7],[95.7,-750.0],[113.1,-747.7],[128.5,-740.7],[145.4,-724.7],[150.9,-715.1],[154.2,-704.7],[155.3,-693.4],[136.7,0.0],[53.7,0.0]]],"t":["M290 -545.9V-474.6H7.8V-545.9ZM89.8 -675.8H172.9V-156.2Q172.9 -113.8 190.4 -94Q208 -74.2 246.1 -74.2Q254.4 -74.2 263.4 -75.2Q272.5 -76.2 283.2 -78.1L300.8 -2.9Q289.1 1.5 272.2 4.2Q255.4 6.8 238.3 6.8Q172.4 6.8 131.1 -32.2Q89.8 -71.3 89.8 -133.8Z",316.4,[7.8,-675.8,300.8,6.8],[[7.8,-545.9],[89.8,-675.8],[172.9,-675.8],[290.0,-545.9],[300.8,-2.9],[284.1,1.9],[251.1,6.5],[222.2,6.2],[206.9,4.4],[178.5,-2.9],[153.3,-15.1],[131.1,-32.2],[121.4,-42.4],[106.0,-64.8],[95.6,-90.2],[7.8,-474.6]]],"s":["M439.5 -422.9 364.3 -402.3Q353.5 -430.2 327.4 -455.3Q301.3 -480.5 246.1 -480.5Q196.3 -480.5 163.1 -457.3Q129.9 -434.1 129.9 -399.4Q129.9 -368.2 152.6 -349.6Q175.3 -331.1 223.6 -319.3L304.7 -299.8Q377.4 -282.2 413.3 -245.6Q449.2 -209 449.2 -152.3Q449.2 -105.5 422.4 -68.4Q395.5 -31.2 347.7 -9.8Q299.8 11.7 236.3 11.7Q152.8 11.7 98.4 -24.9Q43.9 -61.5 29.3 -130.9L108.4 -150.4Q119.6 -106.4 151.6 -84.5Q183.6 -62.5 235.4 -62.5Q293.5 -62.5 328.4 -87.6Q363.3 -112.8 363.3 -147.5Q363.3 -205.1 282.2 -224.6L191.4 -246.1Q116.2 -264.2 81.1 -301.3Q45.9 -338.4 45.9 -394.5Q45.9 -440.9 72 -476.6Q98.1 -512.2 143.6 -532.5Q189 -552.7 246.1 -552.7Q327.6 -552.7 373.8 -516.8Q419.9 -481 439.5 -422.9Z",475.6,[29.3,-552.7,449.2,11.7],[[29.3,-130.9],[46.3,-406.0],[72.0,-476.6],[155.1,-537.2],[246.1,-552.7],[318.8,-543.8],[395.2,-497.5],[439.5,-422.9],[449.2,-152.3],[442.5,-107.9],[399.3,-42.7],[335.4,-4.7],[281.7,8.7],[160.1,2.6],[98.4,-24.9],[53.9,-69.7]]],"&":["M258.8 9.8Q187.5 9.8 135.5 -16.4Q83.5 -42.5 55.4 -88.4Q27.3 -134.3 27.3 -193.4Q27.3 -238.8 47.4 -273.4Q67.4 -308.1 101.8 -338.1Q136.2 -368.2 179.7 -400.4L285.2 -478.5Q314.9 -500.5 333.7 -522.7Q352.5 -544.9 352.5 -582Q352.5 -609.9 328.4 -636Q304.2 -662.1 264.6 -662.1Q237.3 -662.1 216.1 -648.2Q194.8 -634.3 182.9 -612.8Q170.9 -591.3 170.9 -568.4Q170.9 -543 185.1 -516.6Q199.2 -490.2 221.2 -463.1Q243.2 -436 266.6 -407.2L600.6 0H499L223.6 -332Q185.5 -378.4 154.3 -416.3Q123 -454.1 104.5 -490.5Q85.9 -526.9 85.9 -569.3Q85.9 -618.7 107.9 -655.8Q129.9 -692.9 169.4 -713.6Q209 -734.4 261.7 -734.4Q316.9 -734.4 356.4 -713.4Q396 -692.4 417.2 -657.7Q438.5 -623 438.5 -582Q438.5 -530.3 412.4 -492.2Q386.2 -454.1 341.8 -420.9L196.3 -312.5Q147.5 -276.4 130.4 -242.2Q113.3 -208 113.3 -193.4Q113.3 -159.2 131.1 -129.6Q148.9 -100.1 181.2 -81.8Q213.4 -63.5 256.8 -63.5Q297.9 -63.5 336.9 -81.3Q376 -99.1 407.5 -132.3Q439 -165.5 457.8 -212.6Q476.6 -259.8 476.6 -318.4H557.6Q557.6 -246.1 541 -200.2Q524.4 -154.3 503.4 -128.4Q482.4 -102.5 469.7 -89.8Q465.3 -84.5 461.7 -79.1Q458 -73.7 454.1 -68.4Q418.5 -28.8 364.7 -9.5Q311 9.8 258.8 9.8Z",592.8,[27.3,-734.4,600.6,9.8],[[28.6,-215.4],[89.0,-604.6],[107.9,-655.8],[142.2,-695.8],[224.0,-731.5],[335.7,-722.6],[391.4,-689.0],[426.5,-640.0],[557.6,-318.4],[600.6,0.0],[271.9,9.5],[177.2,-0.4],[122.9,-23.2],[79.8,-56.7],[48.8,-100.1],[29.1,-164.6]]]}/*@/glyphs*/;
  const D = document, W_ = window;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const STEP = 1000 / 60;
  const CAT = { wall: 1, top: 2, bot: 4, shelf: 8, ceil: 16 };
  const rnd = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };   // seeded, so the same page always throws alike

  function glyphEl(ch, s) {
    const g = G[ch], box = g[2], w = box[2] - box[0], h = box[3] - box[1];
    const svg = D.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', `${box[0]} ${box[1]} ${w} ${h}`);
    svg.setAttribute('class', 'kp-g'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
    svg.style.width = (w * s).toFixed(1) + 'px'; svg.style.height = (h * s).toFixed(1) + 'px';
    const p = D.createElementNS(SVGNS, 'path'); p.setAttribute('d', g[0]); svg.appendChild(p);
    return svg;
  }

  function mount(stage, opts) {
    const M = W_.Matter;
    if (!M || !stage) return null;
    const { Engine, Bodies, Body, Composite, Vertices, Sleeping } = M;
    const reduce = RM.matches;
    let W = 0, H = 0, engine = null, letters = [], pending = [], running = false, raf = 0, last = 0, acc = 0, idle = 0, onScreen = false;
    let thrown = false, startAt = 0, kickAt = 0, ptr = null, rect = null, rectAt = 0;

    function build() {
      W = stage.clientWidth; H = stage.clientHeight;
      if (engine) { Composite.clear(engine.world, false); Engine.clear(engine); }
      letters.forEach((l) => l.el.remove()); letters = []; pending = [];
      const L = opts.layout(W, H);
      engine = Engine.create({ enableSleeping: true, positionIterations: opts.lite ? 4 : 6, velocityIterations: opts.lite ? 3 : 4 });
      engine.gravity.y = 1; engine.gravity.x = L.gravityX || 0; engine.gravity.scale = L.gravityScale || .00068;
      const T = 600, wall = (x, y, w, h, mask) => Bodies.rectangle(x, y, w, h, { isStatic: true, friction: .6, collisionFilter: { category: CAT.wall, mask } });
      const fs = L.floorSink || 0, rs = L.rightSink || 0;
      Composite.add(engine.world, [
        wall(W / 2, H + fs + T / 2, W * 4, T, CAT.top | CAT.bot),                 // floor (below the edge: letters are cut like a poster)
        wall(-T / 2 - (L.leftSink || 0), H / 2 - H, T, H * 5, CAT.top | CAT.bot),  // left wall, tall: thrown letters stay in
        wall(W + rs + T / 2, H / 2 - H, T, H * 5, CAT.top | CAT.bot),              // right wall
      ]);
      // a lid just above the top edge: a letter joins it only once it has fallen fully in, so tossed letters bounce off the top
      // and pile against the edges instead of leaving the frame
      Composite.add(engine.world, Bodies.rectangle(W / 2, -(L.ceilGap || 0) - T / 2, W * 4, T, { isStatic: true, friction: .4, collisionFilter: { category: CAT.ceil, mask: CAT.top | CAT.bot } }));
      if (L.shelfY != null) Composite.add(engine.world, Bodies.rectangle(W / 2, L.shelfY + 30, W * 4, 60, { isStatic: true, friction: .8, collisionFilter: { category: CAT.shelf, mask: CAT.top } }));
      const R = rnd(opts.seed || 7);
      letters = L.items.slice(0, 16).map((it, i) => {
        const s = it.size / 1000, g = G[it.ch]; if (!g) return null;
        // 'sort' = the body is the letter's metal type sort: ink width x (top of the ink … baseline), so set type stands on its line;
        // otherwise the convex hull of the outline, so the letter tumbles like a solid cut-out
        const b4 = g[2], yb = Math.min(b4[3], 0), sx0 = Math.min(0, b4[0]), sx1 = Math.max(g[1], b4[2]);
        const verts = it.shape === 'sort'
          ? [{ x: sx0 * s, y: b4[1] * s }, { x: sx1 * s, y: b4[1] * s }, { x: sx1 * s, y: yb * s }, { x: sx0 * s, y: yb * s }]
          : g[3].map(([x, y]) => ({ x: x * s, y: y * s }));
        const c = Vertices.centre(verts);
        const cat = it.row === 'top' ? CAT.top : CAT.bot;
        const mask = it.row === 'top' ? CAT.wall | CAT.shelf | CAT.top : CAT.wall | CAT.bot;
        const body = Bodies.fromVertices(-9999 - i * 1000, -9999, [verts], {
          friction: .55, frictionStatic: .9, restitution: .16, frictionAir: .012, density: .0012, slop: .03,
          collisionFilter: { category: cat, mask },
        }, false);
        if (it.shape === 'sort') { body.restitution = .02; body.frictionAir = .02; Body.setInertia(body, body.inertia * 6); }   // set type: heavy, does not bounce
        const el = glyphEl(it.ch, s);
        const ox = c.x - g[2][0] * s, oy = c.y - g[2][1] * s;
        el.style.transformOrigin = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
        const ext = Math.max(...verts.map((v) => Math.hypot(v.x - c.x, v.y - c.y)));
        const calm = it.shape === 'sort';
        return { it, body, el, ox, oy, ext, r0: (R() - .5) * (calm ? .09 : .7), w0: (R() - .5) * (calm ? .01 : .12), vx0: (R() - .5) * (calm ? .6 : 3), in: false };
      }).filter(Boolean);
      if (thrown || reduce) throwIn(reduce);
    }

    function place(l, x, y, a) {
      Body.setPosition(l.body, { x, y }); Body.setAngle(l.body, a); Body.setVelocity(l.body, { x: 0, y: 0 }); Body.setAngularVelocity(l.body, 0);
    }

    // letters enter from above the top edge, each at its own slot, one after another
    function throwIn(still) {
      thrown = true;
      if (still) {   // reduced motion: the same staggered throw, run in simulated time off screen, drawn once at rest
        startAt = 0; pending = letters.slice();
        const end = Math.max(0, ...letters.map((l) => l.it.delay || 0)) + 4500;
        for (let t = 0; t <= end; t += STEP) { spawn(t); Engine.update(engine, STEP); letters.forEach((l) => { if (l.in) guard(l); }); }
        render(true); return;
      }
      startAt = performance.now(); pending = letters.slice();
      wake();
    }

    function spawn(now) {
      while (pending.length && now - startAt >= (pending[0].it.delay || 0)) {
        const l = pending.shift(), sz = l.it.size;
        place(l, l.it.x * W, -sz * (.55 + (l.it.lift || 0)), l.r0);
        Body.setVelocity(l.body, { x: l.vx0, y: 5 + Math.abs(l.vx0) });
        Body.setAngularVelocity(l.body, l.w0);
        Composite.add(engine.world, l.body); l.in = true;
        l.el.style.transform = `translate3d(-9999px,0,0)`;
        stage.appendChild(l.el);
      }
    }

    function render(all) {
      for (const l of letters) {
        if (!l.in || (!all && l.body.isSleeping && l.drawn)) continue;
        const p = l.body.position;
        l.el.style.transform = `translate3d(${(p.x - l.ox).toFixed(1)}px,${(p.y - l.oy).toFixed(1)}px,0) rotate(${l.body.angle.toFixed(4)}rad)`;
        l.drawn = true;
        guard(l);
      }
    }

    function guard(l) {
      const p = l.body.position;
      if (!l.lid && p.y > l.ext + 4) { l.lid = true; l.body.collisionFilter.mask |= CAT.ceil; }
      if (p.y > H * 3 || p.y < -H * 2 || p.x < -W || p.x > W * 2) { l.lid = false; l.body.collisionFilter.mask &= ~CAT.ceil; place(l, l.it.x * W, -l.it.size, l.r0); }   // lost one: throw it in again
    }

    function push() {
      if (!ptr) return;
      const now = performance.now(); if (now - ptr.t > 120) { ptr.vx *= .8; ptr.vy *= .8; }
      if (!rect || now - rectAt > 250) { rect = stage.getBoundingClientRect(); rectAt = now; }
      const px = ptr.x - rect.left, py = ptr.y - rect.top;
      for (const l of letters) {
        if (!l.in) continue;
        const b = l.body, dx = b.position.x - px, dy = b.position.y - py, d = Math.hypot(dx, dy) || 1, R = l.ext * .82 + 30;
        if (d > R) continue;
        if (b.isSleeping) Sleeping.set(b, false);
        const k = (1 - d / R) * 2.4, vx = b.velocity.x + dx / d * k + ptr.vx * .12, vy = b.velocity.y + dy / d * k + ptr.vy * .12;
        const sp = Math.hypot(vx, vy), cap = 26, f = sp > cap ? cap / sp : 1;
        Body.setVelocity(b, { x: vx * f, y: vy * f });
        Body.setAngularVelocity(b, b.angularVelocity + (dx * ptr.vy - dy * ptr.vx) / (d * 9000));
      }
    }

    function frame(t) {
      raf = 0; if (!running) return;
      const dt = last ? Math.min(48, t - last) : STEP; last = t; acc += dt;
      if (pending.length) spawn(t);
      let n = 0; while (acc >= STEP && n < 3) { push(); Engine.update(engine, STEP); acc -= STEP; n++; }
      if (n === 3) acc = 0;
      render(false);
      const resting = !pending.length && letters.every((l) => !l.in || l.body.isSleeping);
      idle = resting ? idle + 1 : 0;
      if (idle > 40 && !ptr) { running = false; last = 0; return; }   // everything rests: stop until something moves it
      raf = requestAnimationFrame(frame);
    }

    function wake() {
      if (reduce || !onScreen || D.hidden || !engine) return;
      idle = 0;
      if (!running) { running = true; last = 0; acc = 0; }
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function sleep() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; }

    // a scroll flick tosses the letters up a little (the reference's letters move with the scroll; ours get thrown)
    function kick(v) {
      if (reduce || !thrown || !onScreen) return;
      const now = performance.now(), a = Math.abs(v); if (a < 6 || now - kickAt < 260) return; kickAt = now;
      const up = Math.min(opts.kickMax || 15, a * (opts.kickGain || .5)), R = rnd(Math.floor(now) || 3);
      for (const l of letters) {
        if (!l.in) continue;
        const b = l.body; if (b.isSleeping) Sleeping.set(b, false);
        const vx = b.velocity.x + (R() - .5) * up * .6, vy = Math.max(-26, Math.min(b.velocity.y, 4) - up * (.55 + R() * .45));
        Body.setVelocity(b, { x: Math.max(-18, Math.min(18, vx)), y: vy });
        Body.setAngularVelocity(b, b.angularVelocity + (R() - .5) * .09);
      }
      wake();
    }

    if (!reduce) {
      addEventListener('pointermove', (e) => {
        if (!onScreen || e.pointerType === 'touch' && !opts.touch) return;
        const t = performance.now();
        ptr = ptr && t - ptr.t < 100 ? { x: e.clientX, y: e.clientY, vx: e.clientX - ptr.x, vy: e.clientY - ptr.y, t } : { x: e.clientX, y: e.clientY, vx: 0, vy: 0, t };
        if (thrown) wake();
      }, { passive: true });
      D.addEventListener('pointerleave', () => { ptr = null; });
      addEventListener('blur', () => { ptr = null; });
      addEventListener('scroll', () => { rect = null; }, { passive: true });
    }
    D.addEventListener('visibilitychange', () => { if (D.hidden) sleep(); else wake(); });
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) wake(); else { sleep(); ptr = null; } }, { rootMargin: '0px' });
    io.observe(opts.observe || stage);

    let rw = 0, rh = 0, rt = 0;
    addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        const w = stage.clientWidth, h = stage.clientHeight;
        if (Math.abs(w - rw) < 60 && Math.abs(h - rh) < 160) return;   // phone URL bars change the height a little: keep the pile
        rw = w; rh = h; build(); wake();
      }, 220);
    });

    build(); rw = W; rh = H;
    stage.classList.add('kp-on');
    return {
      throw() { if (!thrown) { throwIn(reduce); } },
      kick, wake,
      get thrown() { return thrown; },
    };
  }

  W_.KernPhysics = { mount, glyphs: G };
})();
