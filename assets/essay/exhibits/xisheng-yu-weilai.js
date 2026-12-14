// 同一组星点不移动；随观看的先后，显现的是星座、叶脉或水纹。
(() => {
  const work = document.querySelector('.exhibit-xisheng');
  if (!work) return;
  const phases = work.querySelector('.dew-phases');
  const verses = [...work.querySelectorAll('.dew-lines span')];
  const passages = [
    ['如脊梁竖挺，', '如浩然之气充塞，', '如与万物的呼吸共振。'],
    verses.map(line => line.textContent),
    ['面对焦虑，允许它存在，', '但不去管它，让它表现出来，', '而不是被积压。']
  ];
  [...phases.children].forEach((step, index) => {
    step.addEventListener('click', () => {
      work.dataset.phase = String(index);
      [...phases.children].forEach(item => item.setAttribute('aria-pressed', String(item === step)));
      verses.forEach((line, i) => { line.textContent = passages[index][i]; });
    });
  });
  phases.hidden = false;
})();
