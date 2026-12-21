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
