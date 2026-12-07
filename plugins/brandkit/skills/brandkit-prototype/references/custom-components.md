# Your own components

Read this when the kit has no component for what a screen needs, after trying the first three steps of
the ladder in SKILL.md (a kit component used differently, kit pieces put together, a small token
style). Typical cases: a kanban board, a booking calendar, an org chart, a seat map, a Gantt-like
timeline.

These components exist only in the prototype. The real product will rebuild them in its own stack
(React, Angular, …), so don't build them for reuse or extension. Build them to **look right in the
brand, behave believably when clicked, and show the developers what to build**.

## Where they go

```
<project>/
├── brandkit/<brand>/     theme.css · ds.css · ds.js — the kit, never edited
├── brandkit/ext.css      your components, shared by every page of the project
└── board.html            links ext.css after ds.css
```

```html
<link rel="stylesheet" href="brandkit/sample/theme.css">
<link rel="stylesheet" href="brandkit/sample/ds.css">
<link rel="stylesheet" href="brandkit/ext.css">
<script src="brandkit/sample/ds.js" defer></script>
```

A component used on one page only may stay in that page's `<style>`; the same rules apply.

## Rules, and why

- **Classes start with `x-`** (`x-kanban`, `x-kanban-col`). `ds-` belongs to the kit: a `ds-` class
  of your own can clash with a later kit version, and `check_page.py` reports it as an error.
- **Only `var(--…)` tokens** for color, spacing, type, radius, shadow and layer
  (`references/tokens.md`). The component then follows the brand and dark mode like the rest of the
  page. No hex, `rgb()` or px font sizes.
- **Kit pieces inside, your CSS only for the arrangement.** The card in a kanban column is a
  `.ds-card`, its status is a `.ds-badge`, its buttons are `.ds-btn`. Your CSS lays them out.
  This keeps the component looking like part of the kit, and leaves little to restyle.
- **Media queries use numbers**, because `@media` cannot read variables. Take them from the
  `breakpoint-*` tokens: `@media (max-width: 767px)` is below `--breakpoint-md` (768px).
- **Fit a phone (375px) without scrolling sideways.** Parts that sit side by side on a desktop
  stack on a phone (a cart line's total and remove button go under the name), and the card keeps
  its padding. The kit's own components already do this; yours should not be the part that breaks.
- **Behaviour in a short script** at the end of the page, or in the project's `data.js` when several
  pages share it. Use the kit for everything it already does (`ds.toast`, `ds.confirm`, dialogs
  through `data-ds-open`), and call `ds.init(el)` on markup you add later so kit components inside
  it start working.
- **A comment at the top of ext.css for each component**: what it is, its parts and its states. It is
  the developers' first look at what to build.

## Example: kanban board

```css
/* x-kanban — board of purchase requests, one column per status.
   Parts: .x-kanban-col (header with count + list of .ds-card), cards are kit cards.
   States: .is-drop-target on a column while a card is dragged over it. */
.x-kanban { display: grid; grid-template-columns: repeat(4, minmax(240px, 1fr)); gap: var(--space-4);
  overflow-x: auto; align-items: start; }
.x-kanban-col { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-3);
  background: var(--color-surface-sunken); border-radius: var(--radius-lg); min-height: 200px; }
.x-kanban-col-head { display: flex; justify-content: space-between; align-items: center;
  font: var(--font-label); color: var(--color-heading); }
.x-kanban-col.is-drop-target { background: var(--color-surface-selected);
  box-shadow: inset 0 0 0 2px var(--color-primary); }
.x-kanban .ds-card { cursor: grab; }
@media (max-width: 767px) { .x-kanban { grid-template-columns: repeat(4, 85%); } }
```

```html
<div class="x-kanban">
  <section class="x-kanban-col" data-status="waiting">
    <header class="x-kanban-col-head">รออนุมัติ <span class="ds-count ds-count-neutral">3</span></header>
    <article class="ds-card ds-card-sm" draggable="true" data-id="PR-0412">
      <div class="ds-stack">
        <strong>PR-0412 · อุปกรณ์สำนักงาน</strong>
        <span class="ds-muted">สมชาย ใจดี · ฝ่ายบัญชี</span>
        <span class="ds-badge ds-badge-warning">รอ 3 วัน</span>
      </div>
    </article>
  </section>
  …
</div>
```

The script moves a card on `drop`, updates the counts and shows `ds.toast('ย้าย PR-0412 ไป "อนุมัติแล้ว"')`.

## Check

`check_page.py` checks a linked `ext.css` as well: tokens that do not exist and new `ds-` classes
are errors; raw colors, px font sizes and `x-` classes used on the page but defined nowhere are
warnings. Look at the page in dark mode (`ds.setTheme('dark')`): a component built on tokens
changes with it.

## Hand-over

List every `x-` component in your reply: its class, what it is, its parts and states, and what it does.
