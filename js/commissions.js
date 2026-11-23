/* =============================================================
   委託：讀取 content/commission-page.json 與 content/commissions.json
   ============================================================= */
(() => {
  'use strict';
  const { esc, asList, src, loadJSON, errorHTML, icons, lightbox, T } = window.Site;
  const $ = (id) => document.getElementById(id);
  const clean = (list) => asList(list).filter((x) => x !== null && x !== undefined && x !== '');
  /* 文字裡用 ((…)) 包起來的部分顯示成小字註記 */
  const fmt = (t) => esc(t).replace(/\(\((.+?)\)\)/g, '<small class="note-small">$1</small>');
  const liList = (items) => items.map((t) => `<li><span>${fmt(t)}</span></li>`).join('');
  const cell = (v) => {
    const t = String(v ?? '');
    if (t.startsWith('✓')) return `<span class="lic-mark lic-mark--yes" aria-label="${T('可')}">✓</span>${fmt(t.slice(1))}`;
    if (t.startsWith('✗')) return `<span class="lic-mark lic-mark--no" aria-label="${T('不可')}">✗</span>${fmt(t.slice(1))}`;
    return fmt(t);
  };
  const imgOf = (x) => (typeof x === 'string' ? x : x && (x.image || x.src)) || '';
  /* 封面（image）＋更多範例圖（images），去掉重複與空值 */
  const photosOf = (it) => [...new Set([it.image, ...clean(it.images).map(imgOf)].filter(Boolean))];

  /* ── 頁面文字 ── */
  loadJSON('content/commission-page.json').then((p) => {
    $('shop-greeting').textContent = p.greeting || '';

    const contact = $('shop-contact');
    if (p.contact) {
      contact.innerHTML = `${icons.info}<span>${esc(p.contact)}</span>`;
      contact.hidden = false;
    }

    const queue = $('shop-queue');
    if (p.queueUrl) {
      queue.href = p.queueUrl;
      queue.innerHTML = `${esc(p.queueLabel || T('查看排單表'))}<span class="visually-hidden">${T('（在新分頁開啟）')}</span>`;
      queue.hidden = false;
    }

    const accept = $('shop-accept');
    accept.textContent = p.acceptNote || '';
    accept.hidden = !p.acceptNote;

    const rules = clean(p.rules);
    $('shop-rules').innerHTML = liList(rules);
    $('rules').hidden = !rules.length;

    /* 分組須知（付款、設計、公開規則…） */
    const groups = clean(p.policies).filter((g) => g && (g.title || clean(g.items).length));
    $('shop-policies').innerHTML = groups.map((g) => `
      <div class="policy">
        ${g.title ? `<h3 class="policy__title">${fmt(g.title)}</h3>` : ''}
        <ul class="bullets">${clean(g.items).map((t) => `<li>${fmt(t)}</li>`).join('')}</ul>
      </div>`).join('');

    /* 授權表 */
    const lic = p.license;
    const cols = lic ? clean(lic.columns) : [];
    const rows = lic ? clean(lic.rows).filter((r) => r && r.label) : [];
    if (cols.length && rows.length) {
      const notes = clean(lic.notes);
      $('shop-license').innerHTML = `
        <div class="policy">
          ${lic.title ? `<h3 class="policy__title">${fmt(lic.title)}</h3>` : ''}
          <div class="license-wrap" tabindex="0" role="region" aria-label="${esc(lic.title || T('授權與使用範圍'))}${T('（可左右捲動）')}">
            <table class="license">
              <thead><tr><th scope="col"><span class="visually-hidden">${T('項目')}</span></th>${cols.map((c) => `<th scope="col">${fmt(c)}</th>`).join('')}</tr></thead>
              <tbody>${rows.map((r) => `<tr><th scope="row">${fmt(r.label)}</th>${cols.map((_, k) => `<td>${cell(clean(r.values)[k])}</td>`).join('')}</tr>`).join('')}</tbody>
            </table>
          </div>
          ${notes.length ? `<ul class="bullets license-notes">${notes.map((t) => `<li>${fmt(t)}</li>`).join('')}</ul>` : ''}
        </div>`;
    }

    const other = $('shop-other');
    if (p.otherNote) {
      other.innerHTML = `${icons.info}<span>${fmt(p.otherNote)}</span>`;
      other.hidden = false;
    }

    const after = clean(p.aftercare);
    $('shop-aftercare').innerHTML = liList(after);
    $('aftercare').hidden = !after.length;
  }).catch(() => {
    const g = $('shop-greeting');
    g.className = 'state state--error';
    g.innerHTML = errorHTML('content/commission-page.json');
  });

  /* ── 委託項目 ── */
  const list = $('commission-list');
  const state = $('commission-state');
  let items = [];

  loadJSON('content/commissions.json').then((data) => {
    // 開放中的排前面，其餘維持後台順序
    items = asList(data).filter((it) => it && it.name)
      .map((it, i) => ({ ...it, open: it.open === true || it.open === 'true', photos: photosOf(it), i }))
      .sort((a, b) => (b.open - a.open) || (a.i - b.i));
    const openCount = items.filter((it) => it.open).length;
    $('commission-tally').textContent = `${openCount} / ${items.length}`;

    list.innerHTML = items.map((it, idx) => {
      const rules = clean(it.rules);
      const n = it.photos.length;
      return `
      <article class="commission ${it.open ? 'is-open' : 'is-closed'}${n ? '' : ' commission--no-media'}" aria-labelledby="c-${idx}">
        ${n ? `
        <button class="commission__media" type="button" data-index="${idx}" aria-label="${esc(T('放大範例圖：{name}', { name: it.name }))}${n > 1 ? T('，共 {n} 張', { n }) : ''}">
          <img src="${esc(src(it.photos[0]))}" alt="${esc(T('{name} 範例圖', { name: it.name }))}" loading="lazy" decoding="async">
          ${n > 1 ? `<span class="commission__count od-nowrap" aria-hidden="true">${T('共 {n} 張', { n })}</span>` : ''}
        </button>` : ''}
        <div class="commission__body">
          <div class="commission__head">
            <h3 class="commission__name" id="c-${idx}">${esc(it.name)}</h3>
            <p class="status ${it.open ? 'status--open' : 'status--closed'}">${it.open ? icons.open + T('開放中') : icons.closed + T('已關閉')}</p>
          </div>
          <dl class="commission__facts">
            <div class="fact"><dt>${T('價格')}</dt><dd>${esc(it.price || T('請私訊詢問'))}</dd></div>
            <div class="fact"><dt>${T('交稿時間')}</dt><dd>${esc(it.delivery || T('請私訊詢問'))}</dd></div>
          </dl>
          ${it.description ? `<p class="commission__desc">${fmt(it.description)}</p>` : ''}
          ${rules.length ? `<ul class="bullets">${rules.map((r) => `<li>${fmt(r)}</li>`).join('')}</ul>` : ''}
        </div>
      </article>`;
    }).join('');
    list.setAttribute('aria-busy', 'false');

    state.hidden = items.length > 0;
    if (!items.length) state.textContent = T('委託項目整理中，歡迎先透過社群聯繫。');
  }).catch(() => {
    list.innerHTML = '';
    list.setAttribute('aria-busy', 'false');
    state.hidden = false;
    state.classList.add('state--error');
    state.innerHTML = errorHTML('content/commissions.json');
  });

  /* 「委託前必讀」按鈕和 #rules 網址：捲到委託須知並自動展開 */
  const rulesFold = $('rules-fold');
  const openRules = () => { if (rulesFold) rulesFold.open = true; };
  document.querySelectorAll('[data-open-rules]').forEach((a) => a.addEventListener('click', openRules));
  if (location.hash === '#rules') openRules();

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-index]');
    if (!btn) return;
    // 只翻這個委託項目自己的範例圖
    const it = items[Number(btn.dataset.index)];
    if (!it || !it.photos.length) return;
    const n = it.photos.length;
    const gallery = it.photos.map((im, k) => ({
      image: im,
      title: n > 1 ? T('{name} 範例 {k}', { name: it.name, k: k + 1 }) : T('{name} 範例', { name: it.name }),
      meta: `${it.open ? T('開放中') : T('已關閉')}${it.price ? ` · ${it.price}` : ''}`,
      text: k === 0 ? it.description : '',
    }));
    lightbox.open(gallery, 0, btn);
  });
})();
