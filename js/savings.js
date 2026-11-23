/* =============================================================
   存錢筒：讀取 content/savings.json
   目標金額、每一筆存入紀錄都在後台「存錢筒」編輯
   ============================================================= */
(() => {
  'use strict';
  const { esc, loadJSON, errorHTML, T, isEn } = window.Site;
  const $ = (id) => document.getElementById(id);
  const root = $('piggy');
  if (!root) return;

  const money = (n) => `NT$ ${Math.round(n).toLocaleString('en-US')}`;

  loadJSON('content/savings.json').then((d) => {
    const goal = Math.max(Number(d.goal) || 0, 0);
    const entries = (Array.isArray(d.entries) ? d.entries : [])
      .map((e, i) => ({ ...e, amount: Number(e && e.amount) || 0, i }))
      .filter((e) => e.amount !== 0)
      // 日期新的在前；同一天後加的在前
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || b.i - a.i);

    const saved = entries.reduce((sum, e) => sum + e.amount, 0);
    const ratio = goal > 0 ? Math.min(Math.max(saved / goal, 0), 1) : 0;
    const pct = goal > 0 && saved >= goal ? 100 : Math.floor(ratio * 100);
    const left = Math.max(goal - saved, 0);

    $("piggy-name").textContent = d.title || T('存錢筒');
    $('piggy-saved').textContent = money(saved);
    $('piggy-goal').textContent = goal > 0 ? `/ ${money(goal)}` : '';
    $('piggy-pct').textContent = `${pct}%`;
    $('piggy-bar').style.setProperty('--p', ratio);
    $('piggy-bar').setAttribute('aria-valuenow', String(pct));
    $('piggy-meta').textContent = goal <= 0 ? ''
      : saved >= goal ? T('目標達成！謝謝大家 🎉')
      : saved <= 0 ? T('還沒開始存，等第一筆入帳～')
      : T('還差 {m}', { m: money(left) });
    $('piggy-note').textContent = d.note || '';
    $('piggy-note').hidden = !d.note;
    $('piggy-art').setAttribute('aria-label', isEn
      ? `Savings jar: ${money(saved)} saved${goal > 0 ? ` of ${money(goal)}, ${pct}% done` : ''}`
      : `存錢筒，已存 ${money(saved)}${goal > 0 ? `，目標 ${money(goal)}，完成 ${pct}%` : ''}`);

    const fold = $('piggy-log');
    fold.hidden = !entries.length;
    const row = (e) => `
      <li class="piggy-log__row">
        <span class="piggy-log__date">${esc(e.date || '')}</span>
        <span class="piggy-log__note od-clamp-2">${esc(e.note || '')}</span>
        <span class="piggy-log__amt${e.amount < 0 ? ' is-out' : ''}">${e.amount > 0 ? '+' : '−'}${Math.abs(e.amount).toLocaleString('en-US')}</span>
      </li>`;
    $('piggy-log-list').innerHTML = entries.map(row).join('');
    $('piggy-log-count').textContent = T('存入紀錄 ({n})', { n: entries.length });

    root.setAttribute('aria-busy', 'false');
    // 下一個畫面才設定水位，才有注水動畫
    requestAnimationFrame(() => requestAnimationFrame(() => root.style.setProperty('--p', ratio)));
  }).catch(() => {
    root.setAttribute('aria-busy', 'false');
    root.innerHTML = `<p class="state state--error">${errorHTML('content/savings.json')}</p>`;
  });
})();
