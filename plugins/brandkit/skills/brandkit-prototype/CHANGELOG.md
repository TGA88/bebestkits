# Changelog — brandkit-prototype

Newest first. A project made with an older version keeps its old kit files until
`scripts/update_project.py` refreshes them.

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
