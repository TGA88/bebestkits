# JS behaviour

ds.js is these modules joined in order. Each starts with its usage notes, copied here.

## core.js

```
Brandkit behaviors — plain JS, no dependencies, works from a <script> tag (also file://).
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
  (ds.chart) and datagrid.js (ds.datagrid).
```

## forms.js

```
Brandkit forms: combobox, character counter, upload, wizard, result dialog.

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
```

## dates.js

```
Brandkit dates: date picker and date range picker. Values are ISO (YYYY-MM-DD) in hidden
  inputs, so a form posts what a server expects; what the user sees follows the locale.

  <input class="ds-input" data-ds-date name="due" value="2026-12-07" min="2026-01-01" max="2027-12-31">
  <input class="ds-input" data-ds-date-range name="period" data-start="2026-12-01" data-end="2026-12-07">
       posts period_start / period_end (or data-start-name / data-end-name); data-ds-presets="false" hides presets
  Locale: <html lang="th"> (default) shows Buddhist-era years (07/12/2569, ธันวาคม 2569);
  lang="en" or data-ds-locale="en" shows 07/12/2026. Typing dd/mm/yyyy works in both.
  Events: "change" on the hidden input(s), "ds-change" on the visible input with detail {value} or {start, end}.
  form.reset() puts both pickers back to the value the page started with (no events, like any reset).
```

## charts.js

```
Brandkit charts: line, bar and donut drawn as SVG, colored by --color-chart-1..8.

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
```

## datagrid.js

```
Brandkit DataGrid: an editable data table (role="grid").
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
```

## tree.js

```
Brandkit tree table and split view.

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
```
