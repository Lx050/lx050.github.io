// 文章版式的交互：阅读进度、章节高亮、顶栏随景换色、只读文字、段落渐显
(function () {
  'use strict';
  const bar = document.querySelector('.progress');
  const head = document.querySelector('.masthead');
  const nav = document.querySelector('.chapter-nav');
  const links = nav ? [...nav.querySelectorAll('a[href^="#"]')] : [];
  const chapters = [...document.querySelectorAll('.chapter')];

  function onScroll() {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
    // 顶栏和章节导航采用当前所在章节的配色
    let cur = null;
    for (const c of chapters) if (c.getBoundingClientRect().top < 140) cur = c;
    const scene = cur ? cur.dataset.scene : document.body.dataset.scene;
    if (head) head.dataset.scene = scene;
    if (nav) nav.dataset.scene = scene;
    links.forEach(a => a.classList.toggle('on', !!cur && a.getAttribute('href') === '#' + cur.id));
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  const mode = document.querySelector('.mode');
  if (mode) {
    let on = false;
    try { on = localStorage.getItem('essay-text-only') === '1'; } catch (e) {}
    const set = v => { on = v; document.body.classList.toggle('text-only', v); mode.setAttribute('aria-pressed', String(v)); try { localStorage.setItem('essay-text-only', v ? '1' : '0'); } catch (e) {} };
    set(on);
    mode.addEventListener('click', () => set(!on));
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('seen'));
  }
})();
