/* ---- kit/js/core.js ---- */
/* Brandkit behaviors — plain JS, no dependencies, works from a <script> tag (also file://).
   Source: kit/js/*.js; build-tokens.py joins them into dist/<brand>/ds.js (core first).
   Everything is driven by data attributes, so a prototype needs no JS of its own:

   data-ds-icon="search"            <i data-ds-icon="search"></i> becomes an inline SVG icon
   data-ds-sidebar-toggle           button that collapses the side menu (drawer on small screens)
   data-ds-theme-toggle             button that switches light / dark (remembered in localStorage)
   data-ds-tabs                     container of .ds-tab buttons (aria-controls="panel-id"); ← → Home End
   data-ds-menu / data-ds-popover   button inside .ds-dropdown that opens its .ds-menu / .ds-popover;
                                    a menu gets role="menu" / "menuitem", focus goes to its first item,
                                    ↑ ↓ Home End move, Tab or Esc closes, focus comes back to the button
   data-ds-open="#dialog-id"        button that opens a <dialog class="ds-dialog">
   data-ds-close                    button inside a dialog that closes it
   data-ds-toast="message"          button that shows a toast (data-ds-toast-type="success|error|warning|info")
   data-ds-chip-toggle              .ds-chip that toggles aria-pressed on click
   data-ds-segmented                .ds-segmented group: one pressed button at a time
   data-ds-select-all               checkbox in a table header that checks every row checkbox
   data-ds-sort                     on a .ds-table: click a th[aria-sort] to sort that column
   data-ds-filter-clear             button in a .ds-filter-bar: empties its fields (and tells the
                                    select search, date pickers and tree search they changed)
   .ds-table-wrap                   gets is-wide while its table is wider than the box; a wide
                                    .is-sticky table then scrolls sideways instead of being cut off
   A trigger with aria-disabled="true" or class is-loading does nothing (keyboard included).
   Keyboard, ARIA and focus of every component: references/behaviour.md of the skill.

   And a small API: ds.toast(msg, {type, title, timeout}), ds.confirm({title, message, ok, cancel,
   danger, id}) -> Promise<boolean> (opens on Cancel; the dialog is #<id>, its buttons #<id>-ok and
   #<id>-cancel; id defaults to ds-confirm), ds.open(sel), ds.close(sel), ds.setTheme('dark'|'light'),
   ds.busy(true|false), ds.icon(name) -> SVG string, ds.icons (the names), ds.init(root) for
   markup added later. More in forms.js (select, upload, wizard, ds.result), dates.js, charts.js
   (ds.chart) and datagrid.js (ds.datagrid). */
(function () {
  'use strict';

  // 24x24, stroke = currentColor, drawn for this kit (no third-party icon set)
  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    'chevron-down': '<path d="M6 9l6 6 6-6"/>',
    'chevron-up': '<path d="M6 15l6-6 6 6"/>',
    'chevron-left': '<path d="M15 6l-6 6 6 6"/>',
    'chevron-right': '<path d="M9 6l6 6-6 6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    more: '<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>',
    home: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    clipboard: '<path d="M9 4h6v3H9z"/><path d="M7 5H5v16h14V5h-2"/><path d="M9 13l2 2 4-4"/>',
    chart: '<path d="M4 4v16h16M8 16v-5M12 16V8M16 16v-3"/>',
    settings: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    upload: '<path d="M12 16V5M7 10l5-5 5 5M5 20h14"/>',
    filter: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>',
    calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
    alert: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.5v.01"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    'x-circle': '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    'arrow-up': '<path d="M12 19V5M6 11l6-6 6 6"/>',
    'arrow-down': '<path d="M12 5v14M6 13l6 6 6-6"/>',
    'arrows-sort': '<path d="M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4"/>',
    columns: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
    rows: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
    save: '<path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v6h8M7 21v-7h10v7"/>',
    pin: '<path d="M9 4h6l-1 6 4 4H6l4-4zM12 14v7"/>',
    'expand-all': '<path d="M8 9l4-4 4 4M8 15l4 4 4-4"/>',
    'collapse-all': '<path d="M8 4l4 4 4-4M8 20l4-4 4 4"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4"/>',
    cart: '<path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    tag: '<path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  };
  const TOAST_ICON = { success: 'check-circle', error: 'x-circle', warning: 'alert', info: 'info' };

  function icon(name, cls) {
    const body = ICONS[name];
    if (!body) { console.warn('[ds] unknown icon "' + name + '"; names: ' + Object.keys(ICONS).join(', ')); return ''; }
    return '<svg class="ds-icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  function renderIcons(root) {
    (root || document).querySelectorAll('[data-ds-icon]:not([data-ds-icon-done])').forEach(el => {
      el.innerHTML = icon(el.getAttribute('data-ds-icon'), el.getAttribute('data-ds-icon-class'));
      el.setAttribute('data-ds-icon-done', '');
      el.style.display = 'inline-flex';
    });
  }

  let seq = 0;  // ids for elements the kit builds
  const $ = (sel, root) => typeof sel === 'string' ? (root || document).querySelector(sel) : sel;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---- floating panels: fixed position under the anchor, flipped above when there is no room
  // below, kept inside the window, so a scrolling table or card never cuts them off.
  const floats = new Map(); // panel -> {anchor, align, onClose}
  function place(panel, anchor, align) {
    const gap = 6, edge = 8;
    const a = anchor.getBoundingClientRect();
    panel.classList.add('ds-floating');
    panel.style.maxHeight = '';
    panel.style.minWidth = align === 'stretch' ? a.width + 'px' : '';
    const p = panel.getBoundingClientRect();
    if (align === 'side') {  // beside the anchor (right, or left when there is no room), so nothing in the rows above or below is covered
      const right = a.right + gap + p.width <= innerWidth - edge || a.left - gap - p.width < edge;
      panel.style.left = (right ? a.right + gap : a.left - gap - p.width) + 'px';
      panel.style.top = Math.max(edge, Math.min(a.top + (a.height - p.height) / 2, innerHeight - p.height - edge)) + 'px';
      panel.dataset.side = right ? 'right' : 'left';
      return;
    }
    const below = innerHeight - a.bottom - gap - edge, above = a.top - gap - edge;
    const up = p.height > below && above > below;
    const room = up ? above : below;
    if (p.height > room) panel.style.maxHeight = Math.max(room, 120) + 'px';
    const h = Math.min(p.height, Math.max(room, 120));
    let left = align === 'end' ? a.right - p.width : a.left;
    left = Math.max(edge, Math.min(left, innerWidth - p.width - edge));
    panel.style.left = left + 'px';
    panel.style.top = (up ? a.top - gap - h : a.bottom + gap) + 'px';
    panel.dataset.side = up ? 'top' : 'bottom';
  }
  function openFloat(panel, anchor, opts) {
    const o = Object.assign({ align: 'start', onClose: null }, opts || {});
    floats.set(panel, { anchor, align: o.align, onClose: o.onClose });
    place(panel, anchor, o.align);
  }
  function closeFloat(panel) {
    const f = floats.get(panel);
    if (!f) return;
    floats.delete(panel);
    panel.classList.remove('ds-floating');
    panel.style.left = panel.style.top = panel.style.maxHeight = panel.style.minWidth = '';
    if (f.onClose) f.onClose();
  }
  const reflow = () => floats.forEach((f, panel) => {
    if (!f.anchor.isConnected) return closeFloat(panel);
    place(panel, f.anchor, f.align);
  });
  addEventListener('scroll', reflow, true);
  addEventListener('resize', reflow);

  // ---- theme
  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('ds-theme', theme); } catch (e) { /* storage off */ }
    document.querySelectorAll('[data-ds-theme-toggle]').forEach(b => b.setAttribute('aria-pressed', String(theme === 'dark')));
  }
  function initTheme() {
    if (document.documentElement.hasAttribute('data-theme')) return;
    let t = null;
    try { t = localStorage.getItem('ds-theme'); } catch (e) { /* storage off */ }
    if (t) setTheme(t);
  }
  // toggles say their state from the start: theme pressed = dark, side menu expanded or not
  function initToggles(root) {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    root.querySelectorAll('[data-ds-theme-toggle]').forEach(b => b.setAttribute('aria-pressed', String(dark)));
    syncSidebar();
  }

  // ---- dialogs
  function open(sel) {
    const d = $(sel);
    if (!d) return console.warn('[ds] no dialog ' + sel);
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
    return d;
  }
  function close(sel, value) {
    const d = $(sel);
    if (d && d.open) d.close(value);
  }
  function confirm(opts) {
    const o = Object.assign({ title: 'ยืนยัน', message: '', ok: 'ยืนยัน', cancel: 'ยกเลิก', danger: false, id: '' }, opts || {});
    // a fixed id, so a test or a page script can find the buttons: #ds-confirm-ok · #ds-confirm-cancel
    // (or #<id>-ok with your own id); a second confirm open at the same time gets ds-confirm-<n>
    let id = String(o.id || 'ds-confirm');
    if (document.getElementById(id)) {
      if (o.id) console.warn('[ds] ds.confirm id "' + id + '" is already on the page');
      id = (o.id || 'ds-confirm') + '-' + (++seq);
    }
    const d = document.createElement('dialog');
    d.id = id;
    d.className = 'ds-dialog ds-dialog-sm';
    d.setAttribute('role', 'alertdialog');
    d.setAttribute('aria-labelledby', id + '-title');
    if (o.message) d.setAttribute('aria-describedby', id + '-msg');
    const eid = esc(id);
    d.innerHTML = '<div class="ds-dialog-header"><h2 class="ds-dialog-title" id="' + eid + '-title">' + esc(o.title) + '</h2></div>' +
      '<div class="ds-dialog-body" id="' + eid + '-msg">' + esc(o.message) + '</div>' +
      '<div class="ds-dialog-footer"><button type="button" class="ds-btn" id="' + eid + '-cancel" value="cancel">' + esc(o.cancel) + '</button>' +
      '<button type="button" class="ds-btn ' + (o.danger ? 'ds-btn-danger' : 'ds-btn-primary') + '" id="' + eid + '-ok" value="ok">' + esc(o.ok) + '</button></div>';
    document.body.appendChild(d);
    return new Promise(resolve => {
      d.addEventListener('click', e => {
        const b = e.target.closest('button[value]');
        if (b) d.close(b.value);
      });
      d.addEventListener('close', () => { resolve(d.returnValue === 'ok'); d.remove(); });
      d.showModal();
      // APG alertdialog: start on the least destructive button, so an Enter meant for the page
      // (or a double click) cannot confirm by accident; OK is one Tab away
      d.querySelector('[value="cancel"]').focus();
    });
  }

  // ---- toast
  // The live region is made empty when the page loads (init), not with the first toast: a screen
  // reader only announces changes to a region it already knows, so a region added together with its
  // text is not read
  function toastBox() {
    let box = document.querySelector('.ds-toasts');
    if (!box) {
      box = document.createElement('div');
      box.className = 'ds-toasts';
      document.body.appendChild(box);
    }
    if (!box.hasAttribute('role')) box.setAttribute('role', 'status');
    if (!box.hasAttribute('aria-live')) box.setAttribute('aria-live', 'polite');
    return box;
  }
  function initToastRegion(root) { if ((root || document) === document && document.body) toastBox(); }
  function toast(message, opts) {
    const o = Object.assign({ type: 'info', title: '', timeout: 4000 }, opts || {});
    const box = toastBox();
    const t = document.createElement('div');
    t.className = 'ds-toast ds-toast-' + o.type;
    t.innerHTML = icon(TOAST_ICON[o.type] || 'info') + '<div class="ds-toast-body">' +
      (o.title ? '<div class="ds-toast-title">' + esc(o.title) + '</div>' : '') + '<div>' + esc(message) + '</div></div>' +
      '<button class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" aria-label="ปิด">' + icon('x') + '</button>';
    const remove = () => { t.classList.add('is-leaving'); setTimeout(() => t.remove(), 200); };
    t.querySelector('button').onclick = remove;
    box.appendChild(t);
    liftToasts(box);
    if (o.timeout) setTimeout(remove, o.timeout);
    return t;
  }
  // keep toasts above a fixed or sticky bar at the bottom (a grid's save bar, a form's action bar),
  // so they never cover the button the user is about to press
  function liftToasts(box) {
    box.style.bottom = '';
    const r = box.getBoundingClientRect();
    let top = Infinity;
    [r.left + 8, (r.left + r.right) / 2, r.right - 8].forEach(x => [r.bottom - 4, innerHeight - 8].forEach(y => {
      for (const el of document.elementsFromPoint(x, y)) {
        if (box.contains(el)) continue;
        for (let n = el; n && n !== document.body; n = n.parentElement) {
          const pos = getComputedStyle(n).position;
          if (pos === 'fixed' || pos === 'sticky') { top = Math.min(top, n.getBoundingClientRect().top); break; }
        }
        break;
      }
    }));
    if (top < innerHeight && top > innerHeight / 2) box.style.bottom = (innerHeight - top + 12) + 'px';
  }

  // ---- busy overlay
  function busy(on) {
    let el = document.querySelector('.ds-busy');
    if (on && !el) {
      el = document.createElement('div');
      el.className = 'ds-busy';
      el.innerHTML = '<span class="ds-spinner" style="width:36px;height:36px"></span>';
      document.body.appendChild(el);
    } else if (!on && el) el.remove();
  }

  // ---- tabs
  function selectTab(tab) {
    const list = tab.closest('[data-ds-tabs]');
    list.querySelectorAll('.ds-tab').forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const p = t.getAttribute('aria-controls') && document.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
  }
  function initTabs(root) {
    (root || document).querySelectorAll('[data-ds-tabs]').forEach(list => {
      list.setAttribute('role', 'tablist');
      const tabs = [...list.querySelectorAll('.ds-tab')];
      tabs.forEach(t => {
        t.setAttribute('role', 'tab');
        if (!t.id) t.id = 'ds-tab-' + (++seq);
        const p = t.getAttribute('aria-controls') && document.getElementById(t.getAttribute('aria-controls'));
        if (p) { p.setAttribute('role', 'tabpanel'); if (!p.hasAttribute('aria-labelledby')) p.setAttribute('aria-labelledby', t.id); }
      });
      selectTab(tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0]);
    });
  }

  // ---- sidebar
  const narrow = () => {
    const bp = getComputedStyle(document.documentElement).getPropertyValue('--breakpoint-sidebar').trim() || '1440px';
    return matchMedia('(max-width: calc(' + bp + ' - 1px))').matches;
  };
  function toggleSidebar() {
    const shell = document.querySelector('.ds-shell');
    if (!shell) return;
    if (narrow()) {
      shell.classList.toggle('is-open');
      if (!shell.querySelector('.ds-scrim')) {
        const s = document.createElement('div');
        s.className = 'ds-scrim';
        s.onclick = () => { shell.classList.remove('is-open'); syncSidebar(); };
        shell.appendChild(s);
      }
    } else shell.classList.toggle('is-collapsed');
    syncSidebar();
  }
  function syncSidebar() {
    const shell = document.querySelector('.ds-shell');
    if (!shell) return;
    const open = narrow() ? shell.classList.contains('is-open') : !shell.classList.contains('is-collapsed');
    document.querySelectorAll('[data-ds-sidebar-toggle]').forEach(b => b.setAttribute('aria-expanded', String(open)));
  }

  // ---- table sort (text or number, by the cell's text or data-sort value)
  function sortTable(th) {
    const table = th.closest('table');
    const idx = [...th.parentNode.children].indexOf(th);
    const dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
    table.querySelectorAll('th[aria-sort]').forEach(h => h.setAttribute('aria-sort', 'none'));
    th.setAttribute('aria-sort', dir);
    const body = table.tBodies[0];
    const val = tr => { const c = tr.children[idx]; return c ? (c.dataset.sort ?? c.textContent.trim()) : ''; };
    const rows = [...body.rows].sort((a, b) => {
      const x = val(a), y = val(b), nx = parseFloat(x.replace(/,/g, '')), ny = parseFloat(y.replace(/,/g, ''));
      const r = (!isNaN(nx) && !isNaN(ny)) ? nx - ny : x.localeCompare(y, 'th');
      return dir === 'ascending' ? r : -r;
    });
    rows.forEach(r => body.appendChild(r));
  }

  // ---- dropdowns (menu or popover)
  // WAI-ARIA APG menu button: role="menu" with menuitems that only the arrow keys reach
  const menuItems = m => [...m.querySelectorAll('.ds-menu-item')].filter(i => !i.disabled && i.getAttribute('aria-disabled') !== 'true' && !i.hidden);
  function initDropdowns(root) {
    root.querySelectorAll('.ds-dropdown').forEach(d => {
      const trig = d.querySelector('[data-ds-menu], [data-ds-popover]');
      const panel = d.querySelector(':scope > .ds-menu, :scope > .ds-popover');
      if (!trig || !panel) return;
      if (!trig.hasAttribute('aria-expanded')) trig.setAttribute('aria-expanded', 'false');
      if (!panel.id) panel.id = 'ds-panel-' + (++seq);
      trig.setAttribute('aria-controls', panel.id);
      if (trig.hasAttribute('data-ds-menu') && panel.classList.contains('ds-menu')) {
        if (!trig.hasAttribute('aria-haspopup')) trig.setAttribute('aria-haspopup', 'menu');
        if (!panel.hasAttribute('role')) panel.setAttribute('role', 'menu');
        panel.querySelectorAll('.ds-menu-item').forEach(i => { if (!i.hasAttribute('role')) i.setAttribute('role', 'menuitem'); i.tabIndex = -1; });
        panel.querySelectorAll('.ds-menu-divider').forEach(i => i.setAttribute('role', 'separator'));
      }
    });
  }
  function openDropdown(d, trigger) {
    const panel = d.querySelector(':scope > .ds-menu, :scope > .ds-popover');
    d.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    if (panel) openFloat(panel, trigger, { align: panel.classList.contains('ds-menu-end') ? 'end' : 'start' });
    if (panel && panel.getAttribute('role') === 'menu') { const first = menuItems(panel)[0]; if (first) first.focus(); }
  }
  function closeDropdown(d, refocus) {
    const panel = d.querySelector(':scope > .ds-menu, :scope > .ds-popover');
    d.classList.remove('is-open');
    const trig = d.querySelector('[data-ds-menu], [data-ds-popover]');
    if (trig) trig.setAttribute('aria-expanded', 'false');
    if (panel) closeFloat(panel);
    if (refocus && trig) trig.focus();
  }

  // ---- one click handler for everything
  document.addEventListener('click', e => {
    const t = e.target;
    const q = s => t.closest(s);
    let el;
    if (q('[aria-disabled="true"], .is-loading')) return;  // looks disabled, so it does nothing
    if ((el = q('[data-ds-sidebar-toggle]'))) toggleSidebar();
    if ((el = q('[data-ds-theme-toggle]'))) setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    if ((el = q('[data-ds-tabs] .ds-tab'))) selectTab(el);
    if ((el = q('[data-ds-open]'))) open(el.getAttribute('data-ds-open'));
    if ((el = q('[data-ds-close]'))) close(el.closest('dialog'));
    if ((el = q('[data-ds-toast]'))) toast(el.getAttribute('data-ds-toast'), { type: el.getAttribute('data-ds-toast-type') || 'info' });
    if ((el = q('[data-ds-chip-toggle]'))) el.setAttribute('aria-pressed', String(el.getAttribute('aria-pressed') !== 'true'));
    if ((el = q('[data-ds-segmented] > button'))) {
      el.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === el)));
    }
    if ((el = q('.ds-table[data-ds-sort] th[aria-sort]'))) sortTable(el);
    // click on a dialog's backdrop closes it
    if (t.tagName === 'DIALOG' && t.classList.contains('ds-dialog')) {
      const r = t.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) t.close();
    }
    // dropdown menus and popovers
    const trigger = q('[data-ds-menu], [data-ds-popover]');
    document.querySelectorAll('.ds-dropdown.is-open').forEach(d => {
      const item = q('.ds-menu-item');
      const inside = t.closest('.ds-dropdown') === d && !item;
      if ((!trigger || d !== trigger.closest('.ds-dropdown')) && !inside) closeDropdown(d, item && d.contains(item));
    });
    if (trigger) {
      const d = trigger.closest('.ds-dropdown');
      if (d.classList.contains('is-open')) closeDropdown(d); else openDropdown(d, trigger);
    }
  });

  document.addEventListener('change', e => {
    const all = e.target.closest('[data-ds-select-all]');
    if (all) {
      const table = all.closest('table');
      table.querySelectorAll('tbody input[type="checkbox"]').forEach(c => {
        c.checked = all.checked;
        c.closest('tr').classList.toggle('is-selected', all.checked);
      });
    } else if (e.target.matches('.ds-table tbody input[type="checkbox"]')) {
      e.target.closest('tr').classList.toggle('is-selected', e.target.checked);
    }
  });

  document.addEventListener('keydown', e => {
    const at = s => e.target.closest && e.target.closest(s);
    if (e.key === 'Escape') {
      const open = [...document.querySelectorAll('.ds-dropdown.is-open')];
      if (open.length) {
        // close the menu only, not the dialog around it; focus goes back to the button if it was inside
        e.preventDefault();
        e.stopPropagation();
        open.forEach(d => closeDropdown(d, d.contains(document.activeElement)));
        return;
      }
      const shell = document.querySelector('.ds-shell.is-open');
      if (shell && narrow()) {
        shell.classList.remove('is-open');
        syncSidebar();
        const b = document.querySelector('[data-ds-sidebar-toggle]');
        if (b && shell.contains(document.activeElement)) b.focus();
      }
    }
    const menu = at('.ds-dropdown.is-open > [role="menu"]');
    if (menu) {
      const items = menuItems(menu), i = items.indexOf(document.activeElement);
      const go = n => { e.preventDefault(); if (items.length) items[(n + items.length) % items.length].focus(); };
      if (e.key === 'ArrowDown') go(i + 1);
      else if (e.key === 'ArrowUp') go(i - 1);
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(items.length - 1);
      else if (e.key === 'Tab') closeDropdown(menu.parentNode);
    }
    const tab = at('[data-ds-tabs] .ds-tab');
    const keys = { ArrowRight: 1, ArrowLeft: -1, Home: 'first', End: 'last' };
    if (tab && e.key in keys) {
      e.preventDefault();
      const tabs = [...tab.closest('[data-ds-tabs]').querySelectorAll('.ds-tab')];
      const k = keys[e.key];
      const next = k === 'first' ? tabs[0] : k === 'last' ? tabs[tabs.length - 1]
        : tabs[(tabs.indexOf(tab) + k + tabs.length) % tabs.length];
      selectTab(next);
      next.focus();
    }
  });

  // other kit files register enhancers here: ds._enhancers.push(root => …)
  // ---- table boxes: is-wide while the table needs more room than the box (sideways scroll, sticky first column)
  const wideObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(entries => {
    entries.forEach(en => { const w = en.target.closest('.ds-table-wrap'); if (w) markWide(w); });
  }) : null;
  function markWide(w) {
    const t = w.querySelector(':scope > table, :scope > .ds-table');
    if (t) w.classList.toggle('is-wide', t.scrollWidth > w.clientWidth + 1);
  }
  function initTableWraps(root) {
    root.querySelectorAll('.ds-table-wrap').forEach(w => {
      markWide(w);
      const t = w.querySelector(':scope > table, :scope > .ds-table');
      if (wideObserver && t && !w.dataset.dsWatched) { w.dataset.dsWatched = ''; wideObserver.observe(w); wideObserver.observe(t); }
    });
  }

  // ---- filter bar: data-ds-filter-clear empties the bar's fields
  function clearFilters(bar) {
    const fire = (el, type) => el.dispatchEvent(new Event(type, { bubbles: true }));
    bar.querySelectorAll('input, select, textarea').forEach(f => {
      if (f.type === 'button' || f.type === 'submit' || f.type === 'file') return;
      if (f.type === 'checkbox' || f.type === 'radio') { if (f.checked !== f.defaultChecked) { f.checked = f.defaultChecked; fire(f, 'change'); } return; }
      if (f.tagName === 'SELECT') {
        [...f.options].forEach(o => { o.selected = f.multiple ? false : o.defaultSelected; });
        if (!f.multiple && ![...f.options].some(o => o.defaultSelected) && f.options.length) f.selectedIndex = 0;
        fire(f, 'change'); f.dispatchEvent(new Event('ds-sync'));
        return;
      }
      if (f.value === '') return;
      f.value = '';
      fire(f, 'input'); fire(f, 'change');
      if (f.closest('.ds-date') && f.type !== 'hidden') f.dispatchEvent(new CustomEvent('ds-change', { bubbles: true, detail: { value: '' } }));
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-ds-filter-clear]');
    if (b && !b.closest('[aria-disabled="true"]')) { const bar = b.closest('.ds-filter-bar, .ds-table-toolbar'); if (bar) clearFilters(bar); }
  });

  const enhancers = [renderIcons, initTabs, initDropdowns, initToggles, initTableWraps, initToastRegion];
  function init(root) { enhancers.forEach(fn => fn(root || document)); }
  initTheme();
  window.ds = { toast, confirm, open, close, setTheme, busy, icon, icons: Object.keys(ICONS), init, renderIcons,
    _enhancers: enhancers, _openFloat: openFloat, _closeFloat: closeFloat, _place: place, _esc: esc, _icons: ICONS };
  // run once every kit file has loaded (they register enhancers synchronously after this one)
  const start = () => init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
})();

