# Semantic tokens

Use these in any custom style: `color: var(--color-muted)`, `padding: var(--space-card)`,
`font: var(--font-label)` (each --font-* is a whole `font:` value). They follow the brand and dark mode.
Components use the role spacings (`--space-card`, `--space-form-gap`…) rather than the raw scale.
Breakpoints (`--breakpoint-*`) cannot be used inside @media; the kit's own media queries already use them.

## color

| token | use |
|---|---|
| `--color-primary` | main buttons, active tabs, brand accents |
| `--color-primary-hover` | main button on hover |
| `--color-primary-pressed` | main button while pressed |
| `--color-on-primary` | text and icons on color-primary |
| `--color-primary-container` | light brand background: selected chip, info panel |
| `--color-on-primary-container` | text on color-primary-container |
| `--color-secondary` | second accent buttons |
| `--color-secondary-hover` |  |
| `--color-secondary-pressed` |  |
| `--color-on-secondary` | text on color-secondary |
| `--color-secondary-container` |  |
| `--color-on-secondary-container` |  |
| `--color-error` | error text and icons, delete button |
| `--color-error-hover` | delete button on hover |
| `--color-on-error` | text on color-error |
| `--color-error-container` | error message background |
| `--color-on-error-container` | error message text |
| `--color-success` |  |
| `--color-on-success` |  |
| `--color-success-container` |  |
| `--color-on-success-container` |  |
| `--color-warning` |  |
| `--color-on-warning` | text on color-warning (yellow needs dark text) |
| `--color-warning-container` |  |
| `--color-on-warning-container` |  |
| `--color-info` |  |
| `--color-on-info` |  |
| `--color-info-container` |  |
| `--color-on-info-container` |  |
| `--color-new` | "new" badges, highlights |
| `--color-on-new` |  |
| `--color-new-container` |  |
| `--color-on-new-container` |  |
| `--color-neutral-container` | gray badge / tag background |
| `--color-on-neutral-container` | gray badge / tag text |
| `--color-heading` | page and section headings |
| `--color-body` | normal text (the page default) |
| `--color-muted` | secondary text, labels, table headers |
| `--color-subtle` | hints, timestamps |
| `--color-placeholder` | input placeholder |
| `--color-disabled` | disabled text |
| `--color-disabled-fill` | disabled button background |
| `--color-on-disabled-fill` | disabled button text |
| `--color-link` | links |
| `--color-focus` | focus ring |
| `--color-surface` | cards, dialogs, inputs |
| `--color-surface-muted` | page background behind cards |
| `--color-surface-sunken` | wells, table toolbars |
| `--color-surface-accent` | brand-tinted panel |
| `--color-surface-stripe` | zebra rows |
| `--color-surface-hover` | row / menu item on hover |
| `--color-surface-selected` | selected row / menu item |
| `--color-on-surface-selected` | text of the selected row / menu item |
| `--color-border` | card, table and divider lines |
| `--color-border-strong` | input borders, inactive controls |
| `--color-tooltip` | tooltip background |
| `--color-on-tooltip` | tooltip text |
| `--color-scrim` | behind a dialog (use with opacity) |
| `--color-chart-1` | chart series 1 (always the brand's primary hue) |
| `--color-chart-2` | chart series 2 |
| `--color-chart-3` | chart series 3 |
| `--color-chart-4` | chart series 4 |
| `--color-chart-5` | chart series 5 |
| `--color-chart-6` | chart series 6 |
| `--color-chart-7` | chart series 7 |
| `--color-chart-8` | chart series 8 (more series: fold the rest into "อื่นๆ") |

## shadow

| token | use |
|---|---|
| `--shadow-card` | cards (a line in dark mode: shadows don't show) |
| `--shadow-dropdown` | menus, popovers |
| `--shadow-modal` | dialogs |
| `--shadow-bar` | sticky top or bottom bars |
| `--shadow-line-bottom` | bottom divider without a border |
| `--shadow-line-left` |  |
| `--shadow-line-right` |  |

## font

| token | use |
|---|---|
| `--font-sans` | the UI font family (`font-family: var(--font-sans), sans-serif`) |
| `--font-display` | dashboard numbers, hero titles (40px) |
| `--font-h1` | page title (32px) |
| `--font-h2` | section title (24px) |
| `--font-h3` | sub-section title (18px) |
| `--font-title-lg` | dialog title (20px) |
| `--font-title` | card title (16px) |
| `--font-body-lg` | roomy body text (16px) |
| `--font-body` | default UI text, tables, inputs (14px) |
| `--font-label` | form labels, emphasized body (14px) |
| `--font-button` | buttons, tabs (14px, tight line) |
| `--font-caption` | helper text, badges (12px) |
| `--font-caption-strong` | badge labels (12px) |
| `--font-link` | inline links (14px) |
| `--font-paragraph` | long reading text (16px, looped Thai) |

## radius

| token | use |
|---|---|
| `--radius-sm` | checkboxes, small tags |
| `--radius-md` | buttons, inputs |
| `--radius-lg` | cards |
| `--radius-xl` | dialogs, large panels |
| `--radius-full` | pills, avatars |

## space

| token | use |
|---|---|
| `--space-0-5` |  |
| `--space-1` |  |
| `--space-1-5` |  |
| `--space-2` |  |
| `--space-2-5` |  |
| `--space-3` |  |
| `--space-4` |  |
| `--space-5` |  |
| `--space-6` |  |
| `--space-7` |  |
| `--space-8` |  |
| `--space-10` |  |
| `--space-12` |  |
| `--space-16` |  |
| `--space-page-x` | left and right padding of the page content area |
| `--space-page-y` | top and bottom padding of the page content area |
| `--space-section` | gap between cards / page sections |
| `--space-card` | padding inside a card or dialog |
| `--space-card-sm` | padding inside a compact card, popover, toast |
| `--space-form-gap` | gap between form fields (and grid columns of a form) |
| `--space-label` | gap between a label and its field, a field and its hint |
| `--space-stack` | gap between stacked small items (list rows, chips) |
| `--space-inline` | gap between an icon and its text, between buttons in a group |
| `--space-control-x` | left and right padding inside buttons |
| `--space-input-x` | left and right padding inside inputs |
| `--space-cell-x` | left and right padding of table cells |
| `--space-cell-y` | top and bottom padding of table cells |

## size

| token | use |
|---|---|
| `--control-sm` | compact button / input height (tables, toolbars) |
| `--control-md` | default button / input height |
| `--control-lg` | large button |
| `--icon-sm` | icons in buttons, inputs, table cells |
| `--icon-md` | standalone icons, menu icons |
| `--icon-lg` | page header icons |

## layout

| token | use |
|---|---|
| `--layout-topbar` | height of the top bar |
| `--layout-sidebar` | width of the side menu, open |
| `--layout-sidebar-collapsed` | width of the side menu, collapsed to icons |
| `--layout-content-max` | max width of the page content (`none` = fill the space) |
| `--layout-site-max` | max width of the centered content of a site page (`.ds-shell-site`, no side menu) |
| `--layout-form-max` | max width of a single-column form page |
| `--layout-dialog-sm` | confirm dialogs |
| `--layout-dialog-md` | form dialogs |
| `--layout-dialog-lg` | large dialogs, wizards |
| `--layout-gutter` | gap between columns of a page grid |
| `--layout-columns` | columns of the page grid |
| `--breakpoint-md` | tablet: 2-column forms start here |
| `--breakpoint-lg` | small laptop: page grid gets its full columns |
| `--breakpoint-xl` | laptop |
| `--breakpoint-sidebar` | below this the side menu becomes a drawer over the page |

## layer

| token | use |
|---|---|
| `--z-sticky` | sticky table headers, bars |
| `--z-dropdown` | menus, select lists |
| `--z-drawer` | side drawer (above dropdowns, below dialogs) |
| `--z-modal` | dialogs |
| `--z-busy` | "working…" overlay (above dialogs, below toasts) |
| `--z-toast` | notifications |
| `--z-tooltip` | tooltips |
