# Gire brand kit

![Boards made from the kit: website hero, Instagram post and story, business card, YouTube thumbnail](preview.png)

This is Gire's own design system, kept the way Gire keeps yours: one `tokens.json` in a GitHub repository, read and written by Figma, InDesign, Illustrator, Photoshop, Penpot (beta) and code. It is the real brand kit of [gire.io](https://gire.io) and the sample kit we show people.

The look: a black and white base, big confident type in Instrument Sans, solid lime fields and the cut lime slice. The brand book is [brand.md](brand.md).

## Open it with Gire

1. Make your own copy: press **Use this template** at the top of this page, or [start here](https://github.com/gire-io/gire-kit/generate). It can be private.
2. Open the Gire panel in Figma, InDesign, Illustrator or Photoshop (or the Penpot plugin). In the kit box, connect GitHub, let Gire open your copy and choose it.
3. The colours, text styles and components arrive in the open file; the boards are in the Boards list.

This repository itself cannot be linked: Gire signs in only to repositories you choose on your own account. Syncing a kit needs a Pro, trial or beta key.

Change a colour in any app and the others follow at their next check. The kit is format 3, described in Gire's public kit format (`/en/format` on gire.io).

## What is inside, and which Gire feature it shows

| Part | What | Gire feature |
| --- | --- | --- |
| `tokens.json` → colours | 16 base colours (Lime, Lime pulp, Lime pith, Ink, Paper, neutrals, the site's yellow, states) and 23 roles as aliases | Kit sync of colours: Figma variables with Light and Dark modes, InDesign and Illustrator swatches, Photoshop swatches, Penpot tokens |
| `tokens.json` → print | CMYK for the brand colours on a coated profile, rich black for Ink | Print values and the CMYK profile of the kit |
| `tokens.json` → text styles | 17 paragraph styles (Display to Code) and 4 character styles | Text styles → InDesign and Illustrator paragraph and character styles, with tabular figures, caps and keep-with-next |
| `tokens.json` → components | 26 component sets, 106 variants: Button, Text link, Badge, Tag, Input, Select, Checkbox, Switch, Card, Kit row, Status dot, Colour chip, Tabs, Nav bar, Footer, Banner, Step, Code block, App tile, Table row, Toast, Tooltip, Citrus slice, Logo lock-up and their parts | Components → Figma auto layout, InDesign object styles with Flex and its library, Illustrator symbols, Photoshop smart objects |
| `tokens.json` → drawings | The citrus slice, the logo and the icons as real outlines inside components | Drawn shapes kept as outlines in the InDesign library and Illustrator symbols |
| `tokens.json` → table style | The plan comparison table | InDesign table and cell styles |
| `tokens.json` → brand rules | The colours, fonts and styles above are what the brand check allows | "Check the brand" in every panel |
| `tokens.css`, `tokens.tailwind.css`, `react/` | Written by Gire's own writers from the kit | For developers: CSS variables, Tailwind theme, React components |
| `boards/gire-brand/` | 11 boards: website hero, feature and pricing sections, Instagram post and story, business card front and back, A4 poster, title and content slides, YouTube thumbnail | Boards: Figma frames that open, editable, in InDesign, Illustrator and Photoshop, with margins and columns |
| `logos/` | The logo, symbol and wordmark in Ink and Paper (SVG) | Used by the Logo lock-up component |
| `icons/` | 7 icons, 24 px grid, 2 px stroke | Only the icons the components use |
| `fonts/` | Instrument Sans, variable, upright and italic | See [FONTS.md](FONTS.md) |

## Using these files

Free to try with Gire. The Gire name and logo stay ours; the font has its own open licence. Details: [LICENSE.md](LICENSE.md).

## Kept in step everywhere

A change to this repository, made in an app or by hand, reaches every place that shows the brand. `tools/everywhere.sh` runs every 10 minutes on our Mac and does nothing until the kit changes:

| Place | What it gets |
| --- | --- |
| This repository | CSS, Tailwind, React, boards and brand book rebuilt from the values |
| gire.io and the panels | The logo files and the brand colours; the site goes online at once, the panels with the next release |
| [gire-io/Gire](https://github.com/gire-io/Gire) | The logo files and the brand colours of its pictures |
| Claude Design | A new version is written and a notice asks for a Claude session to send it |

It stops with a notice, and changes nothing, when a check fails or when a component or a board was edited in an app: those are drawn in `tools/`, and a rebuild would undo the edit. The film and the guide's screenshots are redrawn by hand.

## Rebuilding

Everything above except `logos/` and `fonts/` is generated from the colours and text styles in `tokens.json`, `tools/source.mjs` (roles, components, first values) and `tools/boards.mjs` (boards). `tools/build.mjs` writes the kit, lays out and renders the boards in a headless Chromium, and can also write the same system in the Claude Design format; `tools/check.mjs` validates the result. Both need a checkout of the Gire source (for its CSS, Tailwind and React writers and the kit schemas) and `playwright-core`; the paths are given as environment variables, listed at the top of each script.