/* ---- kit/js/forms.js ---- */
/* Brandkit forms: combobox, character counter, upload, wizard, result dialog.

   <select data-ds-combobox>                    searchable single select (data-ds-search="false" to hide search)
                                                the select's id moves to the visible button (so <label for> works);
                                                the select itself becomes id="<id>-native": find it by name, not id
   <select data-ds-combobox multiple>           multi select with tags, select all / clear
                                                changed it from code? select.dispatchEvent(new Event('ds-sync'))
   <textarea maxlength="200" data-ds-count>     "12/200" counter under the field
   <div data-ds-upload data-accept=".pdf,.xlsx" data-max-files="5" data-max-size="25">   (MB; upload is simulated)
                                                a rejected file shows its reason until the next files are added
   <div data-ds-wizard>                         .ds-steps + [data-ds-step] panels + data-ds-next / data-ds-prev / data-ds-finish
   <input type="radio" required data-err-required="เลือกประเภทบัญชี">   on any one radio of a group: when the group is
                                                checked (wizard Next, form submit, checkValidity()) with nothing
                                                chosen, the kit writes this text in the group's .ds-error (from
                                                aria-describedby of the radiogroup / fieldset or a radio, else the
                                                .ds-error next to the group, else a new one) and marks the group
                                                aria-invalid; choosing a radio or form.reset() clears it
   ds.result({type: 'success'|'error'|'warning', title, message, ok}) -> Promise
*/
(function () {
  'use strict';
  const ds = window.ds;
  const esc = ds._esc;
  const th = () => (document.documentElement.lang || 'th').startsWith('th');
  const T = (thai, eng) => (th() ? thai : eng);
  let uid = 0;
  const nextId = p => p + '-' + (++uid);

  // ======================= combobox =======================
  function enhanceCombobox(select) {
    if (select.dataset.dsDone) return;
    select.dataset.dsDone = '1';
    const multi = select.multiple;
    const searchable = select.dataset.dsSearch !== 'false';
    const emptyOpt = [...select.options].find(o => o.value === '');
    const placeholder = select.dataset.placeholder || (emptyOpt ? emptyOpt.text : T('เลือก…', 'Select…'));

    const box = document.createElement('div');
    box.className = 'ds-combobox';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'ds-combobox-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    if (select.id) { trigger.id = select.id; select.id = select.id + '-native'; }
    const panel = document.createElement('div');
    panel.className = 'ds-panel ds-combobox-panel';
    panel.hidden = true;
    const listId = nextId('ds-list');
    panel.innerHTML = (searchable ? '<div class="ds-combobox-search"><div class="ds-input-group"><span class="ds-input-icon">' + ds.icon('search') +
      '</span><input class="ds-input" type="text" autocomplete="off" placeholder="' + esc(T('พิมพ์เพื่อค้นหา', 'Type to search')) + '"></div></div>' : '') +
      '<ul class="ds-combobox-list" role="listbox" id="' + listId + '"' + (multi ? ' aria-multiselectable="true"' : '') + '></ul>' +
      (multi ? '<div class="ds-combobox-footer"><span></span><span class="ds-row"><button type="button" class="ds-btn ds-btn-ghost ds-btn-sm" data-act="all">' +
        T('เลือกทั้งหมด', 'Select all') + '</button><button type="button" class="ds-btn ds-btn-ghost ds-btn-sm" data-act="clear">' + T('ล้าง', 'Clear') + '</button></span></div>' : '');
    trigger.setAttribute('aria-controls', listId);
    select.style.display = 'none';
    select.parentNode.insertBefore(box, select);
    box.append(trigger, panel, select);
    const search = panel.querySelector('input');
    const list = panel.querySelector('ul');
    let active = -1, items = [];

    function options() { return [...select.options].filter(o => o.value !== '' || !multi).filter(o => !(o.value === '' && o === emptyOpt)); }

    function renderTrigger() {
      trigger.disabled = select.disabled;
      trigger.classList.toggle('is-invalid', select.getAttribute('aria-invalid') === 'true' || select.classList.contains('is-invalid'));
      const sel = options().filter(o => o.selected);
      if (!sel.length) { trigger.innerHTML = '<span class="ds-combobox-placeholder ds-combobox-value">' + esc(placeholder) + '</span>'; return; }
      if (!multi) { trigger.innerHTML = '<span class="ds-combobox-value">' + esc(sel[0].text) + '</span>'; return; }
      const max = +(select.dataset.maxTags || 3);
      trigger.innerHTML = sel.slice(0, max).map(o => '<span class="ds-combobox-tag"><span>' + esc(o.text) + '</span><button type="button" tabindex="-1" aria-label="' +
        esc(T('เอาออก ', 'Remove ') + o.text) + '" data-value="' + esc(o.value) + '">' + ds.icon('x') + '</button></span>').join('') +
        (sel.length > max ? '<span class="ds-combobox-more">+' + (sel.length - max) + '</span>' : '');
    }

    // a page marks the select invalid or disabled after a check: show it on the trigger right away
    new MutationObserver(() => {
      trigger.disabled = select.disabled;
      trigger.classList.toggle('is-invalid', select.getAttribute('aria-invalid') === 'true' || select.classList.contains('is-invalid'));
    }).observe(select, { attributes: true, attributeFilter: ['aria-invalid', 'class', 'disabled'] });

    function highlight(text, qry) {
      if (!qry) return esc(text);
      const i = text.toLowerCase().indexOf(qry.toLowerCase());
      if (i < 0) return esc(text);
      return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + qry.length)) + '</mark>' + esc(text.slice(i + qry.length));
    }

    function renderList() {
      const qry = search ? search.value.trim() : '';
      let html = '', group = null;
      items = [];
      options().forEach(o => {
        if (qry && !o.text.toLowerCase().includes(qry.toLowerCase())) return;
        const g = o.parentElement.tagName === 'OPTGROUP' ? o.parentElement.label : null;
        if (g !== group && g) html += '<li class="ds-combobox-group" role="presentation">' + esc(g) + '</li>';
        group = g;
        const id = nextId('ds-opt');
        items.push({ o, id });
        html += '<li class="ds-option" role="option" id="' + id + '" aria-selected="' + o.selected + '"' + (o.disabled ? ' aria-disabled="true"' : '') + '>' +
          (multi ? '<span class="ds-option-box">' + (o.selected ? ds.icon('check') : '') + '</span>' : '') +
          '<span style="flex:1">' + highlight(o.text, qry) + '</span>' + (multi ? '' : ds.icon('check', 'ds-option-check')) + '</li>';
      });
      list.innerHTML = html || '<li class="ds-combobox-empty">' + T('ไม่พบรายการ', 'No results') + '</li>';
      if (multi) {
        const n = options().filter(o => o.selected).length;
        panel.querySelector('.ds-combobox-footer > span').textContent = T('เลือก ' + n + ' รายการ', n + ' selected');
      }
      setActive(Math.min(Math.max(active, 0), items.length - 1));
    }

    function setActive(i) {
      active = i;
      items.forEach((it, k) => document.getElementById(it.id).classList.toggle('is-active', k === i));
      const cur = items[i];
      if (cur) {
        (search || trigger).setAttribute('aria-activedescendant', cur.id);
        document.getElementById(cur.id).scrollIntoView({ block: 'nearest' });
      }
    }

    function choose(i) {
      const it = items[i];
      if (!it || it.o.disabled) return;
      if (multi) it.o.selected = !it.o.selected;
      else { options().forEach(o => (o.selected = false)); it.o.selected = true; }
      select.dispatchEvent(new Event('change', { bubbles: true }));
      renderTrigger();
      if (multi) { renderList(); setActive(i); } else close(true);
    }

    function open() {
      if (select.disabled || !panel.hidden) return;
      panel.hidden = false;
      box.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      if (search) search.value = '';
      active = Math.max(0, items.findIndex(it => it.o.selected));
      renderList();
      const sel = items.findIndex(it => it.o.selected);
      setActive(sel >= 0 ? sel : 0);
      ds._openFloat(panel, trigger, { align: 'stretch', onClose: () => { panel.hidden = true; box.classList.remove('is-open'); trigger.setAttribute('aria-expanded', 'false'); } });
      (search || trigger).focus();
    }
    function close(focus) {
      ds._closeFloat(panel);
      if (focus) trigger.focus();
    }

    trigger.addEventListener('click', e => {
      const rm = e.target.closest('.ds-combobox-tag button');
      if (rm) {
        e.stopPropagation();
        const o = options().find(x => x.value === rm.dataset.value);
        if (o) { o.selected = false; select.dispatchEvent(new Event('change', { bubbles: true })); renderTrigger(); if (!panel.hidden) renderList(); }
        return;
      }
      if (panel.hidden) open(); else close(true);
    });
    list.addEventListener('mousedown', e => e.preventDefault());
    list.addEventListener('click', e => {
      const li = e.target.closest('.ds-option');
      if (li) choose(items.findIndex(it => it.id === li.id));
    });
    list.addEventListener('mousemove', e => {
      const li = e.target.closest('.ds-option');
      if (li) { const i = items.findIndex(it => it.id === li.id); if (i !== active) setActive(i); }
    });
    panel.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const qry = search ? search.value.trim().toLowerCase() : '';
      options().forEach(o => { if (!o.disabled && (!qry || o.text.toLowerCase().includes(qry))) o.selected = b.dataset.act === 'all'; });
      select.dispatchEvent(new Event('change', { bubbles: true }));
      renderTrigger(); renderList();
    });
    function keys(e) {
      if (panel.hidden) {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); }
        else if (e.key.length === 1 && search) { open(); search.value = e.key; renderList(); e.preventDefault(); }
        return;
      }
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(Math.min(active + 1, items.length - 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(active - 1, 0)); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (e.key === 'Tab') close(false);
    }
    trigger.addEventListener('keydown', keys);
    if (search) {
      search.addEventListener('keydown', keys);
      search.addEventListener('input', () => { active = 0; renderList(); ds._place(panel, trigger, 'stretch'); });
    }
    document.addEventListener('mousedown', e => { if (!panel.hidden && !box.contains(e.target)) close(false); });
    select.addEventListener('change', renderTrigger);
    // after changing the <select> from code: select.dispatchEvent(new Event('ds-sync'))
    select.addEventListener('ds-sync', () => { renderTrigger(); if (!panel.hidden) renderList(); });
    renderTrigger();
  }

  // ======================= character counter =======================
  function enhanceCounter(el) {
    if (el.dataset.dsDone) return;
    el.dataset.dsDone = '1';
    const max = +el.getAttribute('maxlength') || 0;
    const footer = document.createElement('div');
    footer.className = 'ds-field-footer';
    const next = el.closest('.ds-input-group') ? el.closest('.ds-input-group').nextElementSibling : el.nextElementSibling;
    (el.closest('.ds-input-group') || el).after(footer);
    if (next && next.matches('.ds-hint, .ds-error')) footer.appendChild(next);
    const c = document.createElement('span');
    c.className = 'ds-counter';
    c.setAttribute('aria-live', 'polite');
    footer.appendChild(c);
    const upd = () => {
      const n = el.value.length;
      c.textContent = max ? n.toLocaleString() + '/' + max.toLocaleString() : n.toLocaleString();
      c.classList.toggle('is-full', max && n >= max);
    };
    el.addEventListener('input', upd);
    upd();
  }

  // ======================= upload (simulated) =======================
  const fmtSize = b => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(0) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
  function enhanceUpload(root) {
    if (root.dataset.dsDone) return;
    root.dataset.dsDone = '1';
    root.classList.add('ds-upload');
    const accept = (root.dataset.accept || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    const maxFiles = +(root.dataset.maxFiles || 10), maxMB = +(root.dataset.maxSize || 25);
    const files = [];
    try { JSON.parse(root.dataset.files || '[]').forEach(f => files.push({ name: f.name, size: f.size || 0, url: f.url, done: true })); } catch (e) { console.warn('[ds] data-files is not JSON'); }
    root.innerHTML = '<div class="ds-dropzone" role="button" tabindex="0">' + ds.icon('upload') +
      '<strong>' + T('ลากไฟล์มาวาง หรือ <u>เลือกไฟล์</u>', 'Drop files here or <u>browse</u>') + '</strong>' +
      '<span class="ds-caption">' + esc((accept.length ? accept.join(', ') + ' · ' : '') + T('ไม่เกิน ' + maxMB + ' MB ต่อไฟล์ · สูงสุด ' + maxFiles + ' ไฟล์', 'up to ' + maxMB + ' MB each · max ' + maxFiles + ' files')) + '</span>' +
      '</div><input type="file" hidden multiple' + (accept.length ? ' accept="' + esc(accept.join(',')) + '"' : '') + '><ul class="ds-file-list"></ul>';
    const zone = root.querySelector('.ds-dropzone'), input = root.querySelector('input'), list = root.querySelector('ul');
    const full = () => files.filter(f => !f.error).length >= maxFiles;

    function render() {
      list.innerHTML = files.map((f, i) => {
        const ext = (f.name.split('.').pop() || '').slice(0, 4);
        const meta = f.error ? f.error : f.done ? fmtSize(f.size) + ' · ' + T('อัปโหลดแล้ว', 'Uploaded') : T('กำลังอัปโหลด… ', 'Uploading… ') + Math.round(f.progress) + '%';
        return '<li class="ds-file' + (f.error ? ' is-error' : '') + '"><span class="ds-file-icon">' + esc(ext) + '</span><div class="ds-file-body">' +
          (f.url ? '<a class="ds-file-name" href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.name) + '</a>' : '<span class="ds-file-name" title="' + esc(f.name) + '">' + esc(f.name) + '</span>') +
          '<span class="ds-file-meta">' + esc(meta) + '</span>' + (!f.done && !f.error ? '<div class="ds-progress"><span style="width:' + f.progress + '%"></span></div>' : '') +
          '</div><button type="button" class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" data-i="' + i + '" aria-label="' + esc(T('ลบ ', 'Remove ') + f.name) + '">' + ds.icon(f.done || f.error ? 'trash' : 'x') + '</button></li>';
      }).join('');
      zone.classList.toggle('is-disabled', full());
      zone.setAttribute('aria-disabled', String(full()));
      root.dispatchEvent(new CustomEvent('ds-upload-change', { bubbles: true, detail: { files: files.filter(f => f.done).map(f => ({ name: f.name, size: f.size })) } }));
    }
    function add(fileList) {
      // a rejected file from an earlier try leaves the list: errors are about the files just added
      for (let i = files.length; i--;) if (files[i].error) files.splice(i, 1);
      [...fileList].forEach(file => {
        const ext = '.' + (file.name.split('.').pop() || '').toLowerCase();
        const f = { name: file.name, size: file.size, progress: 0, done: false };
        if (full()) f.error = T('ครบจำนวนไฟล์สูงสุดแล้ว', 'File limit reached');
        else if (accept.length && !accept.includes(ext)) f.error = T('ไม่รองรับไฟล์ประเภทนี้ (' + accept.join(', ') + ')', 'File type not allowed (' + accept.join(', ') + ')');
        else if (file.size > maxMB * 1048576) f.error = T('ไฟล์ใหญ่เกิน ' + maxMB + ' MB', 'Larger than ' + maxMB + ' MB');
        files.push(f);
        if (!f.error) {
          const tick = setInterval(() => {
            f.progress = Math.min(100, f.progress + 18 + Math.random() * 20);
            if (f.progress >= 100) { f.done = true; clearInterval(tick); }
            render();
          }, 180);
        }
      });
      render();
    }
    zone.addEventListener('click', () => { if (!full()) input.click(); });
    zone.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !full()) { e.preventDefault(); input.click(); } });
    input.addEventListener('change', () => { add(input.files); input.value = ''; });
    zone.addEventListener('dragover', e => { e.preventDefault(); if (!full()) zone.classList.add('is-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('is-over'));
    zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('is-over'); if (!full()) add(e.dataTransfer.files); });
    list.addEventListener('click', e => {
      const b = e.target.closest('button[data-i]');
      if (b) { files.splice(+b.dataset.i, 1); render(); }
    });
    render();
  }

  // ======================= wizard =======================
  function enhanceWizard(root) {
    if (root.dataset.dsDone) return;
    root.dataset.dsDone = '1';
    root.classList.add('ds-wizard');
    const steps = [...root.querySelectorAll('.ds-steps > .ds-step')];
    const panels = [...root.querySelectorAll('[data-ds-step]')];
    const progress = root.querySelector('.ds-wizard-progress');
    let cur = Math.max(0, steps.findIndex(s => s.classList.contains('is-current')));
    function show(i) {
      cur = Math.max(0, Math.min(i, panels.length - 1));
      panels.forEach((p, k) => (p.hidden = k !== cur));
      steps.forEach((s, k) => {
        s.classList.toggle('is-done', k < cur);
        s.classList.toggle('is-current', k === cur);
        s.setAttribute('aria-current', k === cur ? 'step' : 'false');
        s.style.cursor = k < cur ? 'pointer' : '';
      });
      root.querySelectorAll('[data-ds-prev]').forEach(b => (b.hidden = cur === 0));
      root.querySelectorAll('[data-ds-next]').forEach(b => (b.hidden = cur === panels.length - 1));
      root.querySelectorAll('[data-ds-finish]').forEach(b => (b.hidden = cur !== panels.length - 1));
      if (progress) progress.textContent = T('ขั้นที่ ' + (cur + 1) + ' จาก ' + panels.length, 'Step ' + (cur + 1) + ' of ' + panels.length);
      root.dispatchEvent(new CustomEvent('ds-step', { bubbles: true, detail: { index: cur } }));
    }
    function valid() {
      let ok = true, first = null;
      panels[cur].querySelectorAll('input, select, textarea').forEach(f => {
        if (f.type === 'hidden' || f.closest('[hidden]')) return;
        const bad = !f.checkValidity();
        f.setAttribute('aria-invalid', String(bad));
        const trig = f.closest('.ds-combobox') && f.closest('.ds-combobox').querySelector('.ds-combobox-trigger');
        if (trig) trig.classList.toggle('is-invalid', bad);
        if (bad && !first) first = trig || f;
        ok = ok && !bad;
      });
      if (first) first.focus();
      return ok;
    }
    root.addEventListener('click', e => {
      if (e.target.closest('[data-ds-next]')) { if (valid()) show(cur + 1); }
      else if (e.target.closest('[data-ds-prev]')) show(cur - 1);
      else {
        const s = e.target.closest('.ds-steps > .ds-step');
        if (s && steps.indexOf(s) < cur) show(steps.indexOf(s));
      }
    });
    show(cur);
  }

  // ======================= radio group error =======================
  // One message for the whole group, from data-err-required on any of its radios. The invalid event
  // fires on every radio of the group, after the page's own click handlers, so this text is the last word.
  function radiosOf(r) {
    const all = r.form ? [...r.form.elements] : [...document.querySelectorAll('input[type="radio"]')].filter(x => !x.form);
    return all.filter(x => x.type === 'radio' && x.name === r.name);
  }
  function groupBox(radios) {
    return radios[0].closest('[role="radiogroup"], fieldset');
  }
  function groupError(radios, make) {
    const box = groupBox(radios);
    const ids = [box, ...radios].filter(Boolean).map(el => el.getAttribute('aria-describedby') || '').join(' ').split(/\s+/).filter(Boolean);
    for (const id of ids) { const el = document.getElementById(id); if (el && el.classList.contains('ds-error')) return el; }
    if (box) {
      const near = box.querySelector(':scope > .ds-error') || (box.parentElement && box.parentElement.querySelector(':scope > .ds-error'));
      if (near) return near;
    }
    if (!make) return null;
    const err = document.createElement('span');
    err.className = 'ds-error';
    err.id = nextId('ds-radio-err');
    const owners = box ? [box] : radios;
    owners.forEach(el => el.setAttribute('aria-describedby', ((el.getAttribute('aria-describedby') || '') + ' ' + err.id).trim()));
    const after = box || radios[radios.length - 1].closest('label') || radios[radios.length - 1];
    after.after(err);
    return err;
  }
  function markGroup(radios, msg) {
    const box = groupBox(radios);
    radios.forEach(x => x.setAttribute('aria-invalid', String(!!msg)));
    if (box && box.getAttribute('role') === 'radiogroup') box.setAttribute('aria-invalid', String(!!msg));
    const err = groupError(radios, !!msg);
    if (!err) return;
    if (msg) { err.textContent = msg; err.hidden = false; err.dataset.dsGroupErr = '1'; }
    else if (err.dataset.dsGroupErr) { err.textContent = ''; err.hidden = true; delete err.dataset.dsGroupErr; }
  }
  document.addEventListener('invalid', e => {
    const r = e.target;
    if (r.type !== 'radio' || !r.name || !r.validity.valueMissing) return;
    const radios = radiosOf(r);
    const msg = radios.map(x => x.dataset.errRequired).find(Boolean);
    if (msg) markGroup(radios, msg);
  }, true);
  document.addEventListener('change', e => {
    const r = e.target;
    if (r.type !== 'radio' || !r.name) return;
    const radios = radiosOf(r);
    if (radios.some(x => x.dataset.errRequired)) markGroup(radios, '');
  });
  document.addEventListener('reset', e => {
    if (e.defaultPrevented) return;
    const names = new Set([...e.target.elements].filter(x => x.type === 'radio' && x.name && x.dataset.errRequired).map(x => x.name));
    names.forEach(n => markGroup([...e.target.elements].filter(x => x.type === 'radio' && x.name === n), ''));
  });

  // ======================= result dialog =======================
  const RESULT_ICON = { success: 'check', error: 'x', warning: 'alert' };
  let resultSeq = 0;
  function result(opts) {
    const o = Object.assign({ type: 'success', title: '', message: '', ok: T('ตกลง', 'OK') }, opts || {});
    const d = document.createElement('dialog'), id = 'ds-result-' + (++resultSeq);
    d.className = 'ds-dialog ds-dialog-sm';
    d.setAttribute('aria-labelledby', id + '-title');
    if (o.message) d.setAttribute('aria-describedby', id + '-msg');
    d.innerHTML = '<div class="ds-result ds-result-' + esc(o.type) + '"><div class="ds-result-icon">' + ds.icon(RESULT_ICON[o.type] || 'info') + '</div>' +
      '<h2 class="ds-result-title" id="' + id + '-title">' + esc(o.title) + '</h2>' + (o.message ? '<p class="ds-result-message" id="' + id + '-msg">' + esc(o.message) + '</p>' : '') +
      '</div><div class="ds-dialog-footer"><button class="ds-btn ' + (o.type === 'error' ? 'ds-btn-danger' : 'ds-btn-primary') + '" value="ok">' + esc(o.ok) + '</button></div>';
    document.body.appendChild(d);
    return new Promise(resolve => {
      d.addEventListener('click', e => { if (e.target.closest('button[value]')) d.close('ok'); });
      d.addEventListener('close', () => { resolve(); d.remove(); });
      d.showModal();
      d.querySelector('button').focus();
    });
  }

  ds._enhancers.push(root => {
    root.querySelectorAll('select[data-ds-combobox]').forEach(enhanceCombobox);
    root.querySelectorAll('[data-ds-count]').forEach(enhanceCounter);
    root.querySelectorAll('[data-ds-upload]').forEach(enhanceUpload);
    root.querySelectorAll('[data-ds-wizard]').forEach(enhanceWizard);
  });
  Object.assign(ds, { result });
})();

