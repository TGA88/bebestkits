# Behaviour of the interactive components

What each component does with states, keys, ARIA and focus, **as the kit's code does it today**.
Patterns follow the WAI-ARIA Authoring Practices (APG, https://www.w3.org/WAI/ARIA/apg/patterns/).
Where the kit does less than APG, the gap is listed under "Known gaps" at the end; don't promise
those in a prototype or its notes.

Each component lists:

- **States**: normal, hover, focus, disabled, error, loading, empty. "No x" means the kit has no style for it.
- **Keys**: what the keyboard does.
- **ARIA**: what the kit sets, and what the page has to write.
- **Focus**: where focus goes on open and close, and whether it is trapped.
- **Don't**: things to avoid.

## Everywhere

- **Focus:** every focusable element shows a 2px ring (`--color-focus`) on keyboard focus (`:focus-visible`).
  - Fields and the select trigger show a border and a soft ring instead.
  - Menu items show a background.
- **High contrast** (Windows Contrast themes, `forced-colors: active`):
  - edges, focus rings, selected rows, pressed buttons, the current page or step, the switch, badges and the spinner are redrawn in system colors;
  - selected, current and pressed items use Highlight.
  - Native checkboxes and radios follow the theme by themselves.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, animations and transitions are cut to almost nothing.
- **Disabled triggers:** a kit trigger (`data-ds-open`, `data-ds-menu`, `data-ds-toast` …) with `aria-disabled="true"`, or inside a `.is-loading` button, does nothing, from the mouse or the keyboard.
  - Your own `onclick` still runs, so check the state there.
- **Status is never color alone:** a badge, count or chip has words, or an `aria-label` when it shows only an icon.
  - An invalid field has an error text.
  - A done step has ✓.
  - A selected row has its checkbox ticked.
  - `check_page.py` warns about a badge, count or chip with no text.
- **Icons** from `data-ds-icon` / `ds.icon()` are `aria-hidden`. An icon-only button needs `aria-label`.

## Button `.ds-btn`

- **States:**
  - hover on every variant; pressed (`:active`) on primary, secondary and outline;
  - focus ring;
  - disabled: `disabled` or `aria-disabled="true"`;
  - loading: `.is-loading` hides the label behind a spinner and blocks the pointer.
  - No error or empty state.
- **Keys:** native: Enter and Space click.
- **ARIA:** none from the kit.
  - The page writes `aria-label` on icon-only buttons.
  - The page writes `aria-pressed` on a toggle button. `.ds-btn-group > .is-active` is styled as pressed.
- **Focus:** native.
- **Don't:**
  - Leave a `.is-loading` button with no other sign. Screen readers still read the label and don't hear "loading", so say it in text near the button or in a toast when it ends.
  - Use `aria-disabled` without also guarding your own click handler.

## Text field, select, textarea `.ds-input` `.ds-select` `.ds-textarea`

- **States:**
  - hover; focus (border plus soft ring);
  - invalid: `aria-invalid="true"` or `.is-invalid`. The border uses the error color, and in high contrast it is 2px.
  - disabled; readonly (input).
  - No loading state. Empty is the placeholder.
- **Keys:** native.
- **ARIA:** none from `ds.js`, except two places:
  - the wizard sets `aria-invalid` on the current step's fields;
  - the select search copies the invalid state to its trigger as a class.
- **The page writes:**
  - `<label for>`;
  - `required` next to `.is-required`;
  - `aria-describedby` from the field to its `.ds-hint` / `.ds-error`;
  - `aria-invalid="true"` together with the error text.
- **Focus:** native. The wizard moves focus to the first invalid field when Next fails.
- **Don't:** show an error by the red border alone. Always write `.ds-error` text.

## Checkbox, radio `.ds-check` · switch `.ds-switch`

- **States:**
  - Checkbox and radio: native, colored with `accent-color`; disabled dims the label. No hover or invalid style.
  - Switch: on and off (track and thumb); disabled dims the track, not the label. No hover or invalid style.
- **Keys:** native. Space toggles; arrows move within a radio group. Enter does nothing on a switch, which APG allows.
- **ARIA:** the page writes:
  - `role="switch"` on the switch's `<input type="checkbox">`;
  - the name from the wrapping `<label>`;
  - groups in `<fieldset class="ds-fieldset"><legend>`.
- **Required radio group:** put `required` and `data-err-required="<what to choose>"` on any one radio of the group. When the group is checked with nothing chosen (wizard Next, a form submit, or `checkValidity()` on the form or a radio), the kit:
  - writes that text in the group's `.ds-error`: the one named by `aria-describedby` of the `role="radiogroup"` / `<fieldset>` or of a radio, else the `.ds-error` next to the group, else a new one placed after the group and added to its `aria-describedby`;
  - sets `aria-invalid="true"` on every radio of the group and on its `role="radiogroup"`;
  - clears the text and `aria-invalid` when a radio is chosen or the form is reset.
  The message is written after the page's own click handlers, so it replaces a message the page wrote on the same Next or submit. Without `data-err-required` the kit writes nothing.
- **Focus:** native.
- **Don't:**
  - build a switch from a `<div>`. It must stay a real checkbox.
  - write a radio group's error from your own per-radio loop: the radios without `data-err-required` fall back to a generic message, and the last radio checked wins. Let the kit write it from `data-err-required`.

## Dialog `.ds-dialog` · drawer `.ds-dialog.ds-drawer`

APG pattern: dialog (modal). The kit uses the native `<dialog>` with `showModal()`.

- **States:** open and closed. The drawer is the same dialog placed on the right. No loading or error state.
- **Keys:**
  - Esc closes the dialog. This is native; the kit adds nothing.
  - Esc with a menu open inside the dialog closes only the menu.
  - Tab stays inside the page part of the dialog. The rest of the page is inert (native).
- **ARIA:** the page writes `aria-labelledby` pointing at the `.ds-dialog-title`, and the close button's `aria-label`.
  - Example: `<dialog class="ds-dialog" id="x" aria-labelledby="x-title"> … <h2 class="ds-dialog-title" id="x-title">`.
- **Focus:**
  - **Open** (`data-ds-open` / `ds.open()`): the browser focuses the first focusable element, usually the header's close button, or the element with `autofocus`.
  - **Close** (`data-ds-close`, Esc, a click on the backdrop, `ds.close()`): the browser returns focus to the element that had it before.
  - The kit adds no focus code of its own.
- **Don't:**
  - Put a long form behind a backdrop click. A click on the backdrop closes the dialog with no unsaved-changes check.
  - Open a dialog from a dialog.

## Confirm `ds.confirm()` · result `ds.result()`

APG pattern: alertdialog.

- **States:**
  - Confirm: the OK button is primary, or `.ds-btn-danger` with `danger: true`.
  - Result: success, error or warning, shown by the icon and its color. The title has to say what happened.
- **Keys:** Esc cancels. With `ds.confirm`, Esc or a click on the backdrop resolves `false`.
- **ARIA:**
  - `ds.confirm` sets `role="alertdialog"`, `aria-labelledby` (title) and `aria-describedby` (message).
  - `ds.result` sets `aria-labelledby` and `aria-describedby`.
- **Ids:** the confirm dialog is `#ds-confirm`, its buttons `#ds-confirm-ok` and `#ds-confirm-cancel`. Pass `id: 'delete-project'` for `#delete-project-ok` / `-cancel`. A second confirm open at the same time gets a number after the id.
- **Focus:**
  - On open, `ds.confirm` focuses **Cancel**, the least destructive button, with or without `danger`. OK is one Tab away, so an Enter or a double click cannot confirm by accident.
  - `ds.result` focuses its one button.
  - On close, focus returns to the element that had it (native).
- **Don't:**
  - Use a result type as the only message, e.g. title "Error". Write what failed and what to do.
  - Default labels are Thai (ยืนยัน / ยกเลิก). Pass `ok` / `cancel` for English pages.

## Tabs `[data-ds-tabs]` `.ds-tab`

APG pattern: tabs, with automatic activation.

- **States:**
  - hover; selected: `aria-selected="true"`, or `.is-active` for styling only;
  - focus ring; hidden panel.
  - No disabled tab.
- **Keys:**
  - ← → move to the previous or next tab and select it, wrapping around.
  - Home and End go to the first or last tab.
  - Enter and Space also select.
  - Tab leaves the tab list.
- **ARIA:**
  - The kit sets `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, and a roving `tabindex`.
  - It sets the panel's `aria-labelledby` to its tab, giving the tab an id if it has none.
  - It sets `hidden` on panels that are not selected.
  - The page writes `aria-controls="panel-id"` on each tab, and `aria-label` on the tab list.
- **Focus:** one tab in the Tab order, the selected one. Panels are not focusable.
- **Don't:**
  - Use `.is-active` alone. JS starts from `aria-selected`, so the two can disagree.
  - Use tabs for steps that must be done in order. Use the wizard.

## Segmented `[data-ds-segmented]`

Toggle buttons in a group, one pressed at a time. This is not an APG radio group.

- **States:**
  - Pressed: `aria-pressed="true"` shows as a raised button, and Highlight in high contrast.
  - Focus ring. No hover or disabled style.
- **Keys:** native buttons: Tab to each one, Enter or Space presses it. No arrow keys.
- **ARIA:**
  - The kit sets `aria-pressed` on click, true for the clicked button and false for the others.
  - The page writes the first `aria-pressed` values, and `role="group"` with `aria-label` on the container.
- **Focus:** unchanged.
- **Don't:** use it for a form value that is submitted. Use radio buttons or `.ds-radio-cards`.

## Menu `.ds-dropdown` `[data-ds-menu]` `.ds-menu`

APG pattern: menu button.

- **States:**
  - Open and closed;
  - item hover and focus: background, and a Highlight ring in high contrast;
  - danger item `.is-danger`.
  - No disabled or checked item style.
- **Keys:**
  - Enter or Space on the button opens the menu and focuses the first item.
  - ↓ ↑ move between items, wrapping around. Home and End go to the first or last item.
  - Enter activates the focused item (a native button or link). The menu then closes and focus returns to the button.
  - Esc closes and returns focus to the button.
  - Tab closes the menu and focus moves on.
- **ARIA:**
  - On the button, the kit sets `aria-haspopup="menu"`, `aria-expanded` (false from the start) and `aria-controls`.
  - On the panel it sets `role="menu"`.
  - Each `.ds-menu-item` gets `role="menuitem"` and `tabindex="-1"`. `.ds-menu-divider` gets `role="separator"`.
  - The page writes `aria-label` on an icon-only button.
- **Focus:** into the first item on open; back to the button on Esc or on choosing an item.
  - A click outside closes the menu without moving focus.
- **Don't:** put fields or other non-items in a `.ds-menu`. Use a popover.

## Popover `[data-ds-popover]` `.ds-popover`

APG pattern: disclosure (a button that shows content).

- **States:** open and closed.
- **Keys:**
  - Enter or Space on the button opens and closes the popover.
  - Esc closes it. If focus was inside, focus returns to the button.
  - Tab moves through the content in page order. The popover stays open until Esc, a click outside, or the button.
- **ARIA:** the kit sets `aria-expanded` (false from the start) and `aria-controls` on the button.
- **Focus:** not moved on open.
- **Don't:** put a whole form in it. Use a dialog or drawer.

## Tooltip `[data-ds-tooltip]`

CSS only.

- **States:** shown on hover and on keyboard focus of the element. `data-ds-tooltip-pos="bottom"` places it below the element in both cases.
- **Keys:** none. Esc does not hide it.
- **ARIA:** none. The text is CSS content and screen readers may not read it.
- **Focus:** the element must be focusable, so use a button, or add `tabindex="0"`.
- **Don't:**
  - Put the only name of an icon button in the tooltip. Always also write `aria-label` with the same text.
  - Put information nowhere else on the page but the tooltip.

## Toast `ds.toast()` `[data-ds-toast]`

- **States:** info, success, error and warning, shown by the icon and its color. Toasts animate in and out.
- **Keys:** none. The ✕ button is a native button.
- **ARIA:** the container `.ds-toasts` is `role="status"` `aria-live="polite"`, for every type including errors. The kit adds the empty container when the page loads, so a screen reader also reads the first toast. Don't make your own live region for toasts.
- **Focus:** not moved. A toast closes by itself after 4 s; `timeout: 0` keeps it.
- **Don't:**
  - Put an error the user must act on only in a toast. Show it next to the field or in an alert too.
  - Put links or buttons in a toast that closes by itself.

## Busy `ds.busy(true|false)`

- **States:** a full-screen layer with a spinner.
- **Keys and ARIA:** nothing. The layer blocks the mouse only.
- **Focus:** not moved.
- **Don't:** use it for more than a moment. For a long load show `.ds-skeleton` rows or a progress bar, and text.

## Accordion `.ds-accordion` · disclosure `<details class="ds-collapse">`

APG pattern: disclosure (and accordion, built from disclosures). Native `<details>` / `<summary>`.

- **States:**
  - Open and closed, with a chevron;
  - summary hover; focus ring.
  - No disabled state.
- **Keys:** Enter or Space on the summary opens and closes (native). Tab moves between summaries.
- **ARIA:** none from the kit. The browser exposes the summary as a button with its expanded state.
  - To keep one section open at a time, give every `<details>` in the group the same `name`. This only works in browsers that support it, and the kit has no fallback.
- **Focus:** stays on the summary.
- **Don't:** put required fields in a closed section. An error there is hidden.

## Select with search `select[data-ds-combobox]`

Built after the APG select-only combobox, but see the gaps below.

- **States:**
  - hover; focus or open;
  - invalid: the `.is-invalid` class on the trigger, copied from the select;
  - disabled; placeholder;
  - option active, selected (✓) and disabled;
  - "no results".
  - No loading state.
- **Keys:**
  - **Closed:** ↓ ↑ Enter Space open the list. A letter opens it with search, if it has search.
  - **Open:**
    - ↓ ↑ move the active option, stopping at the ends.
    - Enter chooses. A single select then closes and focus returns to the trigger. A multi select stays open.
    - Esc closes and returns focus to the trigger.
    - Tab closes the list.
- **ARIA:**
  - The kit sets `aria-haspopup="listbox"`, `aria-expanded` and `aria-controls` on the trigger.
  - The list gets `role="listbox"` (plus `aria-multiselectable` when it is multi). Options get `role="option"`, `aria-selected` and `aria-disabled`.
  - `aria-activedescendant` goes on the search field.
  - The page writes `<label for="select-id">`. The id moves to the trigger.
- **Focus:** into the search field on open, if there is one; otherwise it stays on the trigger.
- **Don't:**
  - Rely on it for screen-reader users. See gaps G6 to G8.
  - Set the select's value from code without dispatching `ds-sync` on the select.

## Date input `input[data-ds-date]` · date range `input[data-ds-date-range]`

Built after the APG date picker dialog, but see the gaps below.

- **States:**
  - The field: invalid and disabled.
  - Days in the calendar: today (ring), selected, outside the month, and disabled (outside min/max).
  - In a range: start, end, in range, and the hover preview.
- **Keys (date):**
  - In the field: Alt+↓ or ↓ opens the calendar, Esc closes it, and Enter accepts a typed `dd/mm/yyyy`. Leaving the field also accepts it.
  - In the calendar: Tab and Enter only, with no arrow keys.
- **Keys (range):**
  - In the field: Enter, ↓ or Space opens the calendar; Esc closes it. Typing is blocked.
  - Presets, Clear, Cancel and Apply can be reached by Tab. The days cannot.
- **ARIA:**
  - The panel is `role="dialog"` with no name.
  - The day grid is `role="grid"` with no row structure.
  - The calendar button has a label.
  - The date input sets `aria-invalid` on a bad or out-of-range typed date.
- **Focus:**
  - Opening leaves focus in the field.
  - Choosing a day, Today or Clear (date) closes the calendar and focuses the field.
  - A preset, Apply or Cancel (range) closes it and focuses the field.
- **Form reset:** `form.reset()` or a reset button puts the field and its hidden input(s) back to the value the page started with, closes the calendar and clears `aria-invalid`. Like any reset, it fires no `change` or `ds-change`.
- **Don't:** make the range picker the only way to enter a date range when keyboard use matters. Give two date inputs instead (from / to).

## Tree table `table.ds-tree-table[data-ds-tree]` · split view `[data-ds-split]`

APG pattern: treegrid. The full keyboard list is in the Tree table section of components.md.

- **Tree table:**
  - ↑ ↓ move between rows.
  - → opens a row or goes into its cells. ← closes a row or goes to its parent.
  - Home and End go to the first or last row. PageUp and PageDown move 10 rows.
  - Enter clicks the row's first link or button, or toggles the row.
  - Tab leaves the table (one Tab stop).
  - The kit sets `role="treegrid"`, `aria-expanded` and roving `tabindex`.
  - The page writes `aria-level` on rows and `aria-label` on the table.
  - Row focus is an inset ring, and a 3px Highlight outline in high contrast.
  - The first cell stays on one line: the kit removes `<wbr>`, cuts the text with … and sets
    `title` to the whole text when it is cut. The page does not add its own line breaks there.
  - A tree wider than its box scrolls sideways (the box gets `is-wide`); the first column stays in
    place. In an `.is-sticky` box the header then stops sticking to the page.
- **Tools** (`data-ds-tree-tools`, or a `.ds-tree-tools` box): at the top right of the table, a
  `role="group"` named by the table.
  - (i) help: a popover button (`aria-expanded`, `aria-controls`). Enter or Space opens it; Esc
    or a click outside closes it and focus returns to the button.
  - Expand all and collapse all: icon buttons with `aria-label` and a tooltip of the same words.
  - Each is one Tab stop, before the table's own stop.
- **Filter bar** (`.ds-filter-bar`): each field is named (`aria-label` or a label). The clear button
  (`data-ds-filter-clear`) puts every field back to its first value and fires `input` / `change`,
  so the tree search and your own filter code run again.
- **Split view:**
  - A list row with `data-ds-split-select` gets `tabindex="0"`; Enter or Space picks it.
  - The picked row gets `aria-current="true"`, which is styled as selected.
  - With the panel open the list is narrower: a table in a `.ds-table-wrap` then scrolls sideways
    (`is-wide`), so every column stays reachable.
- **Don't:**
  - use the tree table for one level, or for editing cells. Use `.ds-table` or the data grid;
  - put expand / collapse all as text buttons, or the how-to-use as a paragraph above the table:
    the tools have both (`check_page.py` warns about text buttons).
  - hide columns while the split panel is open. Let the table scroll sideways instead.

## Data grid `ds.datagrid()` `[data-ds-datagrid]`

APG pattern: grid (data grid). It has one Tab stop.

- **States:**
  - cell focus (inset ring, Highlight outline in high contrast);
  - selected row; sorted column; filtered column;
  - editing; changed cell (corner mark); invalid cell (ring and ⚠, with a message on focus);
  - new row; deleted row;
  - loading (skeleton rows); empty and "no match".
- **Keys:**
  - **Moving:** arrows move the active cell. Home and End go to the start or end of the row. Ctrl+Home goes to the first data cell; Ctrl+End to the last cell.
  - **Paging:** PageUp and PageDown change page.
  - **Header cell:** Enter or Space sorts, and Shift adds the column to the sort. Ctrl+Enter or Alt+↓ opens the column menu.
  - **Rows:** Shift+Space selects the row. Ctrl+A selects the page.
  - **Editing:** Enter or F2 edits, and typing a letter starts editing. In the editor, Enter accepts and moves down, Tab accepts and moves to the next editable cell, Esc cancels.
  - **Undo:** Ctrl+Z undoes; Ctrl+Shift+Z or Ctrl+Y redoes.
  - **Leaving:** Tab leaves the grid.
- **ARIA:**
  - The kit sets `role="grid"` with `aria-label`, `aria-rowcount`, `aria-colcount`, and `aria-multiselectable` when selectable.
  - Rows get `aria-rowindex` and `aria-selected`.
  - Header cells get `role="columnheader"` and `aria-sort`.
  - Cells get `role="gridcell"`, `aria-readonly` and `aria-invalid`.
  - A polite live region announces sorting, filtering, undo and errors.
  - The page gives `label` in the config. Without it the name is "Search".
- **Focus:**
  - Roving: one cell is in the Tab order.
  - The editor takes focus; accepting or cancelling returns it to the cell.
  - The column and row menus focus their first item. Esc returns focus to the header or the row's ⋯ button.
  - Save with errors jumps to the first invalid cell.
- **Don't:** use it for read-only lists. Use `.ds-table`.

## Upload `[data-ds-upload]` · wizard `[data-ds-wizard]` · counter `[data-ds-count]` · chart

- **Upload:**
  - The drop zone is `role="button"` `tabindex="0"`; Enter or Space opens the file picker.
  - At the file limit it gets `aria-disabled="true"`.
  - A rejected file (wrong type, too large, over the limit) stays in the list with its reason until the next files are added, then leaves. It never counts toward the limit.
  - Each file's remove button is named.
  - Progress is visual only.
- **Wizard:**
  - Next checks the current step and focuses the first invalid field.
  - The current step has `aria-current="step"`, and done steps show ✓.
  - Step changes are not announced, and focus does not move to the new step.
  - The footer bar wraps: buttons that do not fit go to a second row at the right, so 4 or 5 buttons fit a 375px screen. On a phone the step text has its own row and the buttons fill their rows, two a row; the page gutter, cards and the bar use smaller padding there, so the bar is 3 rows high with 4 buttons. The tab order stays the DOM order.
- **Counter:** a polite live region that updates on every keystroke.
- **Chart:**
  - `role="img"` named by `title` or `label`. Without either the name is empty, so always pass one.
  - Values show on hover only.
  - The "View as table" details below the chart hold the data. Keep `table: true`.

## Side menu and theme toggles

- **`[data-ds-sidebar-toggle]`:**
  - The kit sets `aria-expanded`. On wide screens it means the menu is expanded; under the sidebar breakpoint it means the drawer is open.
  - Esc closes the drawer, and focus returns to the toggle if it was in the drawer.
  - A click on the scrim closes the drawer.
- **`[data-ds-theme-toggle]`:**
  - The kit sets `aria-pressed` (true = dark) from the start.
  - Keep a text name at every width, e.g. a visually hidden "Dark mode" in `.ds-sr-only`, because the icon is hidden from screen readers.

## Known gaps (the kit does not do this yet)

Logged for a later release. Don't claim these in a prototype; work around them as noted.

| id | component | gap (APG) |
|---|---|---|
| G1 | toast | errors are polite (`role="status"`), not `role="alert"`; the type is shown by the icon only; no pause on hover or focus |
| G2 | busy | no announcement, no `aria-busy`; the keyboard can still reach the page under the layer |
| G3 | button `.is-loading` | still reads its label and says nothing about loading; your own click handlers still run |
| G4 | tooltip | no `role="tooltip"` / `aria-describedby`; Esc does not hide it; the tip cannot be hovered |
| G5 | segmented | toggle buttons only; no radio-group arrow keys |
| G6 | select search | the trigger has no `role="combobox"`; `aria-activedescendant` on the button (no search) is not read |
| G7 | select search | no Home / End; disabled options are not skipped; results and "no results" are not announced; "Select all" / "Clear" cannot be reached by keyboard; tag ✕ buttons are not focusable |
| G8 | select search | `aria-invalid`, `aria-required` and `aria-describedby` of the select are not copied to the trigger |
| G9 | date / range | the calendar has no arrow, Home / End or PageUp / PageDown keys; opening does not focus a day; Esc works only in the field |
| G10 | date / range | the dialog has no name; the grid has no rows or cells; days have no full-date name or selected state; month and year arrows are not named |
| G11 | date / range | focus is lost when the month changes; range days cannot be reached by keyboard |
| G12 | upload | focus is lost after removing a file and during progress; progress is not a `progressbar`; errors are not announced |
| G13 | wizard | focus is not moved to the new step and the step change is not announced; a done step cannot be chosen by keyboard; Next / Back can hide the focused button |
| G14 | counter | announces every keystroke and is not linked to the field |
| G15 | data grid | menus are `role="menu"` but have no arrow keys and contain fields; popover buttons have no `aria-expanded`; the filter's "Clear all" and bulk edit do not return focus; row checkboxes are all named "Select row" |
| G16 | chart | hover values cannot be reached by keyboard (the table below the chart has them) |
| G17 | dialog | without `showModal()` (very old browsers) the dialog opens non-modal, without the inert page |
| G18 | form | no invalid style for a checkbox or radio group; the switch's disabled label is not dimmed |
