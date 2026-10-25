# Trial-kit service: HTML demo

A static, no-build demo of the landing page, catalog and trial-kit checkout. Open `index.html` in a browser; no server needed.

## Pages

| File | What it is |
|---|---|
| `index.html` | Landing page: recommendation slip, "same list, two outcomes," how it works, research, pricing, cleaning, FAQ, early access |
| `catalog.html` | Spec-first catalog: search (`/` to focus), filters, expandable rows, add to kit, kit drawer. Deep links: `catalog.html#RG-102`, `#RG-102-R` (refurb), `#cat-bathing`, `?q=tremor` |
| `kit.html` | Kit review, mock checkout (no patient data), confirmation |

## Where to change things

| To change | Edit |
|---|---|
| **Service name** | `assets/config.js` → `name`. Pages read it at runtime; no other file contains it. |
| Max items, rental period, rent credit, the "~$40 a kit" headline | `assets/config.js` → `kit` |
| Each item's monthly rent (kit price = sum of its items) | `assets/products.js` → 6th value in each row |
| Suzie's story (which items, what was bought/kept) | `assets/config.js` → `story` (SKUs; prices come from the catalog) |
| Search condition mappings ("parkinson's" → tremor) | `assets/config.js` → `conditionSynonyms` |
| Sources / citations | `assets/config.js` → `sources` |
| Products, prices, specs, families, columns | `assets/products.js` |
| Family icons | `assets/icons.js` |
| Colors and type | `assets/styles.css` → `:root` tokens |

## Placeholders

Unconfirmed content is marked `data-ph="PLACEHOLDER"` or `data-ph="VERIFY"` in the HTML. Click **Highlight placeholders** in the footer to outline all of it (orange = undecided, purple = verify before publishing).

## Notes

- Kit state is kept in `localStorage` under `trialKit.v1`.
- The brief's refurb color `#B87A00` is only 3.5:1 on the page background, so it's used for badge dots only. Refurb text uses `#8A5A00` (5.7:1).
- Respects `prefers-reduced-motion`: the playout renders its final state as a static comparison.