/* ---- kit/js/dates.js ---- */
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

/* ---- kit/js/charts.js ---- */
/* Brandkit charts: line, bar and donut drawn as SVG, colored by --color-chart-1..8.

   ds.chart(el, config)  or  <div data-ds-chart><script type="application/json">{config}</script></div>
   config = {
     type: 'line' | 'bar' | 'donut',
     title, subtitle,
     labels: ['ม.ค.', 'ก.พ.', ...],               // x categories (line, bar) or slices (donut)
     series: [{ name, data: [..], color: 1-8, dash: true }],   // donut: one series
     stacked: false,         // bar
     area: false,            // line: 10% fill under each line
     format: 'number' | 'percent' | 'compact' | 'baht' | fn(v),
     height: 240,
     table: true             // "view as table" under the chart (keep it unless the data is shown elsewhere)
   }
   Rules from the dataviz method: series keep their color slot in a fixed order; status colors are
   never series; text uses text colors, not the series color; one y axis; hover gives a tooltip;
   >= 2 series get a legend.
*/
(function () {
  'use strict';
  const ds = window.ds;
  const NS = 'http://www.w3.org/2000/svg';
  const lang = () => ((document.documentElement.lang || 'th').startsWith('th') ? 'th' : 'en');
  const T = { th: { table: 'ดูเป็นตาราง', total: 'รวม', item: 'รายการ', empty: 'ยังไม่มีข้อมูล' }, en: { table: 'View as table', total: 'Total', item: 'Item', empty: 'No data yet' } };

  function el(tag, attrs, parent, text) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  function h(tag, cls, parent, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  function formatter(f) {
    if (typeof f === 'function') return f;
    const loc = lang() === 'th' ? 'th-TH' : 'en-US';
    const opts = f === 'percent' ? { style: 'percent', maximumFractionDigits: 1 }
      : f === 'compact' ? { notation: 'compact', maximumFractionDigits: 1 }
      : f === 'baht' ? { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }
      : { maximumFractionDigits: 2 };
    const nf = new Intl.NumberFormat(loc, opts);
    return v => (v == null || isNaN(v) ? '–' : nf.format(v));
  }
  const color = (s, i) => 'var(--color-chart-' + (((s.color || i + 1) - 1) % 8 + 1) + ')';

  // "nice" axis: 4-6 ticks on round numbers
  function ticks(min, max, count) {
    if (min === max) { max = min + 1; }
    const span = max - min, raw = span / (count || 5);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw);
    const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step, out = [];
    for (let v = lo; v <= hi + step / 2; v += step) out.push(+v.toFixed(10));
    return out;
  }
  // a bar with a 4px rounded data end and a square end at the baseline
  function barPath(x, y0, w, y1, r) {
    const up = y1 < y0, hgt = Math.abs(y0 - y1);
    r = Math.min(r, w / 2, hgt);
    if (hgt < 0.5) return '';
    if (up) return 'M' + x + ',' + y0 + 'V' + (y1 + r) + 'Q' + x + ',' + y1 + ' ' + (x + r) + ',' + y1 + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y1 + ' ' + (x + w) + ',' + (y1 + r) + 'V' + y0 + 'Z';
    return 'M' + x + ',' + y0 + 'V' + (y1 - r) + 'Q' + x + ',' + y1 + ' ' + (x + r) + ',' + y1 + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y1 + ' ' + (x + w) + ',' + (y1 - r) + 'V' + y0 + 'Z';
  }

  function tooltip(plot) {
    let tip = plot.querySelector('.ds-chart-tip');
    if (!tip) { tip = h('div', 'ds-chart-tip', plot); tip.hidden = true; tip.setAttribute('aria-hidden', 'true'); }
    return {
      show(title, rows, x, y) {
        tip.textContent = '';
        if (title) h('div', 'ds-chart-tip-title', tip, title);
        rows.forEach(r => {
          const row = h('div', 'ds-chart-tip-row', tip);
          const i = h('i', null, row); i.style.background = r.color; if (r.square) { i.style.height = '10px'; i.style.borderRadius = '2px'; }
          h('span', null, row, r.name);
          const b = h('b', null, row, r.value); b.style.marginLeft = 'auto';
        });
        tip.hidden = false;
        const pw = plot.clientWidth, tw = tip.offsetWidth, th = tip.offsetHeight;
        let left = x + 12; if (left + tw > pw) left = x - tw - 12; if (left < 0) left = Math.max(0, Math.min(pw - tw, x - tw / 2));
        tip.style.left = left + 'px';
        tip.style.top = Math.max(0, y - th - 8) + 'px';
      },
      hide() { tip.hidden = true; },
    };
  }

  // ---------------- line & bar (shared axes) ----------------
  function cartesian(svgRoot, plot, cfg, W, H, fmt) {
    const labels = cfg.labels || [], series = cfg.series || [], n = labels.length;
    const stacked = cfg.type === 'bar' && cfg.stacked;
    let lo = Infinity, hi = -Infinity;
    if (stacked) labels.forEach((_, i) => {
      let p = 0, m = 0;
      series.forEach(s => { const v = +s.data[i] || 0; if (v >= 0) p += v; else m += v; });
      hi = Math.max(hi, p); lo = Math.min(lo, m);
    });
    else series.forEach(s => s.data.forEach(v => { if (v != null) { hi = Math.max(hi, v); lo = Math.min(lo, v); } }));
    if (!isFinite(hi)) { hi = 1; lo = 0; }
    if (cfg.type === 'bar' || cfg.zero !== false) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
    const ys = ticks(lo, hi, H < 200 ? 4 : 5);
    const yMin = ys[0], yMax = ys[ys.length - 1];

    // left margin from the widest tick label
    const probe = el('text', { x: 0, y: 0 }, svgRoot);
    let lw = 0;
    ys.forEach(v => { probe.textContent = fmt(v); lw = Math.max(lw, probe.getComputedTextLength ? probe.getComputedTextLength() : 30); });
    probe.remove();
    const m = { t: 8, r: cfg.type === 'line' ? 12 : 4, b: 26, l: Math.ceil(lw) + 10 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const y = v => m.t + ph - (v - yMin) / (yMax - yMin) * ph;
    const band = pw / Math.max(n, 1);
    const x = i => cfg.type === 'line' ? m.l + (n === 1 ? pw / 2 : i * pw / (n - 1)) : m.l + band * i + band / 2;

    const gGrid = el('g', {}, svgRoot);
    ys.forEach(v => {
      el('line', { class: v === 0 ? 'ds-chart-axis' : 'ds-chart-grid', x1: m.l, x2: W - m.r, y1: Math.round(y(v)) + 0.5, y2: Math.round(y(v)) + 0.5 }, gGrid);
      el('text', { x: m.l - 8, y: y(v), 'text-anchor': 'end', 'dominant-baseline': 'middle' }, gGrid, fmt(v));
    });
    // x labels: skip some so they never collide
    const probe2 = el('text', {}, svgRoot);
    let maxW = 0;
    labels.forEach(l => { probe2.textContent = l; maxW = Math.max(maxW, probe2.getComputedTextLength ? probe2.getComputedTextLength() : 30); });
    probe2.remove();
    const room = cfg.type === 'line' ? pw / Math.max(n - 1, 1) : band;
    const every = Math.max(1, Math.ceil((maxW + 12) / room));
    labels.forEach((l, i) => {
      if (i % every && i !== n - 1) return;
      if (i === n - 1 && i % every && (n - 1) % every < every / 2 + 0.5) return;
      const anchor = cfg.type === 'line' ? (i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle') : 'middle';
      el('text', { x: x(i), y: H - 6, 'text-anchor': anchor }, gGrid, l);
    });

    const marks = el('g', {}, svgRoot);
    const tip = tooltip(plot);
    const rows = i => series.map((s, k) => ({ name: s.name, value: fmt(s.data[i]), color: color(s, k), square: cfg.type === 'bar' }));

    if (cfg.type === 'line') {
      series.forEach((s, k) => {
        const pts = s.data.map((v, i) => (v == null ? null : [x(i), y(v)]));
        let d = '', started = false;
        pts.forEach(p => { if (!p) { started = false; return; } d += (started ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); started = true; });
        if (cfg.area && !s.dash) { // a dashed line (plan, target) is a reference, not an amount: no fill
          const valid = pts.filter(Boolean);
          if (valid.length > 1) el('path', { d: d + 'L' + valid[valid.length - 1][0] + ',' + y(Math.max(yMin, 0)) + 'L' + valid[0][0] + ',' + y(Math.max(yMin, 0)) + 'Z', fill: color(s, k), 'fill-opacity': 0.1, stroke: 'none' }, marks);
        }
        el('path', { class: 'ds-chart-mark', d, fill: 'none', stroke: color(s, k), 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-dasharray': s.dash ? '5 4' : null }, marks);
        const last = pts.map((p, i) => [p, i]).filter(a => a[0]).pop();
        if (last) el('circle', { cx: last[0][0], cy: last[0][1], r: 4, fill: color(s, k), stroke: 'var(--color-surface)', 'stroke-width': 2 }, marks);
      });
      // the single series gets its last value written next to the end dot
      if (series.length === 1) {
        const s = series[0], i = s.data.length - 1;
        if (s.data[i] != null) el('text', { class: 'ds-chart-value', x: x(i) - 8, y: y(s.data[i]) - 10, 'text-anchor': 'end' }, marks, fmt(s.data[i]));
      }
      const cross = el('line', { class: 'ds-chart-cross', y1: m.t, y2: m.t + ph, visibility: 'hidden' }, svgRoot);
      const dots = series.map((s, k) => el('circle', { r: 4, fill: color(s, k), stroke: 'var(--color-surface)', 'stroke-width': 2, visibility: 'hidden', 'pointer-events': 'none' }, svgRoot));
      const hit = el('rect', { x: m.l, y: m.t, width: pw, height: ph, fill: 'transparent' }, svgRoot);
      hit.addEventListener('pointermove', e => {
        const r = svgRoot.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width;
        const i = Math.max(0, Math.min(n - 1, Math.round((px - m.l) / (pw / Math.max(n - 1, 1)))));
        const cx = Math.round(x(i)) + 0.5;
        cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.setAttribute('visibility', 'visible');
        series.forEach((s, k) => {
          if (s.data[i] == null) { dots[k].setAttribute('visibility', 'hidden'); return; }
          dots[k].setAttribute('cx', x(i)); dots[k].setAttribute('cy', y(s.data[i])); dots[k].setAttribute('visibility', 'visible');
        });
        const top = Math.min(...series.map(s => (s.data[i] == null ? H : y(s.data[i]))));
        tip.show(labels[i], rows(i).map(r => Object.assign(r, { square: false })), x(i) * r.width / W, top * r.height / H);
      });
      hit.addEventListener('pointerleave', () => { cross.setAttribute('visibility', 'hidden'); dots.forEach(d => d.setAttribute('visibility', 'hidden')); tip.hide(); });
    } else {
      const groups = stacked ? 1 : series.length;
      const gap = 2;
      const bw = Math.max(2, Math.min(24, (band * 0.7 - gap * (groups - 1)) / groups));
      const total = bw * groups + gap * (groups - 1);
      const showValues = cfg.values !== false && series.length === 1 && every === 1 && bw >= 16;
      labels.forEach((_, i) => {
        const g = el('g', { class: 'ds-chart-mark' }, marks);
        let pos = 0, neg = 0;
        const top = series.map(s => +s.data[i] || 0);
        // the outermost segment of a stack carries the rounded end
        const lastPos = stacked ? top.map((v, k) => (v > 0 ? k : -1)).filter(k => k >= 0).pop() : -1;
        const lastNeg = stacked ? top.map((v, k) => (v < 0 ? k : -1)).filter(k => k >= 0).pop() : -1;
        series.forEach((s, k) => {
          const v = +s.data[i] || 0;
          if (!v) return;
          let x0, b0, b1, r = 4;
          if (stacked) {
            x0 = x(i) - bw / 2;
            const base = v >= 0 ? pos : neg;
            b0 = y(base); b1 = y(base + v);
            if (v >= 0) pos += v; else neg += v;
            // 2px surface gap between stacked segments
            if (base !== 0) b0 += v >= 0 ? -gap : gap;
            r = (v >= 0 ? k === lastPos : k === lastNeg) ? 4 : 0;
          } else {
            x0 = x(i) - total / 2 + k * (bw + gap);
            b0 = y(0); b1 = y(v);
          }
          el('path', { d: barPath(x0, b0, bw, b1, r), fill: color(s, k) }, g);
          if (showValues) el('text', { class: 'ds-chart-value', x: x0 + bw / 2, y: v >= 0 ? b1 - 6 : b1 + 14, 'text-anchor': 'middle' }, g, fmt(v));
        });
        const hit = el('rect', { x: m.l + band * i, y: m.t, width: band, height: ph, fill: 'transparent' }, g);
        hit.addEventListener('pointerenter', () => {
          plot.classList.add('is-hovering'); g.classList.add('is-hover');
          const r = svgRoot.getBoundingClientRect();
          const rs = rows(i);
          if (stacked && series.length > 1) rs.push({ name: T[lang()].total, value: fmt(top.reduce((a, b) => a + b, 0)), color: 'transparent' });
          tip.show(labels[i], rs, x(i) * r.width / W, y(Math.max(pos, 0)) * r.height / H);
        });
        hit.addEventListener('pointerleave', () => { plot.classList.remove('is-hovering'); g.classList.remove('is-hover'); tip.hide(); });
      });
    }
  }

  // ---------------- donut ----------------
  function donut(svgRoot, plot, cfg, W, H, fmt) {
    const s = (cfg.series || [])[0] || { data: [] };
    const labels = cfg.labels || [];
    const vals = s.data.map(v => Math.max(0, +v || 0));
    const sum = vals.reduce((a, b) => a + b, 0) || 1;
    const R = Math.min(W, H) / 2 - 4, r0 = R * 0.62, cx = W / 2, cy = H / 2;
    const tip = tooltip(plot);
    let a = -Math.PI / 2;
    const pt = (ang, rad) => [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)];
    vals.forEach((v, i) => {
      if (!v) return;
      const a1 = a + v / sum * Math.PI * 2;
      const big = a1 - a > Math.PI ? 1 : 0;
      let d;
      if (v === sum) d = 'M' + (cx - R) + ',' + cy + 'a' + R + ',' + R + ' 0 1,0 ' + 2 * R + ',0a' + R + ',' + R + ' 0 1,0 ' + -2 * R + ',0M' + (cx - r0) + ',' + cy + 'a' + r0 + ',' + r0 + ' 0 1,1 ' + 2 * r0 + ',0a' + r0 + ',' + r0 + ' 0 1,1 ' + -2 * r0 + ',0Z';
      else {
        const [x1, y1] = pt(a, R), [x2, y2] = pt(a1, R), [x3, y3] = pt(a1, r0), [x4, y4] = pt(a, r0);
        d = 'M' + x1 + ',' + y1 + 'A' + R + ',' + R + ' 0 ' + big + ',1 ' + x2 + ',' + y2 + 'L' + x3 + ',' + y3 + 'A' + r0 + ',' + r0 + ' 0 ' + big + ',0 ' + x4 + ',' + y4 + 'Z';
      }
      const c = color({ color: (cfg.colors || [])[i] }, i);
      // 2px surface line between slices
      const p = el('path', { class: 'ds-chart-mark', d, fill: c, stroke: 'var(--color-surface)', 'stroke-width': 2, 'stroke-linejoin': 'round', 'fill-rule': 'evenodd' }, svgRoot);
      const mid = (a + a1) / 2;
      p.addEventListener('pointerenter', () => {
        plot.classList.add('is-hovering'); p.classList.add('is-hover');
        const r = svgRoot.getBoundingClientRect(), [tx, ty] = pt(mid, R);
        tip.show(null, [{ name: labels[i], value: fmt(v) + ' · ' + Math.round(v / sum * 100) + '%', color: c, square: true }], tx * r.width / W, ty * r.height / H);
      });
      p.addEventListener('pointerleave', () => { plot.classList.remove('is-hovering'); p.classList.remove('is-hover'); tip.hide(); });
      a = a1;
    });
    el('text', { class: 'ds-chart-center', x: cx, y: cy - 2, 'text-anchor': 'middle', 'dominant-baseline': 'auto' }, svgRoot, cfg.center != null ? cfg.center : fmt(vals.reduce((x, y) => x + y, 0)));
    el('text', { x: cx, y: cy + 18, 'text-anchor': 'middle' }, svgRoot, cfg.centerLabel || s.name || T[lang()].total);
  }

  function legend(root, cfg, fmt) {
    const ul = h('ul', 'ds-chart-legend', root);
    if (cfg.type === 'donut') {
      const s = cfg.series[0], sum = s.data.reduce((a, b) => a + (+b || 0), 0) || 1;
      (cfg.labels || []).forEach((l, i) => {
        const li = h('li', null, ul); const sw = h('i', null, li); sw.style.background = color({ color: (cfg.colors || [])[i] }, i);
        h('span', null, li, l); h('b', null, li, Math.round((+s.data[i] || 0) / sum * 100) + '%');
      });
      return;
    }
    cfg.series.forEach((s, k) => {
      const li = h('li', null, ul);
      const sw = h('i', cfg.type === 'line' ? (s.dash ? 'is-dash' : 'is-line') : null, li);
      if (s.dash) sw.style.borderColor = color(s, k); else sw.style.background = color(s, k);
      h('span', null, li, s.name);
    });
  }

  function table(root, cfg, fmt) {
    const d = h('details', 'ds-chart-table', root);
    h('summary', null, d, T[lang()].table);
    const t = h('table', 'ds-table ds-table-compact', d);
    const hr = h('tr', null, h('thead', null, t));
    h('th', null, hr, cfg.type === 'donut' ? T[lang()].item : '');
    const series = cfg.series || [];
    series.forEach(s => { const th = h('th', 'is-num', hr, s.name || T[lang()].total); th.scope = 'col'; });
    const tb = h('tbody', null, t);
    (cfg.labels || []).forEach((l, i) => {
      const tr = h('tr', null, tb);
      const th = h('th', null, tr, l); th.scope = 'row'; th.style.fontWeight = 'inherit';
      series.forEach(s => h('td', 'is-num', tr, fmt(s.data[i])));
    });
  }

  function draw(root) {
    const cfg = root._dsChart;
    const fmt = formatter(cfg.format);
    root.textContent = '';
    root.classList.add('ds-chart');
    if (cfg.title || cfg.subtitle) {
      const head = h('div', 'ds-chart-head', root), t = h('div', null, head);
      if (cfg.title) h('div', 'ds-chart-title', t, cfg.title);
      if (cfg.subtitle) h('div', 'ds-chart-sub', t, cfg.subtitle);
    }
    const plot = h('div', 'ds-chart-plot', root);
    // no series yet (data still loading): an empty state instead of a crash; call ds.chart again with data
    if (!(cfg.series || []).some(s => (s.data || []).length)) { const e = h('div', 'ds-empty', plot); h('p', null, e, T[lang()].empty); root._dsW = 0; return; }
    const W = Math.max(160, Math.round(plot.clientWidth || root.clientWidth || 480));
    const H = cfg.height || (cfg.type === 'donut' ? 200 : 240);
    const svgRoot = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img', 'aria-label': cfg.title || cfg.label || '' }, plot);
    if (cfg.type === 'donut') { svgRoot.setAttribute('width', Math.min(W, H)); svgRoot.setAttribute('viewBox', '0 0 ' + Math.min(W, H) + ' ' + H); svgRoot.style.width = Math.min(W, H) + 'px'; svgRoot.style.margin = '0 auto'; donut(svgRoot, plot, cfg, Math.min(W, H), H, fmt); }
    else cartesian(svgRoot, plot, cfg, W, H, fmt);
    if (cfg.type === 'donut' || (cfg.series || []).length > 1) legend(root, cfg, fmt);
    if (cfg.table !== false) table(root, cfg, fmt);
    root._dsW = W;
  }

  const ro = 'ResizeObserver' in window ? new ResizeObserver(entries => entries.forEach(e => {
    const root = e.target;
    if (root._dsChart && Math.abs(Math.round(e.contentRect.width) - (root._dsW || 0)) > 4) draw(root);
  })) : null;

  function chart(target, cfg) {
    const root = typeof target === 'string' ? document.querySelector(target) : target;
    if (!root) return null;
    root._dsChart = Object.assign({ type: 'line', labels: [], series: [] }, cfg);
    draw(root);
    if (ro) ro.observe(root);
    return { update(next) { Object.assign(root._dsChart, next); draw(root); }, el: root };
  }

  ds._enhancers.push(rootEl => {
    rootEl.querySelectorAll('[data-ds-chart]:not([data-ds-done])').forEach(n => {
      n.setAttribute('data-ds-done', '');
      const s = n.querySelector('script[type="application/json"]');
      try { chart(n, s ? JSON.parse(s.textContent) : {}); } catch (err) { console.warn('[ds] chart config is not valid JSON', err); }
    });
  });
  // theme changes swap CSS variables only, so nothing to redraw
  ds.chart = chart;
})();

/* ---- kit/js/datagrid.js ---- */
/* Brandkit DataGrid: an editable data table (role="grid").
   For a read-only list keep using <table class="ds-table">; use the data grid when people work IN the data.

   ds.datagrid(el, config)  or  <div data-ds-datagrid><script type="application/json">{config}</script></div>
   config = {
     label: 'โครงการ',                         // accessible name (and CSV file name)
     rowKey: 'id',
     columns: [{
       field, header,
       type: 'text' | 'number' | 'date' | 'select' | 'boolean',   // date values are ISO YYYY-MM-DD
       editable, required, min, max, maxLength, pattern, patternMessage, validate: fn(value,row) -> message|'',
       options: ['a', 'b'] | [{ value, label }],                    // select
       format: 'number' | 'baht' | 'percent' | fn, decimals,       // number
       width, frozen, hidden, sortable (true), filterable (true), total: 'sum' | 'avg' | 'count'
     }],
     rows: [{ id, ... }],
     pageSize: 10, pageSizes: [10, 25, 50, 100],
     selectable: true, addRow: true, rowActions: true, density: 'standard',
     newRow: () => ({ ... }),                   // defaults for "เพิ่มแถว"
     onSave: changes => Promise                 // {added, updated, deleted}; reject to keep the edits
   }
   Behaviour (from MUI X / AG Grid / Carbon / W3C APG research):
     sort: click a header = asc -> desc -> none; Shift+click adds a column (numbered 1, 2, 3)
     filter: header menu (applies at once) or the Filter panel (several rules, AND); chips above the grid
     edit: double-click, Enter, F2 or start typing; Enter saves and moves down, Tab moves right, Esc cancels
     edits stay pending (tinted cell, corner mark) until Save; sort and filter use the saved values
       so a row never jumps away while it is edited; Ctrl+Z / Ctrl+Y undo and redo
     keyboard: one Tab stop, arrows move, Home/End, Ctrl+Home/End, PageUp/PageDown change page,
       Shift+Space selects the row, Ctrl+A selects the page, Delete clears a cell
   Events on el: ds-datagrid-change {changes}, ds-datagrid-save {changes}
*/
(function () {
  'use strict';
  const ds = window.ds;
  const esc = ds._esc;
  const TXT = {
    th: {
      search: 'ค้นหา', filter: 'ตัวกรอง', columns: 'คอลัมน์', add: 'เพิ่มแถว', export: 'ส่งออก CSV',
      selected: n => 'เลือก ' + n + ' รายการ', bulkEdit: 'แก้ไขพร้อมกัน', duplicate: 'ทำซ้ำ', del: 'ลบ', restore: 'คืนค่า', revertRow: 'ยกเลิกการแก้ไขแถวนี้', clearSel: 'ยกเลิกการเลือก',
      sortBy: 'เรียงตาม', clearAll: 'ล้างทั้งหมด', changes: n => 'แก้ไข ' + n + ' รายการ', errors: n => n + ' ข้อผิดพลาด',
      discard: 'ยกเลิกการแก้ไข', save: 'บันทึก', undo: 'เลิกทำ (Ctrl+Z)', redo: 'ทำซ้ำ (Ctrl+Y)',
      showing: (a, b, n) => 'แสดง ' + a + '–' + b + ' จาก ' + n + ' รายการ', perPage: 'ต่อหน้า', prev: 'ก่อนหน้า', next: 'ถัดไป',
      empty: 'ไม่พบข้อมูล', emptyFiltered: 'ไม่มีรายการที่ตรงกับตัวกรอง', clearFilters: 'ล้างตัวกรอง',
      asc: 'เรียงน้อยไปมาก', desc: 'เรียงมากไปน้อย', unsort: 'ไม่เรียง', hide: 'ซ่อนคอลัมน์', freeze: 'ตรึงคอลัมน์', unfreeze: 'เลิกตรึงคอลัมน์',
      colMenu: 'เมนูคอลัมน์', rowMenu: 'เมนูแถว', selectRow: 'เลือกแถว', selectAll: 'เลือกทั้งหน้า',
      addRule: 'เพิ่มเงื่อนไข', apply: 'ใช้ตัวกรอง', and: 'และ', value: 'ค่า', to: 'ถึง', column: 'คอลัมน์', set: 'ใช้กับที่เลือก',
      density: 'ความหนาแน่น', compact: 'กะทัดรัด', standard: 'มาตรฐาน', comfortable: 'สบายตา', showAll: 'แสดงทั้งหมด', reset: 'คืนค่าเริ่มต้น', up: 'เลื่อนขึ้น', down: 'เลื่อนลง',
      total: 'รวม', avg: 'เฉลี่ย', count: 'จำนวน', yes: 'ใช่', no: 'ไม่ใช่',
      required: 'จำเป็นต้องกรอก', notNumber: 'ต้องเป็นตัวเลข', minV: v => 'ต้องไม่น้อยกว่า ' + v, maxV: v => 'ต้องไม่เกิน ' + v,
      maxLen: n => 'ยาวได้ไม่เกิน ' + n + ' ตัวอักษร', badDate: 'วันที่ไม่ถูกต้อง (วว/ดด/ปปปป)', badPattern: 'รูปแบบไม่ถูกต้อง',
      sorted: (c, d) => 'เรียงตาม ' + c + (d === 'asc' ? ' น้อยไปมาก' : ' มากไปน้อย'), unsorted: 'ยกเลิกการเรียง', found: n => 'พบ ' + n + ' รายการ',
      saved: 'บันทึกแล้ว', saveFail: 'บันทึกไม่สำเร็จ', fixFirst: n => 'แก้ไขข้อผิดพลาด ' + n + ' จุดก่อนบันทึก', undone: 'เลิกทำแล้ว', redone: 'ทำซ้ำแล้ว',
      discardQ: 'ยกเลิกการแก้ไขทั้งหมด?', discardMsg: n => 'การแก้ไข ' + n + ' รายการที่ยังไม่บันทึกจะหายไป', keep: 'แก้ไขต่อ',
      deleted: n => 'ทำเครื่องหมายลบ ' + n + ' แถว (บันทึกเพื่อยืนยัน)',
      ops: { contains: 'มีคำว่า', equals: 'เท่ากับ', starts: 'ขึ้นต้นด้วย', notContains: 'ไม่มีคำว่า', empty: 'ว่าง', notEmpty: 'ไม่ว่าง',
        eq: '=', ne: '≠', gt: '>', gte: '≥', lt: '<', lte: '≤', between: 'ระหว่าง', is: 'ตรงกับ', before: 'ก่อน', after: 'หลัง', anyOf: 'เป็นค่าใดค่าหนึ่ง', isTrue: 'ใช่', isFalse: 'ไม่ใช่' },
    },
    en: {
      search: 'Search', filter: 'Filters', columns: 'Columns', add: 'Add row', export: 'Export CSV',
      selected: n => n + ' selected', bulkEdit: 'Edit together', duplicate: 'Duplicate', del: 'Delete', restore: 'Restore', revertRow: 'Undo changes to row', clearSel: 'Clear selection',
      sortBy: 'Sorted by', clearAll: 'Clear all', changes: n => n + (n === 1 ? ' change' : ' changes'), errors: n => n + (n === 1 ? ' error' : ' errors'),
      discard: 'Discard', save: 'Save', undo: 'Undo (Ctrl+Z)', redo: 'Redo (Ctrl+Y)',
      showing: (a, b, n) => a + '–' + b + ' of ' + n, perPage: 'per page', prev: 'Previous', next: 'Next',
      empty: 'No data', emptyFiltered: 'No rows match the filters', clearFilters: 'Clear filters',
      asc: 'Sort ascending', desc: 'Sort descending', unsort: 'Unsort', hide: 'Hide column', freeze: 'Freeze column', unfreeze: 'Unfreeze column',
      colMenu: 'Column menu', rowMenu: 'Row menu', selectRow: 'Select row', selectAll: 'Select page',
      addRule: 'Add rule', apply: 'Apply', and: 'and', value: 'Value', to: 'to', column: 'Column', set: 'Apply to selected',
      density: 'Density', compact: 'Compact', standard: 'Standard', comfortable: 'Comfortable', showAll: 'Show all', reset: 'Reset', up: 'Move up', down: 'Move down',
      total: 'Total', avg: 'Average', count: 'Count', yes: 'Yes', no: 'No',
      required: 'Required', notNumber: 'Must be a number', minV: v => 'At least ' + v, maxV: v => 'At most ' + v,
      maxLen: n => 'At most ' + n + ' characters', badDate: 'Invalid date (dd/mm/yyyy)', badPattern: 'Invalid format',
      sorted: (c, d) => 'Sorted by ' + c + (d === 'asc' ? ', ascending' : ', descending'), unsorted: 'Sorting cleared', found: n => n + ' rows match',
      saved: 'Saved', saveFail: 'Could not save', fixFirst: n => 'Fix ' + n + ' error(s) before saving', undone: 'Undone', redone: 'Redone',
      discardQ: 'Discard all changes?', discardMsg: n => n + ' unsaved change(s) will be lost', keep: 'Keep editing',
      deleted: n => n + ' row(s) marked for deletion (save to confirm)',
      ops: { contains: 'contains', equals: 'equals', starts: 'starts with', notContains: 'does not contain', empty: 'is empty', notEmpty: 'is not empty',
        eq: '=', ne: '≠', gt: '>', gte: '≥', lt: '<', lte: '≤', between: 'between', is: 'is', before: 'before', after: 'after', anyOf: 'is any of', isTrue: 'yes', isFalse: 'no' },
    },
  };
  const OPS = {
    text: ['contains', 'equals', 'starts', 'notContains', 'empty', 'notEmpty'],
    number: ['eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'between', 'empty'],
    date: ['is', 'before', 'after', 'between', 'empty'],
    select: ['anyOf', 'empty'],
    boolean: ['isTrue', 'isFalse'],
  };
  const NO_VALUE = ['empty', 'notEmpty', 'isTrue', 'isFalse'];
  const WIDTH = { text: 200, number: 140, date: 132, select: 160, boolean: 96 };
  const isEmpty = v => v == null || v === '';
  let uid = 0;

  class DataGrid {
    constructor(root, cfg) {
      this.root = root;
      this.cfg = Object.assign({ rowKey: 'id', pageSize: 10, pageSizes: [10, 25, 50, 100], selectable: true, addRow: true, rowActions: true, density: 'standard', label: '' }, cfg);
      this.lang = (document.documentElement.lang || 'th').startsWith('th') ? 'th' : 'en';
      this.t = TXT[this.lang];
      this.loc = ds.dates ? ds.dates.locales[this.lang] : { era: 0 };
      this.collator = new Intl.Collator(this.lang === 'th' ? 'th' : 'en', { numeric: true, sensitivity: 'base' });
      this.id = 'dg' + (++uid);
      this.initialCols = this.cfg.columns.map(c => this.normCol(c));
      this.cols = this.initialCols.map(c => Object.assign({}, c));
      this.setRows(this.cfg.rows || [], true);
      this.sort = []; this.filters = []; this.quick = '';
      this.page = 0; this.pageSize = this.cfg.pageSize;
      this.selected = new Set(); this.lastSel = null;
      this.density = this.cfg.density;
      this.focus = { r: -1, c: 0 };
      this.editing = null; this.loading = false;
      this.build();
      this.render();
      addEventListener('beforeunload', e => { if (this.dirtyCount()) { e.preventDefault(); e.returnValue = ''; } });
    }

    // ---------- data ----------
    normCol(c) {
      const col = Object.assign({ type: 'text', sortable: true, filterable: true, editable: false }, c);
      col.header = col.header || col.field;
      if (col.options) col.options = col.options.map(o => (typeof o === 'object' ? o : { value: o, label: String(o) }));
      col.width = col.width || WIDTH[col.type] || 160;
      return col;
    }
    setRows(rows, first) {
      const k = this.cfg.rowKey;
      this.rows = rows.map(r => { const o = Object.assign({}, r); if (o[k] == null) o[k] = 'r' + (++uid); return o; });
      this.edits = new Map(); this.added = new Set(); this.deleted = new Set();
      this.history = []; this.future = [];
      if (!first) { this.selected.clear(); this.render(); }  // render() keeps the page when it still exists
    }
    key(row) { return String(row[this.cfg.rowKey]); }
    rowByKey(k) { return this.rows.find(r => this.key(r) === k); }
    value(row, f) { const e = this.edits.get(this.key(row)); return e && f in e ? e[f] : row[f]; }
    visibleCols() { const v = this.cols.filter(c => !c.hidden); return v.filter(c => c.frozen).concat(v.filter(c => !c.frozen)); }
    col(f) { return this.cols.find(c => c.field === f); }

    text(col, v) {
      if (isEmpty(v)) return '';
      if (col.type === 'number') {
        if (typeof v !== 'number') return String(v);
        if (typeof col.format === 'function') return col.format(v);
        const loc = this.lang === 'th' ? 'th-TH' : 'en-US', d = col.decimals;
        const o = col.format === 'baht' ? { style: 'currency', currency: 'THB', minimumFractionDigits: d ?? 0, maximumFractionDigits: d ?? 2 }
          : col.format === 'percent' ? { style: 'percent', maximumFractionDigits: d ?? 1 }
          : { minimumFractionDigits: d ?? 0, maximumFractionDigits: d ?? 2 };
        return new Intl.NumberFormat(loc, o).format(v);
      }
      if (col.type === 'date') { const d = ds.dates && ds.dates.parseISO(v); return d ? ds.dates.format(d, this.loc) : String(v); }
      if (col.type === 'select') { const o = (col.options || []).find(x => String(x.value) === String(v)); return o ? o.label : String(v); }
      if (col.type === 'boolean') return v ? this.t.yes : this.t.no;
      return String(v);
    }
    validate(col, v, row) {
      const t = this.t;
      if (isEmpty(v)) return col.required ? t.required : '';
      if (col.type === 'number') {
        if (typeof v !== 'number' || isNaN(v)) return t.notNumber;
        if (col.min != null && v < col.min) return t.minV(this.text(col, col.min));
        if (col.max != null && v > col.max) return t.maxV(this.text(col, col.max));
      }
      if (col.type === 'date' && !(ds.dates && ds.dates.parseISO(v))) return t.badDate;
      if (col.type === 'date' && col.min && v < col.min) return t.minV(this.text(col, col.min));
      if (col.type === 'date' && col.max && v > col.max) return t.maxV(this.text(col, col.max));
      if (col.maxLength && String(v).length > col.maxLength) return t.maxLen(col.maxLength);
      if (col.pattern && !new RegExp(col.pattern).test(String(v))) return col.patternMessage || t.badPattern;
      if (col.validate) { const m = col.validate(v, row); if (m && m !== true) return String(m); }
      return '';
    }
    // errors only where the user changed something (new rows: every editable field)
    errorOf(row, col) {
      const k = this.key(row);
      if (this.deleted.has(k) || !col.editable) return '';
      const e = this.edits.get(k);
      if (!this.added.has(k) && !(e && col.field in e)) return '';
      return this.validate(col, this.value(row, col.field), Object.assign({}, row, e || {}));
    }
    allErrors() {
      const out = [];
      this.rows.forEach(r => this.cols.forEach(c => { const m = this.errorOf(r, c); if (m) out.push({ row: r, col: c, msg: m }); }));
      return out;
    }
    dirtyCount() {
      let n = this.added.size + [...this.deleted].filter(k => !this.added.has(k)).length;
      this.edits.forEach((e, k) => { if (!this.added.has(k) && !this.deleted.has(k)) n += Object.keys(e).length; });
      return n;
    }
    getChanges() {
      const pick = r => { const o = Object.assign({}, r, this.edits.get(this.key(r)) || {}); return o; };
      return {
        added: this.rows.filter(r => this.added.has(this.key(r)) && !this.deleted.has(this.key(r))).map(pick),
        updated: [...this.edits.keys()].filter(k => !this.added.has(k) && !this.deleted.has(k) && this.rowByKey(k))
          .map(k => ({ key: k, changes: Object.assign({}, this.edits.get(k)), row: pick(this.rowByKey(k)) })),
        deleted: [...this.deleted].filter(k => !this.added.has(k)),
      };
    }

    // filtered + sorted on SAVED values; new rows stay on top
    view() {
      const vis = this.visibleCols();
      const q = this.quick.trim().toLowerCase();
      const pass = r => this.filters.every(f => this.test(f, r)) &&
        (!q || vis.some(c => this.text(c, r[c.field]).toLowerCase().includes(q)));
      const fresh = this.rows.filter(r => this.added.has(this.key(r)));
      const list = this.rows.filter(r => !this.added.has(this.key(r)) && pass(r));
      if (this.sort.length) {
        list.sort((a, b) => {
          for (const s of this.sort) {
            const c = this.col(s.field), va = a[s.field], vb = b[s.field];
            if (isEmpty(va) && isEmpty(vb)) continue;
            if (isEmpty(va)) return 1;
            if (isEmpty(vb)) return -1;
            let d = c.type === 'number' || c.type === 'boolean' ? (va > vb ? 1 : va < vb ? -1 : 0)
              : c.type === 'select' ? this.collator.compare(this.text(c, va), this.text(c, vb))
              : c.type === 'date' ? (va > vb ? 1 : va < vb ? -1 : 0) : this.collator.compare(String(va), String(vb));
            if (d) return s.dir === 'asc' ? d : -d;
          }
          return 0;
        });
      }
      return fresh.concat(list);
    }
    test(f, r) {
      const c = this.col(f.field);
      if (!c) return true;
      const v = r[f.field];
      switch (f.op) {
        case 'empty': return isEmpty(v);
        case 'notEmpty': return !isEmpty(v);
        case 'isTrue': return !!v;
        case 'isFalse': return !v;
      }
      if (f.op === 'anyOf') return !f.value || !f.value.length || f.value.map(String).includes(String(v));
      if (isEmpty(f.value) && f.op !== 'between') return true;
      if (c.type === 'text') {
        const s = String(v ?? '').toLowerCase(), q = String(f.value).toLowerCase();
        return f.op === 'contains' ? s.includes(q) : f.op === 'notContains' ? !s.includes(q) : f.op === 'equals' ? s === q : s.startsWith(q);
      }
      if (isEmpty(v)) return false;
      const num = c.type === 'number';
      const a = num ? +f.value : f.value, b = num ? +f.value2 : f.value2;
      switch (f.op) {
        case 'eq': case 'is': return v === a || (num && +v === a);
        case 'ne': return +v !== a;
        case 'gt': case 'after': return v > a;
        case 'gte': return v >= a;
        case 'lt': case 'before': return v < a;
        case 'lte': return v <= a;
        case 'between': return (isEmpty(f.value) || v >= a) && (isEmpty(f.value2) || v <= b);
      }
      return true;
    }

    // ---------- edits & history ----------
    put(k, f, val) {
      const row = this.rowByKey(k);
      const e = Object.assign({}, this.edits.get(k) || {});
      if (!this.added.has(k) && (row[f] === val || (isEmpty(row[f]) && isEmpty(val)))) delete e[f]; else e[f] = val;
      if (Object.keys(e).length) this.edits.set(k, e); else this.edits.delete(k);
    }
    record(ops) { if (ops.length) { this.history.push(ops); this.future = []; } this.changed(); }
    setValue(k, f, val) {
      const row = this.rowByKey(k), before = this.value(row, f);
      if (before === val || (isEmpty(before) && isEmpty(val))) return;
      this.put(k, f, val);
      this.record([{ type: 'set', k, f, before, after: val }]);
      const m = this.errorOf(row, this.col(f));
      if (m) this.say(this.col(f).header + ': ' + m);
    }
    apply(ops, back) {
      (back ? ops.slice().reverse() : ops).forEach(op => {
        if (op.type === 'set') this.put(op.k, op.f, back ? op.before : op.after);
        else if (op.type === 'delete') op.keys.forEach(k => (back ? this.deleted.delete(k) : this.deleted.add(k)));
        else if (op.type === 'add') {
          if (back) { this.rows = this.rows.filter(r => this.key(r) !== op.k); this.added.delete(op.k); this.edits.delete(op.k); }
          else { this.rows.unshift(op.row); this.added.add(op.k); if (op.edits) this.edits.set(op.k, Object.assign({}, op.edits)); }
        }
      });
    }
    undo() { const ops = this.history.pop(); if (!ops) return; this.apply(ops, true); this.future.push(ops); this.say(this.t.undone); this.changed(); }
    redo() { const ops = this.future.pop(); if (!ops) return; this.apply(ops, false); this.history.push(ops); this.say(this.t.redone); this.changed(); }
    changed() {
      this.render();
      this.root.dispatchEvent(new CustomEvent('ds-datagrid-change', { bubbles: true, detail: { changes: this.getChanges() } }));
    }
    addRow() {
      const k = 'new-' + (++uid);
      const defaults = this.cfg.newRow ? this.cfg.newRow() : {};
      const row = { [this.cfg.rowKey]: k };
      const edits = {};
      this.cols.forEach(c => { edits[c.field] = defaults[c.field] ?? (c.type === 'boolean' ? false : null); });
      const op = { type: 'add', k, row, edits };
      this.apply([op], false);
      this.record([op]);
      this.page = 0;
      const ci = this.visibleCols().findIndex(c => c.editable);
      this.focusCell(0, this.firstDataC() + Math.max(ci, 0));
      if (ci >= 0) this.startEdit();
    }
    duplicate(keys) {
      const ops = keys.map(src => {
        const r = this.rowByKey(src), k = 'new-' + (++uid), edits = {};
        this.cols.forEach(c => { edits[c.field] = this.value(r, c.field); });
        if (this.cfg.rowKey in edits) delete edits[this.cfg.rowKey];
        return { type: 'add', k, row: { [this.cfg.rowKey]: k }, edits };
      });
      this.apply(ops, false); this.record(ops);
    }
    remove(keys) {
      const op = { type: 'delete', keys: keys.filter(k => !this.deleted.has(k)) };
      if (!op.keys.length) return;
      this.apply([op], false); this.selected.clear(); this.record([op]);
      this.say(this.t.deleted(op.keys.length));
    }
    revertRow(k) {
      const row = this.rowByKey(k), ops = [];
      if (this.deleted.has(k)) ops.push({ type: 'delete', keys: [k], undoDelete: true });
      const e = this.edits.get(k) || {};
      if (!this.added.has(k)) Object.keys(e).forEach(f => ops.push({ type: 'set', k, f, before: e[f], after: row[f] }));
      ops.forEach(op => { if (op.undoDelete) this.deleted.delete(k); else this.put(op.k, op.f, op.after); });
      // stored so undo puts the edits back
      this.history.push(ops.map(op => (op.undoDelete ? { type: 'delete', keys: [k], inverse: true } : op)).map(op => op.inverse ? Object.assign({}, op, { type: 'undelete' }) : op));
      this.future = [];
      this.changed();
    }
    async save() {
      this.commitEdit();
      const errs = this.allErrors();
      if (errs.length) {
        this.say(this.t.fixFirst(errs.length));
        ds.toast(this.t.fixFirst(errs.length), { type: 'error' });
        this.goTo(errs[0].row, errs[0].col);
        return false;
      }
      const changes = this.getChanges();
      const btn = this.el.savebar.querySelector('[data-act="save"]');
      btn.disabled = true;
      try {
        this.root.dispatchEvent(new CustomEvent('ds-datagrid-save', { bubbles: true, detail: { changes } }));
        if (this.cfg.onSave) await this.cfg.onSave(changes);
      } catch (err) {
        btn.disabled = false;
        ds.toast((err && err.message) || this.t.saveFail, { type: 'error' });
        return false;
      }
      this.rows = this.rows.filter(r => !this.deleted.has(this.key(r))).map(r => Object.assign(r, this.edits.get(this.key(r)) || {}));
      this.edits.clear(); this.added.clear(); this.deleted.clear(); this.history = []; this.future = [];
      this.render();
      ds.toast(this.t.saved, { type: 'success' });
      return true;
    }
    async discard(ask) {
      const n = this.dirtyCount();
      if (!n) return;
      if (ask !== false && !(await ds.confirm({ title: this.t.discardQ, message: this.t.discardMsg(n), ok: this.t.discard, cancel: this.t.keep, danger: true }))) return;
      this.editing = null;
      this.rows = this.rows.filter(r => !this.added.has(this.key(r)));
      this.edits.clear(); this.added.clear(); this.deleted.clear(); this.history = []; this.future = [];
      this.changed();
    }

    // ---------- DOM ----------
    build() {
      const t = this.t, r = this.root;
      r.classList.add('ds-datagrid');
      r.textContent = '';
      const tpl = document.createElement('template');
      tpl.innerHTML =
        '<div class="ds-datagrid-toolbar">' +
          '<div class="ds-input-group ds-datagrid-search"><span class="ds-input-icon">' + ds.icon('search') + '</span>' +
          '<input class="ds-input ds-input-sm" type="search" placeholder="' + esc(t.search) + '" aria-label="' + esc(t.search) + '"></div>' +
          '<span class="ds-spacer"></span>' +
          '<button type="button" class="ds-btn ds-btn-sm" data-act="filters" aria-haspopup="dialog">' + ds.icon('filter') + '<span>' + esc(t.filter) + '</span><span class="ds-count" hidden></span></button>' +
          '<button type="button" class="ds-btn ds-btn-sm" data-act="columns" aria-haspopup="dialog">' + ds.icon('columns') + '<span class="ds-hide-sm">' + esc(t.columns) + '</span></button>' +
          '<button type="button" class="ds-btn ds-btn-sm ds-btn-icon" data-act="export" aria-label="' + esc(t.export) + '" data-ds-tooltip="' + esc(t.export) + '">' + ds.icon('download') + '</button>' +
          (this.cfg.addRow && this.cols.some(c => c.editable) ? '<button type="button" class="ds-btn ds-btn-sm ds-btn-primary" data-act="add">' + ds.icon('plus') + '<span>' + esc(t.add) + '</span></button>' : '') +
        '</div>' +
        '<div class="ds-datagrid-bulk" hidden><b></b>' +
          (this.cols.some(c => c.editable) ? '<button type="button" class="ds-btn ds-btn-sm" data-act="bulk">' + ds.icon('edit') + esc(t.bulkEdit) + '</button>' +
          '<button type="button" class="ds-btn ds-btn-sm" data-act="dup">' + ds.icon('copy') + esc(t.duplicate) + '</button>' +
          '<button type="button" class="ds-btn ds-btn-sm ds-btn-danger-outline" data-act="del">' + ds.icon('trash') + esc(t.del) + '</button>' : '') +
          '<span class="ds-spacer"></span><button type="button" class="ds-btn ds-btn-sm ds-btn-ghost" data-act="clearsel">' + esc(t.clearSel) + '</button></div>' +
        '<div class="ds-datagrid-chips" hidden></div>' +
        '<div class="ds-datagrid-scroll"><table class="ds-table ds-datagrid-table" role="grid"><colgroup></colgroup><thead></thead><tbody></tbody><tfoot></tfoot></table></div>' +
        '<div class="ds-datagrid-savebar" hidden role="region">' + ds.icon('edit') + '<span class="ds-datagrid-savebar-text"></span>' +
          '<button type="button" class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" data-act="undo" aria-label="' + esc(t.undo) + '" data-ds-tooltip="' + esc(t.undo) + '">' + ds.icon('undo') + '</button>' +
          '<button type="button" class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" data-act="redo" aria-label="' + esc(t.redo) + '" data-ds-tooltip="' + esc(t.redo) + '">' + ds.icon('redo') + '</button>' +
          '<span class="ds-spacer"></span><button type="button" class="ds-btn ds-btn-sm" data-act="discard">' + esc(t.discard) + '</button>' +
          '<button type="button" class="ds-btn ds-btn-sm ds-btn-primary" data-act="save">' + ds.icon('save') + esc(t.save) + '</button></div>' +
        '<div class="ds-table-footer"><span class="ds-datagrid-range"></span><span class="ds-spacer"></span>' +
          '<label class="ds-datagrid-size"><select class="ds-select ds-input-sm"></select><span>' + esc(t.perPage) + '</span></label>' +
          '<div class="ds-pagination"></div></div>' +
        '<div class="ds-sr-only" aria-live="polite"></div>' +
        '<div class="ds-panel ds-datagrid-pop" hidden role="dialog"></div>' +
        '<div class="ds-panel ds-datagrid-tip" hidden role="tooltip"></div>';
      r.appendChild(tpl.content);
      const q = s => r.querySelector(s);
      this.el = {
        toolbar: q('.ds-datagrid-toolbar'), search: q('.ds-datagrid-search input'), bulk: q('.ds-datagrid-bulk'), chips: q('.ds-datagrid-chips'),
        scroll: q('.ds-datagrid-scroll'), table: q('table'), colgroup: q('colgroup'), thead: q('thead'), tbody: q('tbody'), tfoot: q('tfoot'),
        savebar: q('.ds-datagrid-savebar'), range: q('.ds-datagrid-range'), size: q('.ds-datagrid-size select'), pages: q('.ds-pagination'),
        live: q('[aria-live]'), pop: q('.ds-datagrid-pop'), tip: q('.ds-datagrid-tip'),
      };
      const tbl = this.el.table;
      tbl.id = this.id;
      tbl.setAttribute('aria-label', this.cfg.label || this.t.search);
      if (this.cfg.selectable) tbl.setAttribute('aria-multiselectable', 'true');  // rows carry aria-selected
      this.el.tip.id = this.id + '-tip';
      this.el.size.innerHTML = this.cfg.pageSizes.map(n => '<option>' + n + '</option>').join('');
      this.el.size.value = this.pageSize;

      let timer;
      this.el.search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { this.quick = this.el.search.value; this.page = 0; this.render(); this.say(this.t.found(this.view().length)); }, 200); });
      this.el.size.addEventListener('change', () => { this.pageSize = +this.el.size.value; this.page = 0; this.render(); });
      r.addEventListener('click', e => this.onClick(e));
      r.addEventListener('change', e => this.onChange(e));
      tbl.addEventListener('dblclick', e => { const td = e.target.closest('td[data-c]'); if (td && !e.target.closest('input,button')) { this.focusFromEl(td); this.startEdit(); } });
      tbl.addEventListener('keydown', e => this.onKey(e));
      tbl.addEventListener('focusin', e => { const c = e.target.closest('[data-c]'); if (c && !this.editing) this.focusFromEl(c, true); this.showTip(c); });
      tbl.addEventListener('focusout', () => setTimeout(() => { if (!tbl.contains(document.activeElement)) this.hideTip(); }, 0));
      tbl.addEventListener('mouseover', e => { const c = e.target.closest('td.is-invalid'); if (c) this.showTip(c); });
      tbl.addEventListener('mouseout', e => { const c = e.target.closest('td.is-invalid'); if (c && !c.contains(e.relatedTarget) && c !== document.activeElement) this.hideTip(); });
      tbl.addEventListener('pointerdown', e => this.onResizeStart(e));
      document.addEventListener('mousedown', e => {
        if (!this.el.pop.hidden && !this.el.pop.contains(e.target) && !e.target.closest('[data-act="filters"],[data-act="columns"],[data-act="bulk"],.ds-datagrid-menu-btn,.ds-datagrid-rowbtn') &&
          !e.target.closest('.ds-panel.ds-floating')) this.closePop();
      });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !this.el.pop.hidden) { e.stopPropagation(); const back = this.popAnchor; this.closePop(); if (back && back.isConnected) back.focus(); }
      });
    }

    firstDataC() { return this.cfg.selectable ? 1 : 0; }
    cellCount() { return this.firstDataC() + this.visibleCols().length + (this.cfg.rowActions ? 1 : 0); }

    render() {
      const vis = this.visibleCols();
      const all = this.view();
      const pages = Math.max(1, Math.ceil(all.length / this.pageSize));
      this.page = Math.min(this.page, pages - 1);
      const rows = all.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
      this.pageRows = rows;
      this.el.root = this.root;
      this.root.dataset.density = this.density;
      const hadFocus = this.el.table.contains(document.activeElement) && !this.editing;
      const fd = this.firstDataC();

      // column widths & frozen offsets
      const widths = [];
      if (this.cfg.selectable) widths.push(44);
      vis.forEach(c => widths.push(c.width));
      if (this.cfg.rowActions) widths.push(52);
      this.el.colgroup.innerHTML = widths.map(w => '<col style="width:' + w + 'px">').join('');
      this.el.table.style.width = widths.reduce((a, b) => a + b, 0) + 'px';
      const frozenCount = vis.filter(c => c.frozen).length;
      const left = []; let acc = 0;
      widths.forEach((w, i) => { left.push(acc); acc += w; });
      const stick = i => {
        const frozen = (this.cfg.selectable && i === 0 && frozenCount) || (i >= fd && i < fd + frozenCount);
        if (!frozen) return '';
        const last = i === fd + frozenCount - 1;
        return ' style="left:' + left[i] + 'px" data-frozen' + (last ? '="last"' : '');
      };

      // header
      const sortIdx = f => this.sort.findIndex(s => s.field === f);
      let h = '<tr role="row" aria-rowindex="1">';
      let ci = 0;
      if (this.cfg.selectable) {
        const keys = rows.map(r => this.key(r)), n = keys.filter(k => this.selected.has(k)).length;
        h += '<th role="columnheader" class="is-check" data-c="0"' + stick(0) + ' tabindex="-1"><input type="checkbox" tabindex="-1" aria-label="' + esc(this.t.selectAll) + '"' +
          (n && n === keys.length ? ' checked' : '') + (n && n < keys.length ? ' data-indeterminate' : '') + (keys.length ? '' : ' disabled') + '></th>';
        ci++;
      }
      vis.forEach(c => {
        const si = sortIdx(c.field), s = this.sort[si], filtered = this.filters.some(f => f.field === c.field);
        h += '<th role="columnheader" data-c="' + ci + '" data-field="' + esc(c.field) + '" tabindex="-1"' + stick(ci) +
          ' class="' + (c.type === 'number' ? 'is-num' : c.type === 'boolean' ? 'is-center' : '') + (s ? ' is-sorted' : '') + '"' +
          (c.sortable ? ' aria-sort="' + (s ? (s.dir === 'asc' ? 'ascending' : 'descending') : 'none') + '"' : '') + '>' +
          '<div class="ds-datagrid-th">' +
          (c.sortable ? '<button type="button" class="ds-datagrid-sort" tabindex="-1">' : '<span class="ds-datagrid-sort">') +
          '<span class="ds-datagrid-label" title="' + esc(c.header) + '">' + esc(c.header) + (c.required && c.editable ? '<span class="ds-datagrid-req" aria-hidden="true">*</span>' : '') + '</span>' +
          (c.sortable ? '<span class="ds-datagrid-sorticon" aria-hidden="true">' + ds.icon(s ? (s.dir === 'asc' ? 'arrow-up' : 'arrow-down') : 'arrows-sort') +
            (s && this.sort.length > 1 ? '<span class="ds-datagrid-prio">' + (si + 1) + '</span>' : '') + '</span></button>' : '</span>') +
          '<button type="button" class="ds-datagrid-menu-btn' + (filtered ? ' is-filtered' : '') + '" tabindex="-1" aria-label="' + esc(this.t.colMenu + ' ' + c.header) + '" aria-haspopup="menu">' +
          ds.icon(filtered ? 'filter' : 'more') + '</button></div><span class="ds-datagrid-resize" aria-hidden="true"></span></th>';
        ci++;
      });
      if (this.cfg.rowActions) h += '<th role="columnheader" class="is-actions" data-c="' + ci + '" tabindex="-1"><span class="ds-sr-only">' + esc(this.t.rowMenu) + '</span></th>';
      this.el.thead.innerHTML = h + '</tr>';
      const hc = this.el.thead.querySelector('[data-indeterminate]');
      if (hc) hc.indeterminate = true;
      if (this.fitHeaders(vis)) return this.render();

      // body
      let b = '';
      if (this.loading) {
        for (let i = 0; i < Math.min(this.pageSize, 5); i++) b += '<tr role="row">' + widths.map(() => '<td><span class="ds-skeleton"></span></td>').join('') + '</tr>';
      } else if (!rows.length) {
        const filtered = this.filters.length || this.quick;
        b = '<tr role="row"><td role="gridcell" colspan="' + widths.length + '"><div class="ds-empty">' + ds.icon(filtered ? 'filter' : 'folder') +
          '<div class="ds-empty-title">' + esc(filtered ? this.t.emptyFiltered : this.t.empty) + '</div>' +
          (filtered ? '<button type="button" class="ds-btn ds-btn-sm" data-act="clearfilters">' + esc(this.t.clearFilters) + '</button>' : '') + '</div></td></tr>';
      } else {
        rows.forEach((row, ri) => {
          const k = this.key(row), sel = this.selected.has(k), del = this.deleted.has(k), fresh = this.added.has(k);
          const e = this.edits.get(k) || {};
          b += '<tr role="row" data-key="' + esc(k) + '" aria-rowindex="' + (this.page * this.pageSize + ri + 2) + '"' + (this.cfg.selectable ? ' aria-selected="' + sel + '"' : '') +
            ' class="' + (del ? 'is-deleted' : '') + (fresh ? ' is-new' : '') + '">';
          let c2 = 0;
          if (this.cfg.selectable) {
            b += '<td role="gridcell" class="is-check" data-c="0" tabindex="-1"' + stick(0) + '><input type="checkbox" tabindex="-1" aria-label="' + esc(this.t.selectRow) + '"' + (sel ? ' checked' : '') + '></td>';
            c2++;
          }
          vis.forEach(c => {
            const v = this.value(row, c.field), err = this.errorOf(row, c);
            const dirty = !fresh && c.field in e;
            const cls = [c.type === 'number' ? 'is-num' : '', c.type === 'boolean' ? 'is-center' : '', c.editable && !del ? 'is-editable' : '', dirty ? 'is-dirty' : '', err ? 'is-invalid' : ''].filter(Boolean).join(' ');
            const shown = this.text(c, v);
            let inner = c.type === 'boolean'
              ? '<input type="checkbox" tabindex="-1"' + (v ? ' checked' : '') + (c.editable && !del ? '' : ' disabled') + ' aria-label="' + esc(c.header) + '">'
              : '<span class="ds-datagrid-text">' + esc(shown) + '</span>';
            if (err) inner += '<span class="ds-datagrid-erricon" aria-hidden="true">' + ds.icon('alert') + '</span>';
            b += '<td role="gridcell" data-c="' + c2 + '" data-field="' + esc(c.field) + '" tabindex="-1"' + stick(c2) + (cls ? ' class="' + cls + '"' : '') +
              (c.editable && !del ? '' : ' aria-readonly="true"') + (err ? ' aria-invalid="true" data-error="' + esc(err) + '"' : '') +
              (shown.length > 18 ? ' title="' + esc(shown) + '"' : '') + '>' + inner + '</td>';
            c2++;
          });
          if (this.cfg.rowActions) b += '<td role="gridcell" class="is-actions" data-c="' + c2 + '" tabindex="-1"><button type="button" class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm ds-datagrid-rowbtn" tabindex="-1" aria-label="' + esc(this.t.rowMenu) + '" aria-haspopup="menu">' + ds.icon('more') + '</button></td>';
          b += '</tr>';
        });
      }
      this.el.tbody.innerHTML = b;

      // totals (over every filtered row, current values)
      const totals = vis.some(c => c.total);
      let f = '';
      if (totals && all.length) {
        f = '<tr role="row">';
        if (this.cfg.selectable) f += '<td' + stick(0) + '></td>';
        vis.forEach((c, i) => {
          if (!c.total) { f += '<td' + stick(fd + i) + '>' + (i === 0 ? esc(this.t.total) : '') + '</td>'; return; }
          const vals = all.filter(r => !this.deleted.has(this.key(r))).map(r => this.value(r, c.field)).filter(v => typeof v === 'number');
          const sum = vals.reduce((a, x) => a + x, 0);
          const out = c.total === 'count' ? vals.length : c.total === 'avg' ? (vals.length ? sum / vals.length : null) : sum;
          f += '<td class="is-num"' + stick(fd + i) + '><span class="ds-datagrid-totlabel">' + esc(c.total === 'avg' ? this.t.avg : c.total === 'count' ? this.t.count : '') + '</span> ' + esc(c.total === 'count' ? String(out) : this.text(c, out)) + '</td>';
        });
        if (this.cfg.rowActions) f += '<td></td>';
        f += '</tr>';
      }
      this.el.tfoot.innerHTML = f;
      this.el.table.setAttribute('aria-rowcount', all.length + 1);
      this.el.table.setAttribute('aria-colcount', widths.length);

      this.renderChrome(all.length, pages);
      // roving tabindex
      const max = this.cellCount() - 1;
      this.focus.c = Math.min(this.focus.c, max);
      if (this.focus.r >= rows.length) this.focus.r = rows.length - 1;
      const cell = this.cellAt(this.focus.r, this.focus.c) || this.cellAt(-1, 0);
      if (cell) { cell.tabIndex = 0; if (hadFocus) cell.focus({ preventScroll: false }); }
    }

    // widen a column once, on first show, until its header label is not cut off
    // (the sort icon and column menu keep their room even while hidden)
    fitHeaders(vis) {
      let changed = false;
      vis.forEach(c => {
        if (c._fitted) return;
        const label = this.el.thead.querySelector('th[data-field="' + CSS.escape(c.field) + '"] .ds-datagrid-label');
        if (!label || !label.clientWidth) return;
        c._fitted = true;
        const need = label.scrollWidth - label.clientWidth;
        if (need > 0) { c.width = Math.min(c.width + need + 4, 360); changed = true; }
      });
      return changed;
    }

    renderChrome(total, pages) {
      const t = this.t;
      // filters button count
      const cnt = this.el.toolbar.querySelector('[data-act="filters"] .ds-count');
      cnt.hidden = !this.filters.length; cnt.textContent = this.filters.length;
      // bulk bar replaces the toolbar while rows are selected
      const nSel = this.selected.size;
      this.el.bulk.hidden = !nSel; this.el.toolbar.hidden = !!nSel;
      this.el.bulk.querySelector('b').textContent = t.selected(nSel);
      // chips: sort + each filter
      let c = '';
      if (this.sort.length) {
        c += '<span class="ds-chip ds-datagrid-chip"><span>' + esc(t.sortBy) + ': ' + this.sort.map(s => esc(this.col(s.field).header) + (s.dir === 'asc' ? ' ↑' : ' ↓')).join(', ') +
          '</span><button type="button" data-act="unsort" aria-label="' + esc(t.unsorted) + '">' + ds.icon('x') + '</button></span>';
      }
      this.filters.forEach((f, i) => {
        c += '<span class="ds-chip ds-datagrid-chip is-filter"><button type="button" class="ds-datagrid-chip-body" data-act="filters">' + esc(this.describe(f)) + '</button>' +
          '<button type="button" data-act="unfilter" data-i="' + i + '" aria-label="' + esc(t.clearFilters + ' ' + this.describe(f)) + '">' + ds.icon('x') + '</button></span>';
      });
      if (this.filters.length + (this.sort.length ? 1 : 0) > 1 || (this.filters.length && this.sort.length)) c += '<button type="button" class="ds-btn ds-btn-ghost ds-btn-sm" data-act="clearall">' + esc(t.clearAll) + '</button>';
      this.el.chips.innerHTML = c;
      this.el.chips.hidden = !c;
      // save bar
      const n = this.dirtyCount(), errs = n ? this.allErrors().length : 0;
      this.el.savebar.hidden = !n;
      this.el.savebar.classList.toggle('has-errors', !!errs);
      this.el.savebar.querySelector('.ds-datagrid-savebar-text').innerHTML = esc(t.changes(n)) + (errs ? ' · <b>' + esc(t.errors(errs)) + '</b>' : '');
      this.el.savebar.querySelector('[data-act="undo"]').disabled = !this.history.length;
      this.el.savebar.querySelector('[data-act="redo"]').disabled = !this.future.length;
      this.el.savebar.querySelector('[data-act="save"]').disabled = false;
      // footer
      const a = total ? this.page * this.pageSize + 1 : 0, b = Math.min(total, (this.page + 1) * this.pageSize);
      this.el.range.textContent = t.showing(a, b, total);
      const p = this.page, list = [];
      for (let i = 0; i < pages; i++) if (i === 0 || i === pages - 1 || Math.abs(i - p) <= 1) list.push(i); else if (list[list.length - 1] !== '…') list.push('…');
      this.el.pages.innerHTML = '<button type="button" data-page="' + (p - 1) + '"' + (p ? '' : ' disabled') + ' aria-label="' + esc(t.prev) + '">' + ds.icon('chevron-left') + '</button>' +
        list.map(i => (i === '…' ? '<span>…</span>' : '<button type="button" data-page="' + i + '"' + (i === p ? ' aria-current="page"' : '') + '>' + (i + 1) + '</button>')).join('') +
        '<button type="button" data-page="' + (p + 1) + '"' + (p < pages - 1 ? '' : ' disabled') + ' aria-label="' + esc(t.next) + '">' + ds.icon('chevron-right') + '</button>';
    }
    describe(f) {
      const c = this.col(f.field), op = this.t.ops[f.op];
      if (NO_VALUE.includes(f.op)) return c.header + ' ' + op;
      const fmt = v => (c.type === 'select' ? this.text(c, v) : this.text(c, c.type === 'number' ? +v : v));
      if (f.op === 'anyOf') return c.header + ': ' + (f.value || []).map(fmt).join(', ');
      if (f.op === 'between') return c.header + ' ' + op + ' ' + (isEmpty(f.value) ? '…' : fmt(f.value)) + ' – ' + (isEmpty(f.value2) ? '…' : fmt(f.value2));
      return c.header + ' ' + op + ' ' + fmt(f.value);
    }

    // ---------- focus ----------
    cellAt(r, c) {
      return r < 0 ? this.el.thead.querySelector('[data-c="' + c + '"]') : this.el.tbody.querySelectorAll('tr')[r]?.querySelector('[data-c="' + c + '"]');
    }
    focusFromEl(cell, passive) {
      const tr = cell.closest('tr');
      const r = tr.parentNode === this.el.thead ? -1 : [...this.el.tbody.rows].indexOf(tr);
      this.focusCell(r, +cell.dataset.c, passive);
    }
    focusCell(r, c, passive) {
      this.el.table.querySelectorAll('[tabindex="0"]').forEach(n => { if (n.matches('[data-c]')) n.tabIndex = -1; });
      this.focus = { r, c };
      const cell = this.cellAt(r, c);
      if (!cell) return;
      cell.tabIndex = 0;
      if (!passive) cell.focus();
    }
    goTo(row, col) {
      const all = this.view(), i = all.indexOf(row);
      if (i < 0) return;
      this.page = Math.floor(i / this.pageSize);
      this.render();
      this.focusCell(i % this.pageSize, this.firstDataC() + this.visibleCols().indexOf(col));
    }
    showTip(cell) {
      if (!cell || !cell.dataset.error || this.editing) { if (!cell || !cell.dataset.error) this.hideTip(); return; }
      this.el.tip.textContent = cell.dataset.error;
      this.el.tip.hidden = false;
      cell.setAttribute('aria-describedby', this.el.tip.id);
      // beside the cell, so it never covers the value in the row below or above
      ds._openFloat(this.el.tip, cell, { align: 'side', onClose: () => { this.el.tip.hidden = true; } });
    }
    hideTip() { if (!this.el.tip.hidden) ds._closeFloat(this.el.tip); }
    say(msg) {
      const l = this.el.live;
      l.textContent = '';
      setTimeout(() => { l.textContent = msg; }, 30);
      clearTimeout(this.sayT);
      this.sayT = setTimeout(() => { l.textContent = ''; }, 3000);
    }

    // ---------- editing ----------
    startEdit(initial) {
      const { r, c } = this.focus;
      if (r < 0) return;
      const cell = this.cellAt(r, c), row = this.pageRows[r];
      if (!cell || !row || !cell.classList.contains('is-editable')) return;
      const col = this.col(cell.dataset.field), k = this.key(row);
      if (col.type === 'boolean') { this.setValue(k, col.field, !this.value(row, col.field)); return; }
      this.hideTip();
      const v = this.value(row, col.field);
      let ed;
      if (col.type === 'select') {
        ed = document.createElement('select');
        ed.className = 'ds-datagrid-editor';
        ed.innerHTML = (col.required ? '' : '<option value=""></option>') + col.options.map(o => '<option value="' + esc(o.value) + '">' + esc(o.label) + '</option>').join('');
        ed.value = isEmpty(v) ? '' : String(v);
      } else {
        ed = document.createElement('input');
        ed.className = 'ds-datagrid-editor';
        ed.type = 'text';
        if (col.type === 'number') ed.inputMode = 'decimal';
        if (col.type === 'date') ed.placeholder = this.loc.ph || 'dd/mm/yyyy';
        ed.value = initial != null ? initial : col.type === 'date' && ds.dates.parseISO(v) ? ds.dates.format(ds.dates.parseISO(v), this.loc) : isEmpty(v) ? '' : String(v);
      }
      ed.setAttribute('aria-label', col.header);
      cell.classList.add('is-editing');
      cell.textContent = '';
      cell.appendChild(ed);
      this.editing = { k, col, cell, ed };
      ed.focus();
      if (ed.select && initial == null) ed.select();
      ed.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); this.commitEdit(); this.move(e.shiftKey ? -1 : 1, 0); }
        else if (e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); this.commitEdit(); this.moveEditable(e.shiftKey ? -1 : 1); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.cancelEdit(); }
        // a select steps through its options with the arrows (Alt+Down opens the list)
        else if (ed.tagName === 'SELECT' && !e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
          e.preventDefault(); e.stopPropagation();
          ed.selectedIndex = Math.max(0, Math.min(ed.options.length - 1, ed.selectedIndex + (e.key === 'ArrowDown' ? 1 : -1)));
        }
        else e.stopPropagation();
      });
      if (ed.tagName === 'SELECT') ed.addEventListener('change', () => { if (this.editing && this.editing.ed === ed && document.activeElement !== ed) this.commitEdit(true); });
      ed.addEventListener('blur', () => setTimeout(() => { if (this.editing && this.editing.ed === ed) this.commitEdit(true); }, 0));
    }
    parse(col, raw) {
      const s = String(raw).trim();
      if (!s) return null;
      if (col.type === 'number') { const n = Number(s.replace(/[,\s฿]/g, '')); return isNaN(n) ? s : n; }
      if (col.type === 'date') { const d = ds.dates.parse(s, this.loc); return d ? ds.dates.iso(d) : s; }
      if (col.type === 'select') { const o = col.options.find(x => String(x.value) === s); return o ? o.value : s; }
      return s;
    }
    commitEdit(fromBlur) {
      const ed = this.editing;
      if (!ed) return;
      this.editing = null;
      const val = this.parse(ed.col, ed.ed.value);
      const before = this.value(this.rowByKey(ed.k), ed.col.field);
      if (val === before || (isEmpty(val) && isEmpty(before))) { this.render(); if (!fromBlur) this.focusCell(this.focus.r, this.focus.c); return; }
      this.setValue(ed.k, ed.col.field, val);
      if (!fromBlur) this.focusCell(this.focus.r, this.focus.c);
    }
    cancelEdit() { this.editing = null; this.render(); this.focusCell(this.focus.r, this.focus.c); }
    move(dr, dc) {
      const rows = this.pageRows.length, max = this.cellCount() - 1;
      const r = Math.max(-1, Math.min(rows - 1, this.focus.r + dr)), c = Math.max(0, Math.min(max, this.focus.c + dc));
      this.focusCell(r, c);
    }
    moveEditable(dir) {
      const fd = this.firstDataC(), vis = this.visibleCols();
      let { r, c } = this.focus;
      for (let i = 0; i < vis.length * this.pageRows.length; i++) {
        c += dir;
        if (c < fd) { c = fd + vis.length - 1; r--; }
        if (c >= fd + vis.length) { c = fd; r++; }
        if (r < 0 || r >= this.pageRows.length) return this.focusCell(this.focus.r, this.focus.c);
        const cell = this.cellAt(r, c);
        if (cell && cell.classList.contains('is-editable')) { this.focusCell(r, c); if (this.col(cell.dataset.field).type !== 'boolean') this.startEdit(); return; }
      }
    }

    // ---------- sort / select ----------
    toggleSort(field, multi) {
      const i = this.sort.findIndex(s => s.field === field), cur = this.sort[i];
      const next = !cur ? 'asc' : cur.dir === 'asc' ? 'desc' : null;
      if (multi) { if (!next) this.sort.splice(i, 1); else if (cur) cur.dir = next; else this.sort.push({ field, dir: next }); }
      else this.sort = next ? [{ field, dir: next }] : [];
      this.setSort(this.sort, field);
    }
    setSort(sort, field) {
      this.commitEdit();
      this.sort = sort;
      this.render();
      const s = this.sort.find(x => x.field === field);
      this.say(s ? this.t.sorted(this.col(field).header, s.dir) + (this.sort.length > 1 ? ' (' + this.sort.length + ')' : '') : this.t.unsorted);
    }
    toggleRow(k, range) {
      const keys = this.pageRows.map(r => this.key(r));
      if (range && this.lastSel != null && keys.includes(this.lastSel)) {
        const a = keys.indexOf(this.lastSel), b = keys.indexOf(k), on = !this.selected.has(k);
        keys.slice(Math.min(a, b), Math.max(a, b) + 1).forEach(x => (on ? this.selected.add(x) : this.selected.delete(x)));
      } else if (this.selected.has(k)) this.selected.delete(k); else this.selected.add(k);
      this.lastSel = k;
      this.render();
    }
    togglePage() {
      const keys = this.pageRows.map(r => this.key(r)), all = keys.every(k => this.selected.has(k));
      keys.forEach(k => (all ? this.selected.delete(k) : this.selected.add(k)));
      this.render();
    }

    // ---------- events ----------
    onClick(e) {
      const t = e.target;
      this.shiftDown = e.shiftKey; // the change event that follows a checkbox click has no shiftKey
      const act = t.closest('[data-act]');
      if (act && this.root.contains(act)) {
        const a = act.dataset.act;
        if (a === 'filters') return this.openFilters(act);
        if (a === 'columns') return this.openColumns(act);
        if (a === 'export') return this.exportCSV();
        if (a === 'add') return this.addRow();
        if (a === 'save') return this.save();
        if (a === 'discard') return this.discard();
        if (a === 'undo') return this.undo();
        if (a === 'redo') return this.redo();
        if (a === 'unsort') return this.setSort([], '');
        if (a === 'unfilter') { this.filters.splice(+act.dataset.i, 1); this.page = 0; this.render(); return this.say(this.t.found(this.view().length)); }
        if (a === 'clearall' || a === 'clearfilters') { this.filters = []; this.quick = ''; this.el.search.value = ''; if (a === 'clearall') this.sort = []; this.page = 0; return this.render(); }
        if (a === 'clearsel') { this.selected.clear(); return this.render(); }
        if (a === 'del') return this.remove([...this.selected]);
        if (a === 'dup') { this.duplicate([...this.selected]); this.selected.clear(); return this.render(); }
        if (a === 'bulk') return this.openBulk(act);
      }
      const pg = t.closest('[data-page]');
      if (pg && this.el.pages.contains(pg)) { this.commitEdit(); this.page = +pg.dataset.page; this.render(); return; }
      if (t.closest('.ds-datagrid-menu-btn')) { const th = t.closest('th'); this.focusFromEl(th, true); return this.openColMenu(th); }
      if (t.closest('.ds-datagrid-rowbtn')) { const td = t.closest('td'); this.focusFromEl(td, true); return this.openRowMenu(td); }
      if (t.closest('.ds-datagrid-sort') && t.closest('thead')) { const th = t.closest('th'); this.focusFromEl(th, true); return this.toggleSort(th.dataset.field, e.shiftKey || e.metaKey || e.ctrlKey); }
      const cell = t.closest('[data-c]');
      if (cell && this.el.table.contains(cell) && !this.editing) this.focusFromEl(cell, t.matches('input'));
    }
    onChange(e) {
      const t = e.target;
      if (!t.matches('input[type="checkbox"]') || !this.el.table.contains(t)) return;
      const cell = t.closest('[data-c]');
      if (cell.closest('thead')) return this.togglePage();
      const tr = t.closest('tr'), k = tr.dataset.key;
      if (cell.classList.contains('is-check')) return this.toggleRow(k, e.shiftKey || this.shiftDown);
      if (cell.dataset.field) this.setValue(k, cell.dataset.field, t.checked);
    }
    onKey(e) {
      if (this.editing) return;
      const { r, c } = this.focus, cell = this.cellAt(r, c);
      const mod = e.ctrlKey || e.metaKey;
      this.shiftDown = e.shiftKey;
      const row = r >= 0 ? this.pageRows[r] : null;
      const go = (fn) => { e.preventDefault(); fn(); };
      switch (e.key) {
        case 'ArrowRight': return go(() => this.move(0, 1));
        case 'ArrowLeft': return go(() => this.move(0, -1));
        case 'ArrowDown':
          if (e.altKey && r < 0 && cell && cell.dataset.field) return go(() => this.openColMenu(cell));
          return go(() => this.move(1, 0));
        case 'ArrowUp': return go(() => this.move(-1, 0));
        case 'Home': return go(() => (mod ? this.focusCell(r < 0 ? -1 : 0, 0) : this.focusCell(r, 0)));
        case 'End': return go(() => (mod ? this.focusCell(this.pageRows.length - 1, this.cellCount() - 1) : this.focusCell(r, this.cellCount() - 1)));
        case 'PageDown': case 'PageUp': {
          const pages = Math.ceil(this.view().length / this.pageSize), np = this.page + (e.key === 'PageDown' ? 1 : -1);
          return go(() => { if (np >= 0 && np < pages) { this.page = np; this.render(); } this.focusCell(Math.min(Math.max(r, 0), this.pageRows.length - 1), c); });
        }
      }
      if (mod && (e.key === 'z' || e.key === 'Z')) return go(() => (e.shiftKey ? this.redo() : this.undo()));
      if (mod && (e.key === 'y' || e.key === 'Y')) return go(() => this.redo());
      if (mod && (e.key === 'a' || e.key === 'A') && this.cfg.selectable) return go(() => { this.pageRows.forEach(x => this.selected.add(this.key(x))); this.render(); });
      if (!cell) return;
      // header cells
      if (r < 0) {
        if (cell.classList.contains('is-check') && (e.key === ' ' || e.key === 'Enter')) return go(() => this.togglePage());
        if (!cell.dataset.field) return;
        if (e.key === 'Enter' && mod) return go(() => this.openColMenu(cell));
        if (e.key === 'Enter' || e.key === ' ') return go(() => { if (this.col(cell.dataset.field).sortable) this.toggleSort(cell.dataset.field, e.shiftKey); });
        return;
      }
      if (!row) return;
      const k = this.key(row);
      if (e.key === ' ' && e.shiftKey && this.cfg.selectable) return go(() => this.toggleRow(k));
      if (cell.classList.contains('is-check') && (e.key === ' ' || e.key === 'Enter')) return go(() => this.toggleRow(k));
      if (cell.classList.contains('is-actions') && (e.key === 'Enter' || e.key === ' ')) return go(() => this.openRowMenu(cell));
      if (!cell.classList.contains('is-editable')) return;
      const col = this.col(cell.dataset.field);
      if (e.key === 'Enter' || e.key === 'F2') return go(() => this.startEdit());
      if (e.key === ' ' && col.type === 'boolean') return go(() => this.startEdit());
      if (e.key === 'Delete' || e.key === 'Backspace') return go(() => this.setValue(k, col.field, col.type === 'boolean' ? false : null));
      if (e.key.length === 1 && !mod && !e.altKey && col.type !== 'boolean' && col.type !== 'select') return go(() => this.startEdit(e.key));
    }

    // ---------- column resize ----------
    onResizeStart(e) {
      const h = e.target.closest('.ds-datagrid-resize');
      if (!h) return;
      e.preventDefault();
      const th = h.closest('th'), col = this.col(th.dataset.field);
      const start = e.clientX, w0 = col.width;
      const idx = [...th.parentNode.children].indexOf(th);
      const colEl = this.el.colgroup.children[idx];
      h.setPointerCapture(e.pointerId);
      this.root.classList.add('is-resizing');
      const move = ev => {
        col.width = Math.max(72, Math.round(w0 + ev.clientX - start)); col._fitted = true;
        colEl.style.width = col.width + 'px';
        this.el.table.style.width = [...this.el.colgroup.children].reduce((a, x) => a + parseFloat(x.style.width), 0) + 'px';
      };
      const up = () => { h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', up); this.root.classList.remove('is-resizing'); this.render(); };
      h.addEventListener('pointermove', move);
      h.addEventListener('pointerup', up);
    }

    // ---------- popovers ----------
    openPop(anchor, html, cls, align) {
      this.closePop();
      const p = this.el.pop;
      p.className = 'ds-panel ds-datagrid-pop ' + (cls || '');
      p.innerHTML = html;
      p.hidden = false;
      this.popAnchor = anchor;
      ds.renderIcons(p);
      ds.init(p);
      ds._openFloat(p, anchor, { align: align || 'start', onClose: () => { p.hidden = true; p.innerHTML = ''; } });
      return p;
    }
    closePop() { if (!this.el.pop.hidden) ds._closeFloat(this.el.pop); }
    opOptions(col, sel) { return OPS[col.type].map(o => '<option value="' + o + '"' + (o === sel ? ' selected' : '') + '>' + esc(this.t.ops[o]) + '</option>').join(''); }
    valueInputs(col, f, idx) {
      const t = this.t;
      if (NO_VALUE.includes(f.op)) return '';
      const name = 'v' + idx + '-' + uid++;
      if (col.type === 'select') {
        return '<select class="ds-select ds-input-sm" multiple data-ds-combobox data-max-tags="2" data-role="value" aria-label="' + esc(t.value) + '">' +
          col.options.map(o => '<option value="' + esc(o.value) + '"' + ((f.value || []).map(String).includes(String(o.value)) ? ' selected' : '') + '>' + esc(o.label) + '</option>').join('') + '</select>';
      }
      const one = (role, v) => col.type === 'date'
        ? '<input class="ds-input ds-input-sm" data-ds-date name="' + name + role + '" data-role="' + role + '" value="' + esc(v || '') + '" aria-label="' + esc(t.value) + '">'
        : '<input class="ds-input ds-input-sm" ' + (col.type === 'number' ? 'type="number" ' : '') + 'data-role="' + role + '" value="' + esc(v ?? '') + '" placeholder="' + esc(t.value) + '" aria-label="' + esc(t.value) + '">';
      return f.op === 'between' ? '<div class="ds-datagrid-between">' + one('value', f.value) + '<span>' + esc(t.to) + '</span>' + one('value2', f.value2) + '</div>' : one('value', f.value);
    }
    readRule(box, f) {
      const col = this.col(f.field);
      const get = role => {
        const n = box.querySelector('[data-role="' + role + '"]');
        if (!n) return null;
        if (n.tagName === 'SELECT' && n.multiple) return [...n.selectedOptions].map(o => col.options.find(x => String(x.value) === o.value)?.value ?? o.value);
        if (n.matches('[data-ds-date], [data-ds-done]') && col.type === 'date') { const hdn = n.parentNode.querySelector('input[type="hidden"]'); return hdn ? hdn.value : n.value; }
        return n.value;
      };
      f.value = get('value'); f.value2 = get('value2');
      return f;
    }
    // Filter panel: several rules, joined with AND, applied with the button
    openFilters(anchor) {
      const t = this.t, cols = this.cols.filter(c => c.filterable);
      this.draft = this.filters.length ? this.filters.map(f => Object.assign({}, f)) : [{ field: cols[0].field, op: OPS[cols[0].type][0] }];
      const html = () => '<div class="ds-datagrid-pop-head">' + esc(t.filter) + '</div><div class="ds-datagrid-rules">' +
        this.draft.map((f, i) => {
          const col = this.col(f.field);
          return '<div class="ds-datagrid-rule" data-i="' + i + '"><span class="ds-datagrid-and">' + (i ? esc(t.and) : '') + '</span>' +
            '<select class="ds-select ds-input-sm" data-role="field" aria-label="' + esc(t.column) + '">' + cols.map(c => '<option value="' + esc(c.field) + '"' + (c.field === f.field ? ' selected' : '') + '>' + esc(c.header) + '</option>').join('') + '</select>' +
            '<select class="ds-select ds-input-sm" data-role="op" aria-label="operator">' + this.opOptions(col, f.op) + '</select>' +
            '<div class="ds-datagrid-rule-value">' + this.valueInputs(col, f, i) + '</div>' +
            '<button type="button" class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" data-rule-del aria-label="' + esc(t.clearFilters) + '">' + ds.icon('x') + '</button></div>';
        }).join('') + '</div>' +
        '<div class="ds-datagrid-pop-foot"><button type="button" class="ds-btn ds-btn-ghost ds-btn-sm" data-rule-add>' + ds.icon('plus') + esc(t.addRule) + '</button><span class="ds-spacer"></span>' +
        '<button type="button" class="ds-btn ds-btn-sm" data-rule-clear>' + esc(t.clearAll) + '</button><button type="button" class="ds-btn ds-btn-primary ds-btn-sm" data-rule-apply>' + esc(t.apply) + '</button></div>';
      const p = this.openPop(anchor, html(), 'ds-datagrid-filters', 'end');
      const sync = () => p.querySelectorAll('.ds-datagrid-rule').forEach(box => this.readRule(box, this.draft[+box.dataset.i]));
      const redraw = () => { p.innerHTML = html(); ds.init(p); ds._place(p, anchor, 'end'); };
      p.onchange = e => {
        const box = e.target.closest('.ds-datagrid-rule');
        if (!box) return;
        const f = this.draft[+box.dataset.i], role = e.target.dataset.role;
        if (role === 'field') { sync(); const c = this.col(e.target.value); f.field = c.field; f.op = OPS[c.type][0]; f.value = f.value2 = null; redraw(); }
        else if (role === 'op') { sync(); f.op = e.target.value; if (f.op === 'between' || NO_VALUE.includes(f.op)) f.value2 = null; redraw(); }
      };
      p.onclick = e => {
        if (e.target.closest('[data-rule-add]')) { sync(); this.draft.push({ field: cols[0].field, op: OPS[cols[0].type][0] }); redraw(); }
        else if (e.target.closest('[data-rule-del]')) { sync(); this.draft.splice(+e.target.closest('.ds-datagrid-rule').dataset.i, 1); if (!this.draft.length) this.draft.push({ field: cols[0].field, op: OPS[cols[0].type][0] }); redraw(); }
        else if (e.target.closest('[data-rule-clear]')) { this.filters = []; this.page = 0; this.closePop(); this.render(); this.say(this.t.found(this.view().length)); }
        else if (e.target.closest('[data-rule-apply]')) {
          sync();
          this.filters = this.draft.filter(f => NO_VALUE.includes(f.op) || (f.op === 'anyOf' ? f.value && f.value.length : !isEmpty(f.value) || !isEmpty(f.value2)));
          this.page = 0; this.closePop(); this.render(); this.say(this.t.found(this.view().length));
          anchor.focus();
        }
      };
      p.onkeydown = e => { if (e.key === 'Enter' && e.target.matches('input:not([data-ds-done])')) { e.preventDefault(); p.querySelector('[data-rule-apply]').click(); } };
      const first = p.querySelector('[data-role="value"]'); if (first && first.focus) first.focus();
    }
    // Column menu: sort, a filter for this column (applies as you type), hide, freeze
    openColMenu(th) {
      const t = this.t, col = this.col(th.dataset.field);
      const s = this.sort.find(x => x.field === col.field);
      let f = this.filters.find(x => x.field === col.field);
      const draft = f ? Object.assign({}, f) : { field: col.field, op: OPS[col.type][0] };
      const item = (act, icon, label, extra) => '<button type="button" class="ds-menu-item" role="menuitem" data-m="' + act + '"' + (extra || '') + '>' + ds.icon(icon) + esc(label) + '</button>';
      const filterBlock = () => '<div class="ds-datagrid-colfilter"><select class="ds-select ds-input-sm" data-role="op" aria-label="operator">' + this.opOptions(col, draft.op) + '</select>' + this.valueInputs(col, draft, 0) + '</div>';
      const html = (col.sortable ? item('asc', 'arrow-up', t.asc, s && s.dir === 'asc' ? ' aria-checked="true"' : '') + item('desc', 'arrow-down', t.desc, s && s.dir === 'desc' ? ' aria-checked="true"' : '') + (s ? item('unsort', 'x', t.unsort) : '') + '<div class="ds-menu-divider"></div>' : '') +
        (col.filterable ? '<div class="ds-datagrid-pop-label">' + ds.icon('filter') + esc(t.filter) + '</div><div data-fb>' + filterBlock() + '</div>' + (f ? item('unfilter', 'x', t.clearFilters) : '') + '<div class="ds-menu-divider"></div>' : '') +
        item('freeze', 'pin', col.frozen ? t.unfreeze : t.freeze) + item('hide', 'eye', t.hide);
      const p = this.openPop(th, html, 'ds-datagrid-colmenu', 'start');
      p.setAttribute('role', 'menu');
      const applyDraft = () => {
        const fb = p.querySelector('[data-fb]');
        if (fb) this.readRule(fb, draft);
        const has = NO_VALUE.includes(draft.op) || (draft.op === 'anyOf' ? draft.value && draft.value.length : !isEmpty(draft.value) || !isEmpty(draft.value2));
        const i = this.filters.findIndex(x => x.field === col.field);
        if (has) { if (i >= 0) this.filters[i] = Object.assign({}, draft); else this.filters.push(Object.assign({}, draft)); }
        else if (i >= 0) this.filters.splice(i, 1);
        this.page = 0;
        // keep the menu open: refresh only the grid behind it
        this.render();
        this.popAnchor = this.el.thead.querySelector('[data-field="' + col.field + '"]');
        clearTimeout(this.sayF); this.sayF = setTimeout(() => this.say(this.t.found(this.view().length)), 600);
      };
      let timer;
      p.oninput = e => { if (e.target.dataset.role === 'value' || e.target.dataset.role === 'value2') { clearTimeout(timer); timer = setTimeout(applyDraft, 250); } };
      p.onchange = e => {
        if (e.target.dataset.role === 'op') { draft.op = e.target.value; const fb = p.querySelector('[data-fb]'); fb.innerHTML = filterBlock(); ds.init(fb); applyDraft(); }
        else if (e.target.matches('[data-role], input[type="hidden"]')) applyDraft();
      };
      p.onclick = e => {
        const m = e.target.closest('[data-m]');
        if (!m) return;
        const a = m.dataset.m;
        this.closePop();
        if (a === 'asc' || a === 'desc') {
          const others = e.shiftKey ? this.sort.filter(x => x.field !== col.field) : [];
          this.setSort(others.concat([{ field: col.field, dir: a }]), col.field);
        } else if (a === 'unsort') this.setSort(this.sort.filter(x => x.field !== col.field), col.field);
        else if (a === 'unfilter') { this.filters = this.filters.filter(x => x.field !== col.field); this.render(); }
        else if (a === 'hide') { col.hidden = true; this.render(); }
        else if (a === 'freeze') { col.frozen = !col.frozen; this.render(); }
        const back = this.el.thead.querySelector('[data-field="' + col.field + '"]') || this.cellAt(-1, 0);
        if (back) this.focusFromEl(back);
      };
      const firstItem = p.querySelector('.ds-menu-item'); if (firstItem) firstItem.focus();
    }
    openRowMenu(td) {
      const t = this.t, k = td.closest('tr').dataset.key, row = this.rowByKey(k);
      const del = this.deleted.has(k), dirty = this.edits.has(k) && !this.added.has(k);
      const item = (act, icon, label, danger) => '<button type="button" class="ds-menu-item' + (danger ? ' is-danger' : '') + '" role="menuitem" data-m="' + act + '">' + ds.icon(icon) + esc(label) + '</button>';
      const editable = this.cols.some(c => c.editable);
      const html = (del ? item('restore', 'refresh', t.restore) : '') + (dirty && !del ? item('revert', 'undo', t.revertRow) : '') +
        (editable && !del ? item('dup', 'copy', t.duplicate) + '<div class="ds-menu-divider"></div>' + item('del', 'trash', t.del, true) : '') +
        (!editable ? item('copy', 'copy', 'Copy') : '');
      const p = this.openPop(td.querySelector('button'), html, 'ds-datagrid-rowmenu', 'end');
      p.setAttribute('role', 'menu');
      p.onclick = e => {
        const m = e.target.closest('[data-m]');
        if (!m) return;
        this.closePop();
        const a = m.dataset.m;
        if (a === 'del') this.remove([k]);
        else if (a === 'dup') this.duplicate([k]);
        else if (a === 'restore' || a === 'revert') this.revertRow(k);
        else if (a === 'copy' && navigator.clipboard) navigator.clipboard.writeText(this.visibleCols().map(c => this.text(c, this.value(row, c.field))).join('\t'));
        this.focusCell(this.focus.r, this.focus.c);
      };
      const firstItem = p.querySelector('.ds-menu-item'); if (firstItem) firstItem.focus();
    }
    // Columns panel: density, show/hide, order (buttons, so it works without drag and drop)
    openColumns(anchor) {
      const t = this.t;
      const html = () => '<div class="ds-datagrid-pop-head">' + esc(t.density) + '</div>' +
        '<div class="ds-segmented" data-ds-segmented role="group" aria-label="' + esc(t.density) + '">' + ['compact', 'standard', 'comfortable'].map(d => '<button type="button" data-density="' + d + '" aria-pressed="' + (this.density === d) + '">' + esc(t[d]) + '</button>').join('') + '</div>' +
        '<div class="ds-datagrid-pop-head">' + esc(t.columns) + '</div><ul class="ds-datagrid-collist">' +
        this.cols.map((c, i) => '<li><label class="ds-check"><input type="checkbox" data-col="' + i + '"' + (c.hidden ? '' : ' checked') + '><span>' + esc(c.header) + '</span></label>' +
          (c.frozen ? '<span class="ds-datagrid-pin" aria-hidden="true">' + ds.icon('pin') + '</span>' : '') +
          '<button type="button" class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" data-up="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="' + esc(t.up + ' ' + c.header) + '">' + ds.icon('chevron-up') + '</button>' +
          '<button type="button" class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" data-down="' + i + '"' + (i < this.cols.length - 1 ? '' : ' disabled') + ' aria-label="' + esc(t.down + ' ' + c.header) + '">' + ds.icon('chevron-down') + '</button></li>').join('') +
        '</ul><div class="ds-datagrid-pop-foot"><button type="button" class="ds-btn ds-btn-ghost ds-btn-sm" data-showall>' + esc(t.showAll) + '</button><span class="ds-spacer"></span><button type="button" class="ds-btn ds-btn-sm" data-reset>' + esc(t.reset) + '</button></div>';
      const p = this.openPop(anchor, html(), 'ds-datagrid-columns', 'end');
      const redraw = focusSel => { p.innerHTML = html(); this.render(); ds._place(p, anchor, 'end'); const n = focusSel && p.querySelector(focusSel); if (n) n.focus(); };
      p.onchange = e => {
        const i = e.target.dataset.col;
        if (i == null) return;
        const visible = this.cols.filter(c => !c.hidden).length;
        if (!e.target.checked && visible <= 1) { e.target.checked = true; return; }
        this.cols[+i].hidden = !e.target.checked;
        this.render();
      };
      p.onclick = e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.density) { this.density = b.dataset.density; redraw('[data-density="' + this.density + '"]'); }
        else if (b.dataset.up || b.dataset.down) {
          const i = +(b.dataset.up || b.dataset.down), j = b.dataset.up ? i - 1 : i + 1;
          [this.cols[i], this.cols[j]] = [this.cols[j], this.cols[i]];
          redraw('[data-' + (b.dataset.up ? 'up' : 'down') + '="' + j + '"]');
        } else if (b.hasAttribute('data-showall')) { this.cols.forEach(c => { c.hidden = false; }); redraw(); }
        else if (b.hasAttribute('data-reset')) { this.cols = this.initialCols.map(c => Object.assign({}, c)); this.density = this.cfg.density; redraw(); }
      };
    }
    // Bulk edit: one value into one column for every selected row (one undo step)
    openBulk(anchor) {
      const t = this.t, cols = this.cols.filter(c => c.editable);
      let col = cols[0];
      const editor = c => c.type === 'select'
        ? '<select class="ds-select ds-input-sm" data-role="value">' + c.options.map(o => '<option value="' + esc(o.value) + '">' + esc(o.label) + '</option>').join('') + '</select>'
        : c.type === 'boolean' ? '<select class="ds-select ds-input-sm" data-role="value"><option value="1">' + esc(t.yes) + '</option><option value="">' + esc(t.no) + '</option></select>'
        : c.type === 'date' ? '<input class="ds-input ds-input-sm" data-ds-date data-role="value">'
        : '<input class="ds-input ds-input-sm" data-role="value"' + (c.type === 'number' ? ' type="number"' : '') + '>';
      const html = '<div class="ds-datagrid-pop-head">' + esc(t.bulkEdit) + ' · ' + esc(t.selected(this.selected.size)) + '</div>' +
        '<div class="ds-stack"><select class="ds-select ds-input-sm" data-role="field" aria-label="' + esc(t.column) + '">' + cols.map(c => '<option value="' + esc(c.field) + '">' + esc(c.header) + '</option>').join('') + '</select>' +
        '<div data-ed>' + editor(col) + '</div></div>' +
        '<div class="ds-datagrid-pop-foot"><span class="ds-spacer"></span><button type="button" class="ds-btn ds-btn-primary ds-btn-sm" data-bulk-apply>' + esc(t.set) + '</button></div>';
      const p = this.openPop(anchor, html, 'ds-datagrid-bulkpop', 'start');
      p.onchange = e => { if (e.target.dataset.role === 'field') { col = this.col(e.target.value); const ed = p.querySelector('[data-ed]'); ed.innerHTML = editor(col); ds.init(ed); } };
      p.onclick = e => {
        if (!e.target.closest('[data-bulk-apply]')) return;
        const n = p.querySelector('[data-ed] [data-role="value"]');
        let raw = n.value;
        if (col.type === 'date') { const hdn = n.parentNode.querySelector('input[type="hidden"]'); raw = hdn ? hdn.value : raw; }
        const val = col.type === 'boolean' ? !!raw : col.type === 'date' ? (raw || null) : this.parse(col, raw);
        const ops = [];
        this.selected.forEach(k => {
          const row = this.rowByKey(k), before = this.value(row, col.field);
          if (!row || this.deleted.has(k) || before === val) return;
          this.put(k, col.field, val);
          ops.push({ type: 'set', k, f: col.field, before, after: val });
        });
        this.closePop();
        this.record(ops);
      };
    }

    exportCSV() {
      const vis = this.visibleCols(), rows = this.view().filter(r => !this.deleted.has(this.key(r)));
      const cell = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
      const raw = (c, v) => (c.type === 'number' ? (typeof v === 'number' ? v : '') : c.type === 'date' ? v || '' : this.text(c, v));
      const lines = [vis.map(c => cell(c.header)).join(',')].concat(rows.map(r => vis.map(c => cell(raw(c, this.value(r, c.field)))).join(',')));
      // the BOM makes Excel read Thai text as UTF-8
      const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = (this.cfg.label || 'data').replace(/[\\/:*?"<>|]/g, '-') + '.csv';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
    setLoading(on) { this.loading = !!on; this.render(); }
  }

  // undo of "revert row" puts a deleted row back in the deleted state
  const baseApply = DataGrid.prototype.apply;
  DataGrid.prototype.apply = function (ops, back) {
    const rest = [];
    ops.forEach(op => {
      if (op.type === 'undelete') op.keys.forEach(k => (back ? this.deleted.add(k) : this.deleted.delete(k)));
      else rest.push(op);
    });
    baseApply.call(this, rest, back);
  };

  function datagrid(target, cfg) {
    const root = typeof target === 'string' ? document.querySelector(target) : target;
    if (!root) return null;
    const g = new DataGrid(root, cfg);
    root._dsDataGrid = g;
    return {
      el: root, getChanges: () => g.getChanges(), getRows: () => g.rows.map(r => Object.assign({}, r, g.edits.get(g.key(r)) || {})),
      setRows: rows => g.setRows(rows), save: () => g.save(), discard: ask => g.discard(ask), addRow: () => g.addRow(),
      setLoading: on => g.setLoading(on), setFilters: f => { g.filters = f; g.page = 0; g.render(); }, setSort: s => g.setSort(s, (s[0] || {}).field),
      grid: g,
    };
  }
  ds._enhancers.push(rootEl => {
    rootEl.querySelectorAll('[data-ds-datagrid]:not([data-ds-done])').forEach(n => {
      n.setAttribute('data-ds-done', '');
      const s = n.querySelector('script[type="application/json"]');
      try { datagrid(n, s ? JSON.parse(s.textContent) : {}); } catch (err) { console.warn('[ds] datagrid config is not valid JSON', err); }
    });
  });
  ds.datagrid = datagrid;
})();

