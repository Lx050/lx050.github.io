// 五笔依次对应五章。首屏和无脚本时「立」已写全，分笔由读者决定。
(() => {
  const leaf = document.querySelector('.exhibit-li');
  if (!leaf) return;
  const rail = leaf.querySelector('.li-guide');
  const brushes = [...leaf.querySelectorAll('.li-brush')];
  const words = [...leaf.querySelectorAll('.li-question span')];
  const keys = [...rail.children];
  const lines = [
    ['为人虚荣，', '还是为了流量？'],
    ['大概会谨言慎行，', '表现真实。'],
    ['清流入海，', '不减明澈。'],
    ['三思而后言，', '口吐清芬，'],
    words.map(word => word.textContent)
  ];
  let stroke = 4;
  keys.forEach((key, index) => {
    key.addEventListener('click', () => {
      leaf.dataset.stroke = String(index + 1);
      keys.forEach((k, i) => k.setAttribute('aria-pressed', String(index === i)));
      brushes.forEach((g, i) => {
        g.style.setProperty('--li-delay', Math.max(0, i - stroke - 1) * 210 + 'ms');
        g.toggleAttribute('data-await', i > index);
      });
      words.forEach((w, i) => { w.textContent = lines[index][i]; });
      stroke = index;
    });
  });
  rail.hidden = false;
})();
