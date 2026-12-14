// 章节锚点与目录依靠 HTML 工作。脚本只增强当前位置、目录收放和阅读模式。
(() => {
  'use strict';
  const root = document.documentElement;
  const progress = document.querySelector('.progress');
  const nav = document.querySelector('.chapter-nav');
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const rail = nav.querySelector('.chapter-links');
  const chapters = [...document.querySelectorAll('.chapter')];
  const contents = nav.querySelector('.contents');
  const summary = nav.querySelector('summary');
  const mode = nav.querySelector('.mode');
  const key = 'essay-text-only';
  let current, frame;
  root.classList.add('interactive');

  function showEdges() {
    rail.classList.toggle('trim-start', rail.scrollLeft > 1);
    rail.classList.toggle('trim-end', rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 1);
  }
  rail.addEventListener('scroll', showEdges, {passive:true});

  function update() {
    frame = 0;
    const extent = root.scrollHeight - innerHeight;
    const read = extent > 0 ? Math.min(1, Math.max(0, scrollY / extent)) : 0;
    progress.style.transform = 'scaleX(' + read + ')';
    const threshold = nav.offsetHeight + 24;
    let chapter = null;
    for (const item of chapters) {
      if (item.getBoundingClientRect().top > threshold) break;
      chapter = item;
    }
    // A very short closing chapter may not be able to reach the sticky bar.
    if (read >= .999 && chapters.length) chapter = chapters[chapters.length - 1];
    showEdges();
    if (current === chapter) return;
    current = chapter;
    const scene = current ? current.dataset.scene : document.body.dataset.scene;
    nav.dataset.scene = scene;
    progress.dataset.scene = scene;
    links.forEach(link => {
      if (current && link.hash === '#' + current.id) {
        link.classList.add('on');
        link.setAttribute('aria-current', 'location');
        if (rail.contains(link)) {
          rail.scrollLeft = link.offsetLeft - rail.offsetLeft - (rail.clientWidth - link.offsetWidth) / 2;
        }
      } else {
        link.classList.remove('on');
        link.removeAttribute('aria-current');
      }
    });
  }
  function refresh() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  addEventListener('scroll', refresh, {passive:true});
  addEventListener('resize', refresh);
  addEventListener('pageshow', refresh);
  document.fonts?.ready.then(refresh);

  contents.addEventListener('toggle', () => {
    if (!contents.open) return;
    const panel = contents.querySelector('.cover-panel');
    const bottom = panel.getBoundingClientRect().bottom;
    if (bottom > innerHeight) scrollBy(0, Math.min(nav.getBoundingClientRect().top, bottom - innerHeight + 16));
  });
  document.addEventListener('click', event => {
    if (contents.open && (!contents.contains(event.target) || event.target.closest('a'))) contents.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && contents.open) {
      contents.open = false;
      summary.focus({preventScroll:true});
    }
  });
  document.addEventListener('focusin', event => {
    if (contents.open && !contents.contains(event.target)) contents.open = false;
  });

  function setTextOnly(value) {
    document.body.classList.toggle('text-only', value);
    mode.setAttribute('aria-pressed', String(value));
  }
  try { setTextOnly(localStorage.getItem(key) === '1'); } catch { /* Storage is optional. */ }
  mode.hidden = false;
  mode.addEventListener('click', () => {
    // Keep the current paragraph (or, near the cover, the nav) under the reader's eyes.
    const top = nav.offsetHeight;
    const anchor = current && [...current.querySelectorAll('.pass-text p')].find(p => {
      const box = p.getBoundingClientRect();
      return box.bottom > top && box.top < top + 48;
    });
    const target = anchor || current || nav;
    const before = target.getBoundingClientRect().top;
    const value = !document.body.classList.contains('text-only');
    setTextOnly(value);
    const desired = !current ? 0 : Math.min(top, Math.max(before, top - target.offsetHeight + 48));
    const delta = target.getBoundingClientRect().top - desired;
    if (delta && (current || before <= 1)) scrollBy(0, delta);
    try { localStorage.setItem(key, value ? '1' : '0'); } catch { /* Keep working for this page. */ }
    refresh();
  });
  update();
})();