/* ---- kit/js/tree.js ---- */
/* Brandkit tree table and split view.

   <table class="ds-table ds-tree-table" data-ds-tree aria-label="…">
        Rows in <tbody> carry aria-level="1" (top), "2", "3" in document order: a row's children come
        right after it. tree.js adds role="treegrid" (row · gridcell · columnheader), aria-expanded on
        every row that has children (collapsed, unless the row says aria-expanded="true"), a toggle and
        a count of direct children in the first cell (data-ds-tree-count="false" on the table: no count;
        a .ds-tree-count already in the cell is kept as written), and hides the rows under a collapsed row.
        Keyboard (WAI-ARIA treegrid): ↑ ↓ previous / next row · → expand, else first cell, else next cell ·
        ← collapse, else parent row, else previous cell · Home End first / last row (in a cell: first /
        last cell) · Ctrl+Home Ctrl+End first / last row · PageUp PageDown 10 rows · Enter clicks the first
        link or button of the row or cell (a row without one toggles) · Tab leaves the table.
        The first cell stays on one line: its text (codes included, <wbr> removed) is cut with … and
        gets a title with the whole text when it is cut. That column stays in place (sticky) while
        a table wider than its box scrolls sideways.
   data-ds-tree-tools               on the table: put the standard tools at the top right of the table
                                    (the end of its .ds-table-toolbar, or a new one above it): (i) help,
                                    expand all, collapse all, as icon buttons with a tooltip and aria-label
   <div class="ds-tree-tools" data-ds-tree-tools="#table"></div>
                                    the same tools, placed by the page (usually last in its toolbar)
   data-ds-tree-help="false"        on the table: no (i) button · data-ds-tree-help="#id": the (i) shows the
                                    content of that element (a <template>) instead of the kit's own help
   data-ds-tree-expand="#table"     a button of your own that expands every row (prefer the tools)
   data-ds-tree-collapse="#table"   a button of your own that collapses every row
   data-ds-tree-search="#table"     input: shows the rows that contain the text and every parent row above
                                    them (opened; parents that do not match get .is-path); clearing it
                                    brings back the rows that were open before the search
   data-ds-tree-empty="#table"      element shown only while a search matches nothing
   Event: "ds-toggle" on the row, detail {expanded}.
   API: ds.tree(table, {tools: true, help: false | '#id'}) -> {expand(row), collapse(row), toggle(row),
   expandAll(), collapseAll(), search(text), refresh()} · tools adds the standard tools like
   data-ds-tree-tools · call refresh() (or ds.init) after adding or removing rows.

   <div class="ds-split" data-ds-split>
        .ds-split-list beside .ds-split-detail; under --breakpoint-lg only one shows at a time
        (the list, or the detail once an item is picked).
   data-ds-split-select="#pane"     row or button in the list: marks it aria-current="true" and shows that
                                    pane (every other [data-ds-split-pane] is hidden); a row gets
                                    tabindex="0", Enter or Space picks it
   data-ds-split-pane               a pane in .ds-split-detail · start with the empty one shown, the rest hidden
   data-ds-split-close              button in the detail that goes back to the list on small screens
   Event: "ds-select" on the split, detail {item, pane}.
*/
(function () {
  'use strict';
  const ds = window.ds;
  const TEXT = {
    th: {
      children: n => `${n} รายการย่อย`, expand: 'กางทั้งหมด', collapse: 'พับทั้งหมด', help: 'วิธีใช้ตาราง',
      tips: ['คลิก › หน้าแถว เพื่อเปิดหรือปิดรายการย่อย', 'ปุ่มกางทั้งหมด / พับทั้งหมด อยู่ข้างปุ่มนี้',
        'แป้นพิมพ์: ↑ ↓ เลื่อนแถว · → เปิดแถว · ← ปิดแถวหรือไปที่แถวแม่ · Enter กดลิงก์หรือปุ่มในแถว'],
      searchTip: 'ค้นหาแล้วจะเห็นแถวแม่ของรายการที่ตรงด้วย ล้างช่องค้นหาเพื่อกลับไปเหมือนเดิม',
    },
    en: {
      children: n => `${n} ${n === 1 ? 'item' : 'items'} inside`, expand: 'Expand all', collapse: 'Collapse all', help: 'How to use this table',
      tips: ['Click › at the start of a row to open or close the items inside', 'Expand all / Collapse all are next to this button',
        'Keyboard: ↑ ↓ move between rows · → open a row · ← close it or go to its parent · Enter clicks the link or button in the row'],
      searchTip: 'A search also shows the parent rows of what it finds; clear it to go back',
    },
  };
  let seq = 0;
  const text = el => {
    const l = (el.closest('[data-ds-locale]')?.getAttribute('data-ds-locale') || document.documentElement.lang || 'th');
    return TEXT[l.slice(0, 2)] || TEXT.th;
  };
  const CONTROLS = 'a[href], button, input, select, textarea';
  const state = new WeakMap(); // table -> {query, saved: Map(row -> aria-expanded) while searching}

  const rows = t => (t.tBodies[0] ? [...t.tBodies[0].rows] : []);
  const level = tr => parseInt(tr.getAttribute('aria-level'), 10) || 1;
  const isParent = tr => tr.hasAttribute('aria-expanded');
  const st = t => { if (!state.has(t)) state.set(t, { query: '', saved: null }); return state.get(t); };
  const tableOf = sel => (typeof sel === 'string' ? document.querySelector(sel) : sel);

  function parentRow(t, tr) {
    const all = rows(t), L = level(tr);
    for (let i = all.indexOf(tr) - 1; i >= 0; i--) if (level(all[i]) < L) return all[i];
    return null;
  }

  // ---- markup: roles, toggles, counts, tabindex
  function refresh(t) {
    t.setAttribute('role', 'treegrid');
    if (t.tHead) [...t.tHead.rows].forEach(r => { r.setAttribute('role', 'row'); [...r.cells].forEach(c => c.setAttribute('role', 'columnheader')); });
    const all = rows(t);
    const counts = t.getAttribute('data-ds-tree-count') !== 'false';
    all.forEach((tr, i) => {
      tr.setAttribute('role', 'row');
      if (!tr.hasAttribute('aria-level')) tr.setAttribute('aria-level', '1');
      [...tr.cells].forEach(c => {
        c.setAttribute('role', c.tagName === 'TH' ? 'rowheader' : 'gridcell');
        if (!c.hasAttribute('tabindex')) c.tabIndex = -1;
        c.querySelectorAll(CONTROLS + ', [tabindex]').forEach(x => { x.tabIndex = -1; });
      });
      if (tr.tabIndex !== 0) tr.tabIndex = -1;
      const L = level(tr);
      let kids = 0;
      for (let j = i + 1; j < all.length && level(all[j]) > L; j++) if (level(all[j]) === L + 1) kids++;
      const first = tr.cells[0];
      if (!first) return;
      first.querySelectorAll(':scope > .ds-tree-toggle, :scope > .ds-tree-spacer').forEach(x => x.remove());
      const lead = document.createElement('span');
      lead.setAttribute('aria-hidden', 'true');
      if (kids) {
        if (!isParent(tr)) tr.setAttribute('aria-expanded', 'false');
        lead.className = 'ds-tree-toggle';
        lead.innerHTML = ds.icon('chevron-right');
      } else {
        tr.removeAttribute('aria-expanded');
        lead.className = 'ds-tree-spacer';
      }
      first.prepend(lead);
      label(first);
      const auto = first.querySelector(':scope > .ds-tree-count[data-auto]');
      if (auto) auto.remove();
      if (kids && counts && !first.querySelector(':scope > .ds-tree-count')) {
        const c = document.createElement('span');
        c.className = 'ds-count ds-count-neutral ds-tree-count';
        c.dataset.auto = '';
        c.innerHTML = `${kids}<span class="ds-sr-only"> ${ds._esc(text(t).children(kids).replace(/^\d+\s*/, ''))}</span>`;
        first.append(c);
      }
    });
    if (!all.some(r => r.tabIndex === 0) && all[0]) all[0].tabIndex = 0;
    show(t);
  }

  // ---- the first cell's text on one line in .ds-tree-label (cut with … , title when cut)
  function label(cell) {
    cell.querySelectorAll('wbr').forEach(w => w.remove());
    let lab = cell.querySelector(':scope > .ds-tree-label');
    if (!lab) {
      lab = document.createElement('span');
      lab.className = 'ds-tree-label';
      [...cell.childNodes].filter(n => !(n.nodeType === 1 && n.matches('.ds-tree-toggle, .ds-tree-spacer, .ds-tree-count')))
        .forEach(n => lab.append(n));
      const count = cell.querySelector(':scope > .ds-tree-count');
      cell.insertBefore(lab, count);
    }
  }
  function titles(t) {
    rows(t).forEach(tr => {
      const lab = !tr.hidden && tr.cells[0] && tr.cells[0].querySelector(':scope > .ds-tree-label');
      if (!lab) return;
      const cut = lab.scrollWidth > lab.clientWidth + 1;
      if (cut) { lab.title = lab.textContent.replace(/\s+/g, ' ').trim(); lab.dataset.dsCut = ''; }
      else if (lab.hasAttribute('data-ds-cut')) { lab.removeAttribute('title'); delete lab.dataset.dsCut; }
    });
  }
  const titleObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(en => en.forEach(x => titles(x.target))) : null;

  // ---- the standard tools: (i) help, expand all, collapse all
  function tools(t, box, opts = {}) {
    if (box && box.dataset.dsTreeDone !== undefined) return;
    if (!t.id) t.id = 'ds-tree-' + (++seq);
    const tx = text(t), id = '#' + t.id;
    const helpAttr = opts.help !== undefined ? opts.help : t.getAttribute('data-ds-tree-help');
    if (!box) {
      if (document.querySelector(`[data-ds-tree-tools="${id}"]`)) return;
      let bar = t.previousElementSibling;
      if (!bar || !bar.classList.contains('ds-table-toolbar')) {
        bar = document.createElement('div');
        bar.className = 'ds-table-toolbar';
        t.before(bar);
      }
      box = document.createElement('div');
      box.className = 'ds-tree-tools';
      box.setAttribute('data-ds-tree-tools', id); // so a second call (or ds.init) finds it
      bar.append(box);
    }
    box.classList.add('ds-tree-tools');
    box.dataset.dsTreeDone = '';
    if (!box.hasAttribute('role')) box.setAttribute('role', 'group');
    if (!box.hasAttribute('aria-label')) box.setAttribute('aria-label', t.getAttribute('aria-label') || tx.help);
    const btn = (attr, icon, name) => `<button type="button" class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" ${attr}="${id}" aria-label="${ds._esc(name)}" data-ds-tooltip="${ds._esc(name)}">${ds.icon(icon)}</button>`;
    let help = '';
    if (helpAttr !== false && helpAttr !== 'false') {
      let body;
      const src = helpAttr && document.querySelector(helpAttr);
      if (src) body = src.tagName === 'TEMPLATE' ? src.innerHTML : src.innerHTML;
      else {
        const searchable = !!document.querySelector(`[data-ds-tree-search="${id}"]`);
        body = '<ul class="ds-tree-help">' + tx.tips.concat(searchable ? [tx.searchTip] : []).map(x => '<li>' + ds._esc(x) + '</li>').join('') + '</ul>';
      }
      const pid = t.id + '-help';
      help = `<div class="ds-dropdown"><button type="button" class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" data-ds-popover aria-expanded="false" aria-controls="${pid}" aria-label="${ds._esc(tx.help)}" data-ds-tooltip="${ds._esc(tx.help)}">${ds.icon('info')}</button>` +
        `<div class="ds-popover ds-menu-end" id="${pid}" role="note" aria-label="${ds._esc(tx.help)}"><div class="ds-popover-title">${ds._esc(tx.help)}</div>${body}</div></div>`;
    }
    box.innerHTML = help + btn('data-ds-tree-expand', 'expand-all', tx.expand) + btn('data-ds-tree-collapse', 'collapse-all', tx.collapse);
  }

  // ---- which rows show: every parent above is open; while searching, also a match, a parent of one, or under one
  function show(t) {
    const s = st(t), q = s.query, all = rows(t);
    const match = new Set(q ? all.filter(r => rowText(r).includes(q)) : []);
    const path = new Set();
    match.forEach(r => { for (let p = parentRow(t, r); p; p = parentRow(t, p)) path.add(p); });
    const stack = [];
    all.forEach(tr => {
      const L = level(tr);
      while (stack.length && stack[stack.length - 1].L >= L) stack.pop();
      const open = stack.every(a => a.open);
      const under = stack.some(a => a.match);
      tr.hidden = !(open && (!q || match.has(tr) || path.has(tr) || under));
      tr.classList.toggle('is-path', !!q && path.has(tr) && !match.has(tr));
      stack.push({ L, open: tr.getAttribute('aria-expanded') !== 'false', match: match.has(tr) });
    });
    requestAnimationFrame(() => titles(t));
    document.querySelectorAll('[data-ds-tree-empty]').forEach(el => {
      if (tableOf(el.getAttribute('data-ds-tree-empty')) === t) el.hidden = !(q && match.size === 0);
    });
    // focus never stays on a hidden row
    const cur = all.find(r => r.tabIndex === 0 || [...r.cells].some(c => c.tabIndex === 0));
    if (cur && cur.hidden) {
      let p = parentRow(t, cur);
      while (p && p.hidden) p = parentRow(t, p);
      const target = p || all.find(r => !r.hidden);
      if (target) focusOn(t, target, t.contains(document.activeElement));
    }
  }
  const rowText = tr => [...tr.cells].map(c => {
    const x = c.cloneNode(true);
    x.querySelectorAll('.ds-tree-count, .ds-sr-only').forEach(n => n.remove());
    return x.textContent;
  }).join(' ').toLowerCase();

  function setOpen(t, tr, open) {
    if (!isParent(tr) || (tr.getAttribute('aria-expanded') === 'true') === open) return;
    tr.setAttribute('aria-expanded', String(open));
    show(t);
    tr.dispatchEvent(new CustomEvent('ds-toggle', { bubbles: true, detail: { expanded: open } }));
  }
  function setAll(t, open) {
    rows(t).filter(isParent).forEach(r => r.setAttribute('aria-expanded', String(open)));
    show(t);
  }
  function search(t, value) {
    const s = st(t), q = String(value || '').trim().toLowerCase();
    if (q && !s.saved) s.saved = new Map(rows(t).filter(isParent).map(r => [r, r.getAttribute('aria-expanded')]));
    s.query = q;
    if (q) {
      const all = rows(t), keep = new Set();
      all.filter(r => rowText(r).includes(q)).forEach(r => { for (let p = parentRow(t, r); p; p = parentRow(t, p)) keep.add(p); });
      all.filter(isParent).forEach(r => r.setAttribute('aria-expanded', String(keep.has(r))));
    } else if (s.saved) {
      s.saved.forEach((v, r) => { if (r.isConnected && isParent(r)) r.setAttribute('aria-expanded', v); });
      s.saved = null;
    }
    show(t);
  }

  // ---- roving focus: one row or cell of the table has tabindex="0"
  function focusOn(t, el, move = true) {
    t.querySelectorAll('tbody [tabindex="0"]').forEach(x => { if (x.matches('tr, td, th')) x.tabIndex = -1; });
    el.tabIndex = 0;
    if (move) el.focus();
  }
  const visible = t => rows(t).filter(r => !r.hidden);

  document.addEventListener('click', e => {
    const tg = e.target.closest('[data-ds-tree-expand], [data-ds-tree-collapse]');
    if (tg) {
      const t = tableOf(tg.getAttribute('data-ds-tree-expand') || tg.getAttribute('data-ds-tree-collapse'));
      if (t) setAll(t, tg.hasAttribute('data-ds-tree-expand'));
      return;
    }
    const t = e.target.closest('table[data-ds-tree]');
    if (!t) return;
    const tr = e.target.closest('tbody tr');
    if (!tr) return;
    if (e.target.closest('.ds-tree-toggle')) setOpen(t, tr, tr.getAttribute('aria-expanded') !== 'true');
    if (!e.target.closest(CONTROLS + ', .ds-tree-toggle')) focusOn(t, tr, false);
  });

  document.addEventListener('input', e => {
    const inp = e.target.closest && e.target.closest('[data-ds-tree-search]');
    if (!inp) return;
    const t = tableOf(inp.getAttribute('data-ds-tree-search'));
    if (t) search(t, inp.value);
  });

  document.addEventListener('keydown', e => {
    const t = e.target.closest && e.target.closest('table[data-ds-tree]');
    if (!t) return;
    const tr = e.target.closest('tbody tr');
    if (!tr) return;
    const cell = e.target.closest('td, th');
    const onRow = e.target === tr, inCell = e.target === cell;
    if (!onRow && !inCell) return; // a control inside a cell keeps its own keys
    const vis = visible(t), i = vis.indexOf(tr), cells = [...tr.cells], ci = cells.indexOf(cell);
    const col = r => (r && !onRow ? r.cells[Math.min(ci, r.cells.length - 1)] : r);
    const go = el => { if (el) { e.preventDefault(); focusOn(t, el); } };
    const k = e.key;
    if (k === 'ArrowDown') go(col(vis[i + 1]));
    else if (k === 'ArrowUp') go(col(vis[i - 1]));
    else if (k === 'ArrowRight') {
      if (onRow && tr.getAttribute('aria-expanded') === 'false') { e.preventDefault(); setOpen(t, tr, true); }
      else go(onRow ? cells[0] : cells[ci + 1]);
    } else if (k === 'ArrowLeft') {
      if (onRow && tr.getAttribute('aria-expanded') === 'true') { e.preventDefault(); setOpen(t, tr, false); }
      else go(onRow ? parentRow(t, tr) : (ci === 0 ? tr : cells[ci - 1]));
    } else if (k === 'Home') go(e.ctrlKey || onRow ? col(vis[0]) : cells[0]);
    else if (k === 'End') go(e.ctrlKey || onRow ? col(vis[vis.length - 1]) : cells[cells.length - 1]);
    else if (k === 'PageDown') go(col(vis[Math.min(vis.length - 1, i + 10)]));
    else if (k === 'PageUp') go(col(vis[Math.max(0, i - 10)]));
    else if (k === 'Enter') {
      if (onRow && tr.hasAttribute('data-ds-split-select')) return; // the split view picks the row
      const c = (onRow ? tr : cell).querySelector(CONTROLS);
      if (c) { e.preventDefault(); c.click(); }
      else if (onRow && isParent(tr)) { e.preventDefault(); setOpen(t, tr, tr.getAttribute('aria-expanded') !== 'true'); }
    }
  });

  function tree(sel, opts) {
    const t = tableOf(sel);
    if (!t) return null;
    if (!t.hasAttribute('role')) refresh(t);
    if (opts && opts.tools) tools(t, null, opts);
    return {
      expand: r => setOpen(t, r, true), collapse: r => setOpen(t, r, false),
      toggle: r => setOpen(t, r, r.getAttribute('aria-expanded') !== 'true'),
      expandAll: () => setAll(t, true), collapseAll: () => setAll(t, false),
      search: q => search(t, q), refresh: () => refresh(t),
    };
  }

  // ---- split view
  function pick(item) {
    const split = item.closest('[data-ds-split]');
    if (!split) return;
    split.querySelectorAll('[data-ds-split-select]').forEach(x => {
      if (x === item) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current');
    });
    const pane = document.querySelector(item.getAttribute('data-ds-split-select'));
    if (pane) split.querySelectorAll('[data-ds-split-pane]').forEach(p => { p.hidden = p !== pane; });
    split.classList.add('is-detail');
    const list = split.querySelector('.ds-split-list');
    if (pane && list && getComputedStyle(list).display === 'none') { // small screen: the detail replaced the list
      if (!pane.hasAttribute('tabindex')) pane.tabIndex = -1;
      pane.focus();
    }
    split.dispatchEvent(new CustomEvent('ds-select', { bubbles: true, detail: { item, pane } }));
  }
  document.addEventListener('click', e => {
    const close = e.target.closest('[data-ds-split-close]');
    if (close) {
      const split = close.closest('[data-ds-split]');
      if (!split) return;
      split.classList.remove('is-detail');
      const cur = split.querySelector('[data-ds-split-select][aria-current="true"]');
      if (cur) cur.focus();
      return;
    }
    const item = e.target.closest('[data-ds-split-select]');
    if (!item) return;
    const inner = e.target.closest('a[href], button, input, select, textarea, .ds-tree-toggle');
    if (inner && inner !== item) return; // a link or control inside the row does its own thing
    pick(item);
  });
  document.addEventListener('keydown', e => {
    const item = e.target.matches && e.target.matches('[data-ds-split-select]') ? e.target : null;
    if (!item || item.matches('button, a[href]') || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    pick(item);
  });

  ds._enhancers.push(root => {
    root.querySelectorAll('table[data-ds-tree]').forEach(t => {
      refresh(t);
      if (titleObserver && !t.dataset.dsTitles) { t.dataset.dsTitles = ''; titleObserver.observe(t); }
      document.querySelectorAll('[data-ds-tree-tools]').forEach(box => {
        if (box !== t && tableOf(box.getAttribute('data-ds-tree-tools')) === t) tools(t, box);
      });
      if (t.hasAttribute('data-ds-tree-tools') && t.getAttribute('data-ds-tree-tools') !== 'false') tools(t, null);
      document.querySelectorAll('[data-ds-tree-search]').forEach(inp => {
        if (tableOf(inp.getAttribute('data-ds-tree-search')) === t && inp.value) search(t, inp.value);
      });
    });
    root.querySelectorAll('[data-ds-split] [data-ds-split-select]').forEach(x => {
      if (!x.matches('button, a[href]') && !x.closest('table[data-ds-tree]') && !x.hasAttribute('tabindex')) x.tabIndex = 0;
    });
  });
  ds.tree = tree;
})();
