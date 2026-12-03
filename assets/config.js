/*
 * Service configuration — the single place to change names, prices and rules.
 *
 * Rename the service: change `name` (and `shortName`) below. Every page reads the
 * name from here; nothing else in the codebase hardcodes it.
 *
 * Values wrapped in ph("...") / verify("...") are unconfirmed. They render
 * normally, but the "Highlight placeholders" toggle in the footer outlines them
 * so the team can review what still needs a decision.
 */
(function () {
  const PH = "PLACEHOLDER";
  const VERIFY = "VERIFY";

  window.SITE = {
    name: "BorrowCare",
    shortName: "BorrowCare",
    serviceArea: "Greater Boston",
    contactEmail: "hello@example.com", // PLACEHOLDER — for OTs; patients go through their OT
    storageKey: "trialKit.v2",          // kit state in localStorage (brand-neutral on purpose)

    // Monthly plans. The patient (or family) pays one fee a month for unlimited
    // rentals of items in their tier. An item's tier comes from its retail price;
    // a kit's tier is set by its most expensive rental item. Order matters: low → high.
    // valueOut is the plan's estimate of equipment out at once; examples are SKUs.
    tiers: [
      { id: "starter",       name: "Starter",       fee: 35, maxPrice: 19.99, covers: "Items under $20",
        plain: "Small helpers, like a grabber or a sock helper", valueOut: 55,
        examples: ["RG-101", "DS-101", "DF-301", "HG-101"] },
      { id: "medium",    name: "Medium",    fee: 50, maxPrice: 50,    covers: "Everything in Low, plus items up to $50",
        plain: "Adds bathroom items, like a shower chair or a raised toilet seat", valueOut: 115,
        examples: ["BS-101", "TA-101", "TF-102"] },
      { id: "everything", name: "Everything", fee: 70, maxPrice: 120,   covers: "Everything we carry, up to $120",
        plain: "Everything we carry, including a tub transfer bench", valueOut: 215,
        examples: ["BS-103", "BS-104"] },
    ],

    kit: {
      maxItems: 10,          // PLACEHOLDER — cap on items out at once (open question in the plan)
      sessions: 3,           // typical home visits during a trial
      feeCreditedToPurchases: false, // the fee is a service fee, not a deposit
      deliverTo: "ot",       // PLACEHOLDER — "ot" (assumed) or "home"; see FAQ
      leadDays: 2,           // earliest delivery, in days from today
    },

    // Fields shown with a dashed outline when "Highlight placeholders" is on.
    flags: {
      tiers: PH, maxItems: PH, delivery: PH, contact: PH, damagePolicy: PH,
      medicare: VERIFY, research: VERIFY, cleaning: VERIFY, massmatch: VERIFY,
      quotes: VERIFY, mouthContact: VERIFY, story: PH,
    },

    // Suzie's recommendation list. SKUs point into products.js so prices stay
    // consistent with the catalog automatically.
    story: {
      patient: "Suzie",
      condition: "Parkinson's disease",
      list: ["EH-101", "EW-201", "TF-101", "BS-101", "BT-201", "BW-301", "DF-301", "TA-101"],
      withoutTrial: {
        bought: ["EW-201", "TF-101", "BS-101", "TA-101"],
        used: ["TF-101"],
      },
      withTrial: {
        // Class C items can't be rented, so they're bought new or skipped.
        boughtNew: ["EH-101"],
        kept: ["TF-101", "BT-201"],
      },
    },

    sources: [
      { id: "aspe", label: "ASPE, Updated Analyses of Trends in Use of Assistive Devices", url: "" },
      { id: "phillips", label: "Phillips & Zhao, Predictors of Assistive Technology Abandonment, Assistive Technology (1993)", url: "" },
      { id: "getsafe", label: "GetSafe, Does Medicare cover shower chairs and grab bars?", url: "" },
    ],

    // Search: a typed condition expands to the "goodFor" tags it maps to.
    conditionSynonyms: {
      "parkinson": ["tremor"],
      "parkinsons": ["tremor"],
      "pd": ["tremor"],
      "tremor": ["tremor"],
      "arthritis": ["limited grip", "joint protection"],
      "ra": ["limited grip", "joint protection"],
      "oa": ["limited grip", "joint protection"],
      "stroke": ["one-handed", "hemiplegia"],
      "cva": ["one-handed", "hemiplegia"],
      "hemiplegia": ["one-handed", "hemiplegia"],
      "hip": ["hip precautions"],
      "knee": ["limited bending"],
      "back": ["limited bending"],
      "fall": ["balance"],
      "falls": ["balance"],
      "dementia": ["memory", "cognition"],
      "memory": ["memory", "cognition"],
      "vision": ["low vision"],
      "low vision": ["low vision"],
      "ms": ["tremor", "fatigue"],
      "copd": ["fatigue", "energy conservation"],
      "fatigue": ["fatigue", "energy conservation"],
    },
  };

  // Shared money formatter.
  window.SITE.money = (n) => "$" + (Number.isInteger(n) ? n : n.toFixed(2));

  // Tier helpers. tierFor(price) → tier object, or null if above the top tier.
  const T = window.SITE.tiers;
  window.SITE.tierFor = (price) => T.find((t) => price <= t.maxPrice) || null;
  window.SITE.tierIndex = (id) => T.findIndex((t) => t.id === id);
})();
