# Trial-kit service: HTML demo

A static, no-build demo of the service, following the v2 business model: **OTs are the only customers.** An OT orders a trial kit for a patient, the patient (or family) pays one monthly plan fee through a link the OT passes on, and they buy only what they keep. Open `index.html` in a browser; no server needed.

## Pages

**Patient and family pages** (explain the service; no ordering)

| File | What it is |
|---|---|
| `index.html` | Plain-language landing: example kit, how it works in 4 steps, the three monthly plans, cost example, sample equipment, FAQ, and an "Ask your OT" band (email or print the page). Top strip links to the OT site ("Are you an occupational therapist?") |
| `equipment.html` | 10 common items as picture cards, with the plan each is in and the price to keep it. Filter by room. Deep link: `equipment.html#item-BS-103` |

**OT site** (ordering)

| File | What it is |
|---|---|
| `ot.html` | OT landing page: recommendation slip, "same list, two outcomes," the 6-step flow with roles, research, tier pricing, cleaning and inspection, FAQ, early access |
| `catalog.html` | Spec-first catalog: search (`/` to focus), filter by patient's plan, expandable rows, add to kit, kit drawer. Deep links: `catalog.html#RG-102`, `#cat-bathing`, `?q=tremor` |
| `kit.html` | Kit review, plan picker, order form (reference code, deliver to OT or home, payment-link note), confirmation |
| `orders.html` | Order history by reference code, and the end-of-trial "keep or return" report |

## How pricing works

- Each item's **tier** comes from its retail price (`SITE.tiers` in `config.js`): Low under $20, Medium up to $50, Expensive up to $120.
- A kit's **plan** is the tier of its most expensive rental item. The OT can pick a higher plan, never a lower one.
- Class C items (mouth contact) are **sold new, never rented**. They're added to the order as purchases and don't affect the plan.
- The fee is a service fee. It isn't credited toward items kept (`kit.feeCreditedToPurchases`).

## Where to change things

| To change | Edit |
|---|---|
| **Service name** | `assets/config.js` → `name`. Pages read it at runtime; no other file contains it. |
| Plan names, fees, price limits, examples | `assets/config.js` → `tiers` |
| Max items out at once, delivery default, lead time | `assets/config.js` → `kit` |
| Suzie's story (which items, what was bought/kept) | `assets/config.js` → `story` (SKUs; prices come from the catalog) |
| Search condition mappings ("parkinson's" → tremor) | `assets/config.js` → `conditionSynonyms` |
| Sources / citations | `assets/config.js` → `sources` |
| Products, retail prices, specs, families, columns | `assets/products.js` |
| Which 10 items the patient pages show, their plain-language copy, rooms | `assets/shop-data.js` |
| Patient-page pictures | `assets/pictures.js` (illustrations), or add `photo:` to an item in `shop-data.js` |
| Order storage (swap for a real API) | `assets/orders-store.js` |
| Family icons | `assets/icons.js` |
| Colors and type | `assets/styles.css` → `:root` tokens; patient-page sizing in `assets/consumer.css` |

## Placeholders

Unconfirmed content is marked `data-ph="PLACEHOLDER"` or `data-ph="VERIFY"` in the HTML. Click **Highlight placeholders** in the footer to outline all of it (orange = undecided, purple = verify before publishing).

## Notes

- Kit state is kept in `localStorage` under `trialKit.v2` (plus `.tier` and `.orders`). Orders are demo-only and live in the browser.
- No patient names or health details are collected anywhere. Orders use the OT's own reference code.
- Respects `prefers-reduced-motion`: the playout renders its final state as a static comparison.
