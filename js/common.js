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

  /* 介面文字的英文對照：key 是中文原文，{x} 是變數 */
  const DICT = {
    // 頁首、頁尾、共用
    '跳到主要內容': 'Skip to main content',
    '主選單': 'Main menu',
    '關於我': 'About',
    '藝廊': 'Gallery',
    '委託': 'Commissions',
    '找不到這一頁': 'Page not found',
    '這個網站需要開啟 JavaScript 才能顯示內容。': 'This site needs JavaScript to show its content.',
    '找到我': 'Find me',
    '回到頁首 ↑': 'Back to top ↑',
    '正在載入…': 'Loading…',
    '阿鎳／Nickel 的自介': 'About Nickel (阿鎳)',
    '阿鎳／Nickel 的作品：插畫、設定、TRPG 素材與委託成品。': "Nickel's artwork: illustrations, character sheets, TRPG assets and commissioned pieces.",
    '阿鎳／Nickel 的委託資訊：開放項目、價格、須知與排單表。': "Nickel's commission info: open types, prices, terms and queue.",
    '網址可能打錯了，或是這頁已經搬走。': 'The link may be mistyped, or this page has moved.',
    '回到首頁': 'Back to home',
    '上一張': 'Previous',
    '下一張': 'Next',
    '關閉': 'Close',
    '作品': 'Artwork',
    '未命名作品': 'Untitled',
    '切換差分': 'Switch variants',
    '原圖': 'Original',
    '差分 {k}': 'Variant {k}',
    '連結': 'Link',
    '（在新分頁開啟）': ' (opens in a new tab)',
    '社群連結整理中。': 'Social links coming soon.',
    '{name} 的頭像': "{name}'s avatar",
    // 關於我
    '個人名片': 'Profile card',
    '頭像': 'Avatar',
    '興趣標籤': 'Interest tags',
    '我的連結': 'My links',
    '經歷': 'Highlights',
    '正在載入自我介紹…': 'Loading introduction…',
    '認識我': 'Quick facts',
    '我的角色': 'My characters',
    '左右滑可以看更多張。': 'Swipe left or right to see more.',
    '角色': 'Characters',
    '有坑的作品與音樂': 'Fandoms & music',
    '有坑的作品': 'Fandoms',
    '音樂': 'Music',
    '興趣': 'Interests',
    '互動指南': 'Interaction guide',
    '雷點': 'Dislikes',
    '輪播': 'carousel',
    '投影片': 'slide',
    '{label} 設定圖': '{label} reference images',
    '{label} 設定圖，可用左右方向鍵切換': '{label} reference images, use the arrow keys to browse',
    '第 {k} 張，共 {n} 張': '{k} of {n}',
    '第 {k} 張': 'Image {k}',
    '放大檢視：{label} 第 {k} 張': 'View larger: {label}, image {k}',
    '{label} 設定圖 {k}': '{label} reference {k}',
    '設定圖 {k} / {n}': 'Reference {k} / {n}',
    '這個角色的設定圖還在準備中。': 'Reference images for this character are coming soon.',
    '其他': 'Other',
    '{n} 部': '{n}',
    '淺坑': 'casual',
    // 藝廊
    '原創、設定和委託過的圖都放這裡。': 'Original art, character sheets and commissioned pieces, all in one place.',
    '作品主分類': 'Categories',
    '子分類': 'Subcategories',
    '看更多作品': 'Show more',
    '全部': 'All',
    '插畫': 'Illustrations',
    '設定': 'Character sheets',
    'TRPG 素材': 'TRPG assets',
    '委託成品': 'Commissioned',
    'Q版': 'Chibi',
    '速寫': 'Sketches',
    '原創': 'Original',
    '贈圖・換圖': 'Gifts & art trades',
    '頭貼': 'Headshot',
    '插圖': 'Illustration',
    '設定圖': 'Ref sheet',
    '{n} 件': '{n} pieces',
    '共 {n} 件': '{n} pieces',
    '放大檢視：{title}，{meta}': 'View larger: {title}, {meta}',
    '，有 {n} 張差分': ', {n} variant(s)',
    '這個分類還沒放圖。': 'Nothing here yet.',
    '圖還在整理，之後會慢慢放上來。': 'Artwork coming soon.',
    '看更多作品（還有 {n} 件）': 'Show more ({n} left)',
    // 委託
    '存錢筒': 'Savings jar',
    '存錢進度': 'Savings progress',
    '存入紀錄': 'Deposit log',
    '存入紀錄 ({n})': 'Deposit log ({n})',
    '目標達成！謝謝大家 🎉': 'Goal reached! Thank you all 🎉',
    '還沒開始存，等第一筆入帳～': 'Nothing saved yet, waiting for the first deposit~',
    '還差 {m}': '{m} to go',
    '委託狀態': 'Commission status',
    '目前開放項目': 'Types open now',
    '查看排單表': 'View queue',
    '看委託項目': 'See commission types',
    '委託須知': 'Commission terms',
    '下單即表示同意以下規範（點開閱讀）': 'Commissioning me means you agree to the terms below (click to read)',
    '委託項目': 'Commission types',
    '必讀': 'Must read',
    '委託前必讀：委託須知': 'Read first: Commission terms',
    '委託前請先讀完，下單即表示同意以下規範': 'Please read before commissioning. Placing an order means you agree to these terms',
    '點開閱讀': 'Click to read',
    '最後更新 {d}': 'Last updated {d}',
    '瀏覽次數 {n}': '{n} views',
    '售後服務': 'Aftercare',
    '授權與使用範圍': 'License & usage',
    '（可左右捲動）': ' (scrollable)',
    '項目': 'Item',
    '可': 'Allowed',
    '不可': 'Not allowed',
    '開放中': 'Open',
    '已關閉': 'Closed',
    '價格': 'Price',
    '交稿時間': 'Turnaround',
    '請私訊詢問': 'Ask via DM',
    '放大範例圖：{name}': 'View samples: {name}',
    '，共 {n} 張': ', {n} images',
    '{name} 範例圖': '{name} sample',
    '共 {n} 張': '{n} images',
    '{name} 範例 {k}': '{name} sample {k}',
    '{name} 範例': '{name} sample',
    '委託項目整理中，歡迎先透過社群聯繫。': 'Commission types coming soon. Feel free to reach out on social media.',
  };
  /* 語言：網址加 ?lang=en 或 ?lang=zh 可直接指定；切換過會記住；沒選過時依瀏覽器語言 */
  const LANG = (() => {
    let q = null;
    try { q = new URLSearchParams(location.search).get('lang'); } catch (e) { /* 舊瀏覽器 */ }
    if (q === 'en' || q === 'zh') { try { localStorage.setItem('lang', q); } catch (e) { /* 無痕模式 */ } return q; }
    try { const s = localStorage.getItem('lang'); if (s === 'en' || s === 'zh') return s; } catch (e) { /* 無痕模式 */ }
    return /^zh/i.test(navigator.language || '') ? 'zh' : 'en';
  })();
  const isEn = LANG === 'en';
  document.documentElement.lang = isEn ? 'en' : 'zh-Hant-TW';
  /* T('中文', {變數})：英文模式查對照表，查不到就顯示原文 */
  const T = (s, vars) => {
    let out = isEn && Object.prototype.hasOwnProperty.call(DICT, s) ? DICT[s] : s;
    if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    return out;
  };
  /* 內容：英文模式下，有填 xxx_en 的欄位就用它取代 xxx（沒填就維持中文） */
  const filled = (v) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length);
  const localize = (d) => {
    if (Array.isArray(d)) return d.map(localize);
    if (!d || typeof d !== 'object') return d;
    const o = {};
    Object.keys(d).forEach((k) => { o[k] = localize(d[k]); });
    Object.keys(d).forEach((k) => { if (k.endsWith('_en') && filled(d[k])) o[k.slice(0, -3)] = o[k]; });
    return o;
  };

  const loadJSON = (path) =>
    fetch(path, { cache: 'no-cache' }).then((r) => {
      if (!r.ok) throw new Error(`${path} (${r.status})`);
      return r.json();
    }).then((d) => (isEn ? localize(d) : d));

  const errorHTML = (path) => (isEn
    ? `Couldn't load <code>${esc(path)}</code>. If you opened the page by double-clicking the file, the browser blocks data loading. Deploy to GitHub Pages or follow “Local preview” in the README.`
    : `讀不到 <code>${esc(path)}</code>。如果你是直接雙擊開啟網頁，瀏覽器會擋下資料讀取——請部署到 GitHub Pages，或依 README 的「本機預覽」開啟。`);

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
            <button class="icon-btn" type="button" data-lb="close" aria-label="${T('關閉')}">${icons.close}</button>
          </div>
          <h2 class="lightbox__title" id="lb-title"></h2>
          <p class="lightbox__meta"></p>
          <div class="lightbox__variants" role="group" aria-label="${T('切換差分')}" hidden></div>
          <p class="lightbox__desc"></p>
          <div class="lightbox__nav">
            <button class="btn btn--ghost" type="button" data-lb="prev">${icons.prev}${T('上一張')}</button>
            <button class="btn btn--ghost" type="button" data-lb="next">${T('下一張')}${icons.next}</button>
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
      img.alt = item.title || T('作品');
      els.title.textContent = item.title || T('未命名作品');
      els.meta.textContent = item.meta || '';
      els.meta.hidden = !item.meta;
      els.desc.textContent = item.text || '';
      els.desc.hidden = !item.text;
      /* 差分：同一件作品的多張版本，用按鈕切換 */
      const vars = (item.variants || []).filter(Boolean);
      els.variants.hidden = vars.length < 2;
      els.variants.innerHTML = vars.length < 2 ? '' : vars.map((v, k) =>
        `<button class="chip" type="button" data-variant="${k}" aria-pressed="${k === 0}">${k === 0 ? T('原圖') : T('差分 {k}', { k })}</button>`).join('');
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
      img.alt = `${item.title || T('作品')}${k ? ` (${T('差分 {k}', { k })})` : ''}`;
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
    if (isEn && site.nameEn) {
      site = { ...site, name: site.nameEn, nameEn: '' };
      document.querySelectorAll('[data-bind="nameEn"]').forEach((el) => { el.hidden = true; });
    }
    document.querySelectorAll('[data-bind]').forEach((el) => {
      const value = site[el.dataset.bind];
      if (value) el.textContent = value;
    });
    document.querySelectorAll('[data-bind-src]').forEach((el) => {
      const value = site[el.dataset.bindSrc];
      if (value) el.src = src(value);
    });
    const page = T(document.body.dataset.pageTitle || '');
    if (site.name) {
      const who = site.nameEn ? `${site.name} ${site.nameEn}` : site.name;
      document.title = page ? `${who}${isEn ? ' | ' : '｜'}${page}` : who;
    }

    const list = document.getElementById('social-list');
    if (!list) return;
    const socials = asList(site.socials).filter((s) => s && s.url);
    list.innerHTML = socials.length
      ? socials.map((s) => `
        <li>
          <a class="social" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">
            <span class="social__text">
              <span class="social__name">${esc(s.platform || T('連結'))}</span>
              ${s.handle ? `<span class="social__handle od-truncate">${esc(s.handle)}</span>` : ''}
            </span>
            <span class="social__arrow">${icons.arrowOut}</span>
            <span class="visually-hidden">${T('（在新分頁開啟）')}</span>
          </a>
        </li>`).join('')
      : `<li class="state">${T('社群連結整理中。')}</li>`;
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

  /* ── 英文模式：把 HTML 裡寫死的中文換成英文 ── */
  function translateStatic() {
    if (!isEn) return;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement && n.parentElement.closest('script, style, svg text') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      const t = n.nodeValue.trim();
      if (t && DICT[t] !== undefined) n.nodeValue = n.nodeValue.replace(t, DICT[t]);
    });
    document.querySelectorAll('[aria-label], [alt], [title]').forEach((el) => {
      ['aria-label', 'alt', 'title'].forEach((a) => {
        const v = el.getAttribute(a);
        if (v && DICT[v] !== undefined) el.setAttribute(a, DICT[v]);
      });
    });
    const desc = document.querySelector('meta[name="description"]');
    if (desc && DICT[desc.content] !== undefined) desc.content = DICT[desc.content];
  }

  /* ── 頁首的「中／EN」切換鈕 ── */
  function addLangToggle() {
    const nav = document.querySelector('.site-nav__list');
    if (!nav) return;
    const li = document.createElement('li');
    li.className = 'lang-item';
    li.innerHTML = `<button class="lang-toggle" type="button" lang="${isEn ? 'zh-Hant-TW' : 'en'}" aria-label="${isEn ? '切換成中文' : 'Switch to English'}"><span class="marker">${isEn ? '中文' : 'EN'}</span></button>`;
    li.querySelector('button').addEventListener('click', () => {
      const next = isEn ? 'zh' : 'en';
      try { localStorage.setItem('lang', next); } catch (e) { /* 無痕模式 */ }
      const url = new URL(location.href);
      url.searchParams.set('lang', next);
      location.href = url.toString();
    });
    nav.appendChild(li);
  }
  /* ── 頁尾小字：最後更新日期、瀏覽次數 ── */
  function addSiteMeta() {
    const bottom = document.querySelector('.site-footer__bottom');
    if (!bottom) return;
    const meta = document.createElement('p');
    meta.className = 'site-meta';
    meta.innerHTML = '<span class="site-meta__updated" hidden></span><span class="site-meta__views" hidden></span>';
    const first = bottom.firstElementChild;
    if (first) first.after(meta); else bottom.appendChild(meta);
    const updated = meta.querySelector('.site-meta__updated');
    const views = meta.querySelector('.site-meta__views');

    // 最後更新：GitHub Pages 每次部署都會更新檔案的 Last-Modified
    fetch('content/site.json', { method: 'HEAD', cache: 'no-cache' }).then((r) => {
      const lm = r.headers.get('Last-Modified');
      const d = lm ? new Date(lm) : null;
      if (!d || isNaN(d)) return;
      const text = isEn
        ? d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
        : `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
      updated.textContent = T('最後更新 {d}', { d: text });
      updated.hidden = false;
    }).catch(() => {});

    // 瀏覽次數（CountAPI，免註冊）：每個瀏覽器分頁階段只算一次；本機預覽不計數
    const COUNTER = 'https://countapi.mileshilliard.com/api/v1';
    const KEY = 'nickel1102-portfolio-visits';
    let counted = false;
    try { counted = sessionStorage.getItem('counted') === '1'; } catch (e) { /* 無痕模式 */ }
    const live = /\.github\.io$/.test(location.hostname);
    fetch(`${COUNTER}/${live && !counted ? 'hit' : 'get'}/${KEY}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => {
      const n = Number(d && d.value);
      if (!Number.isFinite(n)) return;
      if (live) { try { sessionStorage.setItem('counted', '1'); } catch (e) { /* 無痕模式 */ } }
      views.textContent = T('瀏覽次數 {n}', { n: n.toLocaleString('en-US') });
      views.hidden = false;
    }).catch(() => {});
  }

  translateStatic();
  addLangToggle();
  addSiteMeta();

  return { esc, asList, src, loadJSON, errorHTML, icons, lightbox, site, T, isEn, lang: LANG };
})();
