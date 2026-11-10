# Trial-kit service: HTML demo

A static, no-build demo of the landing page, catalog and trial-kit checkout. Open `index.html` in a browser; no server needed.

## Pages

**Consumer site** (older adults and families; the front door)

| File | What it is |
|---|---|
| `index.html` | Consumer landing: example kit, how it works in 3 steps, cost example, popular items, FAQ, phone number. Top strip links to the OT site ("Are you an occupational therapist?") |
| `shop.html` | 10 common items as picture cards, filter by room, add to kit, sticky running total. Deep link: `shop.html#item-TL-101` |
| `my-kit.html` | Kit with pictures and monthly total, delivery form (no health info), confirmation |

**OT site**

| File | What it is |
|---|---|
| `ot.html` | OT landing page: recommendation slip, "same list, two outcomes," how it works, research, pricing, cleaning, FAQ, early access |
| `catalog.html` | Spec-first catalog: search (`/` to focus), filters, expandable rows, add to kit, kit drawer. Deep links: `catalog.html#RG-102`, `#RG-102-R` (refurb), `#cat-bathing`, `?q=tremor` |
| `kit.html` | Kit review, mock checkout (no patient data), confirmation |

Both sites share one kit (same browser storage), one product list and one config.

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
| Which 10 items the consumer shop shows, their plain-language copy, rooms | `assets/shop-data.js` |
| Consumer product pictures | `assets/pictures.js` (illustrations), or add `photo:` to an item in `shop-data.js` |
| Phone number and hours (consumer site) | `assets/config.js` → `phone`, `phoneHours` |
| Family icons | `assets/icons.js` |
| Colors and type | `assets/styles.css` → `:root` tokens; consumer sizing in `assets/consumer.css` |

## Placeholders

Unconfirmed content is marked `data-ph="PLACEHOLDER"` or `data-ph="VERIFY"` in the HTML. Click **Highlight placeholders** in the footer to outline all of it (orange = undecided, purple = verify before publishing).

## Notes

- Kit state is kept in `localStorage` under `trialKit.v1`.
- The brief's refurb color `#B87A00` is only 3.5:1 on the page background, so it's used for badge dots only. Refurb text uses `#8A5A00` (5.7:1).
- Respects `prefers-reduced-motion`: the playout renders its final state as a static comparison.
