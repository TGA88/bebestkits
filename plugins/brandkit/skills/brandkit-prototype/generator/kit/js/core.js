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
