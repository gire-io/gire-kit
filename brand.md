# Gire brand book

Gire keeps one design system (colours, text styles, components, boards) in step between Figma, InDesign, Illustrator, Photoshop, Penpot and code, stored as plain files in your own GitHub repository; this is its own brand, built and shipped the same way.

The look in one line: a black and white base, big confident type, solid lime fields and the cut lime slice. Flat colour only: no gradients, no shadows, no one-sided accent borders, no emoji.

## Voice

Gire talks like a designer explaining their tools to another designer: short sentences, plain words, the app names people already use. It promises what the product does today and nothing more.

- **Say what happens, in the apps' own words.** "Text styles → Paragraph styles", "Components → Smart objects". The arrow is part of the voice.
- **Two-beat headlines.** A bold statement, then a quieter second half: "Your design, *in sync.*" The second half is set in the muted colour (the Quiet character style).
- **Short and concrete.** "Pro free for 7 days, no card." Numbers as figures, prices with the euro sign in front.
- **No hype.** No "revolutionary", no "seamless", no superlatives the site does not prove. No exclamation marks.
- **English spelling of the site:** colour, licence, centre.

| Write | Not |
| --- | --- |
| Your design, in sync. | Revolutionize your design workflow! |
| One design system, in your own GitHub. | A powerful cloud-based design platform. |
| Start in the app you already use. | Seamlessly integrate all your tools. |
| Change it once. Every file, in sync. | Never worry about consistency again! |

Lines in use (from gire.io): "Your design, in sync." · "One design system, in your own GitHub. Start in Figma, InDesign or Illustrator: the rest follows, Photoshop, Penpot and CSS included." · "Start in the app you already use." · "Other plugins do one piece. Gire does the whole round." Penpot is in beta: say so where it matters.

## Colour

Lime is the only brand colour. Everything else is Ink, Paper and greys. Lime is used as a **field** (a whole background, a big block, a button), never as thin decoration. Text on lime is always Ink: white on lime fails contrast (1.9:1).

| Colour | Hex | CMYK (coated) | On it | Use |
| --- | --- | --- | --- | --- |
| **Brand/Lime** | `#8ccf2c` | 50 0 100 0 | Ink 9.9:1 | The brand colour. Big solid fields, the accent, the slice rind. Text on it is always Ink. |
| **Brand/Lime pulp** | `#bce385` | 28 0 60 0 | Ink 13.0:1 | The slice pulp; a lighter lime field. Text on it is Ink. |
| **Brand/Lime pith** | `#eff8e1` | 7 0 14 0 | Ink 17.2:1 | The slice pith; the softest lime, for banners and highlighted rows. |
| **Brand/Ink** | `#14110d` | 50 55 60 100 | Paper 18.8:1 | Text, lines and dark grounds. A warm black, printed as a rich black. |
| **Brand/Paper** | `#ffffff` | 0 0 0 0 | Ink 18.8:1 | The page. White, unprinted paper. |
| **Neutral/100** | `#f5f5f5` | – | Ink 17.3:1 | Soft surface (site). |
| **Neutral/200** | `#e6e6e6` | – | Ink 15.1:1 | Hairlines and quiet borders (site). |
| **Neutral/400** | `#a3a3a3` | – | Ink 7.5:1 | Muted text on dark grounds (site). |
| **Neutral/600** | `#5c5c5c` | – | Paper 6.7:1 | Muted text on light grounds (site). |
| **Neutral/800** | `#2a2a2a` | – | Paper 14.4:1 | Lines on dark grounds (site). |
| **Neutral/900** | `#222222` | – | Paper 15.9:1 | Pressed and hover state of dark buttons (site). |
| **Neutral/950** | `#151515` | – | Paper 18.3:1 | Soft surface on dark grounds (site). |
| **Badge/Yellow** | `#ffd84d` | 0 14 78 0 | Ink 13.6:1 | The badge yellow of gire.io. Small doses only: badges, warnings. |
| **State/Error** | `#ff5a5f` | – | Ink 6.2:1 | Error fills and dots. Text on it is Ink. |
| **State/Info** | `#8fb8ff` | – | Ink 9.4:1 | Information fills and dots. Text on it is Ink. |
| **State/Error deep** | `#c4232b` | – | Paper 5.8:1 | Error text on light grounds. |

Print values are for coated paper (FOGRA39); Ink prints as a rich black. There are no ink-book (Pantone) references: ask the printer to match the hex and CMYK above.

### Roles (light and dark)

