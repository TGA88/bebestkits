---
name: brandkit-prototype
description: Build clickable HTML/CSS/JS prototypes of back-office, ERP and admin screens (lists, forms, wizards, approval flows, dashboards, editable data grids) in a client's brand, with the Brandkit ds-* component kit. Use it whenever someone asks for a prototype, mockup, demo page, screen or UI sketch of a business web app, in Thai or English (เช่น "ทำ prototype หน้า…", "ขอหน้าจอ…", "mockup ระบบ…"), wants an existing page restyled into a brand, or wants a new client brand made from a few colors (brand.md) so prototypes can use it. Also use it for any page that should look like the other Brandkit prototypes, even if the user does not say "Brandkit".
---

# Brandkit prototype

Brandkit is a design system for business web apps that can be rebranded per client. Every brand
ships the same three files, and every page uses the same `ds-*` classes, so a prototype built
here can be switched to another client by changing one folder name, and a developer can lift the
markup straight into the real app.

```
brandkit/<brand>/theme.css   brand tokens + semantic tokens (--color-primary, --space-4, --font-body…) + fonts
brandkit/<brand>/ds.css      the components (ds-*)
brandkit/<brand>/ds.js       behaviour: menus, dialogs, pickers, charts, data grid… driven by data-ds-* attributes
```

`<skill>` below is the folder this SKILL.md is in.

## Workflow

### 1. Pick the brand

```bash
python3 <skill>/scripts/new_prototype.py --list
```

lists the bundled brands (`reference`: blue, `sample`: teal + orange) and any already in the
project. If the user names a client brand that does not exist yet, or gives brand colors, make it
first (step 1b). If they give no brand, use `reference` and say so in your reply.

**1b. A new brand** needs a primary color at least; the rest can be suggested. Read
`references/brands.md`, write a `brand.md`, then:

```bash
python3 <skill>/scripts/new_brand.py path/to/brand.md --name acme --project .
```

It calculates every hover / pressed / container / text shade and the 8 chart colors, checks
contrast, and writes `brandkit/acme/`. Show the user the contrast warnings it prints in plain
words (for example "white text on the orange button is hard to read").

### 2. Start the page from a template

```bash
python3 <skill>/scripts/new_prototype.py --brand reference --page list --out approvals.html --project .
```

This copies the brand files into `brandkit/<brand>/` (once) and writes the page. Templates:

| --page | start from it for |
|---|---|
| `blank` | anything: app shell (top bar, side menu) + an empty page header |
| `list` | a list / search page: stats, table with chips, filter drawer with active-filter chips, pagination |
| `form` | create / edit: wizard with steps, required checks, review step, result dialog |
| `dashboard` | KPI tiles + line, bar, donut charts |
| `grid` | editing many rows: DataGrid with sort, filters, cell editing, save bar |
| `tree` | rows with parents and children: one-row filter bar, tree table with its tools (help, expand / collapse all) |

Starting from a template matters: the shell, spacing and script order are already right, and the
example content shows the intended density. Replace all of the sample content with the user's
domain; don't leave project-register rows in a purchase-order prototype.

**Customer-facing pages** (a shop, booking, self-service portal) don't want a back-office side
menu: start from `blank`, add `ds-shell-site` to `<body>`, delete the `<nav class="ds-sidebar">`
and the menu toggle, and put the main links in `<nav class="ds-topbar-nav">` (see Layout in
components.md). The content is then centered.

### 3. Build the screen

Look up each component in `references/components.md` (it has a table of contents; read only the
sections you need) and copy its markup. Each section has an **Also called** line with the names
other design systems use (accordion, modal, snackbar, combobox, treegrid, master-detail…): search
the file for the name you have in mind before deciding the kit has no such component. Use `references/tokens.md` when you need a custom style,
and `references/js-api.md` for scripted behaviour (`ds.toast`, `ds.confirm`, `ds.chart`,
`ds.datagrid`…). `references/behaviour.md` says what each interactive component does with keys,
ARIA and focus, what the page must add (a dialog's `aria-labelledby`, a field's error text), and
the gaps the kit still has: read it before you describe keyboard or screen-reader support in the
hand-over, and never claim more than it says.

Guidelines, and why they matter:

- **Only `ds-*` classes and `var(--…)` tokens.** No hex colors, no px font sizes. A raw
  `#1D4ED8` stays blue when the brand changes and breaks dark mode; a token follows both.
- **When the kit has no such component**, go down this ladder and stop at the first step that works:
  1. a kit component, perhaps used differently (a timeline is a `.ds-steps`; a summary is `.ds-stat`)
  2. kit pieces put together with the layout helpers (a kanban card is a `.ds-card` with badges,
     columns are a `.ds-grid`)
  3. a small `style` with tokens on one element (`gap: var(--space-3)`)
  4. your own component: `x-*` classes in `brandkit/ext.css`, tokens only, kit pieces inside it.
     Read `references/custom-components.md` first.

  The prototype's own components are throwaway code: the real product rebuilds them in its own
  stack. What carries over is how they look and behave, so keep them on-brand and say in the
  hand-over what each one is.
