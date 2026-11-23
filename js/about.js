/* =============================================================
   關於我：讀取 content/about.json
   ============================================================= */
(() => {
  'use strict';
  const { esc, asList, src, loadJSON, errorHTML, icons, lightbox, T } = window.Site;
  const $ = (id) => document.getElementById(id);
  const PATH = 'content/about.json';

  /* 空的區塊整個藏起來，不留空標題 */
  const hideIfEmpty = (el, items) => { el.hidden = !items.length; };
  const bullets = (items, hollow) =>
    `<ul class="bullets${hollow ? ' bullets--hollow' : ''}">${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
  const clean = (list) => asList(list).filter((x) => x !== null && x !== undefined && x !== '');
  const imgOf = (x) => (typeof x === 'string' ? x : x && (x.image || x.src)) || '';

  /* =============================================================
     我的角色：分頁＋輪播
     ============================================================= */
  function initCharacters(list) {
    const tabs = $('char-tabs');
    const panel = $('char-panel');
    const chars = clean(list)
      .map((c) => ({ ...c, images: clean(c.images).map(imgOf).filter(Boolean) }))
      .filter((c) => c.type || c.name);
    hideIfEmpty($('characters'), chars);
    if (!chars.length) return;

    let active = 0;
    let resizeCtl = new AbortController();
    tabs.innerHTML = chars.map((c, i) => `
      <button class="tab" type="button" role="tab" id="char-tab-${i}" data-i="${i}" aria-controls="char-panel">
        <span class="tab__label">${esc(c.type || c.name)}</span>
        ${c.type && c.name ? `<span class="tab__count od-truncate">${esc(c.name)}</span>` : ''}
      </button>`).join('');
    tabs.hidden = chars.length < 2;

    function render(i, focus) {
      active = i;
      const c = chars[i];
      tabs.querySelectorAll('[role="tab"]').forEach((t) => {
        const on = Number(t.dataset.i) === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      panel.setAttribute('aria-labelledby', `char-tab-${i}`);
      const n = c.images.length;
      const label = esc(c.name || c.type);

      panel.innerHTML = `
        <div class="char">
          ${n ? `
          <div class="carousel" aria-roledescription="${T('輪播')}" aria-label="${T('{label} 設定圖', { label })}">
            <div class="char__stage">
              <div class="carousel__track" tabindex="0" aria-label="${T('{label} 設定圖，可用左右方向鍵切換', { label })}">
                ${c.images.map((im, k) => `
                <div class="carousel__slide" role="group" aria-roledescription="${T('投影片')}" aria-label="${T('第 {k} 張，共 {n} 張', { k: k + 1, n })}">
                  <button class="carousel__img" type="button" data-k="${k}" aria-label="${T('放大檢視：{label} 第 {k} 張', { label, k: k + 1 })}">
                    <img src="${esc(src(im))}" alt="${T('{label} 設定圖 {k}', { label, k: k + 1 })}" loading="${k ? 'lazy' : 'eager'}" decoding="async">
                  </button>
                </div>`).join('')}
              </div>
            </div>
            ${n > 1 ? `
            <div class="carousel__controls">
              <button class="icon-btn" type="button" data-dir="-1" aria-label="${T('上一張')}">${icons.prev}</button>
              <div class="carousel__dots">
                ${c.images.map((_, k) => `<button class="carousel__dot" type="button" data-go="${k}" aria-label="${T('第 {k} 張', { k: k + 1 })}"${k ? '' : ' aria-current="true"'}></button>`).join('')}
              </div>
              <span class="carousel__count" aria-live="polite">1 / ${n}</span>
              <button class="icon-btn" type="button" data-dir="1" aria-label="${T('下一張')}">${icons.next}</button>
            </div>` : ''}
          </div>` : `<p class="state">${T('這個角色的設定圖還在準備中。')}</p>`}
          <div class="char__info">
            ${c.type ? `<span class="folio">${esc(c.type)}</span>` : ''}
            <h3 class="char__name">${esc(c.name || c.type)}</h3>
            ${c.description ? `<p class="char__desc">${esc(c.description)}</p>` : ''}
          </div>
        </div>`;
      panel.setAttribute('aria-busy', 'false');
      if (n) bindCarousel(panel, c);
    }

    function bindCarousel(root, c) {
      const track = root.querySelector('.carousel__track');
      const dots = [...root.querySelectorAll('.carousel__dot')];
      const count = root.querySelector('.carousel__count');
      const prev = root.querySelector('[data-dir="-1"]');
      const next = root.querySelector('[data-dir="1"]');
      const n = c.images.length;
      let index = 0;

      const go = (k) => {
        index = Math.max(0, Math.min(n - 1, k));
        track.scrollTo({ left: index * track.clientWidth });
      };
      const sync = () => {
        const k = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
        index = Math.max(0, Math.min(n - 1, k));
        dots.forEach((d, j) => (j === index ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
        if (count) count.textContent = `${index + 1} / ${n}`;
        if (prev) prev.disabled = index === 0;
        if (next) next.disabled = index === n - 1;
      };

      let raf = 0;
      track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); });
      track.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
      });
      root.addEventListener('click', (e) => {
        const dir = e.target.closest('[data-dir]');
        if (dir) return go(index + Number(dir.dataset.dir));
        const dot = e.target.closest('[data-go]');
        if (dot) return go(Number(dot.dataset.go));
        const img = e.target.closest('[data-k]');
        if (img) {
          const items = c.images.map((im, k) => ({
            image: im,
            title: c.name || c.type,
            meta: `${c.type ? `${c.type} · ` : ''}${T('設定圖 {k} / {n}', { k: k + 1, n })}`,
            text: k === 0 ? c.description : '',
          }));
          lightbox.open(items, Number(img.dataset.k), img);
        }
      });
      resizeCtl.abort();
      resizeCtl = new AbortController();
      window.addEventListener('resize', () => go(index), { signal: resizeCtl.signal });
      sync();
    }

    tabs.addEventListener('click', (e) => {
      const t = e.target.closest('[role="tab"]');
      if (t) render(Number(t.dataset.i));
    });
    tabs.addEventListener('keydown', (e) => {
      let i = active;
      if (e.key === 'ArrowRight') i = (i + 1) % chars.length;
      else if (e.key === 'ArrowLeft') i = (i - 1 + chars.length) % chars.length;
      else if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = chars.length - 1;
      else return;
      e.preventDefault();
      render(i, true);
    });
    render(0);
  }

  /* =============================================================
     其餘區塊
     ============================================================= */
  function render(a) {
    const nick = $('about-nick');
    nick.textContent = a.nickname || '';
    nick.hidden = !a.nickname;

    const tags = clean(a.tags);
    $('about-tags').innerHTML = tags.map((t) => `<li class="tag">#${esc(t)}</li>`).join('');
    hideIfEmpty($('about-tags'), tags);

    const links = clean(a.links).filter((l) => l.url);
    $('about-links').innerHTML = links.map((l) => `
      <li><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">
        <span class="marker">${esc(l.label || l.url)}</span>${icons.arrowOut}
        <span class="visually-hidden">${T('（在新分頁開啟）')}</span>
      </a></li>`).join('');
    hideIfEmpty($('about-links-wrap'), links);

    const highlights = clean(a.highlights);
    $('about-highlights').innerHTML = highlights.map((t) => `<li>${esc(t)}</li>`).join('');
    hideIfEmpty($('about-highlights-wrap'), highlights);

    const quote = $('about-quote');
    quote.textContent = a.quote || '';
    quote.hidden = !a.quote;

    $('about-intro').textContent = a.intro || '';

    const facts = clean(a.facts).filter((f) => f.label);
    $('about-facts').innerHTML = facts.map((f) => `
      <div class="fact"><dt>${esc(f.label)}</dt><dd>${esc(f.value || '—')}</dd></div>`).join('');
    hideIfEmpty($('about-facts').closest('section'), facts);

    const groups = clean(a.groups).filter((g) => g.title);
    $('about-groups').innerHTML = groups.map((g) => `
      <section class="group">
        <h3>${esc(g.title)}</h3>
        ${bullets(clean(g.items))}
      </section>`).join('');
    hideIfEmpty($('about-groups'), groups);

    initCharacters(a.characters);

    /* 坑單與音樂 */
    /* 有坑的作品：每個分類一個下拉選單 */
    const isLight = (x) => x && (x.light === true || x.light === 'true');
    const groupsOfWorks = clean(a.works)
      .map((g) => ({ category: g.category || T('其他'), items: clean(g.items).map((x) => (typeof x === 'string' ? { name: x } : x)).filter((x) => x.name) }))
      .filter((g) => g.items.length);
    const fandoms = groupsOfWorks.flatMap((g) => g.items);
    $('fandom-list').innerHTML = groupsOfWorks.map((g) => `
      <details class="fold works-fold">
        <summary>
          <span class="works-fold__title"><span class="marker">${esc(g.category)}</span></span>
          <span class="works-fold__count">${T('{n} 部', { n: g.items.length })}</span>
          ${icons.plus}
        </summary>
        <div class="fold__body works-fold__body">
          <ul class="fandom-list">${g.items.map((f) => `<li class="tag${isLight(f) ? ' tag--light' : ''}"><span>${esc(f.name)}</span>${isLight(f) ? `<small class="tag__note">${T('淺坑')}</small>` : ''}</li>`).join('')}</ul>
        </div>
      </details>`).join('');
    const fNote = $('fandom-note');
    fNote.textContent = a.worksNote || '';
    fNote.hidden = !a.worksNote;
    hideIfEmpty($('fandoms-wrap'), fandoms);

    const music = clean(a.music);
    $('music-list').innerHTML = music.map((m) => `<li><span>${esc(m)}</span></li>`).join('');
    const mNote = $('music-note');
    mNote.textContent = a.musicNote || '';
    mNote.hidden = !a.musicNote;
    hideIfEmpty($('music-wrap'), music);
    $('likes').hidden = !fandoms.length && !music.length;

    const interests = clean(a.interests).filter((i) => i.title);
    $('about-interests').innerHTML = interests.map((i) => `
      <details class="fold">
        <summary><span class="marker">${esc(i.title)}</span>${icons.plus}</summary>
        <div class="fold__body">${esc(i.body || '')}</div>
      </details>`).join('');
    hideIfEmpty($('interests'), interests);

    const guide = clean(a.guide).filter((g) => g.q);
    $('about-guide').innerHTML = guide.map((g) => `
      <div class="qa__item">
        <p class="qa__q">${esc(g.q)}</p>
        <p class="qa__a">${esc(g.a || '')}</p>
      </div>`).join('');
    hideIfEmpty($('guide'), guide);

    const dislikes = clean(a.dislikes).filter((d) => d.title);
    $('about-dislikes').innerHTML = dislikes.map((d) => `
      <section class="dislike-card">
        <h3>${esc(d.title)}</h3>
        ${bullets(clean(d.items), true)}
      </section>`).join('');
    hideIfEmpty($('dislikes'), dislikes);

    $('about-main').setAttribute('aria-busy', 'false');
  }

  loadJSON(PATH).then(render).catch(() => {
    $('about-quote').hidden = true;
    const intro = $('about-intro');
    intro.className = 'state state--error';
    intro.innerHTML = errorHTML(PATH);
    $('about-main').setAttribute('aria-busy', 'false');
    ['characters', 'likes', 'interests', 'guide', 'dislikes'].forEach((id) => { $(id).hidden = true; });
  });

  /* 名字載入後補上頭像的替代文字 */
  window.Site.site.then((s) => {
    const avatar = document.querySelector('[data-bind-src="avatar"]');
    if (avatar && s.name) avatar.alt = T('{name} 的頭像', { name: window.Site.isEn && s.nameEn ? s.nameEn : s.name });
  }).catch(() => {});
})();
