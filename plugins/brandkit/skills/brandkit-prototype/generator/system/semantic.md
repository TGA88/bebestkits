# Semantic layer

Names that say what a value is FOR (`--color-heading`, `--radius-md`), shared by every brand.
Components and prototypes use only these. Each one points at a brand token, so a new brand
changes every page without touching a component.

`build-tokens.py` turns this file into the second half of `dist/<brand>/theme.css`.

## Values

| write | becomes |
|---|---|
| a brand token name, e.g. `creation-primary-default-base` | `var(--creation-primary-default-base)` |
| `font(<text style>)`, e.g. `font(body-b5-regular)` | `font` shorthand: weight size/line-height family |
| `@<semantic token>`, e.g. `@space-6` | that token's value: `var(--space-6)`, or, if it changes in dark mode, its value written out for each theme |
| `gray(<step>)`: white, 25, 50, 100 … 900 | the brand's gray at that step |
| `dark(<role>)`, `dark(<role> hover)`, `dark(<role> pressed)`, `dark(<role> container)`, `dark(<role> on-container)` | the role color recalculated for a dark background |
| `chart(<1-8>)` | chart series color n for the theme (see `## color`, chart rows) |
| anything else (`8px`, `1000`, `#000000`, `none`) | written as is |

`dark` column: the value under `[data-theme="dark"]`. `-` means "same as light".
Put `data-theme="dark"` on `<html>` to switch the whole page. A brand can change any row in
`brands/<brand>/semantic.md` (same table layout, only the rows it changes).

## color

