# Luluat Bahriy Seafood Restaurant

Luluat Bahriy is an independent seafood restaurant in the Old Market of Ras Al Khaimah, beside the fish market. The Arabic name is مطعم لؤلؤة بحري.

## Mood

Sunlit limestone, carved doors and palm shadows frame the view of the table. The name means “sea pearl”. Use the shell, the nets and the muted brass rims of the dishes to carry that idea through the site. Keep the centre of each opening photograph bright, with a narrow fade behind the header and another behind the title.

## Palette

Limestone is the browser theme colour. The favicon pairs limestone with deep sea teal. Keep the dark colours for text and actions and use brass for ornament.

| Token | Hex | Use |
|---|---|---|
| limestone | #F8F3EA | main page background |
| coral stone | #EFE6D7 | alternating section bands, cards |
| pearl haze | #E5E9E5 | calm panels, image mats, footer |
| deep sea teal | #17474A | primary buttons, floating WhatsApp icon, small details (never a full-width dark band) |
| muted brass | #A88A55 | Decorative pearl-string dividers, arch outlines, net-knot ornaments (never text) |
| pearl | #D9D2C3 | Decorative soft accents |
| dhow ink | #1C2524 | headings, body text, links |
| teal depth | #1F5457 | small labels, numerals, captions |
| weathered stone | #575348 | secondary text |

### Contrast
| Text | limestone #F8F3EA | coral stone #EFE6D7 | pearl haze #E5E9E5 |
|---|---:|---:|---:|
| dhow ink #1C2524 | 14.18 | 12.67 | 12.78 |
| teal depth #1F5457 | 7.71 | 6.89 | 6.95 |
| weathered stone #575348 | 6.94 | 6.20 | 6.26 |

- limestone #F8F3EA on deep sea teal #17474A measures 9.33:1
- pale pearl #E4DCC8 on deep sea teal #17474A measures 7.55:1

The lowest text contrast is 6.20:1. Decorative colours are never used for text.

## Typography

Kurale Regular sets the name, headings, step numbers and the footer wordmark. Its flared strokes recall the edge of a carved fan, and the curled y finishes the name like a loop in a cord. Inria Sans Regular keeps the reading text open at 18px and lets the shorter labels and captions breathe at 16px and up. Noto Naskh Arabic at 500 carries only مطعم لؤلؤة بحري, set right to left with its contextual forms intact. The [local font files](fonts/) include the three WOFF2 subsets and their notices.

## Layout signature

Follow a pearl from the sea to the Old Market table. A scallop fan holds a single pearl beside the name. A pearl resting between two fine lines marks Menu. On a wide screen the name sits low in the left doorway in two large lines, leaving the grilled fish and clay pot in the light. On a phone it runs across the lower table edge. The directory opens across the screen, with four dish links nested inside an arch and the other destinations in reading order.

The house story pairs a pearl still life with a line on the meaning of the name. The menu sets the dishes in circular portraits like plates, with fine brass rims and short curved lines between changes of subject. Each opens its own illustrated sequence. A pearl bearing a numeral hangs from the foot of each 4:5 photograph. Across a wide page the pictures alternate left and right. On a phone the plate or portrait comes first. Doorway arches frame the street and the last light over the table. A smaller collection of captioned still lifes opens for close inspection. The guest controls the pace, including the notes that slide by hand.

At the end, set the WhatsApp invitation between a view of the evening and the directions to the restaurant. The last band of pearl haze carries the English and Arabic names, three columns that fold on phones, and a wide, fading Kurale signature. Allow a short movement when opening the directory or following a link. Keep the table still and honour reduced motion.

## Implementation

[site.css](site.css) defines the colours, type, spacing and responsive layouts. The [section register](SECTIONS.md) lists the pages and their images. The footer follows [Footer with Big Wordmark by @vilqor](https://21st.dev/@vilqor/components/wordmark-footer).
