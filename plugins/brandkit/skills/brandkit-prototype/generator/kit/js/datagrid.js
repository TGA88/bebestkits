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
