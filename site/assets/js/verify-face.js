/* KERNHOOD /verify: the kaomoji face reacts to the verdict (eyes turn to × when a check fails). It only watches [data-out];
   the checking itself is app-verifypage.js, untouched. */
(() => {
  'use strict';
  const go = () => {
    const out = document.querySelector('[data-verify] [data-out]'), face = document.querySelector('[data-verify] [data-face]');
    if (!out || !face) return;
    const paint = () => { const v = out.querySelector('.syv-verdict'); face.dataset.state = !v ? '' : v.classList.contains('is-ok') ? 'ok' : v.classList.contains('is-warn') ? 'warn' : 'bad'; };
    new MutationObserver(paint).observe(out, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    paint();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
