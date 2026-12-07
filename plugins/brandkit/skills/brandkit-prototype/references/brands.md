# Making a brand

A brand is one short markdown file, `brand.md`. `scripts/new_brand.py` turns it into
`brandkit/<name>/theme.css, ds.css, ds.js` (the same component kit, in the new colors).

## What to ask the user

- The main brand color (required). A second accent color if they have one.
- Fonts, only if they care: the default is IBM Plex Sans Thai (covers Thai and English).
- Nothing else is needed: status colors (success, error, warning, info) can stay at the defaults
  below, which are tested for readability.

If they give a logo or a web page instead of colors, pick the main color from it and say which hex
you used.

## brand.md

```markdown
# Brand: acme

## roles

| role | color | style |
|---|---|---|
| primary | #6D28D9 | vivid |
| secondary | #EA580C | vivid |
| success | #16A34A | soft |
| error | #DC2626 | soft |
| info | #2563EB | soft |
| warning | #EAB308 | soft |
| new | #7C3AED | soft |
| success-spare | #00B2AA | soft |
| error-spare | #E5347C | soft |
| warning-spare | #F79009 | soft |
| new-spare | #BF5AF2 | soft |

## grays

| step | color |
|---|---|
| white | #FFFFFF |
| 25 | #F9FAFB |
| 50 | #F2F4F7 |
| 100 | #E9ECF1 |
| 200 | #E4E7EC |
| 300 | #A6B0BF |
| 400 | #98A2B3 |
| 500 | #8A95A8 |
| 600 | #667085 |
| 700 | #344054 |
| 800 | #1D2939 |
| 900 | #101828 |
```

- All 11 roles and all 12 gray steps are required. Copy the defaults above and change `primary`
  (and `secondary`). No secondary color? Use a darker or complementary tone of the primary, or
  keep the orange.
- `style`: `vivid` for brand colors (colorful light backgrounds, brighter hover), `soft` for
  status colors (near-white light backgrounds).
- The `-spare` roles and `new` feed the chart palette (8 series colors) together with primary,
  secondary and info, so keep them distinct hues.
- A warm brand may want warmer grays (slightly brown/stone instead of blue-gray); keep the same
  lightness steps.

Optional sections (rarely needed):

```markdown
## options

| option | value |
|---|---|
| badge text contrast | 4.5 |      # darken badge text until it reaches this ratio; "off" to keep it

## overrides

| token | value |
|---|---|
| creation-primary-hover-base | #5B21B6 |   # pin one calculated shade by hand
```

## Fonts and shadows

`new_brand.py` uses the bundled defaults (IBM Plex Sans Thai from Google Fonts, the standard
shadows). To change them pass `--typography typography.md` and/or `--shadows shadows.md`, copied
from `generator/brands/reference/` in this skill and edited. The type scale's sizes should stay;
change the family names and the `## webfonts` URL.

## How the shades are calculated

Each role color gets hover, pressed, selected, a light container, text-on-container and text-on
colors. They are moved in OKLCH (perceptual lightness and chroma) by fixed rules, so every brand
gets the same visual steps. The dark theme is calculated from the same colors. The script then
checks text/background pairs (WCAG 4.5:1 for text, 3:1 for large text and borders) and prints a
warning for each pair that fails. A very light primary (yellow, light green) usually fails "text on
primary"; suggest a deeper shade, or accept it knowingly. A warning about
`--color-border-strong` comes from the default gray scale and shows for every brand; it only
matters if borders must carry meaning on their own.

## Semantic overrides

If one calculated choice reads badly (for example a light teal link on white), a brand can remap a
semantic token with `--semantic semantic.md`:

```markdown
## color

| token | light | dark | use |
|---|---|---|---|
| color-link | creation-primary-default-base | dark(primary hover) | links |
```

Only rows that already exist in the semantic layer can be changed. Token names are in
`references/tokens.md`.
