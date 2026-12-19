# Changelog — brandkit-prototype

Newest first. A project made with an older version keeps its old kit files until
`scripts/update_project.py` refreshes them.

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
