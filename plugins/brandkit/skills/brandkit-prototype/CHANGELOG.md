# Changelog — brandkit-prototype

Newest first. A project made with an older version keeps its old kit files until
`scripts/update_project.py` refreshes them.

## 1.4.5 — 2026-12-22

- Toast: the kit adds the empty live region (`.ds-toasts`, `role="status"`) when the page loads.
  Before, it was made together with the first toast, and a screen reader does not read text that
  arrives in a region it has not seen yet, so the first toast of a page was silent.
- SKILL.md: beside an open split panel the table's columns scroll sideways in their box; they are
  never hidden. references/behaviour.md says the same under split view.
- SKILL.md, review round: the reply names every disagreement between reviewers (who said what, on
  which page or item) and leaves none only in `summary.md`.
- Eval round 10 was smaller than a full round: an exception to STDR-SKILL-004, the first after the
  full round 9, allowed by the PO on 2026-12-22. Reason: 1.4.5 changes only the skill text and the
  kit, which the without-skill config never uses, and the three cases it touches are known. Tested
  instead: the with-skill config of tree, kanban and read-feedback run afresh with their own
  headless Chrome, every assertion graded in full; the without-skill results are reused from
  round 9 (same prompts and assertions). Result: with the skill 32/32 (round 9 on the same cases
  30/32): the tree table now scrolls sideways beside the open panel, and the read-feedback reply
  names both reviewer disagreements itself. Without the skill (round 9) 22/32. The kanban page
  announced its refused move through its own `role="alert"` area, so the load-time toast region
  was only seen to exist, not heard. Tokens: runs 0.40M, graders 0.26M, orchestration about 0.15M,
  about 0.8M in all. The next release may skip once more at most.

## 1.4.4 — 2026-12-22

- Required radio group: put `data-err-required="<what to choose>"` on any one radio of the group, and
  when the group is checked with nothing chosen (wizard Next, a form submit, `checkValidity()`) the
  kit writes that text in the group's `.ds-error` and sets `aria-invalid` on the group. Choosing a
  radio or resetting the form clears it. Before, a page that checked its radios one by one showed the
  generic message of the last radio ("กรอกช่องนี้") instead of the group's own. The kit's text is
  written after the page's click handlers, so it replaces such a message. references/behaviour.md
  says how the error element is found, and not to write a group's error from a per-radio loop.
- The form template's project type and the catalog's priority group use it.
- Eval cases: kanban asks that a request not yet approved cannot move to the ordered column (new
  assertion: refused, with a reason that is announced); online-shop has two new assertions (exactly
  1,000 baht ships free and the cart page agrees with checkout; secondary text in dark mode keeps a
  4.5:1 contrast). Eval runs use their own headless Chrome, not a shared browser pane.
- Eval round 9 followed `standards/skill/references/eval-round.md` in full: all 10 cases, both
  configs run afresh, nothing skipped. Every run and grader used its own headless
  Chrome. Result: with the skill 117/119 (98.3%), without 92/119 (77.3%). The two with-skill
  misses are choices the runs made, not kit bugs: the read-feedback reply left one reviewer
  disagreement only in summary.md, and the tree page hid two columns beside the open panel instead
  of letting the table scroll. The radio-group message now passes in the vendor wizard. The three
  new assertions pass in both configs. Tokens: runs 2.62M, graders 1.16M, orchestration about 0.2M,
  about 4.0M in all.

## 1.4.3 — 2026-12-22

- Phone layout (under the md breakpoint, 768px): the page gutter and the padding of cards in the page
  are 16px instead of 28px and 24px, and the wizard bar's padding is 12px. The bar of a 3-step
  wizard with four buttons on a 375px screen is 3 rows (142px) instead of 4 (194px): back and the
  last button now share a row.
- Date pickers: `form.reset()` (or a reset button) puts `data-ds-date` and `data-ds-date-range`
  back to the value the page started with, hidden inputs included, and closes the calendar. Before,
  the hidden input kept the last value and the field showed the raw ISO date (2026-12-07).
- Upload: a rejected file (wrong type, too large, over the limit) leaves the list when the next
  files are added. Before, with `data-max-files="1"` a rejected file stayed in the list beside the
  accepted one.
