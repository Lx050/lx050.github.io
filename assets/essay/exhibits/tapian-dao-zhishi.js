// An uneven edge transfers one impression onto the same sheet. No ink or input data is stored.
(() => {
  'use strict';
  const proof = document.querySelector('.tp-proof');
  if (!proof) return;
  const ink = proof.querySelector('#tp-tooth');
  const range = proof.querySelector('#tp-transfer');
  const sweep = proof.querySelector('.tp-sweep');
  if (!ink || !range || !sweep) return;

  function transfer() {
    const extent = range.valueAsNumber;
    ink.setAttribute('transform', 'translate(' + Math.round(6.76 * extent) + ' 0)');
    range.setAttribute('aria-valuetext', extent === 0 ? '素纸' : extent === 100 ? '全幅墨拓' : '已拓 ' + extent + '%');
  }

  range.addEventListener('input', transfer);
  range.addEventListener('change', transfer);
  transfer();
  sweep.hidden = false;
})();