Build interfaces with the roles, not the base colours: each role switches in dark mode.

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| **Text** | Brand/Ink `#14110d` | Brand/Paper `#ffffff` | Body text and headings. |
| **Text muted** | Neutral/600 `#5c5c5c` | Neutral/400 `#a3a3a3` | Secondary text, the grey half of a headline. |
| **Text inverse** | Brand/Paper `#ffffff` | Brand/Ink `#14110d` | Text on Surface inverse. |
| **Text inverse muted** | Neutral/400 `#a3a3a3` | Neutral/600 `#5c5c5c` | Secondary text on Surface inverse. |
| **Accent inverse** | Brand/Lime `#8ccf2c` | Brand/Ink `#14110d` | Checks and marks on Surface inverse: lime on Ink, Ink on Paper. |
| **Surface** | Brand/Paper `#ffffff` | Brand/Ink `#14110d` | The page. |
| **Surface soft** | Neutral/100 `#f5f5f5` | Neutral/950 `#151515` | Quiet panels, table heads, hover. |
| **Surface inverse** | Brand/Ink `#14110d` | Brand/Paper `#ffffff` | Primary buttons, the Pro card, toasts. |
| **Surface inverse hover** | Neutral/900 `#222222` | Neutral/200 `#e6e6e6` | Hover on Surface inverse. |
| **Line** | Neutral/200 `#e6e6e6` | Neutral/800 `#2a2a2a` | Hairlines. |
| **Line strong** | Brand/Ink `#14110d` | Brand/Paper `#ffffff` | The 1.5 px outline of cards, buttons and fields. |
| **Accent** | Brand/Lime `#8ccf2c` | Brand/Lime `#8ccf2c` | Lime in both modes. |
| **Accent soft** | Brand/Lime pith `#eff8e1` | Brand/Lime pulp `#bce385` | Lime highlight behind Ink text. |
| **On accent** | Brand/Ink `#14110d` | Brand/Ink `#14110d` | Text and icons on lime and on every state fill. |
| **Focus** | Brand/Ink `#14110d` | Brand/Lime `#8ccf2c` | Focus ring. |
| **Code surface** | Brand/Ink `#14110d` | Neutral/900 `#222222` | Code blocks, in both modes a dark panel. |
| **Code text** | Brand/Paper `#ffffff` | Brand/Paper `#ffffff` | Code. |
| **Code muted** | Neutral/400 `#a3a3a3` | Neutral/400 `#a3a3a3` | Code comments and file names. |
| **Success** | Brand/Lime `#8ccf2c` | Brand/Lime `#8ccf2c` | In sync, done. |
| **Warning** | Badge/Yellow `#ffd84d` | Badge/Yellow `#ffd84d` | Changed, waiting. |
| **Error** | State/Error `#ff5a5f` | State/Error `#ff5a5f` | Error fills and dots. |
| **Info** | State/Info `#8fb8ff` | State/Info `#8fb8ff` | Information. |
| **Error text** | State/Error deep `#c4232b` | State/Error `#ff5a5f` | Error messages as text, 4.5:1 on Surface. |

Text contrast, both modes (all at least 4.5:1):

| Text on | Light | Dark |
| --- | --- | --- |
| Text on Surface | 18.8:1 | 18.8:1 |
| Text muted on Surface | 6.7:1 | 7.5:1 |
| Text muted on Surface soft | 6.1:1 | 7.2:1 |
| On accent on Accent | 9.9:1 | 9.9:1 |
| Text inverse on Surface inverse | 18.8:1 | 18.8:1 |
| Text inverse muted on Surface inverse | 7.5:1 | 6.7:1 |
| Error text on Surface | 5.8:1 | 6.2:1 |
| Code text on Code surface | 18.8:1 | 15.9:1 |

States: Success is lime, Warning the badge yellow, Error red, Info blue. Each always comes with a word (Status dot): never colour alone.

## Type

One family for everything: **Instrument Sans** (Rodrigo Fuenzalida, SIL Open Font License 1.1), weights 400 to 700, variable. No monospace: code uses the Code style, Instrument Sans with tabular figures. Headlines are bold and tight (negative tracking), body text is regular and open.

