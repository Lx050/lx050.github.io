// 目录只取公开的文章与作品清单，不必把照片和履历也下载一遍。
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const essays = byId('essays');
  const books = byId('bookList');
  const search = byId('find');
  const normalize = s => String(s).normalize('NFKC').toLowerCase().replace(/[\s，。、：；？！“”‘’《》,.!?;:·/–—-]+/g, '');
  const zh = t => typeof t === 'string' ? t : t?.['zh-Hans'] || t?.en || '';
  const text = (tag, value, cls) => {
    const element = document.createElement(tag);
    element.textContent = value || '';
    if (cls) element.className = cls;
    return element;
  };
  const quote = (verse, cite) => {
    const el = text('span', verse, 'verse');
    if (cite) el.append(text('cite', cite));
    return el;
  };
  const json = async name => {
    const r = await fetch('../data/' + name + '.json');
    if (!r.ok) throw new Error(name + ': ' + r.status);
    return r.json();
  };

  function renderEssays(data) {
    const sections = [];
    for (const group of data.groups) {
      const entries = data.essays.filter(e => e.group === group.id);
      if (!entries.length) continue;
      const section = text('section', '', 'essays-group');
      section.dataset.group = group.id;
      const list = text('ul', '', 'essay-list');
      for (const essay of entries) {
        if (!/^[a-z\d-]+$/.test(essay.id)) throw new Error('无效的文章路径');
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = essay.id + '/';
        const date = text('time', essay.written.replace('-', '.'));
        date.dateTime = essay.written;
        a.append(text('b', essay.title), date, quote(essay.verse || essay.summary, essay.cite));
        li.dataset.key = normalize([group.name, essay.title, essay.subtitle, essay.written, essay.verse, essay.cite, essay.summary].join(' '));
        li.append(a);
        list.append(li);
      }
      section.append(text('h3', group.name), list);
      sections.push(section);
    }
    if (sections.length) essays.replaceChildren(...sections);
  }

  function renderBooks(data) {
    const entries = data.works.filter(w => w.district === 'writing');
    const cards = entries.map((w, i) => {
      const url = new URL(w.links.site);
      if (url.protocol !== 'https:') throw new Error('长文链接必须使用 HTTPS');
      const a = text('a', '', 'book');
      a.href = w.links.site;
      a.target = '_blank';
      a.rel = 'noopener';
      const n = String(i + 1).padStart(2, '0').replace(/\d/g, d => '〇一二三四五六七八九'[d]);
      const number = text('span', n, 'num');
      number.setAttribute('aria-hidden', 'true');
      const name = zh(w.name);
      const tag = zh(w.tagline);
      a.append(number, text('b', name), text('span', tag, 'sub'));
      if (w.verse) a.append(quote(w.verse.text, w.verse.cite));
      a.dataset.key = normalize([name, tag, w.verse?.text, w.verse?.cite, zh(w.summary)].join(' '));
      return a;
    });
    if (cards.length) books.replaceChildren(...cards);
    const lead = data.districts.find(d => d.id === 'writing')?.verse;
    if (lead) byId('lead').replaceChildren(quote(lead.text, lead.cite));
  }

  const filter = (el, selector, key, label) => {
    let count = 0;
    el.querySelectorAll(selector).forEach(row => {
      row.hidden = !(row.dataset.key || normalize(row.textContent)).includes(key);
      if (!row.hidden) count++;
    });
    el.closest('.volume').hidden = !count;
    const note = byId(label);
    note.textContent = count + ' 篇';
    const jump = note.parentElement;
    // 保留两个入口的位置，避免输入时搜索栏左右移动。
    if (count) {
      jump.href = el === essays ? '#h-essays' : '#h-books';
      jump.removeAttribute('aria-disabled');
    } else {
      jump.removeAttribute('href');
      jump.setAttribute('aria-disabled', 'true');
    }
    return count;
  };
  function update() {
    const q = normalize(search.value);
    const count = filter(essays, 'li', q, 'essaysNote') + filter(books, '.book', q, 'booksNote');
    essays.querySelectorAll('.essays-group').forEach(group => {
      group.hidden = !group.querySelector('li:not([hidden])');
    });
    byId('results').textContent = !q ? '' : count ? '找到 ' + count + ' 篇' : '没有找到相关篇目。';
    byId('empty').hidden = !!count;
    byId('clear').hidden = !search.value;
  }
  function clear() {
    search.value = '';
    update();
    search.focus();
  }
  document.querySelector('.search').hidden = false;
  search.addEventListener('input', update);
  byId('clear').addEventListener('click', clear);
  byId('empty').querySelector('button').addEventListener('click', clear);
  window.addEventListener('pageshow', update);
  const keepLinks = error => console.warn('保留静态目录：', error.message);
  json('essays').then(renderEssays).catch(keepLinks).then(update);
  json('works').then(renderBooks).catch(keepLinks).then(update);
})();
