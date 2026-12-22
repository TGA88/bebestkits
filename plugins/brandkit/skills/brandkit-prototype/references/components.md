# Components

Markup for every component, taken from the catalog (catalog/index.html in the Brandkit repo).
Copy a block and change the content. Classes are `ds-*`; behaviour comes from `data-ds-*` attributes
once ds.js is loaded. A page needs theme.css, ds.css and ds.js in <head> (see the templates).
Each section starts with the names other design systems use for its components (Also called), so
search this file for the name you know (accordion, modal, snackbar, treegrid…) before making your own.
Keys, ARIA and focus of each interactive component: behaviour.md.

## Contents

- [Layout](#layout)
- [Text](#text)
- [Icons](#icons)
- [Buttons](#buttons)
- [Form](#form)
- [Badges, chips](#badges-chips)
- [Alerts, toasts](#alerts-toasts)
- [Table](#table)
- [Tree table, split view](#tree-table-split-view)
- [Tabs](#tabs)
- [Menu, tooltip](#menu-tooltip)
- [Dialog, drawer](#dialog-drawer)
- [Breadcrumb, steps](#breadcrumb-steps)
- [Stat, progress, avatar, empty](#stat-progress-avatar-empty)
- [Select: search, multi](#select-search-multi)
- [Date, date range](#date-date-range)
- [File upload](#file-upload)
- [Accordion, disclosure (collapse), popover, counter, result](#accordion-disclosure-collapse-popover-counter-result)
- [Charts](#charts)
- [DataGrid](#datagrid)

## Layout

**Also called:** app shell, UI shell (Carbon), Layout with Header / Sider / Content (Ant Design), top app bar + navigation drawer (Material), navbar + sidebar (Bootstrap), side navigation (Carbon, Atlassian) · `.ds-card`: Card (Bootstrap, Material, Ant Design), Tile (Carbon) · `.ds-page-header`: page header (Ant Design, Atlassian) · `.ds-topbar-nav`: top navigation, header nav

This page is the app frame: `.ds-shell` with `.ds-topbar`, `.ds-sidebar` (☰ collapses it; under 1440px it becomes a drawer) and `.ds-main`. Inside: page header, 12-column grid (full width under 768px), stacks and rows. For customer-facing pages (a shop, a booking or self-service portal) add `.ds-shell-site` to the body and leave out the sidebar: the content is centered (max `--layout-site-max`) and the main links go in `.ds-topbar-nav` inside the top bar (second demo).

```html
<div class="ds-page-header" style="margin-bottom: var(--space-form-gap)">
  <div>
    <ol class="ds-breadcrumb"><li><a href="#">หน้าหลัก</a></li><li><a href="#">โครงการ</a></li><li aria-current="page">รายการ</li></ol>
    <h1 class="ds-page-title">รายการโครงการ</h1>
    <p class="ds-page-subtitle">ทั้งหมด 128 โครงการ</p>
  </div>
  <button class="ds-btn"><i data-ds-icon="download"></i>ส่งออก</button>
  <button class="ds-btn ds-btn-primary"><i data-ds-icon="plus"></i>สร้างโครงการ</button>
</div>
<div class="ds-grid">
  <div class="ds-col-8 ds-card ds-card-accent">ds-col-8</div>
  <div class="ds-col-4 ds-card ds-card-accent">ds-col-4</div>
  <div class="ds-col-4 ds-card ds-card-accent">ds-col-4</div>
  <div class="ds-col-4 ds-card ds-card-accent">ds-col-4</div>
  <div class="ds-col-4 ds-card ds-card-accent">ds-col-4</div>
</div>
```

```html
<header class="ds-topbar" style="position: static; box-shadow: none">
  <a class="ds-topbar-brand" href="#"><span class="ds-topbar-logo">S</span><span class="ds-hide-sm">ร้านค้า</span></a>
  <nav class="ds-topbar-nav ds-hide-sm" aria-label="เมนูหลัก">
    <a href="#" aria-current="page">สินค้า</a><a href="#">โปรโมชั่น</a><a href="#">คำสั่งซื้อของฉัน</a>
  </nav>
  <div class="ds-spacer"></div>
  <button class="ds-btn ds-btn-ghost ds-btn-icon" aria-label="ตะกร้า"><i data-ds-icon="cart"></i></button>
</header>
```

## Text

**Also called:** Typography (Carbon, Material, Ant Design), Heading / Text (Atlassian), type scale

```html
<div class="ds-display">1,284,500</div>
<h1 class="ds-h1">หัวข้อหน้า Page title</h1>
<h2 class="ds-h2">หัวข้อส่วน Section title</h2>
<h3 class="ds-h3">หัวข้อย่อย Sub-section</h3>
<div class="ds-title">หัวข้อการ์ด Card title</div>
<p class="ds-body">ข้อความปกติ ใช้ในตาราง ฟอร์ม และเนื้อหาทั่วไป</p>
<p class="ds-muted">ข้อความรอง · <span class="ds-subtle ds-caption">คำอธิบายเล็ก 12 ม.ค. 2026</span></p>
<p class="ds-paragraph">ย่อหน้ายาวสำหรับอ่าน ใช้ฟอนต์แบบมีหัว (looped) อ่านง่ายเมื่อข้อความยาวหลายบรรทัด</p>
<p>มี <a class="ds-link" href="#">ลิงก์</a> และตัวเลข <span class="ds-num">1,250.00</span></p>
```

## Icons

**Also called:** Icon (every system), glyph

`<i data-ds-icon="search"></i>` — ds.js draws the SVG (color follows the text). Sizes: default 16px, `data-ds-icon-class="ds-icon-md"` 20px, `ds-icon-lg` 24px.

Names: `search`, `plus`, `minus`, `x`, `check`, `chevron-down`, `chevron-up`, `chevron-left`, `chevron-right`, `menu`, `more`, `home`, `folder`, `file`, `clipboard`, `chart`, `settings`, `user`, `users`, `bell`, `trash`, `edit`, `download`, `upload`, `filter`, `calendar`, `clock`, `info`, `alert`, `check-circle`, `x-circle`, `eye`, `logout`, `sun`, `moon`, `copy`, `link`, `arrow-up`, `arrow-down`, `arrows-sort`, `columns`, `rows`, `undo`, `redo`, `save`, `pin`, `expand-all`, `collapse-all`, `refresh`, `cart`, `tag`, `image`

## Buttons

**Also called:** Button (every system) · `.ds-btn-ghost`: ghost button (Carbon), text button (Material, Ant Design), subtle button (Atlassian) · `.ds-btn-outline`: outlined button (Material), tertiary button (Carbon), outline button (Bootstrap) · `.ds-btn-icon`: icon button (Material, Atlassian), icon-only button (Carbon) · `.ds-btn-danger`: danger / destructive button · `.ds-btn-group`: button group (Bootstrap, Atlassian), button set (Carbon), segmented button (Material) · `.is-loading`: loading button

```html
<div class="ds-row">
  <button class="ds-btn ds-btn-primary">บันทึก</button>
  <button class="ds-btn ds-btn-secondary">อนุมัติ</button>
  <button class="ds-btn ds-btn-outline">แก้ไข</button>
  <button class="ds-btn">ยกเลิก</button>
  <button class="ds-btn ds-btn-ghost">ดูเพิ่ม</button>
  <button class="ds-btn ds-btn-danger">ลบ</button>
  <button class="ds-btn ds-btn-danger-outline">ปฏิเสธ</button>
  <button class="ds-btn ds-btn-primary" disabled>ปิดใช้งาน</button>
</div>
<div class="ds-row">
  <button class="ds-btn ds-btn-primary ds-btn-sm"><i data-ds-icon="plus"></i>เล็ก</button>
  <button class="ds-btn ds-btn-primary"><i data-ds-icon="plus"></i>ปกติ</button>
  <button class="ds-btn ds-btn-primary ds-btn-lg"><i data-ds-icon="plus"></i>ใหญ่</button>
  <button class="ds-btn ds-btn-primary is-loading">กำลังบันทึก</button>
  <button class="ds-btn ds-btn-icon" aria-label="แก้ไข"><i data-ds-icon="edit"></i></button>
  <button class="ds-btn ds-btn-ghost ds-btn-icon" aria-label="ลบ"><i data-ds-icon="trash"></i></button>
  <div class="ds-btn-group">
    <button class="ds-btn ds-btn-sm is-active">วัน</button><button class="ds-btn ds-btn-sm">สัปดาห์</button><button class="ds-btn ds-btn-sm">เดือน</button>
  </div>
</div>
```

## Form

**Also called:** `.ds-input`: text field (Material, Atlassian), text input (Carbon), form control (Bootstrap), Input (Ant Design) · `.ds-textarea`: text area · `.ds-select`: Select (every system), native select · `.ds-switch`: Switch (APG, Material, Bootstrap, Ant Design), Toggle (Carbon, Atlassian) · `.ds-check`: checkbox, radio button · `.ds-input-group`: input group (Bootstrap), addon before / after (Ant Design), prefix / suffix · `.ds-hint` / `.ds-error`: helper text (Carbon), supporting text (Material), helper / error message (Atlassian), form text / invalid feedback (Bootstrap) · `.ds-fieldset`: fieldset, form group · `.ds-form-grid`: form layout · `.ds-radio-cards` (in the form template): radio tile (Carbon), selectable card

`.ds-form-grid` is 2 columns from 768px; `.ds-span-2` takes the whole row. Invalid: `aria-invalid="true"` or `.is-invalid`. A required radio group: `data-err-required` on any one radio, and the kit writes that text in the group's `.ds-error` when nothing is chosen.

```html
<div class="ds-form-grid">
  <div class="ds-field">
    <label class="ds-label is-required" for="f-name">ชื่อโครงการ</label>
    <input class="ds-input" id="f-name" placeholder="กรอกชื่อโครงการ">
    <span class="ds-hint">ไม่เกิน 100 ตัวอักษร</span>
  </div>
  <div class="ds-field">
    <label class="ds-label" for="f-type">ประเภท</label>
    <select class="ds-select" id="f-type"><option>ปรับปรุง</option><option>ลงทุนใหม่</option><option>บำรุงรักษา</option></select>
  </div>
  <div class="ds-field">
    <label class="ds-label is-required" for="f-budget">งบประมาณ</label>
    <div class="ds-input-group">
      <input class="ds-input" id="f-budget" value="abc" aria-invalid="true">
      <span class="ds-input-suffix">บาท</span>
    </div>
    <span class="ds-error">กรุณากรอกตัวเลข</span>
  </div>
  <div class="ds-field">
    <label class="ds-label" for="f-search">ผู้รับผิดชอบ</label>
    <div class="ds-input-group">
      <span class="ds-input-icon"><i data-ds-icon="search"></i></span>
      <input class="ds-input" id="f-search" placeholder="ค้นหาชื่อ">
    </div>
  </div>
  <div class="ds-field ds-span-2">
    <label class="ds-label" for="f-desc">รายละเอียด</label>
    <textarea class="ds-textarea" id="f-desc" placeholder="อธิบายโครงการ"></textarea>
  </div>
  <fieldset class="ds-fieldset">
    <legend>ช่องทางแจ้งเตือน</legend>
    <label class="ds-check"><input type="checkbox" checked><span>อีเมล</span></label>
    <label class="ds-check"><input type="checkbox"><span>SMS</span></label>
    <label class="ds-check"><input type="checkbox" disabled><span>LINE (ยังไม่เปิด)</span></label>
  </fieldset>
  <fieldset class="ds-fieldset" aria-describedby="f-prio-err">
    <legend>ความสำคัญ</legend>
    <label class="ds-check"><input type="radio" name="prio" value="normal" required data-err-required="เลือกความสำคัญ"><span>ปกติ</span></label>
    <label class="ds-check"><input type="radio" name="prio" value="urgent"><span>ด่วน</span></label>
    <label class="ds-switch"><input type="checkbox" role="switch" checked><span>เปิดใช้งาน</span></label>
    <span class="ds-error" id="f-prio-err" hidden></span>
  </fieldset>
  <div class="ds-field">
    <label class="ds-label" for="f-dis">รหัส (สร้างอัตโนมัติ)</label>
    <input class="ds-input" id="f-dis" value="PRJ-2026-0042" disabled>
  </div>
</div>
<div class="ds-form-actions">
  <button class="ds-btn" type="reset">ล้าง</button>
  <button class="ds-btn ds-btn-primary" type="submit">บันทึก</button>
</div>
```

## Badges, chips

**Also called:** `.ds-badge`: Tag (Carbon, Ant Design), Lozenge (Atlassian), Badge (Bootstrap), status label · `.ds-badge-dot`: status indicator, status dot · `.ds-chip`: Chip (Material), Tag (Carbon, Ant Design), Pill (Bootstrap), filter chip, token · `.ds-count`: Badge (Material, Ant Design, Atlassian), notification count, counter badge

`.ds-count` is a red number that asks for attention (unread, errors, waiting on me). A plain count, such as the cards in a board column or the rows behind a tab, is `.ds-count-neutral`.

```html
<div class="ds-row">
  <span class="ds-badge ds-badge-primary">ร่าง</span>
  <span class="ds-badge ds-badge-success">อนุมัติแล้ว</span>
  <span class="ds-badge ds-badge-error">ถูกปฏิเสธ</span>
  <span class="ds-badge ds-badge-warning">รอตรวจ</span>
  <span class="ds-badge ds-badge-info">กำลังดำเนินการ</span>
  <span class="ds-badge ds-badge-new">ใหม่</span>
  <span class="ds-badge">ปิดแล้ว</span>
  <span class="ds-badge ds-badge-success ds-badge-dot">ออนไลน์</span>
  <span class="ds-badge ds-badge-solid">12</span>
  <span class="ds-count">3</span>
  <span class="ds-count ds-count-neutral">8</span>
</div>
<div class="ds-row">
  <button class="ds-chip" data-ds-chip-toggle aria-pressed="true">ทั้งหมด</button>
  <button class="ds-chip" data-ds-chip-toggle aria-pressed="false">รออนุมัติ</button>
  <button class="ds-chip" data-ds-chip-toggle aria-pressed="false">ของฉัน</button>
</div>
```

## Alerts, toasts

**Also called:** `.ds-alert`: Alert (APG, Bootstrap, Ant Design), inline notification (Carbon), section message (Atlassian), banner (Material), callout · toast (`ds.toast()`, `data-ds-toast`): Toast (Bootstrap), toast notification (Carbon), Snackbar (Material), Message / Notification (Ant Design), Flag (Atlassian) · `ds.busy()`: loading overlay, Spin (Ant Design)

```html
<div class="ds-alert"><i data-ds-icon="info"></i><div class="ds-alert-body"><div class="ds-alert-title">ข้อมูล</div>ระบบจะปิดปรับปรุงคืนวันเสาร์</div></div>
<div class="ds-alert ds-alert-success"><i data-ds-icon="check-circle"></i><div class="ds-alert-body"><div class="ds-alert-title">บันทึกแล้ว</div>ส่งอีเมลแจ้งผู้อนุมัติเรียบร้อย</div></div>
<div class="ds-alert ds-alert-warning"><i data-ds-icon="alert"></i><div class="ds-alert-body"><div class="ds-alert-title">ใกล้ครบกำหนด</div>เหลือ 3 วันก่อนปิดรับข้อเสนอ</div></div>
<div class="ds-alert ds-alert-error"><i data-ds-icon="x-circle"></i><div class="ds-alert-body"><div class="ds-alert-title">บันทึกไม่สำเร็จ</div>กรุณาตรวจสอบข้อมูลที่ไฮไลต์</div></div>
<div class="ds-row" style="margin-top: var(--space-2)">
  <button class="ds-btn ds-btn-sm" data-ds-toast="บันทึกแล้ว" data-ds-toast-type="success">Toast: success</button>
  <button class="ds-btn ds-btn-sm" data-ds-toast="เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง" data-ds-toast-type="error">Toast: error</button>
  <button class="ds-btn ds-btn-sm" onclick="ds.toast('มีผู้แก้ไขเอกสารนี้', {type: 'warning', title: 'คำเตือน'})">ds.toast() with title</button>
  <button class="ds-btn ds-btn-sm" onclick="ds.busy(true); setTimeout(() => ds.busy(false), 1200)">ds.busy()</button>
</div>
```

## Table

**Also called:** Data table (Carbon, Material), Table (APG, Bootstrap, Ant Design), Dynamic table (Atlassian), list view, sortable table · `.ds-table-toolbar`: table toolbar, batch actions (Carbon) · `.ds-pagination`: Pagination (every system), pager · `.is-sticky`: sticky header, fixed header · `.ds-filter-bar`: filter bar, filter row, inline filters (Carbon, Polaris IndexFilters)

`data-ds-sort` on the table makes `th[aria-sort]` sortable; `data-ds-select-all` on a header checkbox selects rows. Numbers: `.is-num`. A table wider than its `.ds-table-wrap` scrolls sideways: ds.js gives the box `is-wide` while that is so (an `.is-sticky` box too, whose header then stops sticking to the page). Filter bar (`.ds-filter-bar` inside the `.ds-table-toolbar`): the filters of a list in one row above the table, for up to about four filters; the fields are small (`.ds-input-sm`), each named by an `aria-label` (a select's first option says what it filters: "ทุกสถานะ"); the clear button (`data-ds-filter-clear`) comes last and puts every field back to its first value; the table's tools (export, the tree's tools) sit after the bar, at the right. On a narrow screen the fields wrap inside the bar while the tools stay at the top right. More filters than fit in one row: a drawer and chips (the list template). Do not: stack the filters as a form above the table (labels over each field, two rows on a wide screen); write how to use the table in a paragraph above it.

```html
<div class="ds-table-wrap">
  <div class="ds-table-toolbar">
    <div class="ds-input-group" style="width: 260px">
      <span class="ds-input-icon"><i data-ds-icon="search"></i></span>
      <input class="ds-input ds-input-sm" placeholder="ค้นหาโครงการ">
    </div>
    <button class="ds-btn ds-btn-sm"><i data-ds-icon="filter"></i>ตัวกรอง</button>
    <span class="ds-spacer"></span>
    <button class="ds-btn ds-btn-sm ds-btn-primary"><i data-ds-icon="plus"></i>เพิ่ม</button>
  </div>
  <table class="ds-table ds-table-striped" data-ds-sort>
    <thead><tr>
      <th class="is-check"><input type="checkbox" data-ds-select-all aria-label="เลือกทั้งหมด"></th>
      <th aria-sort="none">รหัส</th><th aria-sort="none">โครงการ</th><th aria-sort="none">สถานะ</th>
      <th aria-sort="none" class="is-num">งบประมาณ (บาท)</th><th class="is-actions"></th>
    </tr></thead>
    <tbody>
      <tr><td><input type="checkbox" aria-label="เลือก"></td><td>PRJ-001</td><td>ปรับปรุงคลังสินค้า</td><td><span class="ds-badge ds-badge-success">อนุมัติแล้ว</span></td><td class="is-num">1,250,000</td><td class="is-actions"><button class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" aria-label="แก้ไข"><i data-ds-icon="edit"></i></button></td></tr>
      <tr class="is-selected"><td><input type="checkbox" checked aria-label="เลือก"></td><td>PRJ-002</td><td>ระบบบัญชีใหม่</td><td><span class="ds-badge ds-badge-warning">รอตรวจ</span></td><td class="is-num">3,400,000</td><td class="is-actions"><button class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" aria-label="แก้ไข"><i data-ds-icon="edit"></i></button></td></tr>
      <tr><td><input type="checkbox" aria-label="เลือก"></td><td>PRJ-003</td><td>ขยายสาขา</td><td><span class="ds-badge ds-badge-info">กำลังดำเนินการ</span></td><td class="is-num">980,000</td><td class="is-actions"><button class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" aria-label="แก้ไข"><i data-ds-icon="edit"></i></button></td></tr>
      <tr><td><input type="checkbox" aria-label="เลือก"></td><td>PRJ-004</td><td>อบรมพนักงาน</td><td><span class="ds-badge">ปิดแล้ว</span></td><td class="is-num">120,000</td><td class="is-actions"><button class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" aria-label="แก้ไข"><i data-ds-icon="edit"></i></button></td></tr>
    </tbody>
  </table>
  <div class="ds-table-footer">
    <span>แสดง 1–4 จาก 128 รายการ</span>
    <div class="ds-pagination">
      <button disabled aria-label="ก่อนหน้า"><i data-ds-icon="chevron-left"></i></button>
      <button aria-current="page">1</button><button>2</button><button>3</button><span>…</span><button>32</button>
      <button aria-label="ถัดไป"><i data-ds-icon="chevron-right"></i></button>
    </div>
  </div>
</div>
```

```html
<div class="ds-table-wrap">
  <div class="ds-table-toolbar">
    <div class="ds-filter-bar">
      <div class="ds-input-group">
        <span class="ds-input-icon"><i data-ds-icon="search"></i></span>
        <input class="ds-input ds-input-sm" type="search" placeholder="ค้นหาเลขที่หรือชื่อผู้ขาย" aria-label="ค้นหาใบสั่งซื้อ">
      </div>
      <select class="ds-select ds-input-sm" aria-label="แผนก"><option value="">ทุกแผนก</option><option>จัดซื้อ</option><option>คลังสินค้า</option></select>
      <select class="ds-select ds-input-sm" aria-label="สถานะ"><option value="">ทุกสถานะ</option><option>รออนุมัติ</option><option>อนุมัติแล้ว</option></select>
      <input class="ds-input ds-input-sm" data-ds-date aria-label="วันที่สั่งซื้อ" placeholder="วันที่สั่งซื้อ">
      <button class="ds-btn ds-btn-sm ds-btn-ghost" data-ds-filter-clear>ล้างตัวกรอง</button>
    </div>
    <button class="ds-btn ds-btn-sm"><i data-ds-icon="download"></i>ส่งออก</button>
  </div>
  <table class="ds-table">
    <thead><tr><th>เลขที่</th><th>ผู้ขาย</th><th>แผนก</th><th>สถานะ</th><th class="is-num">ยอดรวม (บาท)</th></tr></thead>
    <tbody>
      <tr><td>PO-2026-0311</td><td>บริษัท สมมุติวัสดุ จำกัด</td><td>จัดซื้อ</td><td><span class="ds-badge ds-badge-warning">รออนุมัติ</span></td><td class="is-num">48,200</td></tr>
      <tr><td>PO-2026-0312</td><td>ร้านตัวอย่างการช่าง</td><td>คลังสินค้า</td><td><span class="ds-badge ds-badge-success">อนุมัติแล้ว</span></td><td class="is-num">7,950</td></tr>
    </tbody>
  </table>
</div>
```

## Tree table, split view

**Also called:** tree table: Treegrid (APG), tree data (Ant Design Table), Table tree (Atlassian), expandable rows (Carbon Data table), hierarchical table, nested table · split view: master-detail, list-detail (Material canonical layout), list with preview pane

Tree table (`data-ds-tree` on a `.ds-table.ds-tree-table`): rows that have parents and children, 2–3 levels (4 at most), read mainly at the top level. Write every row in `<tbody>` in order with `aria-level="1|2|3"` (a row's children right after it) and give the table an `aria-label`. ds.js makes it a WAI-ARIA treegrid: `role="treegrid"` · row · gridcell, `aria-expanded` on every row that has children, a chevron and the number of direct children in the first cell, rows under a closed row hidden. States: starts with every row closed (only level 1 shows) · `aria-expanded="true"` on a row starts it open · tools: `data-ds-tree-tools` on the table (or `<div class="ds-tree-tools" data-ds-tree-tools="#table">` placed last in the toolbar, or `ds.tree(t, {tools: true})`) puts icon buttons with a tooltip and `aria-label` at the top right of the table: (i) how to use the table (a popover; `data-ds-tree-help="#template"` on the table gives your own text, `"false"` none), expand all, collapse all · the first cell stays on one line: ds.js removes `<wbr>`, cuts the text with … (at most 40% of the box, `--ds-tree-label-max`, 22rem) and puts the whole text in a `title` when it is cut · a tree wider than its box scrolls sideways with the first column held in place · `data-ds-tree-search="#table"` on a search input shows the matching rows with all their parent rows (opened, parents that do not match in muted text) and clearing it brings back what was open · `data-ds-tree-empty="#table"` on an element (a `.ds-empty`) shows when nothing matches · `.ds-table-wrap.is-sticky` keeps the header under the top bar while the page scrolls (inside a `.ds-card` or straight in the page, not inside a box that scrolls; a table wider than the screen uses `.is-scroll`, whose header sticks inside the box). Keyboard: ↑ ↓ move between rows · → opens a closed row, else goes into its cells, then cell to cell · ← closes an open row, else goes to its parent row, from a cell back left and to the row · Home / End first or last row · Ctrl+Home / Ctrl+End same from a cell · PageUp / PageDown 10 rows · Enter clicks the first link or button in the row or cell, or opens / closes a row that has none · Tab leaves the table (one stop); the tools are Tab stops before it. Put on each parent row what a reader needs without opening it: the total and a status that sums its children (a badge such as "รอตรวจ 1 จาก 2"); ds.js only adds the count. Do not: use it for one level (plain `.ds-table`), for editing many cells (DataGrid), or deeper than 4 levels (split the levels over pages); put buttons in the first cell; open every row at start on a long list; set `aria-setsize` / `aria-posinset` on rows; make expand / collapse all text buttons, or explain the keys in a paragraph above the table (the tools have both); break codes in the first cell over lines (`<wbr>`, `<br>`). Split view (`.ds-split[data-ds-split]`): a list (`.ds-split-list`) beside the detail of the picked item (`.ds-split-detail`), for going through items one by one without losing the place in the list. A row or button with `data-ds-split-select="#pane"` gets `aria-current="true"` and shows that pane; panes carry `data-ds-split-pane` (start with the empty one shown, the rest `hidden`). Under the lg breakpoint only one side shows; `.ds-split-back` with `data-ds-split-close` goes back to the list. Use a page of its own instead when the detail is long or has many sections.

```html
<div class="ds-table-wrap is-sticky">
  <div class="ds-table-toolbar">
    <div class="ds-filter-bar">
      <div class="ds-input-group">
        <span class="ds-input-icon"><i data-ds-icon="search"></i></span>
        <input class="ds-input ds-input-sm" type="search" placeholder="ค้นหาโครงการหรือรายการ" aria-label="ค้นหาในตารางงบประมาณ" data-ds-tree-search="#tree-budget">
      </div>
      <button class="ds-btn ds-btn-sm ds-btn-ghost" data-ds-filter-clear>ล้างตัวกรอง</button>
    </div>
    <div class="ds-tree-tools" data-ds-tree-tools="#tree-budget"></div>
  </div>
  <table class="ds-table ds-tree-table" id="tree-budget" data-ds-tree aria-label="งบประมาณตามหน่วยงาน">
    <thead><tr><th>หน่วยงาน · โครงการ · รายการ</th><th>ผู้รับผิดชอบ</th><th>สถานะ</th><th class="is-num">งบประมาณ (บาท)</th></tr></thead>
    <tbody>
      <tr aria-level="1"><td>ฝ่ายปฏิบัติการ</td><td>สมชาย ใจดี</td><td><span class="ds-badge ds-badge-warning">รอตรวจ 1 จาก 2</span></td><td class="is-num">4,650,000</td></tr>
      <tr aria-level="2"><td>PRJ-001 ปรับปรุงคลังสินค้า</td><td>วรรณา ศรีสุข</td><td><span class="ds-badge ds-badge-success">อนุมัติแล้ว</span></td><td class="is-num">1,250,000</td></tr>
      <tr aria-level="3"><td>ติดตั้งชั้นวางสินค้า</td><td>วรรณา ศรีสุข</td><td><span class="ds-badge ds-badge-success">อนุมัติแล้ว</span></td><td class="is-num">800,000</td></tr>
      <tr aria-level="3"><td>ระบบไฟส่องสว่าง</td><td>ประเสริฐ มั่นคง</td><td><span class="ds-badge ds-badge-success">อนุมัติแล้ว</span></td><td class="is-num">450,000</td></tr>
      <tr aria-level="2"><td>PRJ-002 ระบบบัญชีใหม่และเชื่อมต่อระบบคลังสินค้าทุกสาขา</td><td>ประเสริฐ มั่นคง</td><td><span class="ds-badge ds-badge-warning">รอตรวจ</span></td><td class="is-num">3,400,000</td></tr>
      <tr aria-level="3"><td>ค่าลิขสิทธิ์ซอฟต์แวร์</td><td>ประเสริฐ มั่นคง</td><td><span class="ds-badge ds-badge-warning">รอตรวจ</span></td><td class="is-num">2,100,000</td></tr>
      <tr aria-level="3"><td>จ้างที่ปรึกษาระบบ</td><td>ประเสริฐ มั่นคง</td><td><span class="ds-badge ds-badge-warning">รอตรวจ</span></td><td class="is-num">1,300,000</td></tr>
      <tr aria-level="1"><td>ฝ่ายขาย</td><td>กมล รุ่งเรือง</td><td><span class="ds-badge ds-badge-info">กำลังดำเนินการ 1</span></td><td class="is-num">980,000</td></tr>
      <tr aria-level="2"><td>PRJ-003 ขยายสาขา</td><td>กมล รุ่งเรือง</td><td><span class="ds-badge ds-badge-info">กำลังดำเนินการ</span></td><td class="is-num">980,000</td></tr>
      <tr aria-level="3"><td>ตกแต่งหน้าร้าน</td><td>กมล รุ่งเรือง</td><td><span class="ds-badge ds-badge-info">กำลังดำเนินการ</span></td><td class="is-num">980,000</td></tr>
      <tr aria-level="1"><td>ฝ่ายบุคคล</td><td>นภา แสงทอง</td><td><span class="ds-badge">ปิดแล้ว 1</span></td><td class="is-num">120,000</td></tr>
      <tr aria-level="2"><td>PRJ-004 อบรมพนักงาน</td><td>นภา แสงทอง</td><td><span class="ds-badge">ปิดแล้ว</span></td><td class="is-num">120,000</td></tr>
    </tbody>
  </table>
  <div class="ds-empty" data-ds-tree-empty="#tree-budget" hidden>
    <div class="ds-empty-title">ไม่พบโครงการหรือรายการที่ตรงกับคำค้น</div>
    <p class="ds-muted">ลองคำอื่น หรือล้างช่องค้นหา</p>
  </div>
</div>
```

```html
<div class="ds-split" data-ds-split>
  <div class="ds-split-list ds-table-wrap">
    <table class="ds-table">
      <thead><tr><th>รหัส</th><th>โครงการ</th><th>สถานะ</th></tr></thead>
      <tbody>
        <tr data-ds-split-select="#split-prj-001"><td>PRJ-001</td><td>ปรับปรุงคลังสินค้า</td><td><span class="ds-badge ds-badge-success">อนุมัติแล้ว</span></td></tr>
        <tr data-ds-split-select="#split-prj-002"><td>PRJ-002</td><td>ระบบบัญชีใหม่</td><td><span class="ds-badge ds-badge-warning">รอตรวจ</span></td></tr>
        <tr data-ds-split-select="#split-prj-003"><td>PRJ-003</td><td>ขยายสาขา</td><td><span class="ds-badge ds-badge-info">กำลังดำเนินการ</span></td></tr>
      </tbody>
    </table>
  </div>
  <div class="ds-split-detail ds-card">
    <div data-ds-split-pane id="split-empty" class="ds-empty">
      <div class="ds-empty-title">เลือกโครงการทางซ้ายเพื่อดูรายละเอียด</div>
    </div>
    <div data-ds-split-pane id="split-prj-001" class="ds-stack" hidden>
      <button class="ds-btn ds-btn-sm ds-btn-ghost ds-split-back" data-ds-split-close><i data-ds-icon="chevron-left"></i>กลับไปที่รายการ</button>
      <div class="ds-title">PRJ-001 ปรับปรุงคลังสินค้า</div>
      <dl class="ds-kv"><dt>ผู้รับผิดชอบ</dt><dd>วรรณา ศรีสุข</dd><dt>งบประมาณ</dt><dd>1,250,000</dd><dt>สถานะ</dt><dd>อนุมัติแล้ว</dd></dl>
    </div>
    <div data-ds-split-pane id="split-prj-002" class="ds-stack" hidden>
      <button class="ds-btn ds-btn-sm ds-btn-ghost ds-split-back" data-ds-split-close><i data-ds-icon="chevron-left"></i>กลับไปที่รายการ</button>
      <div class="ds-title">PRJ-002 ระบบบัญชีใหม่</div>
      <dl class="ds-kv"><dt>ผู้รับผิดชอบ</dt><dd>ประเสริฐ มั่นคง</dd><dt>งบประมาณ</dt><dd>3,400,000</dd><dt>สถานะ</dt><dd>รอตรวจ</dd></dl>
      <div class="ds-row"><button class="ds-btn ds-btn-primary">อนุมัติ</button><button class="ds-btn">ส่งกลับไปแก้</button></div>
    </div>
    <div data-ds-split-pane id="split-prj-003" class="ds-stack" hidden>
      <button class="ds-btn ds-btn-sm ds-btn-ghost ds-split-back" data-ds-split-close><i data-ds-icon="chevron-left"></i>กลับไปที่รายการ</button>
      <div class="ds-title">PRJ-003 ขยายสาขา</div>
      <dl class="ds-kv"><dt>ผู้รับผิดชอบ</dt><dd>กมล รุ่งเรือง</dd><dt>งบประมาณ</dt><dd>980,000</dd><dt>สถานะ</dt><dd>กำลังดำเนินการ</dd></dl>
    </div>
  </div>
</div>
```

## Tabs

**Also called:** Tabs (every system, APG), tab bar · `.ds-segmented`: segmented control, segmented button (Material), content switcher (Carbon), Segmented (Ant Design), radio button group (Bootstrap)

```html
<div class="ds-tabs" data-ds-tabs aria-label="รายละเอียดโครงการ">
  <button class="ds-tab" aria-controls="tab-1" aria-selected="true">ข้อมูลทั่วไป</button>
  <button class="ds-tab" aria-controls="tab-2">งบประมาณ <span class="ds-count">2</span></button>
  <button class="ds-tab" aria-controls="tab-3">ประวัติ</button>
</div>
<div class="ds-tab-panel" id="tab-1">เนื้อหาแท็บข้อมูลทั่วไป (ลูกศรซ้าย/ขวาเปลี่ยนแท็บได้)</div>
<div class="ds-tab-panel" id="tab-2">เนื้อหาแท็บงบประมาณ</div>
<div class="ds-tab-panel" id="tab-3">เนื้อหาแท็บประวัติ</div>
<div class="ds-segmented" data-ds-segmented role="group" aria-label="มุมมอง" style="margin-top: var(--space-4)">
  <button aria-pressed="true">ตาราง</button><button aria-pressed="false">การ์ด</button><button aria-pressed="false">ปฏิทิน</button>
</div>
```

## Menu, tooltip

**Also called:** menu: Dropdown (Bootstrap, Ant Design), menu button (APG), Menu (Material), overflow menu (Carbon, the ⋯ button), dropdown menu (Atlassian), action menu, context menu · tooltip: Tooltip (every system, APG)

```html
<div class="ds-dropdown">
  <button class="ds-btn" data-ds-menu aria-haspopup="menu">การทำงาน <i data-ds-icon="chevron-down"></i></button>
  <div class="ds-menu" role="menu">
    <button class="ds-menu-item" role="menuitem"><i data-ds-icon="eye"></i>ดูรายละเอียด</button>
    <button class="ds-menu-item" role="menuitem"><i data-ds-icon="copy"></i>ทำสำเนา</button>
    <button class="ds-menu-item" role="menuitem"><i data-ds-icon="download"></i>ดาวน์โหลด PDF</button>
    <div class="ds-menu-divider"></div>
    <button class="ds-menu-item is-danger" role="menuitem"><i data-ds-icon="trash"></i>ลบ</button>
  </div>
</div>
<div class="ds-dropdown">
  <button class="ds-btn ds-btn-ghost ds-btn-icon" data-ds-menu aria-label="เพิ่มเติม"><i data-ds-icon="more"></i></button>
  <div class="ds-menu" role="menu">
    <a class="ds-menu-item" role="menuitem" href="#">แก้ไข</a>
    <a class="ds-menu-item" role="menuitem" href="#">ย้ายไปเก็บ</a>
  </div>
</div>
<button class="ds-btn ds-btn-icon" data-ds-tooltip="ส่งออกเป็น Excel" aria-label="ส่งออก"><i data-ds-icon="download"></i></button>
<span class="ds-badge ds-badge-info" data-ds-tooltip="อัปเดตล่าสุด 10:42" data-ds-tooltip-pos="bottom" tabindex="0">hover me</span>
```

## Dialog, drawer

**Also called:** dialog: Modal (Bootstrap, Carbon, Ant Design), modal dialog (Atlassian, APG), Dialog (Material), popup · `ds.confirm()`: alert dialog (APG), confirm dialog, Modal.confirm (Ant Design), danger modal (Carbon) · drawer: Drawer (Ant Design, Atlassian), Offcanvas (Bootstrap), side sheet (Material), side panel (Carbon), slide-over, flyout

Uses the browser's `<dialog>`: Esc and a click outside close it, focus stays inside. `ds.confirm()` returns a Promise and opens on Cancel, so Enter cannot confirm by accident. Its buttons are `#ds-confirm-ok` and `#ds-confirm-cancel` (or `#<id>-ok` with `id: '…'`) for tests and page scripts. Footers of dialogs, cards and forms wrap when the buttons do not fit.

```html
<button class="ds-btn ds-btn-primary" data-ds-open="#dlg-form">เปิด dialog</button>
<button class="ds-btn" data-ds-open="#dlg-drawer">เปิด drawer</button>
<button class="ds-btn ds-btn-danger-outline" onclick="ds.confirm({title: 'ลบโครงการ?', message: 'ลบแล้วกู้คืนไม่ได้', ok: 'ลบ', danger: true}).then(ok => ok && ds.toast('ลบแล้ว', {type: 'success'}))">ds.confirm()</button>

<dialog class="ds-dialog" id="dlg-form" aria-labelledby="dlg-form-title">
  <div class="ds-dialog-header">
    <h2 class="ds-dialog-title" id="dlg-form-title">เพิ่มสมาชิก</h2>
    <button class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" data-ds-close aria-label="ปิด"><i data-ds-icon="x"></i></button>
  </div>
  <div class="ds-dialog-body ds-stack-md">
    <div class="ds-field"><label class="ds-label is-required" for="d-name">ชื่อ</label><input class="ds-input" id="d-name"></div>
    <div class="ds-field"><label class="ds-label" for="d-role">บทบาท</label><select class="ds-select" id="d-role"><option>ผู้ตรวจ</option><option>ผู้อนุมัติ</option></select></div>
  </div>
  <div class="ds-dialog-footer">
    <button class="ds-btn" data-ds-close>ยกเลิก</button>
    <button class="ds-btn ds-btn-primary" data-ds-close data-ds-toast="เพิ่มแล้ว" data-ds-toast-type="success">เพิ่ม</button>
  </div>
</dialog>

<dialog class="ds-dialog ds-drawer" id="dlg-drawer" aria-labelledby="dlg-drawer-title">
  <div class="ds-dialog-header">
    <h2 class="ds-dialog-title" id="dlg-drawer-title">ตัวกรอง</h2>
    <button class="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" data-ds-close aria-label="ปิด"><i data-ds-icon="x"></i></button>
  </div>
  <div class="ds-dialog-body ds-stack-md">
    <div class="ds-field"><label class="ds-label" for="dr-status">สถานะ</label><select class="ds-select" id="dr-status"><option>ทั้งหมด</option><option>รออนุมัติ</option></select></div>
    <div class="ds-field"><label class="ds-label" for="dr-from">ตั้งแต่วันที่</label><input class="ds-input" id="dr-from" type="date"></div>
  </div>
  <div class="ds-dialog-footer">
    <button class="ds-btn" data-ds-close>ล้าง</button>
    <button class="ds-btn ds-btn-primary" data-ds-close>ใช้ตัวกรอง</button>
  </div>
</dialog>
```

## Breadcrumb, steps

**Also called:** breadcrumb: Breadcrumb (every system, APG), breadcrumbs · steps: Stepper (Material), progress indicator (Carbon), Steps (Ant Design), progress tracker (Atlassian), step indicator; a timeline is `.ds-steps` too (Timeline in Ant Design) · wizard (`data-ds-wizard`, in the form template): multi-step form · `.ds-wizard-footer`: action bar, button bar

The wizard's bar at the bottom (`.ds-wizard-footer`) wraps: buttons that do not fit go to a second row at the right, each at full width, so four buttons fit a phone.

```html
<ol class="ds-breadcrumb"><li><a href="#">หน้าหลัก</a></li><li><a href="#">โครงการ</a></li><li aria-current="page">PRJ-002</li></ol>
<ol class="ds-steps">
  <li class="ds-step is-done">ข้อมูลทั่วไป</li>
  <li class="ds-step is-done">ผู้รับผิดชอบ</li>
  <li class="ds-step is-current">งบประมาณ</li>
  <li class="ds-step">ตรวจทาน</li>
</ol>
<div class="ds-wizard-footer">
  <span class="ds-wizard-progress">ขั้นที่ 3 จาก 4</span>
  <button type="button" class="ds-btn ds-btn-ghost">ยกเลิก</button>
  <button type="button" class="ds-btn"><i data-ds-icon="save"></i>บันทึกร่าง</button>
  <button type="button" class="ds-btn"><i data-ds-icon="chevron-left"></i>ย้อนกลับ</button>
  <button type="button" class="ds-btn ds-btn-primary">ถัดไป<i data-ds-icon="chevron-right"></i></button>
</div>
<div style="max-width: 360px">
  <div class="ds-wizard-footer">
    <span class="ds-wizard-progress">ขั้นที่ 3 จาก 4 (กล่อง 360px)</span>
    <button type="button" class="ds-btn ds-btn-ghost">ยกเลิก</button>
    <button type="button" class="ds-btn"><i data-ds-icon="save"></i>บันทึกร่าง</button>
    <button type="button" class="ds-btn"><i data-ds-icon="chevron-left"></i>ย้อนกลับ</button>
    <button type="button" class="ds-btn ds-btn-primary">ถัดไป<i data-ds-icon="chevron-right"></i></button>
  </div>
</div>
```

## Stat, progress, avatar, empty

**Also called:** `.ds-stat`: Statistic (Ant Design), KPI tile, metric card, scorecard · `.ds-progress`: progress bar (Carbon, Bootstrap, Atlassian), linear progress indicator (Material), Progress (Ant Design), progressbar / meter (APG) · `.ds-avatar`: Avatar (every system) · `.ds-empty`: empty state (Carbon, Atlassian), Empty (Ant Design), blank slate, zero state · `.ds-spinner`: Spinner (Bootstrap, Atlassian), Loading (Carbon), Spin (Ant Design), circular progress indicator (Material) · `.ds-skeleton`: Skeleton (Carbon, Ant Design, Atlassian, Material UI), placeholder (Bootstrap)

```html
<div class="ds-grid-auto">
  <div class="ds-card ds-stat"><span class="ds-stat-label">โครงการทั้งหมด</span><span class="ds-stat-value">128</span><span class="ds-stat-delta is-up">▲ 12 จากเดือนก่อน</span></div>
  <div class="ds-card ds-stat"><span class="ds-stat-label">งบประมาณรวม (ล้านบาท)</span><span class="ds-stat-value">54.2</span><span class="ds-stat-delta is-down">▼ 3.1%</span></div>
  <div class="ds-card ds-stack">
    <div class="ds-row-between"><span class="ds-label-text">ความคืบหน้า</span><span class="ds-num">68%</span></div>
    <div class="ds-progress"><span style="width: 68%"></span></div>
    <div class="ds-progress ds-progress-warning"><span style="width: 35%"></span></div>
    <div class="ds-row"><span class="ds-spinner"></span><span class="ds-muted">กำลังโหลด</span></div>
  </div>
</div>
<div class="ds-row">
  <span class="ds-avatar">สม</span><span class="ds-avatar ds-avatar-lg">AK</span>
  <div><div class="ds-label-text">สมชาย ใจดี</div><div class="ds-caption ds-muted">ผู้จัดการโครงการ</div></div>
</div>
<div class="ds-stack" style="max-width: 360px"><span class="ds-skeleton" style="width: 60%"></span><span class="ds-skeleton"></span><span class="ds-skeleton" style="width: 80%"></span></div>
<div class="ds-card ds-empty">
  <i data-ds-icon="folder"></i>
  <div class="ds-empty-title">ยังไม่มีโครงการ</div>
  <p>เริ่มสร้างโครงการแรกของคุณ</p>
  <button class="ds-btn ds-btn-primary"><i data-ds-icon="plus"></i>สร้างโครงการ</button>
</div>
```

## Select: search, multi

**Also called:** Combobox (APG, Carbon), Autocomplete (Material UI), select with search (Ant Design Select), Select (Atlassian), searchable / filterable dropdown, typeahead · `multiple`: multi-select (Carbon MultiSelect, Ant Design), tag input

Write a normal `<select>` and add `data-ds-combobox`: it gets a search box, groups, keyboard (↑ ↓ Enter Esc, typing opens it) and still posts its value with the form. `multiple` shows tags (`data-max-tags`, default 3, then "+n") with select all / clear. The list opens above the field when there is no room below, also inside a scrolling table or dialog.

```html
<div class="ds-form-grid">
  <div class="ds-field">
    <label class="ds-label is-required" for="cb-owner">ผู้รับผิดชอบ</label>
    <select class="ds-select" id="cb-owner" name="owner" data-ds-combobox>
      <option value="">เลือกผู้รับผิดชอบ</option>
      <optgroup label="ฝ่ายวิศวกรรม"><option>สมชาย ใจดี</option><option>ประเสริฐ ทองดี</option><option>อรุณ ศรีสุข</option></optgroup>
      <optgroup label="ฝ่ายบัญชี"><option>วิภา สุขสันต์</option><option>นภา แสงทอง</option></optgroup>
    </select>
  </div>
  <div class="ds-field">
    <label class="ds-label" for="cb-region">ภาค</label>
    <select class="ds-select" id="cb-region" name="region" multiple data-ds-combobox data-placeholder="ทุกภาค">
      <option selected>เหนือ</option><option selected>กลาง</option><option>ตะวันออกเฉียงเหนือ</option><option>ตะวันออก</option><option>ตะวันตก</option><option>ใต้</option>
    </select>
    <span class="ds-hint">เลือกได้หลายภาค</span>
  </div>
</div>
```

## Date, date range

**Also called:** Date picker (APG, Carbon, Material, Atlassian), DatePicker (Ant Design), calendar input · range: date range picker (Carbon, Material), RangePicker (Ant Design), period picker · presets: quick ranges

The value is ISO (`2026-12-07`) in a hidden input with the field's `name`; what people see follows `<html lang>`: Thai shows Buddhist-era years (07/12/2569), English 07/12/2026. Typing dd/mm/yyyy also works. The range picker shows two months, hover preview and preset ranges on the left; it posts `<name>_start` and `<name>_end`. Presets suit reports and filters; hide them with `data-ds-presets="false"` for booking-type ranges.

```html
<div class="ds-form-grid">
  <div class="ds-field">
    <label class="ds-label" for="dp-due">วันครบกำหนด</label>
    <input class="ds-input" id="dp-due" name="due" data-ds-date value="2026-12-24" min="2026-01-01" max="2027-12-31">
  </div>
  <div class="ds-field">
    <label class="ds-label" for="dp-period">ช่วงเวลา</label>
    <input class="ds-input" id="dp-period" name="period" data-ds-date-range data-start="2026-12-01" data-end="2026-12-07">
  </div>
</div>
```

## File upload

**Also called:** file uploader (Carbon), Upload / Upload.Dragger (Ant Design), file input (Bootstrap), dropzone, drag-and-drop upload, attachments

Drop or pick files; type, size and count are checked (messages in Thai or English). Upload is simulated in a prototype; listen for `ds-upload-change` to see the list. `data-files` shows files already attached.

```html
<div class="ds-field">
  <span class="ds-label">เอกสารประกอบ</span>
  <div data-ds-upload data-accept=".pdf,.xlsx,.docx,.png,.jpg" data-max-files="5" data-max-size="10"
       data-files='[{"name":"ใบเสนอราคา.pdf","size":482000}]'></div>
</div>
```

## Accordion, disclosure (collapse), popover, counter, result

**Also called:** accordion (`.ds-accordion`): Accordion (APG, Bootstrap, Carbon, Material UI), Collapse with accordion (Ant Design), expansion panel, expandable sections · one section (`.ds-collapse`): Disclosure (APG), Collapse (Bootstrap, Ant Design), expander, show / hide, details / summary · popover: Popover (Bootstrap, Carbon, Ant Design), Popup (Atlassian), toggletip (Carbon), rich tooltip (Material) · counter (`data-ds-count`): character counter (Material), showCount (Ant Design), character limit · result (`ds.result()`): Result (Ant Design), success / error page, status dialog · `.ds-kv`: Descriptions (Ant Design), description list, structured list (Carbon), key-value list

Accordion: sections that open and close, stacked in `<div class="ds-accordion">`; each section is a `<details class="ds-collapse">` with `<summary>` and `.ds-collapse-body`. No JS: add `open` to start a section open; give every `<details>` the same `name` to keep only one open at a time; `.ds-collapse-flat` for sections inside a card. One section on its own (a disclosure) is the same `<details class="ds-collapse">` without the wrapper. `.ds-collapse-group` is the old name of `.ds-accordion` and still works. A popover is a dropdown with content instead of a menu. `data-ds-count` on a field with `maxlength` adds a counter. `ds.result({type, title, message})` is the finished / failed dialog after an action.

```html
<div class="ds-accordion">
  <details class="ds-collapse" open>
    <summary>ข้อมูลทั่วไป <span class="ds-badge ds-badge-success">ครบ</span></summary>
    <div class="ds-collapse-body ds-form-grid">
      <div class="ds-field ds-span-2"><label class="ds-label" for="c-desc">รายละเอียด</label>
        <textarea class="ds-textarea" id="c-desc" maxlength="200" data-ds-count placeholder="อธิบายสั้น ๆ"></textarea>
        <span class="ds-hint">ไม่เกิน 200 ตัวอักษร</span></div>
    </div>
  </details>
  <details class="ds-collapse">
    <summary>เอกสารแนบ <span class="ds-count">2</span></summary>
    <div class="ds-collapse-body">ใบเสนอราคา.pdf, แผนงาน.xlsx</div>
  </details>
</div>
<div class="ds-row">
  <div class="ds-dropdown">
    <button class="ds-btn" data-ds-popover><i data-ds-icon="info"></i>สรุปงบประมาณ</button>
    <div class="ds-popover">
      <div class="ds-popover-title">PRJ-002 ระบบบัญชีใหม่</div>
      <dl class="ds-kv"><dt>งบที่ขอ</dt><dd>3,400,000</dd><dt>อนุมัติแล้ว</dt><dd>2,000,000</dd><dt>คงเหลือ</dt><dd>1,400,000</dd></dl>
    </div>
  </div>
  <button class="ds-btn" onclick="ds.result({ type: 'success', title: 'ส่งอนุมัติแล้ว', message: 'PRJ-002 ถูกส่งให้ผู้อนุมัติ\nจะได้รับแจ้งเมื่อมีผล' })">Result: success</button>
  <button class="ds-btn" onclick="ds.result({ type: 'error', title: 'ส่งไม่สำเร็จ', message: 'การเชื่อมต่อขัดข้อง กรุณาลองใหม่' })">Result: error</button>
</div>
```

## Charts

**Also called:** Charts (Carbon), data visualization, graph · line chart, bar / column chart (stacked bar), donut / doughnut / ring chart · "view as table": accessible data table

SVG drawn by ds.js, colored by `--color-chart-1…8`: eight brand colors checked for color-blind readers and for contrast in light and dark mode (tools/chartpalette.py). Series keep their slot in order; status colors (success, error, warning) are never series. Hover shows values; every chart has a "view as table". Config in a JSON script or `ds.chart(el, config)`.

```html
<div data-ds-chart>
  <script type="application/json">
  { "type": "line", "title": "ยอดเบิกจ่ายสะสม", "subtitle": "ล้านบาท", "area": true,
    "labels": ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."],
    "series": [ { "name": "2569", "data": [3, 4.2, 4, 5.1, 6, 5.8, 6.4, 7.2, 7, 8.1, 8.6, 9.3] },
                { "name": "แผน", "data": [3, 3.6, 4.2, 4.8, 5.4, 6, 6.6, 7.2, 7.8, 8.4, 9, 9.6], "dash": true } ] }
  </script>
</div>
```

```html
<div data-ds-chart>
  <script type="application/json">
  { "type": "bar", "title": "โครงการตามภาค", "stacked": true,
    "labels": ["เหนือ","กลาง","อีสาน","ใต้","ตะวันออก"],
    "series": [ { "name": "ลงทุนใหม่", "data": [12, 30, 18, 9, 14] },
                { "name": "ปรับปรุง", "data": [8, 22, 10, 6, 11] },
                { "name": "บำรุงรักษา", "data": [5, 12, 7, 4, 6] } ] }
  </script>
</div>
```

```html
<div data-ds-chart>
  <script type="application/json">
  { "type": "bar", "title": "งบประมาณรายไตรมาส", "subtitle": "ล้านบาท",
    "labels": ["Q1","Q2","Q3","Q4"], "series": [ { "name": "งบประมาณ", "data": [12.5, 18.2, 15.1, 21.4] } ] }
  </script>
</div>
```

```html
<div data-ds-chart>
  <script type="application/json">
  { "type": "donut", "title": "ประเภทโครงการ", "centerLabel": "โครงการ",
    "labels": ["ลงทุนใหม่","ปรับปรุง","บำรุงรักษา","อื่น ๆ"], "series": [ { "name": "โครงการ", "data": [52, 38, 24, 14] } ] }
  </script>
</div>
```

## DataGrid

**Also called:** Grid / data grid (APG), Data Grid (Material UI X), Datagrid (Carbon for IBM Products), editable table (Ant Design), spreadsheet-style grid, inline-edit table · a read-only list is `.ds-table`

An editable table for working *in* the data (a read-only list stays `.ds-table`). Click a header to sort, Shift+click to add a column (numbered 1, 2…). ⋯ on a header: sort, filter that column, freeze, hide. "ตัวกรอง" combines rules with AND; active ones show as chips. Double-click, Enter, F2 or typing edits a cell; Enter saves and moves down, Tab moves right, Esc cancels. Changes stay pending (tinted, with a corner mark) until "บันทึก"; Ctrl+Z / Ctrl+Y undo. Select rows for bulk edit, duplicate or delete. "คอลัมน์" sets density, shows/hides and orders columns; drag a header edge to resize.

```html
<div data-ds-datagrid style="box-shadow: none">
  <script type="application/json">
  { "label": "งบประมาณรายการ", "pageSize": 5, "pageSizes": [5, 10, 25],
    "columns": [
      { "field": "code", "header": "รหัส", "width": 100, "frozen": true },
      { "field": "item", "header": "รายการ", "editable": true, "required": true, "maxLength": 60, "width": 220 },
      { "field": "group", "header": "หมวด", "type": "select", "editable": true, "options": ["ครุภัณฑ์", "ที่ดินและสิ่งก่อสร้าง", "ค่าจ้างเหมา", "วัสดุ"] },
      { "field": "qty", "header": "จำนวน", "type": "number", "editable": true, "min": 1, "width": 110, "total": "sum" },
      { "field": "amount", "header": "จำนวนเงิน (บาท)", "type": "number", "editable": true, "min": 0, "width": 160, "total": "sum" },
      { "field": "due", "header": "กำหนดส่ง", "type": "date", "editable": true },
      { "field": "vat", "header": "รวม VAT", "type": "boolean", "editable": true, "width": 100 }
    ],
    "rows": [
      { "id": 1, "code": "B-001", "item": "เครื่องคอมพิวเตอร์", "group": "ครุภัณฑ์", "qty": 12, "amount": 420000, "due": "2027-01-15", "vat": true },
      { "id": 2, "code": "B-002", "item": "ปรับปรุงห้องประชุม", "group": "ที่ดินและสิ่งก่อสร้าง", "qty": 1, "amount": 850000, "due": "2027-03-01", "vat": true },
      { "id": 3, "code": "B-003", "item": "จ้างที่ปรึกษาระบบ", "group": "ค่าจ้างเหมา", "qty": 1, "amount": 600000, "due": "2027-02-10", "vat": false },
      { "id": 4, "code": "B-004", "item": "กระดาษและหมึกพิมพ์", "group": "วัสดุ", "qty": 40, "amount": 36000, "due": "2026-12-20", "vat": true },
      { "id": 5, "code": "B-005", "item": "เก้าอี้สำนักงาน", "group": "ครุภัณฑ์", "qty": 30, "amount": 105000, "due": "2027-01-30", "vat": true },
      { "id": 6, "code": "B-006", "item": "ระบบกล้องวงจรปิด", "group": "ครุภัณฑ์", "qty": 16, "amount": 288000, "due": "2027-02-28", "vat": true },
      { "id": 7, "code": "B-007", "item": "ทาสีอาคาร", "group": "ค่าจ้างเหมา", "qty": 1, "amount": 175000, "due": "2027-04-15", "vat": false }
    ] }
  </script>
</div>
```