| Style | Size / line | Weight | Tracking | Use |
| --- | --- | --- | --- | --- |
| **Display** | 128/120 px | 700 | -0.045 em | Posters, thumbnails, title slides. One or two words. |
| **Title 1** | 92/90 px | 700 | -0.045 em | The hero headline of gire.io. |
| **Title 2** | 56/58 px | 700 | -0.035 em | Section headlines. |
| **Heading 1** | 40/44 px | 700 | -0.03 em | Card titles on slides, big subheads. |
| **Heading 2** | 28/32 px | 600 | -0.02 em | Subheads. |
| **Heading 3** | 21/26 px | 600 | -0.01 em | Card and tile titles. |
| **Lead** | 21/30 px | 400 | 0 | The paragraph under a headline. |
| **Body** | 17/26 px | 400 | 0 | Running text. |
| **Small** | 15/22 px | 400 | 0 | Card text, helper text, lists. |
| **Label** | 14/18 px | 600 | 0 | Field labels, table cells, tabs. |
| **Caption** | 13/18 px | 400 | 0 | Notes, hex values, footers. |
| **Overline** | 13/16 px | 600 | 0.08 em, caps | Kickers and tags above a headline. |
| **Badge** | 12/14 px | 700 | 0.06 em, caps | Badges. |
| **Button** | 16/20 px | 600 | 0 | Buttons and links. |
| **Button small** | 14/18 px | 600 | 0 | Small buttons, nav links. |
| **Figure** | 56/56 px | 700 | -0.035 em | Prices and big numbers, tabular figures. |
| **Code** | 14/22 px | 500 | 0 | Code and file names, tabular figures (no mono face: one family for everything). |

Character styles, applied over a paragraph style:

- **Quiet**: The grey second half of a headline: "Your design, in sync."
- **Strong**: A few words in a paragraph.
- **Link**: Links inside running text.
- **Was**: The old price.

Set headlines in two lines when they have two beats; break at the comma. Keep body lines under about 70 characters.

## Logo

The logo is the symbol plus the wordmark; the symbol alone is for small and square spaces (app icons, avatars, favicons). Use the files as they are: never redraw, stretch, outline or recolour them beyond the three pairs below.

| Ground | Logo | |
| --- | --- | --- |
| Paper | Ink | default |
| Lime | Ink | brand fields, the slice |
| Ink | Paper | dark grounds |

- **Clear space:** a quarter of the logo's height on every side (the Logo lock-up component draws it).
- **Minimum size:** logo 16 px (5 mm) high, symbol 16 px (5 mm), wordmark 12 px (4 mm).
- **Never** lime on Paper, never on a photo without a solid field behind it, never with an effect.

## The citrus slice

Gire turns your design apps round one kit like the segments of a cut lime round its centre. The slice is the one graphic motif: a pith disc, nine pulp segments, five Ink seeds. On a lime field the field is the rind (Field tone); on Paper it gets its own lime rind (Lime tone); Ink is the one-colour version for stamps and print in one ink.

- Use it **big and cropped**: off the edge of a board, a third to two thirds of it visible.
- One slice per layout, maybe a small second one. Never a pattern of slices, never rotated text around it.
- Never another fruit or a second fruit colour: lime only.
- It is drawn from the same geometry everywhere (the Citrus slice component), never redrawn by hand.

## Layout

- **Black and white base, one lime field.** A page is Paper with Ink text; one big lime area carries the energy (a half, a band, a card, a button).
- **Big type, generous space.** Headlines are the image. Margins of 80 px on screen boards, 120 px on slides.
- **Rounded, not soft.** Pills for buttons, tags and tabs; 18 px corners for cards; 12 px for fields; 1.5 px Ink outlines instead of shadows.
- **A grid of 12 columns** with 24 px gutters on web and slides; 4 columns on social formats.

Spacing steps: 4 px · 8 px · 12 px · 16 px · 24 px · 32 px · 56 px · 80 px · 120 px.

Corner radii: 4 px (badges) · 8 px (swatches, small tiles) · 12 px (fields, kit rows, toasts) · 18 px (cards, app tiles) · pill (buttons, tags, tabs, switches).

## Iconography

Seven icons, only the ones the components use: arrow right, download, check, chevron down, close, sync, copy. One 24 px grid, one 2 px stroke, round ends, mitred corners, no fills. They take the text colour they sit next to. Do not add icons from other sets; draw new ones on the same grid and stroke.

## Do and don't

| Do | Don't |
| --- | --- |
| Ink text on a solid lime field | White or grey text on lime |
| One lime field per layout, big | Lime hairlines, lime text on Paper |
| A bold first beat, a muted second beat | Three colours in one headline |
| The slice big and cropped at an edge | Small slices scattered as decoration |
| 1.5 px Ink outlines and flat fills | Shadows, gradients, glows, coloured side bars |
| The app names people know, with arrows | Invented feature names, hype, emoji |
| Claims gire.io makes today | Promises of what might come |

## Examples

Finished layouts made only of these parts: website hero, feature and pricing sections, Instagram post and story, business card front and back, an A4 poster, title and content slides, a YouTube thumbnail. They are in `boards/`.
