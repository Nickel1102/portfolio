/* =============================================================
   委託：讀取 content/commission-page.json 與 content/commissions.json
   ============================================================= */
(() => {
  'use strict';
  const { esc, asList, src, loadJSON, errorHTML, icons, lightbox } = window.Site;
  const $ = (id) => document.getElementById(id);
  const clean = (list) => asList(list).filter((x) => x !== null && x !== undefined && x !== '');
  const liList = (items) => items.map((t) => `<li><span>${esc(t)}</span></li>`).join('');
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
      queue.innerHTML = `${esc(p.queueLabel || '查看排單表')}<span class="visually-hidden">（在新分頁開啟）</span>`;
      queue.hidden = false;
    }

    const accept = $('shop-accept');
    accept.textContent = p.acceptNote || '';
    accept.hidden = !p.acceptNote;

    const rules = clean(p.rules);
    $('shop-rules').innerHTML = liList(rules);
    $('rules').hidden = !rules.length;

    const other = $('shop-other');
    if (p.otherNote) {
      other.innerHTML = `${icons.info}<span>${esc(p.otherNote)}</span>`;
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
        <button class="commission__media" type="button" data-index="${idx}" aria-label="放大範例圖：${esc(it.name)}${n > 1 ? `，共 ${n} 張` : ''}">
          <img src="${esc(src(it.photos[0]))}" alt="${esc(it.name)} 範例圖" loading="lazy" decoding="async">
          ${n > 1 ? `<span class="commission__count od-nowrap" aria-hidden="true">共 ${n} 張</span>` : ''}
        </button>` : ''}
        <div class="commission__body">
          <div class="commission__head">
            <h3 class="commission__name" id="c-${idx}">${esc(it.name)}</h3>
            <p class="status ${it.open ? 'status--open' : 'status--closed'}">${it.open ? icons.open + '開放中' : icons.closed + '已關閉'}</p>
          </div>
          <dl class="commission__facts">
            <div class="fact"><dt>價格</dt><dd>${esc(it.price || '請私訊詢問')}</dd></div>
            <div class="fact"><dt>交稿時間</dt><dd>${esc(it.delivery || '請私訊詢問')}</dd></div>
          </dl>
          ${it.description ? `<p class="commission__desc">${esc(it.description)}</p>` : ''}
          ${rules.length ? `<ul class="bullets">${rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
        </div>
      </article>`;
    }).join('');
    list.setAttribute('aria-busy', 'false');

    state.hidden = items.length > 0;
    if (!items.length) state.textContent = '委託項目整理中，歡迎先透過社群聯繫。';
  }).catch(() => {
    list.innerHTML = '';
    list.setAttribute('aria-busy', 'false');
    state.hidden = false;
    state.classList.add('state--error');
    state.innerHTML = errorHTML('content/commissions.json');
  });

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-index]');
    if (!btn) return;
    // 只翻這個委託項目自己的範例圖
    const it = items[Number(btn.dataset.index)];
    if (!it || !it.photos.length) return;
    const n = it.photos.length;
    const gallery = it.photos.map((im, k) => ({
      image: im,
      title: `${it.name} 範例${n > 1 ? ` ${k + 1}` : ''}`,
      meta: `${it.open ? '開放中' : '已關閉'}${it.price ? ` · ${it.price}` : ''}`,
      text: k === 0 ? it.description : '',
    }));
    lightbox.open(gallery, 0, btn);
  });
})();
