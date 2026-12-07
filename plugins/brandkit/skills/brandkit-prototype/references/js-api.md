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
  data-ds-tabs                     container of .ds-tab buttons (aria-controls="panel-id")
  data-ds-menu / data-ds-popover   button inside .ds-dropdown that opens its .ds-menu / .ds-popover
  data-ds-open="#dialog-id"        button that opens a <dialog class="ds-dialog">
  data-ds-close                    button inside a dialog that closes it
  data-ds-toast="message"          button that shows a toast (data-ds-toast-type="success|error|warning|info")
  data-ds-chip-toggle              .ds-chip that toggles aria-pressed on click
  data-ds-segmented                .ds-segmented group: one pressed button at a time
  data-ds-select-all               checkbox in a table header that checks every row checkbox
  data-ds-sort                     on a .ds-table: click a th[aria-sort] to sort that column

  And a small API: ds.toast(msg, {type, title, timeout}), ds.confirm({title, message, ok, cancel,
  danger}) -> Promise<boolean>, ds.open(sel), ds.close(sel), ds.setTheme('dark'|'light'),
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
  <div data-ds-wizard>                         .ds-steps + [data-ds-step] panels + data-ds-next / data-ds-prev / data-ds-finish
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
