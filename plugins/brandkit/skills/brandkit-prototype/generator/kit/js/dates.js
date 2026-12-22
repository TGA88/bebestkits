/* Brandkit dates: date picker and date range picker. Values are ISO (YYYY-MM-DD) in hidden
   inputs, so a form posts what a server expects; what the user sees follows the locale.

   <input class="ds-input" data-ds-date name="due" value="2026-12-07" min="2026-01-01" max="2027-12-31">
   <input class="ds-input" data-ds-date-range name="period" data-start="2026-12-01" data-end="2026-12-07">
        posts period_start / period_end (or data-start-name / data-end-name); data-ds-presets="false" hides presets
   Locale: <html lang="th"> (default) shows Buddhist-era years (07/12/2569, ธันวาคม 2569);
   lang="en" or data-ds-locale="en" shows 07/12/2026. Typing dd/mm/yyyy works in both.
   Events: "change" on the hidden input(s), "ds-change" on the visible input with detail {value} or {start, end}.
   form.reset() puts both pickers back to the value the page started with (no events, like any reset).
*/
(function () {
  'use strict';
  const ds = window.ds;
  const esc = ds._esc;
  const L = {
    th: { months: ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'],
      short: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
      dow: ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'], era: 543, ph: 'วว/ดด/ปปปป',
      today: 'วันนี้', clear: 'ล้าง', cancel: 'ยกเลิก', apply: 'ตกลง', pick: 'เลือกวันเริ่มต้น', pickEnd: 'เลือกวันสิ้นสุด', days: n => n + ' วัน', open: 'เปิดปฏิทิน',
      presets: ['วันนี้', 'เมื่อวาน', '7 วันที่ผ่านมา', '30 วันที่ผ่านมา', 'เดือนนี้', 'เดือนที่แล้ว', 'ไตรมาสนี้', 'ปีนี้'] },
    en: { months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      short: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      dow: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], era: 0, ph: 'dd/mm/yyyy',
      today: 'Today', clear: 'Clear', cancel: 'Cancel', apply: 'Apply', pick: 'Pick a start date', pickEnd: 'Pick an end date', days: n => n + (n === 1 ? ' day' : ' days'), open: 'Open calendar',
      presets: ['Today', 'Yesterday', 'Last 7 days', 'Last 30 days', 'This month', 'Last month', 'This quarter', 'This year'] },
  };
  const locale = el => L[(el.dataset.dsLocale || document.documentElement.lang || 'th').startsWith('th') ? 'th' : 'en'];

  // dates as local y/m/d, never through UTC
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d ? d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) : '';
  const parseISO = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const same = (a, b) => a && b && a.getTime() === b.getTime();
  const fmt = (d, loc) => d ? pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + (d.getFullYear() + loc.era) : '';
  const fmtLong = (d, loc) => d ? d.getDate() + ' ' + loc.short[d.getMonth()] + ' ' + (d.getFullYear() + loc.era) : '';
  function parseTyped(s, loc) {
    const m = /^\s*(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})\s*$/.exec(s || '');
    if (!m) return null;
    let y = +m[3];
    if (loc.era && y > 2400) y -= loc.era;
    const d = new Date(y, +m[2] - 1, +m[1]);
    return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 ? d : null;
  }

  // ---- one month grid (shared by both pickers)
  function monthHTML(view, loc, o) {
    const y = view.getFullYear(), m = view.getMonth();
    const first = new Date(y, m, 1), start = addDays(first, -first.getDay());
    let h = '<div class="ds-cal"><div class="ds-cal-head">' +
      (o.prev ? '<button type="button" class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" data-nav="-1" aria-label="‹">' + ds.icon('chevron-left') + '</button>' : '<span style="width:var(--control-sm)"></span>') +
      '<button type="button" class="ds-cal-title" data-view="months"' + (o.noZoom ? ' disabled' : '') + '>' + loc.months[m] + ' ' + (y + loc.era) + '</button>' +
      (o.next || o.nextSm ? '<button type="button" class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm' + (o.next ? '' : ' ds-cal-next-sm') + '" data-nav="1" aria-label="›">' + ds.icon('chevron-right') + '</button>' : '') +
      (o.next ? '' : '<span style="width:var(--control-sm)"' + (o.nextSm ? ' class="ds-hide-sm"' : '') + '></span>') +
      '</div><div class="ds-cal-grid" role="grid">' + loc.dow.map(d => '<span class="ds-cal-dow">' + d + '</span>').join('');
    for (let i = 0; i < 42; i++) {
      const d = addDays(start, i);
      if (i === 35 && d.getMonth() !== m && !o.hideOther) break;
      const cls = ['ds-cal-day'];
      const other = d.getMonth() !== m;
      // two months side by side: days outside the month are left blank, so a date never shows twice
      if (other && o.hideOther) { h += '<span class="ds-cal-day is-blank" aria-hidden="true"></span>'; continue; }
      if (other) cls.push('is-other');
      if (same(d, today())) cls.push('is-today');
      cls.push(...o.classes(d));
      const off = (o.min && d < o.min) || (o.max && d > o.max);
      h += '<button type="button" class="' + cls.join(' ') + '" data-date="' + iso(d) + '"' + (off ? ' disabled' : '') + ' tabindex="-1"><span>' + d.getDate() + '</span></button>';
    }
    return h + '</div></div>';
  }
  function cellsHTML(kind, view, loc, selected) {
    const y = view.getFullYear();
    let h = '<div class="ds-cal"><div class="ds-cal-head"><button type="button" class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" data-nav="' + (kind === 'months' ? -12 : -144) + '">' + ds.icon('chevron-left') +
      '</button><button type="button" class="ds-cal-title" data-view="' + (kind === 'months' ? 'years' : 'days') + '">' +
      (kind === 'months' ? y + loc.era : (y - 5 + loc.era) + ' – ' + (y + 6 + loc.era)) + '</button><button type="button" class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" data-nav="' + (kind === 'months' ? 12 : 144) + '">' +
      ds.icon('chevron-right') + '</button></div><div class="ds-cal-cells">';
    if (kind === 'months') loc.short.forEach((n, i) => { h += '<button type="button" class="ds-cal-cell' + (selected && selected.getFullYear() === y && selected.getMonth() === i ? ' is-selected' : '') + '" data-month="' + i + '">' + n + '</button>'; });
    else for (let k = y - 5; k <= y + 6; k++) h += '<button type="button" class="ds-cal-cell' + (selected && selected.getFullYear() === k ? ' is-selected' : '') + '" data-year="' + k + '">' + (k + loc.era) + '</button>';
    return h + '</div></div>';
  }

  function wrap(input) {
    const box = document.createElement('div');
    box.className = 'ds-date';
    input.parentNode.insertBefore(box, input);
    box.appendChild(input);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm ds-date-icon';
    btn.innerHTML = ds.icon('calendar');
    box.appendChild(btn);
    const panel = document.createElement('div');
    panel.className = 'ds-panel ds-date-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    box.appendChild(panel);
    return { box, btn, panel };
  }
  function hidden(name, value, after) {
    const h = document.createElement('input');
    h.type = 'hidden';
    if (name) h.name = name;
    h.value = value || '';
    after.after(h);
    return h;
  }

  // a form reset leaves a hidden input as it is: put the picker back to its first value ourselves
  function onReset(input, fn) {
    document.addEventListener('reset', e => { if (!e.defaultPrevented && input.form && e.target === input.form) fn(); });
  }

  // ======================= single date =======================
  function enhanceDate(input) {
    if (input.dataset.dsDone) return;
    input.dataset.dsDone = '1';
    const loc = locale(input);
    const min = parseISO(input.getAttribute('min')), max = parseISO(input.getAttribute('max'));
    const { box, btn, panel } = wrap(input);
    const store = hidden(input.name, input.value, input);
    input.removeAttribute('name');
    input.type = 'text';
    input.removeAttribute('min'); input.removeAttribute('max');
    input.autocomplete = 'off';
    input.placeholder = input.placeholder || loc.ph;
    btn.setAttribute('aria-label', loc.open);
    let value = parseISO(store.value), view = value || today(), mode = 'days';
    input.value = input.defaultValue = fmt(value, loc);
    const first = value;
    onReset(input, () => {
      if (!panel.hidden) close(false);
      value = first; store.value = iso(first);
      input.removeAttribute('aria-invalid');
    });

    function set(d, closeIt) {
      value = d;
      store.value = iso(d);
      input.value = fmt(d, loc);
      input.setAttribute('aria-invalid', 'false');
      store.dispatchEvent(new Event('change', { bubbles: true }));
      input.dispatchEvent(new CustomEvent('ds-change', { bubbles: true, detail: { value: store.value } }));
      if (closeIt) close(true);
    }
    function render() {
      const body = mode === 'days'
        ? monthHTML(view, loc, { prev: true, next: true, min, max, classes: d => (same(d, value) ? ['is-selected'] : []) })
        : cellsHTML(mode, view, loc, value);
      panel.innerHTML = '<div class="ds-date-main"><div class="ds-date-months">' + body + '</div><div class="ds-date-footer"><span></span>' +
        '<button type="button" class="ds-btn ds-btn-ghost ds-btn-sm" data-act="clear">' + loc.clear + '</button>' +
        '<button type="button" class="ds-btn ds-btn-sm" data-act="today">' + loc.today + '</button></div></div>';
      if (!panel.hidden) ds._place(panel, input, 'start');
    }
    function open() {
      if (!panel.hidden || input.disabled || input.readOnly) return;
      view = value || today(); mode = 'days';
      panel.hidden = false;
      render();
      ds._openFloat(panel, input, { onClose: () => { panel.hidden = true; } });
      const target = panel.querySelector('.is-selected, .is-today') || panel.querySelector('.ds-cal-day:not(:disabled)');
      if (target) target.tabIndex = 0;
    }
    function close(focus) { ds._closeFloat(panel); if (focus) input.focus(); }
    panel.addEventListener('mousedown', e => e.preventDefault());
    panel.addEventListener('click', e => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.date) set(parseISO(t.dataset.date), true);
      else if (t.dataset.nav) { view = new Date(view.getFullYear(), view.getMonth() + +t.dataset.nav, 1); render(); }
      else if (t.dataset.view) { mode = t.dataset.view; render(); }
      else if (t.dataset.month) { view = new Date(view.getFullYear(), +t.dataset.month, 1); mode = 'days'; render(); }
      else if (t.dataset.year) { view = new Date(+t.dataset.year, view.getMonth(), 1); mode = 'months'; render(); }
      else if (t.dataset.act === 'today') set(today(), true);
      else if (t.dataset.act === 'clear') set(null, true);
    });
    btn.addEventListener('click', () => (panel.hidden ? open() : close(true)));
    input.addEventListener('click', open);
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' && e.altKey || e.key === 'ArrowDown' && panel.hidden) { e.preventDefault(); open(); }
      else if (e.key === 'Escape') close(false);
      else if (e.key === 'Enter') { e.preventDefault(); commitTyped(); close(false); }
    });
    function commitTyped() {
      const txt = input.value.trim();
      if (!txt) { if (value) set(null); return; }
      const d = parseTyped(txt, loc);
      if (d && !(min && d < min) && !(max && d > max)) set(d);
      else input.setAttribute('aria-invalid', 'true');
    }
    input.addEventListener('blur', () => setTimeout(() => { if (panel.hidden || !box.contains(document.activeElement)) commitTyped(); }, 0));
    document.addEventListener('mousedown', e => { if (!panel.hidden && !box.contains(e.target)) close(false); });
  }

  // ======================= date range =======================
  function presetRange(i) {
    const t = today(), y = t.getFullYear(), m = t.getMonth();
    switch (i) {
      case 0: return [t, t];
      case 1: return [addDays(t, -1), addDays(t, -1)];
      case 2: return [addDays(t, -6), t];
      case 3: return [addDays(t, -29), t];
      case 4: return [new Date(y, m, 1), new Date(y, m + 1, 0)];
      case 5: return [new Date(y, m - 1, 1), new Date(y, m, 0)];
      case 6: { const q = Math.floor(m / 3) * 3; return [new Date(y, q, 1), new Date(y, q + 3, 0)]; }
      default: return [new Date(y, 0, 1), new Date(y, 11, 31)];
    }
  }
  function enhanceRange(input) {
    if (input.dataset.dsDone) return;
    input.dataset.dsDone = '1';
    const loc = locale(input);
    const min = parseISO(input.getAttribute('min')), max = parseISO(input.getAttribute('max'));
    const presets = input.dataset.dsPresets !== 'false';
    const { box, btn, panel } = wrap(input);
    const base = input.name || 'range';
    const hEnd = hidden(input.dataset.endName || base + '_end', input.dataset.end, input);
    const hStart = hidden(input.dataset.startName || base + '_start', input.dataset.start, input);
    input.removeAttribute('name');
    input.type = 'text';
    // not readOnly: a read-only field skips form validation, and the range can be required
    input.classList.add('ds-date-range-input');
    input.setAttribute('inputmode', 'none');
    input.autocomplete = 'off';
    input.addEventListener('beforeinput', e => e.preventDefault());
    input.placeholder = input.placeholder || loc.ph + ' – ' + loc.ph;
    btn.setAttribute('aria-label', loc.open);
    let start = parseISO(hStart.value), end = parseISO(hEnd.value);
    let dStart, dEnd, hover = null, view;
    const show = () => { input.value = start ? fmt(start, loc) + ' – ' + fmt(end || start, loc) : ''; };
    show();
    input.defaultValue = input.value;
    const first = [start, end];
    onReset(input, () => {
      if (!panel.hidden) close(false);
      [start, end] = first; hStart.value = iso(start); hEnd.value = iso(end);
      input.removeAttribute('aria-invalid');
    });

    function render() {
      const lo = dStart && (dEnd || hover) ? (dEnd || hover) < dStart ? (dEnd || hover) : dStart : dStart;
      const hi = dStart && (dEnd || hover) ? (dEnd || hover) < dStart ? dStart : (dEnd || hover) : null;
      const classes = d => {
        const c = [];
        if (same(d, lo)) c.push('is-start');
        if (same(d, hi) || (same(d, lo) && !hi)) c.push('is-end');
        if (lo && hi && d > lo && d < hi) c.push(dEnd ? 'in-range' : 'in-preview');
        return c;
      };
      const second = new Date(view.getFullYear(), view.getMonth() + 1, 1);
      const pr = presets ? '<ul class="ds-date-presets">' + loc.presets.map((n, i) => {
        const [a, b] = presetRange(i);
        return '<li><button type="button" data-preset="' + i + '" aria-pressed="' + (same(a, dStart) && same(b, dEnd)) + '">' + esc(n) + '</button></li>';
      }).join('') + '</ul>' : '';
      const n = dStart && dEnd ? Math.round((dEnd - dStart) / 864e5) + 1 : 0;
      const status = !dStart ? loc.pick : !dEnd ? loc.pickEnd : fmtLong(dStart, loc) + ' – ' + fmtLong(dEnd, loc) + ' (' + loc.days(n) + ')';
      panel.innerHTML = pr + '<div class="ds-date-main"><div class="ds-date-months">' +
        monthHTML(view, loc, { prev: true, next: false, nextSm: true, noZoom: true, hideOther: true, min, max, classes }) +
        monthHTML(second, loc, { prev: false, next: true, noZoom: true, hideOther: true, min, max, classes }) +
        '</div><div class="ds-date-footer"><span>' + esc(status) + '</span>' +
        '<button type="button" class="ds-btn ds-btn-ghost ds-btn-sm" data-act="clear">' + loc.clear + '</button>' +
        '<button type="button" class="ds-btn ds-btn-sm" data-act="cancel">' + loc.cancel + '</button>' +
        '<button type="button" class="ds-btn ds-btn-primary ds-btn-sm" data-act="apply"' + (dStart && !dEnd ? ' disabled' : '') + '>' + loc.apply + '</button></div></div>';
    }
    function commit(a, b) {
      start = a; end = b;
      hStart.value = iso(a); hEnd.value = iso(b);
      show();
      if (a) input.setAttribute('aria-invalid', 'false');
      hStart.dispatchEvent(new Event('change', { bubbles: true }));
      hEnd.dispatchEvent(new Event('change', { bubbles: true }));
      input.dispatchEvent(new CustomEvent('ds-change', { bubbles: true, detail: { start: hStart.value, end: hEnd.value } }));
    }
    function open() {
      if (!panel.hidden || input.disabled) return;
      dStart = start; dEnd = end; hover = null;
      const anchor = start || today();
      view = new Date(anchor.getFullYear(), anchor.getMonth() - (start && end && end.getMonth() !== start.getMonth() ? 0 : 0), 1);
      panel.hidden = false;
      render();
      ds._openFloat(panel, input, { onClose: () => { panel.hidden = true; } });
    }
    function close(focus) { ds._closeFloat(panel); if (focus) input.focus(); }
    panel.addEventListener('mousedown', e => e.preventDefault());
    panel.addEventListener('click', e => {
      const t = e.target.closest('button');
      if (!t || t.disabled) return;
      if (t.dataset.date) {
        const d = parseISO(t.dataset.date);
        if (!dStart || dEnd) { dStart = d; dEnd = null; }
        else if (d < dStart) { dEnd = dStart; dStart = d; }
        else dEnd = d;
        hover = null;
        render();
      } else if (t.dataset.nav) { view = new Date(view.getFullYear(), view.getMonth() + +t.dataset.nav, 1); render(); }
      else if (t.dataset.preset) { const [a, b] = presetRange(+t.dataset.preset); commit(a, b); close(true); }
      else if (t.dataset.act === 'apply') { commit(dStart, dEnd); close(true); }
      else if (t.dataset.act === 'cancel') close(true);
      else if (t.dataset.act === 'clear') { dStart = dEnd = null; commit(null, null); render(); }
      ds._place(panel, input, 'start');
    });
    panel.addEventListener('mouseover', e => {
      const t = e.target.closest('[data-date]');
      if (dStart && !dEnd && t) { const d = parseISO(t.dataset.date); if (!same(d, hover)) { hover = d; render(); } }
    });
    btn.addEventListener('click', () => (panel.hidden ? open() : close(true)));
    input.addEventListener('click', open);
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); open(); }
      else if (e.key === 'Escape') close(false);
    });
    document.addEventListener('mousedown', e => { if (!panel.hidden && !box.contains(e.target)) close(false); });
  }

  ds._enhancers.push(root => {
    root.querySelectorAll('input[data-ds-date]').forEach(enhanceDate);
    root.querySelectorAll('input[data-ds-date-range]').forEach(enhanceRange);
  });
  Object.assign(ds, { dates: { iso, parseISO, parse: parseTyped, format: fmt, formatLong: fmtLong, locale, locales: L } });
})();
