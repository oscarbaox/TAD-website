/*
 * Catalog data. All prices are PLACEHOLDERS (roughly typical retail).
 *
 * Row format: [sku, name, specs, buyNew, buyRefurb|null, rentPerMonth, cleaning, install, details]
 * Rent is what the item adds to a kit per month; a kit costs the sum of its items.
 *
 * Structure:
 *   CATALOG.categories — daily-activity groupings, in rail order
 *   CATALOG.families   — product families: icon, description, spec columns
 *   CATALOG.products   — flat list matching the Product type in the brief
 *
 * Cleaning classes:
 *   A — reusable after standard cleaning (hard surfaces, no skin/mouth contact)
 *   B — reusable after high-level disinfection (skin contact, bathing/toileting)
 *   C — buy new only (mouth contact, or can't be credibly sanitized)
 *
 * Install: "none" | "clamp-on" | "tension-mount" | "freestanding"
 */
(function () {
  const categories = [
    { id: "eating",     name: "Eating & drinking",      swatch: "#C4A27A" },
    { id: "dressing",   name: "Dressing",               swatch: "#E2B714" },
    { id: "bathing",    name: "Bathing",                swatch: "#2F6DB3" },
    { id: "toileting",  name: "Toileting",              swatch: "#3B8A4E" },
    { id: "grooming",   name: "Grooming",               swatch: "#C4423A" },
    { id: "reaching",   name: "Reaching & grasping",    swatch: "#7A5BA8" },
    { id: "transfers",  name: "Transfers",              swatch: "#E07B28" },
    { id: "kitchen",    name: "Home & kitchen",         swatch: "#8B969F" },
    { id: "medication", name: "Medication & cognition", swatch: "#D46A9A" },
    { id: "writing",    name: "Writing",                swatch: "#2B3540" },
  ];

  // Spec columns per family. `key` matches product.specs; `num` right-aligns.
  const families = [
    { id: "built-up-handles", category: "eating", name: "Built-up handles", icon: "builtup",
      desc: "Foam tubing and large-diameter utensils for a grip that takes less closing force.",
      cols: [{ key: "type", label: "Type" }, { key: "grip", label: "Grip dia." , num: true }, { key: "length", label: "Length", num: true }],
      goodFor: ["limited grip", "tremor", "joint protection"], synonyms: ["foam tubing", "built up handle", "fat handle", "easy grip"] },
    { id: "weighted-utensils", category: "eating", name: "Weighted utensils", icon: "weighted",
      desc: "Extra handle mass dampens tremor on the way from plate to mouth.",
      cols: [{ key: "type", label: "Type" }, { key: "weight", label: "Weight", num: true }, { key: "grip", label: "Handle dia.", num: true }],
      goodFor: ["tremor", "limited grip"], synonyms: ["heavy spoon", "tremor spoon", "parkinsons utensil"] },
    { id: "plates-cups", category: "eating", name: "Plates & cups", icon: "plate",
      desc: "Rims and scoop walls to push food against, and cups that drink without tipping the head back.",
      cols: [{ key: "type", label: "Type" }, { key: "size", label: "Size / capacity", num: true }, { key: "dishwasher", label: "Dishwasher" }],
      goodFor: ["one-handed", "tremor", "limited neck movement", "swallowing precautions"], synonyms: ["plate guard", "scoop plate", "nosey cup", "sippy", "mug"] },
    { id: "non-slip", category: "eating", name: "Non-slip", icon: "mat",
      desc: "Grippy material that keeps plates, bowls and boards from sliding.",
      cols: [{ key: "type", label: "Type" }, { key: "size", label: "Size", num: true }, { key: "washable", label: "Washable" }],
      goodFor: ["one-handed", "tremor"], synonyms: ["dycem", "grip mat", "anti slip", "placemat"] },

    { id: "sock-aids", category: "dressing", name: "Sock & stocking aids", icon: "sock",
      desc: "Pull socks or compression stockings on without bending to the feet.",
      cols: [{ key: "type", label: "Type" }, { key: "length", label: "Cord / handle", num: true }, { key: "cord", label: "Pull" }, { key: "compression", label: "Compression OK" }],
      goodFor: ["hip precautions", "limited bending", "limited reach"], synonyms: ["sock helper", "stocking donner", "sock puller"] },
    { id: "dressing-sticks", category: "dressing", name: "Dressing sticks & shoehorns", icon: "stick",
      desc: "Long handles with hooks for pulling on trousers, removing socks, and getting into shoes.",
      cols: [{ key: "type", label: "Type" }, { key: "length", label: "Length", num: true }, { key: "tip", label: "Tip" }],
      goodFor: ["hip precautions", "limited bending", "limited reach"], synonyms: ["dressing aid", "shoe horn", "long shoehorn"] },
    { id: "fasteners", category: "dressing", name: "Fasteners", icon: "button",
      desc: "Button hooks, zipper pulls and laces that remove fine-motor fastening steps.",
      cols: [{ key: "type", label: "Type" }, { key: "grip", label: "Handle dia.", num: true }, { key: "length", label: "Length", num: true }],
      goodFor: ["limited grip", "tremor", "one-handed", "fine motor"], synonyms: ["button aid", "zipper puller", "no tie laces", "elastic laces"] },

    { id: "shower-seating", category: "bathing", name: "Shower seating", icon: "chair",
      desc: "Seats and benches so the patient can wash sitting down. Check the footprint against the tub or stall.",
      cols: [{ key: "type", label: "Type" }, { key: "height", label: "Seat height", num: true }, { key: "capacity", label: "Capacity", num: true }, { key: "footprint", label: "Footprint", num: true }],
      goodFor: ["balance", "fatigue", "energy conservation", "transfers"], synonyms: ["shower chair", "bath chair", "bath seat", "transfer bench", "tub bench", "shower stool"] },
    { id: "tub-safety", category: "bathing", name: "Tub safety", icon: "tubrail",
      desc: "Clamp-on rails for stepping over the tub wall. No drilling; nothing permanently installed.",
      cols: [{ key: "type", label: "Type" }, { key: "wall", label: "Tub wall fit", num: true }, { key: "capacity", label: "Capacity", num: true }, { key: "height", label: "Rail height", num: true }],
      goodFor: ["balance", "transfers"], synonyms: ["tub rail", "bath rail", "grab bar", "bathtub handle", "tub grip"] },
    { id: "washing-aids", category: "bathing", name: "Washing aids", icon: "sponge",
      desc: "Long-handled sponges and handheld showers for reaching the back and feet.",
      cols: [{ key: "type", label: "Type" }, { key: "length", label: "Length", num: true }, { key: "hose", label: "Hose", num: true }],
      goodFor: ["limited reach", "limited bending", "hip precautions"], synonyms: ["back scrubber", "bath sponge", "shower head", "hand shower"] },

    { id: "toilet-aids", category: "toileting", name: "Toilet aids", icon: "toilet",
      desc: "Raise the seat or add arms to make sitting down and standing up easier.",
      cols: [{ key: "type", label: "Type" }, { key: "height", label: "Height", num: true }, { key: "capacity", label: "Capacity", num: true }, { key: "fits", label: "Fits bowl" }],
      goodFor: ["hip precautions", "limited bending", "transfers", "balance"], synonyms: ["raised toilet seat", "toilet riser", "commode", "toilet frame", "toilet rails"] },

    { id: "grooming-aids", category: "grooming", name: "Grooming aids", icon: "comb",
      desc: "Longer and thicker handles for hair care, skin care and brushing teeth.",
      cols: [{ key: "type", label: "Type" }, { key: "length", label: "Length", num: true }, { key: "handle", label: "Handle" }],
      goodFor: ["limited reach", "limited grip", "shoulder ROM"], synonyms: ["long comb", "hair brush", "lotion applicator", "toothbrush grip"] },

    { id: "reachers", category: "reaching", name: "Reachers", icon: "reacher",
      desc: "Lightweight grabbers for picking up items from the floor or high shelves without bending or climbing.",
      cols: [{ key: "length", label: "Length", num: true }, { key: "jaw", label: "Jaw" }, { key: "folds", label: "Folds" }, { key: "tip", label: "Tip" }],
      goodFor: ["limited reach", "limited bending", "hip precautions", "balance"], synonyms: ["grabber", "reaching aid", "pick up tool", "grab stick", "litter picker"] },

    { id: "furniture-bed", category: "transfers", name: "Furniture & bed", icon: "sofa",
      desc: "Handles and cushions for getting up from the sofa, in and out of bed, and into the car.",
      cols: [{ key: "type", label: "Type" }, { key: "fits", label: "Fits" }, { key: "capacity", label: "Capacity", num: true }],
      goodFor: ["transfers", "balance", "limited bending"], synonyms: ["couch cane", "sofa handle", "bed rail", "bed handle", "leg lifter", "swivel cushion", "car seat"] },
    { id: "lift-chairs", category: "transfers", name: "Lift chairs & seat lifts", icon: "liftchair",
      desc: "Powered recliners and seat-lift cushions that tilt forward to help the user stand. Large items are delivered and collected by our team.",
      cols: [{ key: "type", label: "Type" }, { key: "seat", label: "Seat width", num: true }, { key: "capacity", label: "Capacity", num: true }],
      goodFor: ["transfers", "limited bending", "fatigue"], synonyms: ["lift chair", "lift recliner", "power recliner", "riser recliner", "seat lift", "stand assist chair"] },
    { id: "walkers", category: "transfers", name: "Walkers", icon: "walker",
      desc: "Rollators with a seat and brakes, and folding two-wheel walkers.",
      cols: [{ key: "type", label: "Type" }, { key: "handle", label: "Handle height", num: true }, { key: "capacity", label: "Capacity", num: true }],
      goodFor: ["balance", "fatigue", "energy conservation"], synonyms: ["rollator", "walker", "walking frame", "zimmer frame", "wheeled walker"] },
    { id: "gait-belts", category: "transfers", name: "Gait belts", icon: "belt",
      desc: "Transfer belts for caregivers to steady the patient during walking and transfers.",
      cols: [{ key: "length", label: "Length", num: true }, { key: "buckle", label: "Buckle" }, { key: "handles", label: "Handles", num: true }],
      goodFor: ["transfers", "balance"], synonyms: ["transfer belt", "walking belt", "safety belt"] },

    { id: "grip-aids", category: "kitchen", name: "Grip aids", icon: "jar",
      desc: "Add leverage to jars, keys and round door knobs.",
      cols: [{ key: "type", label: "Type" }, { key: "fits", label: "Fits", num: true }],
      goodFor: ["limited grip", "joint protection", "one-handed"], synonyms: ["jar opener", "key holder", "door lever", "knob turner"] },
    { id: "kitchen", category: "kitchen", name: "Kitchen", icon: "knife",
      desc: "Prep tools that hold food in place or cut with a rocking motion instead of sawing.",
      cols: [{ key: "type", label: "Type" }, { key: "size", label: "Size", num: true }],
      goodFor: ["one-handed", "hemiplegia", "limited grip"], synonyms: ["cutting board", "rocker knife", "one handed knife", "rocking knife"] },
    { id: "mobility-home", category: "kitchen", name: "Mobility at home", icon: "pole",
      desc: "Floor-to-ceiling poles held by tension, not screws. A grab bar wherever the patient needs one.",
      cols: [{ key: "type", label: "Type" }, { key: "ceiling", label: "Ceiling height", num: true }, { key: "capacity", label: "Capacity", num: true }],
      goodFor: ["transfers", "balance"], synonyms: ["transfer pole", "security pole", "grab pole", "floor to ceiling pole", "grab bar"] },

    { id: "medication", category: "medication", name: "Medication & reminders", icon: "pills",
      desc: "Organizers, alarms and clocks that support routines and orientation.",
      cols: [{ key: "type", label: "Type" }, { key: "compartments", label: "Slots", num: true }, { key: "alarm", label: "Alarm" }, { key: "display", label: "Display" }],
      goodFor: ["memory", "cognition", "low vision"], synonyms: ["pill box", "pill reminder", "timer", "day clock", "dementia clock"] },

    { id: "writing-aids", category: "writing", name: "Writing aids", icon: "pen",
      desc: "Grips and weighted pens for steadier, less tiring handwriting.",
      cols: [{ key: "type", label: "Type" }, { key: "grip", label: "Grip dia.", num: true }, { key: "weight", label: "Weight", num: true }],
      goodFor: ["tremor", "limited grip", "fine motor"], synonyms: ["pen grip", "pencil grip", "weighted pen", "handwriting"] },
  ];

  // Compact product rows. Expanded into the Product type below.
  // [sku, name, specs, priceNew, priceRefurb|null, cleaning, install, details]
  const rows = {
    "built-up-handles": [
      ["EH-101", "Foam tubing, assorted 3-pack", { type: "Foam tubing", grip: "0.75 / 1.0 / 1.25 in", length: "12 in" }, 20, null, 3, "C", "none",
        { notes: "Cut to length and slide over existing utensils, toothbrushes or pens. Larger bore suits weaker grip.", dims: "Three 12 in lengths", mat: "Closed-cell foam", box: "3 tubes" , good: ["fine motor"] }],
      ["EH-102", "Built-up spoon, foam handle", { type: "Spoon", grip: "1.25 in", length: "6.75 in" }, 9, null, 2, "C", "none",
        { notes: "Fixed foam handle; bowl is standard size. Pair with a scoop dish for one-handed eating.", dims: "6.75 in overall", mat: "Stainless steel, foam", box: "1 spoon" }],
      ["EH-103", "Built-up fork, foam handle", { type: "Fork", grip: "1.25 in", length: "6.75 in" }, 9, null, 2, "C", "none",
        { notes: "Matches EH-102.", dims: "6.75 in overall", mat: "Stainless steel, foam", box: "1 fork" }],
    ],
    "weighted-utensils": [
      ["EW-201", "Weighted spoon", { type: "Spoon", weight: "7.5 oz", grip: "1.1 in" }, 24, null, 3, "C", "none",
        { notes: "Good first try for action tremor. Too heavy for patients with significant fatigue.", dims: "7.5 in overall", mat: "Stainless steel, rubber handle", box: "1 spoon" }],
      ["EW-202", "Weighted fork", { type: "Fork", weight: "7.5 oz", grip: "1.1 in" }, 24, null, 3, "C", "none",
        { notes: "Matches EW-201.", dims: "7.5 in overall", mat: "Stainless steel, rubber handle", box: "1 fork" }],
      ["EW-203", "Weighted knife", { type: "Knife", weight: "7.5 oz", grip: "1.1 in" }, 24, null, 3, "C", "none",
        { notes: "Serrated edge. For one-handed users consider a rocker knife instead.", dims: "8.5 in overall", mat: "Stainless steel, rubber handle", box: "1 knife", inStock: false }],
    ],
    "plates-cups": [
      ["EP-301", "Plate guard, clip-on", { type: "Plate guard", size: "Fits 9–10.5 in", dishwasher: "Yes" }, 12, 8, 2, "A", "clamp-on",
        { notes: "Turns any standard plate into a scoop plate. Lets one-handed users push food onto the utensil.", dims: "3/4 ring, 1.25 in wall", mat: "Polypropylene", box: "1 guard" }],
      ["EP-302", "Scoop dish, suction base", { type: "Scoop dish", size: "8 in", dishwasher: "Yes" }, 16, null, 2, "A", "none",
        { notes: "Suction base holds on smooth tables only.", dims: "8 in dia., 1.5 in deep", mat: "Melamine, silicone base", box: "1 dish" }],
      ["EP-303", "Two-handled mug with lid", { type: "Mug", size: "8 oz", dishwasher: "Yes" }, 13, null, 2, "C", "none",
        { notes: "Two handles for bilateral tremor; spouted and slotted lids included.", dims: "4 in tall", mat: "Polycarbonate", box: "Mug, 2 lids" }],
      ["EP-304", "Cut-out (nosey) cup", { type: "Cup", size: "7 oz", dishwasher: "Yes" }, 10, null, 2, "C", "none",
        { notes: "Cut-out clears the nose so the head stays neutral. Often used with swallowing precautions.", dims: "3.5 in tall", mat: "Polyethylene", box: "1 cup", good: ["limited neck movement"] }],
    ],
    "non-slip": [
      ["EN-401", "Non-slip mat roll", { type: "Roll", size: "8 in × 6.5 ft", washable: "Yes" }, 18, null, 2, "C", "none",
        { notes: "Cut to size for trays, shelves and walker baskets. Once cut it can't be restocked.", dims: "8 in × 6.5 ft", mat: "Silicone-coated PVC", box: "1 roll" }],
      ["EN-402", "Non-slip placemat", { type: "Placemat", size: "10 × 14 in", washable: "Yes" }, 11, null, 2, "A", "none",
        { notes: "Holds plate and bowl together during one-handed meals.", dims: "10 × 14 in", mat: "Silicone", box: "1 mat" }],
      ["EN-403", "Non-slip pad, round", { type: "Pad", size: "7.5 in dia.", washable: "Yes" }, 8, null, 2, "A", "none",
        { notes: "Under a single bowl or mug. Also works as a jar-opening grip.", dims: "7.5 in dia.", mat: "Silicone", box: "2 pads" }],
    ],

    "sock-aids": [
      ["DS-101", "Flexible sock aid", { type: "Flexible", length: "32 in", cord: "Foam loops", compression: "No" }, 14, 9, 2, "A", "none",
        { notes: "Easiest to load. Hip precautions: confirm the patient can sit back while pulling.", dims: "Shell 7 in", mat: "Polypropylene, nylon cord", box: "1 sock aid" }],
      ["DS-102", "Rigid sock aid, stocking-ready", { type: "Rigid", length: "27 in", cord: "Rope loop", compression: "Yes" }, 22, 15, 3, "A", "none",
        { notes: "Rigid form holds compression stockings open. Needs more hand strength to load.", dims: "Shell 8 in", mat: "ABS, rope", box: "1 sock aid" }],
      ["DS-103", "Sock aid, molded handle", { type: "Flexible", length: "24 in", cord: "Molded handle", compression: "No" }, 18, null, 2, "A", "none",
        { notes: "One handle instead of two cords; good for one-handed use.", dims: "24 in overall", mat: "Polypropylene", box: "1 sock aid", good: ["one-handed"] }],
    ],
    "dressing-sticks": [
      ["DD-201", "Dressing stick, 27 in", { type: "Dressing stick", length: "27 in", tip: "Push/pull + C-hook" }, 10, 6, 2, "A", "none",
        { notes: "C-hook pulls up trousers; push tip removes socks and jackets.", dims: "27 in", mat: "Wood dowel, vinyl-coated hooks", box: "1 stick" }],
      ["DD-202", "Dressing stick, 24 in", { type: "Dressing stick", length: "24 in", tip: "Push/pull + C-hook" }, 9, null, 2, "A", "none",
        { notes: "Shorter version for smaller users or tighter spaces.", dims: "24 in", mat: "Wood dowel, vinyl-coated hooks", box: "1 stick" }],
      ["DD-203", "Long-handled shoehorn, 24 in", { type: "Shoehorn", length: "24 in", tip: "Plastic horn" }, 9, null, 2, "A", "none",
        { notes: "Hang loop on the end.", dims: "24 in", mat: "Polypropylene", box: "1 shoehorn" }],
      ["DD-204", "Long-handled shoehorn, 32 in", { type: "Shoehorn", length: "32 in", tip: "Steel horn" }, 16, null, 2, "A", "none",
        { notes: "Full standing height for patients who can't flex past 90°.", dims: "32 in", mat: "Steel, rubber grip", box: "1 shoehorn" }],
    ],
    "fasteners": [
      ["DF-301", "Button hook & zipper pull", { type: "Combo", grip: "1.25 in", length: "6 in" }, 9, null, 2, "A", "none",
        { notes: "Wire loop for buttons, hook on the other end for zipper tabs.", dims: "6 in", mat: "Steel wire, rubber handle", box: "1 tool" }],
      ["DF-302", "Button hook, wide grip", { type: "Button hook", grip: "1.5 in", length: "5.5 in" }, 7, null, 2, "A", "none",
        { notes: "Larger handle for weaker grip.", dims: "5.5 in", mat: "Steel wire, foam handle", box: "1 tool" }],
      ["DF-303", "Elastic no-tie laces, 4 pair", { type: "Laces", grip: "—", length: "40 in" }, 8, null, 2, "C", "none",
        { notes: "Turns lace-ups into slip-ons. Consumable once fitted, so new only.", dims: "40 in per lace", mat: "Elastic, plastic locks", box: "4 pairs" }],
    ],

    "shower-seating": [
      ["BS-101", "Shower chair with back", { type: "Chair", height: "16–21 in", capacity: "300 lb", footprint: "20 × 19 in" }, 69, 48, 9, "B", "freestanding",
        { notes: "Check the footprint against the tub floor; many small tubs fit a stool better than a chair.", dims: "20 × 19 in base, 33 in to top of back", mat: "Aluminum, HDPE seat", box: "Chair, back (tool-free assembly)" }],
      ["BS-102", "Shower stool, round", { type: "Stool", height: "17–22 in", capacity: "250 lb", footprint: "16 in dia." }, 38, null, 5, "B", "freestanding",
        { notes: "Small footprint for stall showers. No back support.", dims: "16 in seat", mat: "Aluminum, HDPE seat", box: "1 stool" }],
      ["BS-103", "Tub transfer bench", { type: "Transfer bench", height: "18–22.5 in", capacity: "350 lb", footprint: "33 × 21 in" }, 89, 62, 12, "B", "freestanding",
        { notes: "Straddles the tub wall so the patient sits outside and slides in. Pair with a handheld shower.", dims: "33 × 21 in", mat: "Aluminum, HDPE seat", box: "Bench, back (reversible)" }],
      ["BS-104", "Shower chair, heavy duty", { type: "Chair", height: "18–22 in", capacity: "500 lb", footprint: "23 × 21 in" }, 119, null, 15, "B", "freestanding",
        { notes: "Wider seat and stronger frame.", dims: "23 × 21 in base", mat: "Steel, HDPE seat", box: "Chair, back" }],
    ],
    "tub-safety": [
      ["BT-201", "Clamp-on tub rail", { type: "Tub rail", wall: "3–7 in", capacity: "300 lb", height: "16 in" }, 89, 62, 12, "B", "clamp-on",
        { notes: "Hand-tightened clamp; no tools. Not for fiberglass tubs with a lip under 3 in.", dims: "16 in above tub wall", mat: "Steel, powder coat", box: "Rail, clamp pads" }],
      ["BT-202", "Low-profile tub rail", { type: "Tub rail", wall: "2.5–6.5 in", capacity: "250 lb", height: "11 in" }, 59, null, 8, "B", "clamp-on",
        { notes: "Lower handle for patients who step over while leaning forward.", dims: "11 in above tub wall", mat: "Aluminum", box: "Rail, clamp pads" }],
    ],
    "washing-aids": [
      ["BW-301", "Long-handled sponge, 24 in", { type: "Sponge", length: "24 in", hose: "—" }, 14, null, 2, "B", "none",
        { notes: "Bendable handle. The sponge head is replaced new on every trial.", dims: "24 in", mat: "Plastic handle, foam sponge", box: "Handle, 1 sponge head" }],
      ["BW-302", "Curved bath sponge, 19 in", { type: "Sponge", length: "19 in", hose: "—" }, 12, null, 2, "B", "none",
        { notes: "Curve reaches mid-back with less shoulder flexion.", dims: "19 in", mat: "Plastic handle, foam sponge", box: "Handle, 1 sponge head" }],
      ["BW-303", "Handheld shower head", { type: "Handheld shower", length: "—", hose: "80 in" }, 34, null, 4, "B", "none",
        { notes: "Screws onto the existing shower arm by hand. Diverter keeps the fixed head usable.", dims: "80 in hose", mat: "ABS, stainless hose", box: "Head, hose, diverter, tape" }],
      ["BW-304", "Replacement sponge heads, 3-pack", { type: "Sponge head", length: "—", hose: "—" }, 8, null, 2, "C", "none",
        { notes: "Fits BW-301 and BW-302.", dims: "—", mat: "Foam", box: "3 heads" }],
    ],

    "toilet-aids": [
      ["TA-101", "Raised toilet seat, locking", { type: "Raised seat", height: "+4 in", capacity: "300 lb", fits: "Round & elongated" }, 42, 29, 5, "B", "clamp-on",
        { notes: "Locks onto the bowl rim; no tools. Use with hip precautions.", dims: "16 × 15 in seat", mat: "Polyethylene", box: "1 seat" }],
      ["TA-102", "Raised toilet seat with arms", { type: "Raised seat", height: "+5 in", capacity: "300 lb", fits: "Round & elongated" }, 58, 40, 8, "B", "clamp-on",
        { notes: "Padded arms for pushing up to stand. Arms flip back for side transfers.", dims: "21 in between arms", mat: "Polyethylene, aluminum arms", box: "Seat, 2 arms" }],
      ["TA-103", "Toilet safety frame, freestanding", { type: "Safety frame", height: "Arms 26–30 in", capacity: "300 lb", fits: "Any" }, 48, null, 6, "B", "freestanding",
        { notes: "Stands around the toilet; nothing attaches to the bowl.", dims: "22 in between arms", mat: "Aluminum", box: "1 frame" }],
    ],

    "grooming-aids": [
      ["GA-101", "Long-handled comb", { type: "Comb", length: "15 in", handle: "Angled" }, 9, null, 2, "B", "none",
        { notes: "Angled head for reduced shoulder range.", dims: "15 in", mat: "Plastic", box: "1 comb" }],
      ["GA-102", "Long-handled brush", { type: "Brush", length: "15 in", handle: "Angled" }, 11, null, 2, "B", "none",
        { notes: "Same handle as GA-101.", dims: "15 in", mat: "Plastic, nylon bristles", box: "1 brush" }],
      ["GA-103", "Built-up toothbrush handle", { type: "Toothbrush grip", length: "4 in", handle: "1.25 in foam" }, 6, null, 2, "C", "none",
        { notes: "Slides over a standard toothbrush.", dims: "4 in", mat: "Foam", box: "2 grips" }],
      ["GA-104", "Lotion applicator, long reach", { type: "Applicator", length: "16 in", handle: "Folding" }, 13, null, 2, "B", "none",
        { notes: "Applicator pads replaced new each trial.", dims: "16 in", mat: "Plastic, foam pads", box: "Handle, 2 pads" }],
    ],

    "reachers": [
      ["RG-101", "Reacher, 26 in", { length: "26 in", jaw: "Rubber cup", folds: "No", tip: "Standard" }, 14, 9, 2, "A", "none",
        { notes: "Light (5 oz). Good first reacher.", dims: "26 in", mat: "Aluminum, rubber jaw", box: "1 reacher" }],
      ["RG-102", "Reacher, 32 in, folding", { length: "32 in", jaw: "Rubber cup", folds: "Yes", tip: "Standard" }, 19, 13, 2, "A", "none",
        { notes: "Folds in half for a walker bag or car.", dims: "32 in (16 in folded)", mat: "Aluminum, rubber jaw", box: "1 reacher" }],
      ["RG-103", "Reacher, 32 in, magnetic tip", { length: "32 in", jaw: "Rotating", folds: "No", tip: "Magnetic" }, 22, null, 3, "A", "none",
        { notes: "Jaw rotates 90° for reaching into cupboards. Magnet picks up keys and coins.", dims: "32 in", mat: "Aluminum, rubber jaw", box: "1 reacher" }],
      ["RG-104", "Reacher, 19 in, compact", { length: "19 in", jaw: "Rubber cup", folds: "No", tip: "Standard" }, 12, null, 2, "A", "none",
        { notes: "For seated users or tight spaces.", dims: "19 in", mat: "Aluminum, rubber jaw", box: "1 reacher" }],
    ],

    "furniture-bed": [
      ["TF-101", "Sofa assist handle", { type: "Sofa handle", fits: "Sofa or chair, under cushion", capacity: "300 lb" }, 45, 31, 6, "A", "none",
        { notes: "Base slides under the seat cushion; height adjusts 31–37 in. Not for recliners.", dims: "Base 15 × 21 in", mat: "Steel, foam grip", box: "Handle, base" }],
      ["TF-102", "Bed assist rail", { type: "Bed rail", fits: "Mattress 6–14 in, twin–king", capacity: "300 lb" }, 59, 41, 8, "A", "none",
        { notes: "Held by the mattress weight plus a safety strap. Assist handle only, not a fall barrier.", dims: "Rail 18 × 22 in", mat: "Steel, foam grip", box: "Rail, strap, pouch" }],
      ["TF-103", "Leg lifter strap", { type: "Leg lifter", fits: "Any", capacity: "—" }, 9, null, 2, "A", "none",
        { notes: "Lifts a leg into bed or car after hip or knee surgery.", dims: "35 in", mat: "Nylon webbing", box: "1 strap", good: ["hip precautions"] }],
      ["TF-104", "Swivel seat cushion", { type: "Swivel cushion", fits: "Car or dining seat", capacity: "300 lb" }, 19, null, 2, "B", "none",
        { notes: "Rotates 360° for getting in and out of the car.", dims: "15 in dia.", mat: "Plastic, wipeable cover", box: "1 cushion" }],
    ],
    "lift-chairs": [
      ["TL-101", "Power lift recliner, medium", { type: "Lift recliner", seat: "20 in", capacity: "300 lb" }, 799, 559, 69, "B", "freestanding",
        { notes: "Motor tilts the whole chair forward to bring the user nearly to standing. Wipe-clean upholstery. Delivered, set up and collected by our team.", dims: "35 × 38 × 41 in", mat: "Steel frame, wipe-clean vinyl", box: "Chair, hand control, power cord" }],
      ["TL-102", "Seat-lift cushion, portable", { type: "Lift cushion", seat: "18 in", capacity: "250 lb" }, 129, 89, 12, "B", "none",
        { notes: "Spring-assisted cushion that lifts about 70% of body weight. Works on most firm armchairs; no power needed.", dims: "18 × 18 × 4 in", mat: "Steel springs, vinyl cover", box: "1 cushion" }],
    ],
    "walkers": [
      ["TW-201", "Rollator walker with seat", { type: "Rollator, 4 wheel", handle: "31–37 in", capacity: "300 lb" }, 89, 62, 12, "B", "none",
        { notes: "Loop hand brakes lock for sitting. Folds for the car. Under-seat bag.", dims: "25 × 27 in, 8 in wheels", mat: "Aluminum frame, padded seat", box: "Rollator, bag" }],
      ["TW-202", "Folding walker, 2 wheel", { type: "Walker, 2 wheel", handle: "32–39 in", capacity: "300 lb" }, 59, 41, 8, "B", "none",
        { notes: "Front wheels, rear glide caps. Folds flat with one button per side.", dims: "25 × 17 in", mat: "Aluminum", box: "Walker, 2 glide caps" }],
    ],
    "gait-belts": [
      ["TG-201", "Gait belt, 54 in", { length: "54 in", buckle: "Metal", handles: "0" }, 12, null, 2, "B", "none",
        { notes: "Standard size.", dims: "54 × 2 in", mat: "Cotton webbing", box: "1 belt" }],
      ["TG-202", "Gait belt with handles, 60 in", { length: "60 in", buckle: "Quick release", handles: "6" }, 29, 20, 4, "B", "none",
        { notes: "Handles give a caregiver a better grip during sit-to-stand.", dims: "60 × 4 in", mat: "Nylon, vinyl handles", box: "1 belt" }],
      ["TG-203", "Gait belt, 72 in", { length: "72 in", buckle: "Metal", handles: "0" }, 14, null, 2, "B", "none",
        { notes: "Larger waist sizes.", dims: "72 × 2 in", mat: "Cotton webbing", box: "1 belt" }],
    ],

    "grip-aids": [
      ["HG-101", "Jar opener, 5-in-1", { type: "Jar opener", fits: "0.75–3.5 in lids" }, 9, null, 2, "A", "none",
        { notes: "Stepped rings for bottle caps through large jar lids.", dims: "8 in", mat: "Polypropylene, rubber", box: "1 opener" }],
      ["HG-102", "Key turner", { type: "Key turner", fits: "2 standard keys" }, 8, null, 2, "A", "none",
        { notes: "Longer lever reduces pinch force. Keys must be fitted by the patient or family.", dims: "4 in", mat: "Plastic", box: "1 turner" }],
      ["HG-103", "Lever doorknob converter, 2-pack", { type: "Lever converter", fits: "2–2.4 in knobs" }, 18, null, 2, "A", "clamp-on",
        { notes: "Slips over a round knob and tightens by hand.", dims: "5 in lever", mat: "Rubberized plastic", box: "2 levers" }],
    ],
    "kitchen": [
      ["HK-201", "One-handed cutting board", { type: "Cutting board", size: "11 × 8 in" }, 35, null, 5, "A", "none",
        { notes: "Stainless spikes hold food; corner guard holds bread for spreading.", dims: "11 × 8 in", mat: "Polypropylene, stainless spikes, suction feet", box: "1 board" }],
      ["HK-202", "Rocker knife", { type: "Rocker knife", size: "7 in" }, 15, null, 2, "C", "none",
        { notes: "Cut by rocking, not sawing. Blade is sharp; assess safety first.", dims: "7 in", mat: "Stainless steel, plastic handle", box: "1 knife" }],
      ["HK-203", "Rocker knife, T-handle", { type: "Rocker knife", size: "6.5 in" }, 17, null, 2, "C", "none",
        { notes: "T-handle for a palm grip instead of fingers.", dims: "6.5 in", mat: "Stainless steel, plastic handle", box: "1 knife", good: ["limited grip"] }],
    ],
    "mobility-home": [
      ["HM-301", "Tension-mounted pole", { type: "Pole", ceiling: "7–10 ft", capacity: "300 lb" }, 149, 104, 19, "A", "tension-mount",
        { notes: "Jacks between floor and ceiling; no screws. Needs a solid ceiling, not a drop ceiling.", dims: "1.5 in dia. pole", mat: "Steel, rubber pads", box: "Pole, extension, pads" }],
      ["HM-302", "Tension pole with swivel handle", { type: "Pole + handle", ceiling: "7–10 ft", capacity: "300 lb" }, 189, null, 25, "A", "tension-mount",
        { notes: "Curved handle locks in 8 positions for bed or chair transfers.", dims: "1.5 in dia. pole, 22 in handle", mat: "Steel, rubber pads", box: "Pole, handle, extension, pads", inStock: false }],
    ],

    "medication": [
      ["MD-101", "Weekly pill organizer with alarm", { type: "Organizer", compartments: "28", alarm: "4 daily", display: "Large LCD" }, 29, 19, 4, "A", "none",
        { notes: "Four alarms a day; lids light up on the current compartment.", dims: "10 × 6 in", mat: "ABS", box: "Organizer, 2 AAA" }],
      ["MD-102", "Large-print pill organizer, AM/PM", { type: "Organizer", compartments: "14", alarm: "None", display: "Large print" }, 10, null, 2, "A", "none",
        { notes: "Big lids with raised letters.", dims: "9 × 3 in", mat: "Polypropylene", box: "1 organizer", good: ["low vision"] }],
      ["MD-103", "Large-print timer", { type: "Timer", compartments: "—", alarm: "Loud + light", display: "1.5 in digits" }, 16, null, 2, "A", "none",
        { notes: "Cooking or medication timing. Volume up to 90 dB.", dims: "4 × 3 in", mat: "ABS", box: "Timer, 1 AAA", good: ["low vision"] }],
      ["MD-104", "Day clock, 8 in", { type: "Day clock", compartments: "—", alarm: "Optional", display: "Day, date, time of day" }, 39, null, 5, "A", "freestanding",
        { notes: "Spells out the day and 'morning / afternoon / evening'. Useful for orientation.", dims: "8 in screen", mat: "ABS", box: "Clock, stand, power adapter" }],
    ],

    "writing-aids": [
      ["WA-101", "Foam pen grips, 3-pack", { type: "Grip", grip: "1.0 in", weight: "—" }, 7, null, 2, "A", "none",
        { notes: "Slide over most pens and pencils.", dims: "2 in long", mat: "Foam", box: "3 grips" }],
      ["WA-102", "Weighted pen", { type: "Pen", grip: "0.7 in", weight: "2.6 oz" }, 16, 11, 2, "A", "none",
        { notes: "Removable weights for adjusting to the patient's tremor.", dims: "6 in", mat: "Aluminum, rubber grip", box: "Pen, 2 weights" }],
      ["WA-103", "Triangular pencil grip, 3-pack", { type: "Grip", grip: "0.6 in", weight: "—" }, 6, null, 2, "A", "none",
        { notes: "Guides a tripod grasp.", dims: "1.5 in long", mat: "Soft PVC", box: "3 grips" }],
    ],
  };

  const famById = Object.fromEntries(families.map((f) => [f.id, f]));
  const catById = Object.fromEntries(categories.map((c) => [c.id, c]));

  const products = [];
  for (const [famId, list] of Object.entries(rows)) {
    const fam = famById[famId];
    for (const [sku, name, specs, priceNew, priceRefurb, rent, cleaningClass, install, d] of list) {
      products.push({
        sku,
        family: fam.id,
        category: fam.category,
        name,
        specs,
        buyPriceNew: priceNew,
        buyPriceRefurb: priceRefurb ?? undefined,
        refurbAvailable: priceRefurb != null,
        rentMonthly: rent,
        cleaningClass,
        install,
        goodFor: [...fam.goodFor, ...(d.good || [])],
        synonyms: fam.synonyms,
        inStock: d.inStock !== false,
        notes: d.notes,
        dimensions: d.dims,
        materials: d.mat,
        inBox: d.box,
      });
    }
  }

  window.CATALOG = {
    categories,
    families,
    products,
    bySku: Object.fromEntries(products.map((p) => [p.sku, p])),
    famById,
    catById,
    cleaningClasses: {
      A: { label: "Class A", short: "Standard clean", desc: "Hard surfaces, no skin or mouth contact. Reusable after standard cleaning." },
      B: { label: "Class B", short: "High-level disinfection", desc: "Skin contact, bathing or toileting. Reusable after high-level disinfection." },
      C: { label: "Class C", short: "New only", desc: "Mouth contact, consumable, or can't be credibly sanitized. Trialed with an in-session demo unit; ships new if kept." },
    },
  };
})();
