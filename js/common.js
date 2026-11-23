/* =============================================================
   三頁共用：讀取資料、名字與社群、頁尾、燈箱
   一般更新內容不需要改這個檔案。
   ============================================================= */
window.Site = (() => {
  'use strict';

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const asList = (d) => (Array.isArray(d) ? d : d && Array.isArray(d.items) ? d.items : []);
  /* 後台若寫入以 / 開頭的路徑，轉成相對路徑，確保在 github.io/repo/ 底下也讀得到 */
  const src = (p) => (p ? String(p).replace(/^\/(?!\/)/, '') : '');

  const loadJSON = (path) =>
    fetch(path, { cache: 'no-cache' }).then((r) => {
      if (!r.ok) throw new Error(`${path} (${r.status})`);
      return r.json();
    });

  const errorHTML = (path) =>
    `讀不到 <code>${esc(path)}</code>。如果你是直接雙擊開啟網頁，瀏覽器會擋下資料讀取——請部署到 GitHub Pages，或依 README 的「本機預覽」開啟。`;

  const icons = {
    arrowOut: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    open: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5" fill="currentColor"/></svg>',
    closed: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="M4.2 11.8l7.6-7.6"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  };

  /* ── 燈箱：第一次使用時才建立 ── */
  let lb = null;
  function buildLightbox() {
    const dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.setAttribute('aria-labelledby', 'lb-title');
    dialog.innerHTML = `
      <div class="lightbox__layout">
        <div class="lightbox__stage"><img class="lightbox__img" alt=""></div>
        <div class="lightbox__info">
          <div class="lightbox__top">
            <span class="lightbox__counter"></span>
            <button class="icon-btn" type="button" data-lb="close" aria-label="關閉">${icons.close}</button>
          </div>
          <h2 class="lightbox__title" id="lb-title"></h2>
          <p class="lightbox__meta"></p>
          <div class="lightbox__variants" role="group" aria-label="切換差分" hidden></div>
          <p class="lightbox__desc"></p>
          <div class="lightbox__nav">
            <button class="btn btn--ghost" type="button" data-lb="prev">${icons.prev}上一張</button>
            <button class="btn btn--ghost" type="button" data-lb="next">下一張${icons.next}</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(dialog);

    const q = (s) => dialog.querySelector(s);
    const img = q('.lightbox__img');
    const els = { title: q('.lightbox__title'), meta: q('.lightbox__meta'), desc: q('.lightbox__desc'), counter: q('.lightbox__counter'), variants: q('.lightbox__variants'), prev: q('[data-lb="prev"]'), next: q('[data-lb="next"]'), close: q('[data-lb="close"]') };
    const state = { list: [], index: 0, trigger: null };

    img.addEventListener('load', () => img.classList.remove('is-loading'));

    function show(i) {
      const n = state.list.length;
      state.index = (i + n) % n;
      const item = state.list[state.index];
      img.classList.add('is-loading');
      img.src = src(item.image);
      img.alt = item.title || '作品';
      els.title.textContent = item.title || '未命名作品';
      els.meta.textContent = item.meta || '';
      els.meta.hidden = !item.meta;
      els.desc.textContent = item.text || '';
      els.desc.hidden = !item.text;
      /* 差分：同一件作品的多張版本，用按鈕切換 */
      const vars = (item.variants || []).filter(Boolean);
      els.variants.hidden = vars.length < 2;
      els.variants.innerHTML = vars.length < 2 ? '' : vars.map((v, k) =>
        `<button class="chip" type="button" data-variant="${k}" aria-pressed="${k === 0}">${k === 0 ? '原圖' : `差分 ${k}`}</button>`).join('');
      els.counter.textContent = `${state.index + 1} / ${n}`;
      els.prev.hidden = n < 2;
      els.next.hidden = n < 2;
    }

    els.variants.addEventListener('click', (e) => {
      const b = e.target.closest('[data-variant]');
      if (!b) return;
      const item = state.list[state.index];
      const k = Number(b.dataset.variant);
      img.classList.add('is-loading');
      img.src = src(item.variants[k]);
      img.alt = `${item.title || '作品'}${k ? `（差分 ${k}）` : ''}`;
      els.variants.querySelectorAll('[data-variant]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
    els.prev.addEventListener('click', () => show(state.index - 1));
    els.next.addEventListener('click', () => show(state.index + 1));
    els.close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('keydown', (e) => {
      if (state.list.length < 2) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(state.index - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(state.index + 1); }
    });
    dialog.addEventListener('close', () => {
      img.removeAttribute('src');
      if (state.trigger && document.contains(state.trigger)) state.trigger.focus();
    });

    return {
      open(list, index, trigger) {
        if (!list.length) return;
        state.list = list;
        state.trigger = trigger || null;
        show(index);
        if (!dialog.open) dialog.showModal();
        els.close.focus();
      },
    };
  }
  const lightbox = {
    open(list, index, trigger) {
      lb = lb || buildLightbox();
      lb.open(list, index, trigger);
    },
  };

  /* ── 名字、頭像、社群、頁尾 ── */
  function renderSite(site) {
    document.querySelectorAll('[data-bind]').forEach((el) => {
      const value = site[el.dataset.bind];
      if (value) el.textContent = value;
    });
    document.querySelectorAll('[data-bind-src]').forEach((el) => {
      const value = site[el.dataset.bindSrc];
      if (value) el.src = src(value);
    });
    const page = document.body.dataset.pageTitle;
    if (site.name) {
      const who = site.nameEn ? `${site.name} ${site.nameEn}` : site.name;
      document.title = page ? `${who}｜${page}` : who;
    }

    const list = document.getElementById('social-list');
    if (!list) return;
    const socials = asList(site.socials).filter((s) => s && s.url);
    list.innerHTML = socials.length
      ? socials.map((s) => `
        <li>
          <a class="social" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">
            <span class="social__text">
              <span class="social__name">${esc(s.platform || '連結')}</span>
              ${s.handle ? `<span class="social__handle od-truncate">${esc(s.handle)}</span>` : ''}
            </span>
            <span class="social__arrow">${icons.arrowOut}</span>
            <span class="visually-hidden">（在新分頁開啟）</span>
          </a>
        </li>`).join('')
      : '<li class="state">社群連結整理中。</li>';
  }

  /* 回到頁首：頁首選單是 sticky，用 #top 錨點不會捲動，所以改用 scrollTo */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href="#top"]');
    if (!a) return;
    e.preventDefault();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    const brand = document.querySelector('.brand');
    if (brand) brand.focus({ preventScroll: true });
  });

  const year = document.getElementById('footer-year');
  if (year) year.textContent = new Date().getFullYear();

  const site = loadJSON('content/site.json');
  site.then(renderSite).catch(() => {
    const list = document.getElementById('social-list');
    if (list) list.innerHTML = `<li class="state state--error">${errorHTML('content/site.json')}</li>`;
  });

  return { esc, asList, src, loadJSON, errorHTML, icons, lightbox, site };
})();