| token | light | dark | use |
|---|---|---|---|
| color-primary | creation-primary-default-base | dark(primary) | main buttons, active tabs, brand accents |
| color-primary-hover | creation-primary-hover-base | dark(primary hover) | main button on hover |
| color-primary-pressed | creation-primary-pressed-base | dark(primary pressed) | main button while pressed |
| color-on-primary | creation-primary-default-on-base | gray(900) | text and icons on color-primary |
| color-primary-container | main-primary-container | dark(primary container) | light brand background: selected chip, info panel |
| color-on-primary-container | main-primary-on-container | dark(primary on-container) | text on color-primary-container |
| color-secondary | creation-secondary-default-base | dark(secondary) | second accent buttons |
| color-secondary-hover | creation-secondary-hover-base | dark(secondary hover) | |
| color-secondary-pressed | creation-secondary-pressed-base | dark(secondary pressed) | |
| color-on-secondary | creation-secondary-default-on-base | gray(900) | text on color-secondary |
| color-secondary-container | main-secondary-container | dark(secondary container) | |
| color-on-secondary-container | main-secondary-on-container | dark(secondary on-container) | |
| color-error | main-error-default | dark(error) | error text and icons, delete button |
| color-error-hover | creation-error-hover-base | dark(error hover) | delete button on hover |
| color-on-error | creation-error-default-on-base | gray(900) | text on color-error |
| color-error-container | main-error-container | dark(error container) | error message background |
| color-on-error-container | main-error-on-container | dark(error on-container) | error message text |
| color-success | main-success-default | dark(success) | |
| color-on-success | creation-success-default-on-base | gray(900) | |
| color-success-container | main-success-container | dark(success container) | |
| color-on-success-container | main-success-on-container | dark(success on-container) | |
| color-warning | main-warning-default | dark(warning) | |
| color-on-warning | gray(900) | gray(900) | text on color-warning (yellow needs dark text) |
| color-warning-container | main-warning-container | dark(warning container) | |
| color-on-warning-container | main-warning-on-container | dark(warning on-container) | |
| color-info | main-info-default | dark(info) | |
| color-on-info | creation-info-default-on-base | gray(900) | |
| color-info-container | main-info-container | dark(info container) | |
| color-on-info-container | main-info-on-container | dark(info on-container) | |
| color-new | main-new-default | dark(new) | "new" badges, highlights |
| color-on-new | creation-new-default-on-base | gray(900) | |
| color-new-container | main-new-container | dark(new container) | |
| color-on-new-container | main-new-on-container | dark(new on-container) | |
| color-neutral-container | main-outline-lighter-gray | gray(700) | gray badge / tag background |
| color-on-neutral-container | main-descriptive-text-normal | gray(200) | gray badge / tag text |
| color-heading | main-base-darker | gray(25) | page and section headings |
| color-body | main-descriptive-text-normal | gray(200) | normal text (the page default) |
| color-muted | main-descriptive-text-light | gray(400) | secondary text, labels, table headers |
| color-subtle | main-descriptive-text-lighter | gray(500) | hints, timestamps |
| color-placeholder | main-base-muted | gray(500) | input placeholder |
| color-disabled | main-descriptive-text-lightest | gray(600) | disabled text |
| color-disabled-fill | creation-primary-disabled-base | gray(700) | disabled button background |
| color-on-disabled-fill | creation-primary-disabled-on-base | gray(500) | disabled button text |
| color-link | main-link-text-normal | dark(primary hover) | links |
| color-focus | main-outline-focus | dark(primary hover) | focus ring |
| color-surface | main-base-white | gray(800) | cards, dialogs, inputs |
| color-surface-muted | main-base-gray | gray(900) | page background behind cards |
| color-surface-sunken | main-surface-level00 | gray(900) | wells, table toolbars |
| color-surface-accent | main-outline-primary | dark(primary container) | brand-tinted panel |
| color-surface-stripe | main-surface-primary | gray(900) | zebra rows |
| color-surface-hover | creation-primary-hover-container | dark(primary container) | row / menu item on hover |
| color-surface-selected | creation-primary-pressed-container | dark(primary container) | selected row / menu item |
| color-on-surface-selected | creation-primary-default-on-container | dark(primary on-container) | text of the selected row / menu item |
| color-border | main-outline-lighter-gray | gray(700) | card, table and divider lines |
| color-border-strong | main-outline-gray | gray(500) | input borders, inactive controls |
| color-tooltip | main-base-dark | gray(700) | tooltip background |
| color-on-tooltip | main-base-white | gray(50) | tooltip text |
| color-scrim | main-base-darker | #000000 | behind a dialog (use with opacity) |
| color-chart-1 | chart(1) | chart(1) | chart series 1 (always the brand's primary hue) |
| color-chart-2 | chart(2) | chart(2) | chart series 2 |
| color-chart-3 | chart(3) | chart(3) | chart series 3 |
| color-chart-4 | chart(4) | chart(4) | chart series 4 |
| color-chart-5 | chart(5) | chart(5) | chart series 5 |
| color-chart-6 | chart(6) | chart(6) | chart series 6 |
| color-chart-7 | chart(7) | chart(7) | chart series 7 |
| color-chart-8 | chart(8) | chart(8) | chart series 8 (more series: fold the rest into "อื่นๆ") |

Chart colors (`chart(n)`, tools/chartpalette.py) come from the brand's non-status roles. They
are moved into a readable lightness band, kept at 3:1 or more against the surface, and ordered so
neighbouring series stay distinguishable for color-blind readers too. Use them in order and never
for status: success / warning / error keep their own colors.

## shadow

| token | light | dark | use |
|---|---|---|---|
| shadow-card | card-shadow-level-01 | inset 0 0 0 1px @color-border | cards (a line in dark mode: shadows don't show) |
| shadow-dropdown | card-shadow-level-02 | 0 4px 16px rgba(0, 0, 0, 0.5) | menus, popovers |
| shadow-modal | card-shadow-level-02 | 0 8px 32px rgba(0, 0, 0, 0.6) | dialogs |
| shadow-bar | bar-shadow-level-03 | - | sticky top or bottom bars |
| shadow-line-bottom | line-shadow-underline | inset 0 -1px 0 @color-border | bottom divider without a border |
| shadow-line-left | line-shadow-left | inset 1px 0 0 @color-border | |
| shadow-line-right | line-shadow-right | inset -1px 0 0 @color-border | |

## font

| token | light | dark | use |
|---|---|---|---|
| font-sans | text-body-b5-regular-font-family | - | the UI font family (`font-family: var(--font-sans), sans-serif`) |
| font-display | font(display-d3-semi-bold) | - | dashboard numbers, hero titles (40px) |
| font-h1 | font(header-h2-bold) | - | page title (32px) |
| font-h2 | font(header-h4-bold) | - | section title (24px) |
| font-h3 | font(header-h6-bold) | - | sub-section title (18px) |
| font-title-lg | font(title-t3-semi-bold) | - | dialog title (20px) |
| font-title | font(title-t5-semi-bold) | - | card title (16px) |
| font-body-lg | font(body-b4-regular) | - | roomy body text (16px) |
| font-body | font(body-b5-regular) | - | default UI text, tables, inputs (14px) |
| font-label | font(body-highlight-bh5-semi-bold) | - | form labels, emphasized body (14px) |
| font-button | font(display-d7-semi-bold) | - | buttons, tabs (14px, tight line) |
| font-caption | font(body-b6-regular) | - | helper text, badges (12px) |
| font-caption-strong | font(body-highlight-bh6-semi-bold) | - | badge labels (12px) |
| font-link | font(link-l5-regular) | - | inline links (14px) |
| font-paragraph | font(paragraph-p4-regular) | - | long reading text (16px, looped Thai) |

## radius

| token | light | dark | use |
|---|---|---|---|
| radius-sm | 6px | - | checkboxes, small tags |
| radius-md | 8px | - | buttons, inputs |
| radius-lg | 10px | - | cards |
| radius-xl | 14px | - | dialogs, large panels |
| radius-full | 9999px | - | pills, avatars |

## space

Two kinds. The **scale** (`space-<n>` = n x 4px) is for one-off gaps. The **role** spacings name
a job (page padding, card padding, gap between form fields): components use these, so making a
whole product roomier or denser is a change here, not in every component.
Halves are written with a dash: `space-1-5` = 6px.

| token | light | dark | use |
|---|---|---|---|
| space-0-5 | 2px | - | |
| space-1 | 4px | - | |
| space-1-5 | 6px | - | |
| space-2 | 8px | - | |
| space-2-5 | 10px | - | |
| space-3 | 12px | - | |
| space-4 | 16px | - | |
| space-5 | 20px | - | |
| space-6 | 24px | - | |
| space-7 | 28px | - | |
| space-8 | 32px | - | |
| space-10 | 40px | - | |
| space-12 | 48px | - | |
| space-16 | 64px | - | |
| space-page-x | @space-7 | - | left and right padding of the page content area |
| space-page-y | @space-6 | - | top and bottom padding of the page content area |
| space-section | @space-6 | - | gap between cards / page sections |
| space-card | @space-6 | - | padding inside a card or dialog |
| space-card-sm | @space-4 | - | padding inside a compact card, popover, toast |
| space-form-gap | @space-4 | - | gap between form fields (and grid columns of a form) |
| space-label | @space-1 | - | gap between a label and its field, a field and its hint |
| space-stack | @space-2 | - | gap between stacked small items (list rows, chips) |
| space-inline | @space-1-5 | - | gap between an icon and its text, between buttons in a group |
| space-control-x | @space-5 | - | left and right padding inside buttons |
| space-input-x | @space-3 | - | left and right padding inside inputs |
| space-cell-x | @space-3 | - | left and right padding of table cells |
| space-cell-y | @space-2-5 | - | top and bottom padding of table cells |

## size

| token | light | dark | use |
|---|---|---|---|
| control-sm | 32px | - | compact button / input height (tables, toolbars) |
| control-md | 42px | - | default button / input height |
| control-lg | 48px | - | large button |
| icon-sm | 16px | - | icons in buttons, inputs, table cells |
| icon-md | 20px | - | standalone icons, menu icons |
| icon-lg | 24px | - | page header icons |

## layout

The app frame: a top bar, a side menu, and the page content beside it. Content is fluid (no
max width) as in a typical back-office app; set `layout-content-max` to center it instead.

Breakpoints are listed here as the reference values. A CSS variable cannot be used inside
`@media`, so stylesheets write the number (`@media (min-width: 1024px)`). JS can read them with
`getComputedStyle(document.documentElement).getPropertyValue('--breakpoint-lg')`.

| token | light | dark | use |
|---|---|---|---|
| layout-topbar | 64px | - | height of the top bar |
| layout-sidebar | 264px | - | width of the side menu, open |
| layout-sidebar-collapsed | 72px | - | width of the side menu, collapsed to icons |
| layout-content-max | none | - | max width of the page content (`none` = fill the space) |
| layout-site-max | 1200px | - | max width of the centered content of a site page (`.ds-shell-site`, no side menu) |
| layout-form-max | 720px | - | max width of a single-column form page |
| layout-dialog-sm | 420px | - | confirm dialogs |
| layout-dialog-md | 560px | - | form dialogs |
| layout-dialog-lg | 720px | - | large dialogs, wizards |
| layout-gutter | @space-6 | - | gap between columns of a page grid |
| layout-columns | 12 | - | columns of the page grid |
| breakpoint-md | 768px | - | tablet: 2-column forms start here |
| breakpoint-lg | 1024px | - | small laptop: page grid gets its full columns |
| breakpoint-xl | 1280px | - | laptop |
| breakpoint-sidebar | 1440px | - | below this the side menu becomes a drawer over the page |

## layer

Stacking order for things that float over the page (z-index). Wide gaps leave room for new layers.

| token | light | dark | use |
|---|---|---|---|
| z-sticky | 10 | - | sticky table headers, bars |
| z-dropdown | 1000 | - | menus, select lists |
| z-drawer | 1050 | - | side drawer (above dropdowns, below dialogs) |
| z-modal | 1100 | - | dialogs |
| z-busy | 1150 | - | "working…" overlay (above dialogs, below toasts) |
| z-toast | 1200 | - | notifications |
| z-tooltip | 1300 | - | tooltips |