- Filter bar: fields shrink before the row wraps, so beside a half-screen panel the filters and the
  clear button stay in one row. A squeezed select ends its text with "…". On a phone two fields share
  a row instead of one.
- `new_review.py --read`: a page or item that some reviewers answered and others did not is no
  longer left out of the summary. It is listed under "ตอบไม่ครบทุกคน" (answered by some reviewers,
  not all), and every entry with a missing answer has a line naming who has not answered.
- Review rounds: SKILL.md and references/review.md say to check each comment against the page
  (a comment about a button the page does not have, page text that contradicts an agreed item).
- Eval round 8 does not follow step 3 of `standards/skill/references/eval-round.md` (both configs of
  every case). This is an exception to STDR-SKILL-004, approved by the PO through the main session on
  2026-12-22, to keep the round inside its token budget. with_skill ran for all 10 cases.
  without_skill ran again only for online-shop and purchase-approval, whose prompts changed. The other
  8 reuse the iteration-7 outputs: their old assertions are carried over and only the new or reworded
  ones were graded on those outputs. The reason: a run without the skill uses neither the kit nor the
  skill, so its output does not depend on this version.
  A shared check script (`autocheck.py` in the workspace) measured widths, focus, years, downloads and
  dark mode once per run, and the graders worked from its results. The round's token cap was 3.2M,
  orchestration included; the PO raised it to 3.4M so that the requirement case with the skill could
  be graded in full. The round used about 3.5M (runs 1.97M, graders 1.04M, orchestration about
  0.5M), over the raised cap, because grading every assertion with evidence cost more than planned.
  Result: with the skill 115/116 (99.2%), without 87/116 (71.0%).

## 1.4.2 — 2026-12-22

- Wizard bar: `.ds-wizard-footer` wraps. Buttons that do not fit go to a second row at the right,
  each keeping its full width, so four or five buttons (cancel, save draft, back, next) fit a 375px
  screen. Before, the bar grew wider than the screen and the page scrolled sideways.
  On a phone the step text ("ขั้นที่ 1 จาก 3") takes its own row and the buttons fill their rows,
  two to a row for four buttons. A `.ds-spacer` in the bar is now hidden: the step text already
  pushes the buttons to the right.
  The footers of cards (`.ds-card-footer`), forms (`.ds-form-actions`) and dialogs
  (`.ds-dialog-footer`) wrap the same way.
- `ds.confirm()`:
  - always opens on Cancel, also without `danger: true`. Before, a plain confirm opened on OK, so an
    Enter could confirm by accident. OK is one Tab away.
  - has ids for tests and page scripts: the dialog is `#ds-confirm` and its buttons are
    `#ds-confirm-ok` and `#ds-confirm-cancel`. Pass `id: 'delete-po'` for `#delete-po-ok` and
    `#delete-po-cancel`. A second confirm open at the same time gets a number after the id.
  - A test that pressed Enter to confirm now cancels: click `#ds-confirm-ok` instead (or Tab, then
    Enter).
- Catalog: a wizard bar with four buttons, full width and in a 360px box.

## 1.4.1 — 2026-12-21

Fixes to the tree table from a prototype in real use (a three-level work list beside a panel that
took half the screen).

- Tree tools: `data-ds-tree-tools` on the table (or a `.ds-tree-tools` box, or
  `ds.tree(t, {tools: true})`) puts icon buttons at the top right of the table, each with a
  tooltip and `aria-label`:
  - (i) how to use the table, in a popover. `data-ds-tree-help="#template"` gives your own text,
    and `"false"` leaves the button out.
  - Expand all and collapse all. These use the new icons `expand-all` and `collapse-all`.
- The first cell stays on one line. The kit removes `<wbr>`, cuts long text with …, and puts the
  whole text in a `title` when it is cut. The cut is at most 40% of the box, or
  `--ds-tree-label-max` (22rem).
- Narrow boxes:
  - A table wider than its `.ds-table-wrap` now scrolls sideways (the box gets `is-wide`), even in
    an `.is-sticky` box. Before, the right-hand columns were cut off.
  - The first column of a tree table stays in place while it scrolls.
  - In an `.is-sticky` box that scrolls this way, the header no longer sticks to the page.
