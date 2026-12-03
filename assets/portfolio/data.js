/*
 * 数据加载器：读取 data/works.json、data/media.json、data/cv.json（唯一数据源），
 * 按语言取文本、把媒体 id 解析成地址、补上 CV 记录 → 作品的反向引用。
 *
 * 用法：
 *   <script src="assets/portfolio/data.js"></script>
 *   PORTFOLIO_READY.then(P => { P.works, P.districts, P.media('shot-huayun'), P.cv … })
 *   PORTFOLIO_DATA.load({ locale: 'en' })   // 另一种语言的同一份数据
 *
 * 文本规则：字段是字符串时各语言通用；是 {locale: 文本} 时按 locale → zh-Hans → en 依次回退。
 */
(function () {
  'use strict';
  // 题款：verse = {text, cite?}。竖写时按标点分行、去掉标点；横写时保留标点。
  const escT = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.tikuan = function (v, o) {
    if (!v || !v.text) return '';
    o = o || {};
    if (o.line) return `<p class="tk-line ${o.cls || ''}">${escT(v.text)}${v.cite ? `<cite>${escT(v.cite)}</cite>` : ''}</p>`;
    const cols = v.text.split(/[，。；？！、,.;?!]+/).filter(Boolean).map(c => `<span>${escT(c)}</span>`).join('');
    const tail = v.cite ? `<cite>${escT(v.cite)}</cite>` : o.sign ? `<span class="sign">${escT(o.sign)}${o.seal ? `<i class="yin">${escT(o.seal)}</i>` : ''}</span>` : '';
    return `<p class="tk ${o.cls || ''}">${cols}${tail}</p>`;
  };
  const script = document.currentScript;
  const ROOT = new URL('../../', script ? script.src : location.href);   // this file lives in assets/portfolio/
  const FALLBACK = ['zh-Hans', 'en'];
  const toLocale = l => (/^zh/i.test(l || '') ? 'zh-Hans' : /^en/i.test(l || '') ? 'en' : 'zh-Hans');

  function pick(v, locale) {
    if (v == null || typeof v === 'string') return v;
    if (v[locale]) return v[locale];
    for (const l of FALLBACK) if (v[l]) return v[l];
    return Object.values(v).find(Boolean) || '';
  }
  function getJSON(name) {
    return fetch(new URL('data/' + name, ROOT)).then(r => {
      if (!r.ok) throw new Error(`data/${name}: HTTP ${r.status}`);
      return r.json();
    });
  }
  const match = (id, pats) => (pats || []).some(p => (p.endsWith('*') ? id.startsWith(p.slice(0, -1)) : id === p));

  async function load(opts) {
    opts = opts || {};
    const locale = toLocale(opts.locale || (document.documentElement.lang || ''));
    const t = v => pick(v, locale);
    const [W, M, C] = await Promise.all([getJSON('works.json'), getJSON('media.json'), getJSON('cv.json').catch(() => null)]);

    // ── media: ids → resolved items ──
    const repoBase = new URL(M.bases.repo || '', ROOT).href;
    const mediaUrl = src => (src.startsWith('repo:') ? new URL(src.slice(5), repoBase).href
      : src.startsWith('r2:') ? (M.bases.r2 || '') + src.slice(3) : src);
    const rawMedia = new Map(M.items.map(m => [m.id, m]));
    const cache = new Map();
    function media(id) {
      if (!id || !rawMedia.has(id)) return null;
      if (cache.has(id)) return cache.get(id);
      const m = rawMedia.get(id);
      const out = Object.assign({}, m, {
        url: mediaUrl(m.src),
        alt: t(m.alt) || '',
        caption: t(m.caption) || '',
        variants: Object.fromEntries(Object.entries(m.variants || {}).map(([k, v]) => [k, Object.assign({}, v, { url: mediaUrl(v.src) })])),
        credit: m.credit ? Object.assign({}, m.credit, { title: t(m.credit.title), by: t(m.credit.by), instrument: t(m.credit.instrument) }) : null,
        raw: m
      });
      if (m.poster) out.poster = media(m.poster);
      cache.set(id, out);
      return out;
    }

    // ── catalogue ──
    const districts = W.districts.map(d => ({
      id: d.id, name: t(d.name), en: pick(d.name, 'en'), pigment: t(d.pigment), color: d.color, lamp: d.lamp, blurb: t(d.blurb), verse: d.verse || null, raw: d
    }));
    const tagLabel = id => t(W.tags[id]) || id;
    const works = W.works.map((w, i) => {
      const L = w.links || {}, m = w.media || {};
      return {
        id: w.id, i, d: w.district, district: districts.find(x => x.id === w.district),
        name: t(w.name), tag: t(w.tagline), desc: t(w.summary), verse: w.verse || null,
        url: L.site, alt: L.mirror, repo: L.repo, demo: L.demo,
        host: t(w.hosting), status: w.status, featured: w.featured,
        tags: w.tags || [], stack: (w.tags || []).map(tagLabel),
        cover: media(m.cover), video: media(m.video), model: media(m.model), gallery: (m.gallery || []).map(media).filter(Boolean),
        records: [],          // CV records that point at this work (filled below)
        raw: w
      };
    });
    const workById = new Map(works.map(w => [w.id, w]));
    (W.works || []).forEach(w => (w.aliases || []).forEach(a => workById.set(a, workById.get(w.id))));

    // ── CV ──
    let cv = null;
    if (C) {
      const orgs = Object.fromEntries(Object.entries(C.orgs || {}).map(([id, o]) => [id, Object.assign({ id }, o, { name: t(o.name), short: t(o.short), city: t(o.city), raw: o })]));
      const people = list => (list || []).map(p => Object.assign({}, p, { name: t(p.name) }));
      const records = (C.records || []).map(r => {
        const out = Object.assign({}, r, {
          title: t(r.title), role: t(r.role), field: t(r.field), summary: t(r.summary), venue: t(r.venue), rank: t(r.rank), advisor: t(r.advisor),
          highlights: (r.highlights || []).map(t), courses: (r.courses || []).map(t),
          org: r.org ? orgs[r.org] : null, issuer: r.issuer ? orgs[r.issuer] : null,
          authors: people(r.authors), team: people(r.team),
          works: (r.works || []).map(id => workById.get(id)).filter(Boolean),
          media: (r.media || []).map(media).filter(Boolean),
          tags: r.tags || [],
          raw: r
        });
        out.works.forEach(w => w.records.push(out));
        return out;
      });
      const byId = new Map();
      records.forEach(r => { byId.set(r.id, r); (r.raw.aliases || []).forEach(a => byId.set(a, r)); });
      const sortKey = r => r.end === null ? '9999' : (r.end || r.date || r.granted || r.filed || r.start || '');
      const view = id => {
        const v = (C.views || {})[id] || (C.views || {}).default || {};
        let rs = records.filter(r => (!v.include || match(r.id, v.include)) && !match(r.id, v.exclude));
        const sections = (v.sections || [...new Set(records.map(r => r.type))]).map(type => ({
          type, records: rs.filter(r => r.type === type).sort((a, b) => sortKey(b).localeCompare(sortKey(a)))
        })).filter(s => s.records.length);
        return { id, title: t(v.title), sections, highlight: new Set(v.highlight || []) };
      };
      const p = C.person || {};
      const skills = (C.skills || []).map(g => Object.assign({}, g, {
        name: t(g.name), summary: t(g.summary), items: (g.items || []).map(t),
        records: (g.records || []).map(id => byId.get(id)).filter(Boolean),
        works: (g.works || []).map(id => workById.get(id)).filter(Boolean),
        raw: g
      }));
      cv = {
        person: Object.assign({}, p, { name: t(p.name), email: t(p.email), headline: t(p.headline), summary: t(p.summary), city: p.location ? t(p.location.city) : '' }),
        orgs, records, byId, view, skills, updated: C.updated, raw: C
      };
    }

    return {
      locale, t, pick, updated: W.updated, verified: W.verified,
      districts, works, work: id => workById.get(id) || null,
      tags: W.tags, tagLabel, media, mediaUrl, cv,
      raw: { works: W, media: M, cv: C }
    };
  }

  window.PORTFOLIO_DATA = { load, pick, root: ROOT.href };
  window.PORTFOLIO_READY = load();
})();