- **Behaviour through `data-ds-*` attributes** (`data-ds-open="#dlg"`, `data-ds-menu`,
  `data-ds-combobox`, `data-ds-date`…) rather than your own JS. Write a short script only for
  flow the kit can't express (filling a review step, fake save), and keep it at the end of the page.
- **Language.** `<html lang="th">` is the default: pickers show Buddhist-era years, messages are
  Thai. Use `lang="en"` for an English prototype. Write labels in the user's language, short and
  concrete ("บันทึก", "ส่งอนุมัติ", not "ดำเนินการ").
- **Realistic data.** Real-looking names, codes, amounts with thousands separators, dates, and
  enough rows to show paging and sorting. Numbers right-aligned (`is-num`).
- **Pick the right component:**
  - Read-only list: `.ds-table`. Editing many rows in place: DataGrid (`data-ds-datagrid`).
  - Rows with parents and children (2–3 levels, such as department → project → item): tree table
    (`data-ds-tree`), collapsed at the top level, never a flat table. Expand / collapse all and
    how-to-use come from the tree's own tools (`data-ds-tree-tools`: icon buttons with tooltips and
    an (i) help popover at the top right), not text buttons or a paragraph above the table.
    Going through items one by one beside the list: split view (`data-ds-split`); while the panel
    is open the table's columns scroll sideways in their box, never hidden. A long list that
    scrolls with the page: `.ds-table-wrap.is-sticky`.
  - Long option lists, or several choices: `<select data-ds-combobox>` (`multiple`). 2–4 choices
    that need explaining: radio cards. On/off: switch.
  - One date: `data-ds-date`. A period: `data-ds-date-range` (presets on for reports and filters,
    `data-ds-presets="false"` for bookings).
  - Filters of a list: up to about four in one row above the table (`.ds-filter-bar` inside
    `.ds-table-toolbar`, compact fields with an `aria-label`, `data-ds-filter-clear` last, the
    table's tools at the right); beside a half-screen panel the fields shrink and stay in one row,
    and on a phone they wrap. More than that: a drawer
    (`.ds-dialog.ds-drawer`) plus chips above the table.
  - Long create flows: wizard (`data-ds-wizard`). Short ones: a dialog. Put every button of the
    wizard in its `.ds-wizard-footer`; the bar wraps on a phone, so four buttons are fine.
  - A long form or detail page in parts that open and close: accordion (`.ds-accordion` of
    `<details class="ds-collapse">`). One part to show or hide: `<details class="ds-collapse">`.
  - After a submit: `ds.result(...)` for the big moment, `ds.toast(...)` for small confirmations,
    `ds.confirm({danger: true})` before deleting. It opens on Cancel; give it an `id`
    (`ds.confirm({id: 'delete-po', …})`) when a test or script has to press `#delete-po-ok`.
  - A number next to a label: `.ds-count` is red and means "needs attention" (unread, errors).
    A plain count, such as cards in a column or rows behind a tab, is `.ds-count ds-count-neutral`.
- **Status is never color alone.** A badge, count or chip has words (or an `aria-label` when it
  shows only an icon), an invalid field has an error text, a selected row has its checkbox ticked.
  People who can't tell colors apart, or who use a high-contrast theme, don't see the color; the
  kit redraws its parts for high contrast, but it can't add words you left out.
- **Every check tells the user what to fix**, under the field, and goes away once it is fixed.
  Give each required field its own message, a checkbox too ("ติ๊กยอมรับเงื่อนไขก่อนส่ง"), not one
  generic "please check the data".
- **Charts** (`data-ds-chart`): the kit already uses the brand's chart colors in a fixed order;
  don't pass colors. One y axis per chart; for two measures of different size make two charts.
  Status colors are reserved for status, so don't use success/error/warning as series.
- **Every interactive state should do something** in a prototype people will click: buttons open
  the dialog, filters filter, save shows a toast. Dead buttons make a demo feel broken.
- **Find enhanced elements by `name`, not `id`.** The combobox moves a `<select>`'s id to its
  visible button so `<label for>` keeps working; the select itself becomes `<id>-native`.

### 3b. Depending on the request

**Several pages** (a flow such as list → detail → form, or shop → cart → checkout): make every
page with `new_prototype.py` into the same project, so they share one `brandkit/<brand>/` folder
and one look. Link them with real relative `href`s, keep the top bar and menu identical (mark the
current page with `aria-current="page"`), and pass state between pages with `localStorage`
(cart, a saved draft) or a query string (`detail.html?id=PR-0412`). Put shared sample data and
helpers in one small `data.js` beside the pages rather than copying it into each page.

**From a requirement document** (a spec, user story, process page): before building, list the
rules that show on screen — required fields, limits (amount > 0, rows per page, file type and
size), who can do what, what each action changes — and build each one in: required fields
blocked with a message, limits enforced, buttons hidden for a role with a role switcher in the
top bar so the reviewer can see both. Use the document's own words for labels and messages, and
its example data where it gives some. In the hand-over, list the rules you built and the ones you
left out or assumed, so the reviewer can check them against the document.

**Restyling an existing page into a brand:** keep its content, data and behaviour, and replace
its look. Start from the template closest to it, move the page's content in, map each element to
a kit component (its table → `.ds-table`, its modal → `.ds-dialog`, its form fields →
`.ds-field`), and delete the old stylesheet and inline styles rather than keeping them beside the
kit. Keep its script logic but point it at the new markup; drop code the kit now does (opening
dialogs, toasts). Then check that every field, column, button and message of the original is
still there.

**Updating a project made with an older version of this skill** (the user asks to update, or
`new_prototype.py` prints a note that the project's kit files are older): run

```bash
python3 <skill>/scripts/update_project.py --project . --dry-run   # what would change
python3 <skill>/scripts/update_project.py --project .
```

It refreshes `brandkit/<brand>/` (copies bundled brands again, rebuilds brands that have
`spec/`), keeps the old files in `brandkit/.backup/`, never touches pages or `brandkit/ext.css`, and
checks every page afterwards. Fix any errors it reports, then tell the user what changed, from
`CHANGELOG.md` (the entries newer than the project's old version).

### 4. Check the page

```bash
python3 <skill>/scripts/check_page.py approvals.html
```

It reports unknown `ds-*` classes, unknown icons, undefined `var(--…)` tokens, raw colors and px
font sizes, badges / counts / chips with no text, tree expand / collapse as text buttons, broken
chart / grid JSON and missing kit files,
and runs the same checks on a linked `brandkit/ext.css`. Fix everything it reports as an error.

If a browser tool is available, look at the page (`python3 -m http.server` in the project folder,
then open `http://127.0.0.1:8000/approvals.html`); try it in dark mode
(`ds.setTheme('dark')`). Pages for customers or for use on a phone (a shop, a sign-up form) also
need a look at 375px: nothing should scroll sideways. Pages also open straight from disk.

### 5. Hand it over

Tell the user which file to open, which brand it uses and how to switch (change `brandkit/<brand>/`
in the three `<link>`/`<script>` lines), and what is simulated (save, upload, login). For a page
built from a requirement, add the rules built and the assumptions. If you made your own
components (step 4 of the ladder), list each one for the developers who will build the real thing:
its class, what it is, its parts and states, and what it does (for example "`x-kanban`: one column
per status, cards with requester / amount / age, drag a card to change its status"). Keep the
summary short.

### 6. Review round: collect what the reviewers say

Make a review round when the prototype goes to other people to confirm (the user says the
business team, the client or the users will review it), or when the user asks to collect
feedback. Otherwise end the hand-over with one line saying you can make one.

1. Write `review/items.md`: what the reviewers should confirm, one statement per line, which they
   answer yes / no / not sure. Group the lines under `##` headings: the rules you built, what you
   assumed, and from round 2 on, what changed since the last round. End a line with `(page.html)`
   to link it to its page.
2. Run `python3 <skill>/scripts/new_review.py --project .`. It writes `review/round-<N>/index.html`:
   every page in a frame with "right / needs a change" and a comment box, then the items. Fix
   the pages before you make the round, because the round shows the pages as they are.
3. In the hand-over, tell the user to send the whole project folder (a zip). Reviewers open
   `review/round-<N>/index.html`, answer, and press Send, which saves `feedback-<name>.json`.
   The user puts the files in `review/round-<N>/`.
4. When the files are back, run `new_review.py --read review/round-<N>`. Show the user the summary
   it prints: what needs a change, the items answered no, where reviewers disagree, and who has not
   answered. Check each comment against the page (a comment about a button the page does not have,
   page text that contradicts an agreed item) and point out what does not match. Ask the user to
   decide each disagreement, and confirm the list of changes with them before you edit. Name every
   disagreement in your reply (who said what, on which page or item); don't leave any only in
   `summary.md`.
   Then change the pages, write the next `items.md` (the changes, plus the items still open), and
   make the next round.

Read `references/review.md` for how to write good items, the folder layout and the file format.

## Reference files

| file | read it when |
|---|---|
| `references/components.md` | building any screen: markup for every component, with notes |
| `references/tokens.md` | writing a custom style: every semantic token and what it is for |
| `references/js-api.md` | scripting: data attributes and functions of each JS module, DataGrid and chart config |
| `references/behaviour.md` | keys, ARIA and focus of each interactive component, what the page must add, and the known gaps |
| `references/brands.md` | making a new brand: the brand.md format and how the shades are calculated |
| `references/custom-components.md` | the kit has no component for what the screen needs (step 4 of the ladder) |
| `references/review.md` | making a review round or reading the feedback (step 6) |

Templates are in `assets/templates/`, brand files in `assets/brands/`.
