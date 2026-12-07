# Typography

## families

`family` keys below are referenced by the styles table.

| family | name |
|---|---|
| ibm-plex-sans-thai | "IBM Plex Sans Thai" |
| ibm-plex-sans-thai-looped | "IBM Plex Sans Thai Looped" |

## weights

| weight | value |
|---|---|
| bold | 700 |
| semi-bold | 600 |
| medium | 500 |
| regular | 400 |
| light | 300 |
| extra-light | 200 |
| thin | 100 |

## styles

Each row becomes `--text-<style>-size / -line-height / -weight / -font-family`.

| style | size | line-height | weight | family |
|---|---|---|---|---|
| display-d3-semi-bold | 40px | 48px | 600 | ibm-plex-sans-thai |
| display-d4-semi-bold | 32px | 40px | 600 | ibm-plex-sans-thai |
| display-d5-semi-bold | 24px | 32px | 600 | ibm-plex-sans-thai |
| display-d6-semi-bold | 18px | 26px | 600 | ibm-plex-sans-thai |
| display-d7-semi-bold | 14px | 18px | 600 | ibm-plex-sans-thai |
| display-d7-regular | 14px | 18px | 400 | ibm-plex-sans-thai |
| header-h2-bold | 32px | 48px | 700 | ibm-plex-sans-thai |
| header-h4-bold | 24px | 36px | 700 | ibm-plex-sans-thai |
| header-h6-bold | 18px | 26px | 600 | ibm-plex-sans-thai |
| title-t2-semi-bold | 22px | 32px | 600 | ibm-plex-sans-thai |
| title-t3-semi-bold | 20px | 30px | 600 | ibm-plex-sans-thai |
| title-t4-semi-bold | 18px | 28px | 600 | ibm-plex-sans-thai |
| title-t5-semi-bold | 16px | 24px | 600 | ibm-plex-sans-thai |
| body-b3-regular | 18px | 28px | 400 | ibm-plex-sans-thai |
| body-highlight-bh3-semi-bold | 18px | 28px | 600 | ibm-plex-sans-thai |
| body-b4-regular | 16px | 24px | 400 | ibm-plex-sans-thai |
| body-highlight-bh4-semi-bold | 16px | 24px | 600 | ibm-plex-sans-thai |
| body-b5-regular | 14px | 22px | 400 | ibm-plex-sans-thai |
| body-highlight-bh5-semi-bold | 14px | 22px | 600 | ibm-plex-sans-thai |
| body-b6-regular | 12px | 18px | 400 | ibm-plex-sans-thai |
| body-highlight-bh6-semi-bold | 12px | 18px | 600 | ibm-plex-sans-thai |
| link-underline-lu3-regular | 18px | 28px | 400 | ibm-plex-sans-thai |
| link-l3-regular | 18px | 28px | 400 | ibm-plex-sans-thai |
| link-underline-lu4-regular | 16px | 24px | 400 | ibm-plex-sans-thai |
| link-l4-regular | 16px | 24px | 400 | ibm-plex-sans-thai |
| link-underline-lu5-regular | 14px | 22px | 400 | ibm-plex-sans-thai |
| link-l5-regular | 14px | 22px | 400 | ibm-plex-sans-thai |
| paragraph-p3-regular | 18px | 32px | 400 | ibm-plex-sans-thai-looped |
| paragraph-highlight-ph3-semi-bold | 18px | 32px | 600 | ibm-plex-sans-thai-looped |
| paragraph-p4-regular | 16px | 28px | 400 | ibm-plex-sans-thai-looped |
| paragraph-highlight-ph4-semi-bold | 16px | 28px | 600 | ibm-plex-sans-thai-looped |
| paragraph-p5-regular | 14px | 26px | 400 | ibm-plex-sans-thai-looped |
| paragraph-highlight-ph5-semi-bold | 14px | 26px | 600 | ibm-plex-sans-thai-looped |

## webfonts

Stylesheets that load the fonts above; each becomes an `@import` at the top of theme.css.
Remove the table to use fonts installed on the computer, or point it at your own hosted files.

| url |
|---|
| https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@100;200;300;400;500;600;700&family=IBM+Plex+Sans+Thai+Looped:wght@100;200;300;400;500;600;700&display=swap |