- Filter bar: `.ds-filter-bar` in the table toolbar puts up to about four filters in one row,
  with `data-ds-filter-clear` last and the table's tools at the right. On a narrow screen it wraps
  inside the bar. The clear button resets every field, including select search, date pickers and
  the tree search.
- New template `--page tree`: a work list in three levels with the filter bar and the tree tools.
- `check_page.py` warns about expand / collapse all written as text buttons.
- `references/behaviour.md` covers the tools, the first cell, sideways scroll and the filter bar.

## 1.4.0 — 2026-12-19

- High contrast: `ds.css` has a `@media (forced-colors: active)` block for Windows Contrast themes.
  It redraws what was drawn with shadows or fills alone in system colors:
  - card and panel edges, row lines and focus rings on fields;
  - selected rows in tables and tree tables, pressed segments and chips, the current tab, page and step;
  - the switch, badges, counts, progress bars and the spinner.
  Selected, current and pressed things use Highlight. Native checkboxes and radios already follow the theme.
- Status is never color alone:
  - `check_page.py` warns about a badge, count or chip with no text and no `aria-label`.
  - `SKILL.md` asks for words next to every status.
- Behaviour: new `references/behaviour.md` says what each interactive component does with keys,
  ARIA and focus (following WAI-ARIA APG), what the page has to add, and the gaps the kit still has.
  `SKILL.md` asks you to read it before describing keyboard or screen-reader support.
- Fixes in `ds.js`, so the code matches that file:
  - Menus (`data-ds-menu`) follow the APG menu button:
    - the kit adds `role="menu"` / `"menuitem"`, `aria-haspopup`, `aria-expanded` and `aria-controls`;
    - focus goes to the first item; ↑ ↓ Home End move;
    - Tab or Esc closes the menu, and Esc or choosing an item brings focus back to the button.
  - Esc in a menu inside a dialog now closes only the menu, not the dialog too.
  - Tabs: Home and End select the first or last tab, and each panel is labelled by its tab.
  - `ds.confirm()`:
    - is an `alertdialog`, named by its title and described by its message;
    - with `danger: true` it starts on Cancel instead of the destructive button.
  - `ds.result()` is named and described the same way.
  - Toggles:
    - the theme toggle has `aria-pressed` from the start;
    - the side menu toggle has `aria-expanded`;
    - Esc closes the side menu drawer.
  - A kit trigger with `aria-disabled="true"`, or a `.is-loading` button, does nothing, from the mouse or the keyboard.
  - The data grid sets `aria-multiselectable` when rows can be selected.
  - A tooltip with `data-ds-tooltip-pos="bottom"` now also opens below on keyboard focus.
- Catalog markup:
  - the dialog and drawer have `aria-labelledby`;
  - the segmented control is a labelled group;
  - the tab list has a label.
- Brand colors: the reference and sample brands now pass every contrast check, in light and dark.
  Only the lightness changes; hue and chroma are kept.
  - Reference:
    - secondary #22AB67 → #00844C, so the button label reaches 4.5:1;
    - text on light primary, success, warning and info backgrounds is darker:
      #005ABE, #007C15, #8E6900, #0073AD;
    - input borders #A6B0BF → #8A94A3.
  - Sample: input borders use gray 500.
  - Pages using these brands get the new colors after `scripts/update_project.py`.
- Existing pages keep working. Run `scripts/update_project.py` to get the new `ds.css` and `ds.js`.
- Not tested with an eval round: the skill eval round (STDR-SKILL-004) was skipped for this release
  with the maintainer's permission (TGA88, 19/12/2569). It is tested instead on a prototype of real
  work. This is the second release in a row without an eval round, so the next release runs one.

## 1.3.0 — 2026-12-19

- Tree table: `<table class="ds-table ds-tree-table" data-ds-tree>` with `aria-level` on each row
  becomes a WAI-ARIA treegrid. It starts collapsed at the top level, shows how many children each
  parent row has, opens and closes all rows (`data-ds-tree-expand` / `data-ds-tree-collapse`),
  searches while keeping the parent rows of a match (`data-ds-tree-search`, `data-ds-tree-empty`),
  and follows the APG keyboard (arrows, Home / End, PageUp / PageDown, Enter). `ds.tree(table)`
  for script. `SKILL.md` says to use it for rows with parents and children instead of a flat table.
