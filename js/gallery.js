/* =============================================================
   藝廊：讀取 content/gallery.json
   主分類（分頁）→ 子分類（篩選按鈕，依資料自動產生）
   ============================================================= */
(() => {
  'use strict';
  const { esc, asList, src, loadJSON, errorHTML, lightbox, T } = window.Site;
  const $ = (id) => document.getElementById(id);
  const PATH = 'content/gallery.json';
  const PAGE_SIZE = 24; // 每次顯示的數量

  /* 主分類：key 要和 .pages.yml 的選項 value 一致；順序就是分頁順序 */
  const CATEGORIES = [
    { id: 'illustration', label: '插畫' },
    { id: 'setting', label: '設定' },
    { id: 'trpg', label: 'TRPG 素材' },
    { id: 'commission', label: '委託成品' },
    { id: 'chibi', label: 'Q版' },
    { id: 'sketch', label: '速寫' },
  ];
  const catLabel = (id) => T((CATEGORIES.find((c) => c.id === id) || {}).label || id || '');

  const tabs = $('gallery-tabs');
  const panel = $('gallery-panel');
  const subs = $('gallery-subs');
  const grid = $('gallery-grid');
  const count = $('gallery-count');
  const more = $('gallery-more');
  const state = $('gallery-state');

  let items = [];
  let tabList = [];
  let cat = 'all';
  let sub = 'all';
  let shown = PAGE_SIZE;

  const inCat = () => (cat === 'all' ? items : items.filter((it) => it.category === cat));
  const current = () => inCat().filter((it) => sub === 'all' || (it.subcategory || '') === sub);
  const variantsOf = (it) => [...new Set([it.image, ...asList(it.variants).map((v) => (typeof v === 'string' ? v : v && (v.image || v.src)))].filter(Boolean))];
  const metaOf = (it) => [catLabel(it.category), it.subcategory && T(it.subcategory), it.year].filter(Boolean).join(' · ');

  function renderTabs() {
    const used = CATEGORIES.filter((c) => items.some((it) => it.category === c.id));
    tabList = [{ id: 'all', label: T('全部'), n: items.length }, ...used.map((c) => ({ ...c, label: T(c.label), n: items.filter((it) => it.category === c.id).length }))];
    tabs.innerHTML = tabList.map((t) => `
      <button class="tab" type="button" role="tab" id="tab-${t.id}" data-cat="${t.id}" aria-controls="gallery-panel">
        <span class="tab__label">${esc(t.label)}</span>
        <span class="tab__count">${T('{n} 件', { n: t.n })}</span>
      </button>`).join('');
  }

  function renderSubs() {
    const names = [...new Set(inCat().map((it) => (it.subcategory || '').trim()).filter(Boolean))];
    if (names.length < 2 && !(names.length === 1 && inCat().some((it) => !it.subcategory))) {
      subs.innerHTML = '';
      return;
    }
    const chips = [['all', T('全部')], ...names.map((n) => [n, T(n)])];
    subs.innerHTML = chips.map(([v, label]) =>
      `<button class="chip" type="button" data-sub="${esc(v)}" aria-pressed="${v === sub}">${esc(label)}</button>`).join('');
  }

  function renderGrid(focusFrom) {
    const list = current();
    const visible = list.slice(0, shown);
    grid.innerHTML = visible.map((it, i) => `
      <div class="piece">
        <button class="piece__btn" type="button" data-index="${i}" aria-label="${esc(T('放大檢視：{title}，{meta}', { title: it.title || T('作品'), meta: metaOf(it) }))}${variantsOf(it).length > 1 ? esc(T('，有 {n} 張差分', { n: variantsOf(it).length - 1 })) : ''}">
          ${variantsOf(it).length > 1 ? `<span class="piece__badge" aria-hidden="true">${window.Site.isEn ? `+${variantsOf(it).length - 1} variant${variantsOf(it).length > 2 ? 's' : ''}` : T('差分 {k}', { k: variantsOf(it).length - 1 })}</span>` : ''}
          <img src="${esc(src(it.image))}" alt="${esc(it.title || T('作品'))}" loading="lazy" decoding="async">
          <span class="piece__overlay" aria-hidden="true">
            <svg class="piece__zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M11 8.5v5M8.5 11h5"/></svg>
            <span class="piece__title od-clamp-2">${esc(it.title || T('未命名作品'))}</span>
            <span class="piece__meta">${esc(metaOf(it))}</span>
          </span>
        </button>
      </div>`).join('');
    grid.setAttribute('aria-busy', 'false');
    count.textContent = list.length ? T('共 {n} 件', { n: list.length }) : '';

    state.hidden = list.length > 0;
    if (!list.length) state.textContent = items.length ? T('這個分類還沒放圖。') : T('圖還在整理，之後會慢慢放上來。');

    const remaining = list.length - visible.length;
    more.hidden = remaining <= 0;
    more.textContent = T('看更多作品（還有 {n} 件）', { n: remaining });

    if (typeof focusFrom === 'number') {
      const btn = grid.querySelector(`[data-index="${focusFrom}"]`);
      if (btn) btn.focus();
    }
  }

  function select(id, { focus = false, updateHash = true } = {}) {
    cat = tabList.some((t) => t.id === id) ? id : 'all';
    sub = 'all';
    shown = PAGE_SIZE;
    tabs.querySelectorAll('[role="tab"]').forEach((t) => {
      const on = t.dataset.cat === cat;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    panel.setAttribute('aria-labelledby', `tab-${cat}`);
    if (updateHash) history.replaceState(null, '', cat === 'all' ? location.pathname : `#${cat}`);
    renderSubs();
    renderGrid();
  }

  /* ── 事件 ── */
  tabs.addEventListener('click', (e) => {
    const t = e.target.closest('[role="tab"]');
    if (t) select(t.dataset.cat);
  });
  tabs.addEventListener('keydown', (e) => {
    const ids = tabList.map((t) => t.id);
    let i = ids.indexOf(cat);
    if (e.key === 'ArrowRight') i = (i + 1) % ids.length;
    else if (e.key === 'ArrowLeft') i = (i - 1 + ids.length) % ids.length;
    else if (e.key === 'Home') i = 0;
    else if (e.key === 'End') i = ids.length - 1;
    else return;
    e.preventDefault();
    select(ids[i], { focus: true });
  });
  subs.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sub]');
    if (!b) return;
    sub = b.dataset.sub;
    shown = PAGE_SIZE;
    subs.querySelectorAll('[data-sub]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    renderGrid();
  });
  more.addEventListener('click', () => {
    const from = shown;
    shown += PAGE_SIZE;
    renderGrid(from);
  });
  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-index]');
    if (!btn) return;
    const list = current().map((it) => ({ image: it.image, variants: variantsOf(it), title: it.title, meta: metaOf(it), text: it.description }));
    lightbox.open(list, Number(btn.dataset.index), btn);
  });
  window.addEventListener('hashchange', () => select(location.hash.slice(1), { updateHash: false }));

  /* ── 啟動 ── */
  loadJSON(PATH).then((data) => {
    // 後台新增的作品會接在清單最後面，所以反轉順序：最新上傳的排在最上面
    items = asList(data).filter((it) => it && it.image).reverse();
    renderTabs();
    select(location.hash.slice(1) || 'all', { updateHash: false });
  }).catch(() => {
    grid.innerHTML = '';
    grid.setAttribute('aria-busy', 'false');
    state.hidden = false;
    state.classList.add('state--error');
    state.innerHTML = errorHTML(PATH);
  });
})();