- Split view: `.ds-split[data-ds-split]` puts a list beside the picked item's detail
  (`data-ds-split-select="#pane"`, `data-ds-split-pane`); on small screens one side at a time.
- Sticky table header: `.ds-table-wrap.is-sticky` keeps the header under the top bar while the page
  scrolls. Rows with `aria-current="true"` in a `.ds-table` look selected.
- Accordion: grouped sections that open and close are now `<div class="ds-accordion">` around
  `<details class="ds-collapse">` sections, the name WAI-ARIA APG, Bootstrap, Carbon and Material UI
  use. `ds-collapse-group` is the old name and still works, so existing pages need no change.
  A single section stays `<details class="ds-collapse">` (Disclosure in APG, Collapse in Bootstrap
  and Ant Design). The catalog section is now "Accordion, disclosure (collapse), popover, counter,
  result".
- Common names: every section of `references/components.md` starts with an **Also called** line
  listing the names W3C APG, Carbon, Material, Bootstrap, Ant Design and Atlassian use, for example
  dialog = modal, drawer = side sheet / offcanvas, chip = tag / pill, toast = snackbar, select with
  search = combobox / autocomplete, DataGrid = editable table, tree table = treegrid, split view =
  master-detail / list-detail. `SKILL.md` says to search for the name you know before deciding the
  kit has no such component.
- Existing pages keep working. To use these, run `scripts/update_project.py` so the project gets
  the new `ds.css` and `ds.js`.
- Not tested with an eval round: the skill eval round (STDR-SKILL-004) was skipped for this release
  with the maintainer's permission (TGA88, 19/12/2569). The tree table is tested on real work
  first, a work-list prototype in a live project; problems found there go into 1.3.1.

## 1.2.0 — 2026-12-08

- Review rounds: `scripts/new_review.py` makes `review/round-<N>/index.html`, one page where the
  people who confirm the prototype mark each screen right or needing a change, answer the items to
  confirm (rules built, assumptions, changes since the last round) with yes / no / not sure, and
  send back `feedback-<name>.json`. `new_review.py --read` summarizes the files: what to change,
  the items answered no, where reviewers disagree. The next round shows the last round's answers
  (`references/review.md`, step 6 of `SKILL.md`). Nothing changes in the kit or in existing pages.

## 1.1.1 — 2026-12-07

- Install and upgrade through the bebestkits marketplace (`USAGE.md`): Claude Code plugin, Cowork /
  claude.ai marketplace, or `install.sh` for other tools. No change to the kit or the pages.

## 1.1.0 — 2026-12-07

- Own components: when the kit has no component for a screen, build it with `x-*` classes in
  `brandkit/ext.css`, tokens only (`references/custom-components.md`). The hand-over lists them for
  the developers. `check_page.py` checks a linked `ext.css` too.
- Updating: `scripts/update_project.py` refreshes a project's kit files to this version (bundled
  brands are copied again, brands made with `new_brand.py` are rebuilt from `spec/`). Pages and
  `ext.css` are not touched. Projects now record the kit version in `brandkit/VERSION`.
- Kit: the top bar stays above the side menu, so its menus are no longer covered; a menu opened
  from the top bar keeps its own width.
- Kit: `.ds-count-neutral` for plain counts (cards in a column, rows behind a tab); `.ds-count`
  stays red for things that need attention.
- Kit: the DataGrid widens a column on first show until its header is not cut off, and a cell's
  error tip opens beside the cell, so it never covers a value in the row above or below.
- Kit: toasts move up above a sticky save bar or action bar, so they no longer cover its buttons.
- Kit: a combobox shows the red border as soon as the page sets `aria-invalid` on its `<select>`.
- `check_page.py`: no false warning for classes in markup built with JS string concatenation.
- Guidance: every required field gets its own message (checkboxes too); pages for customers or
  phones are checked at 375px; own components stack on a phone.

## 1.0.0

- First version: brands `reference` and `sample`, templates blank / list / form / dashboard /
  grid, `new_brand.py`, `new_prototype.py`, `check_page.py`.
