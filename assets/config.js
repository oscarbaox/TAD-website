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
    contactEmail: "hello@example.com", // PLACEHOLDER
    phone: "(555) 010-0100",            // PLACEHOLDER — shown large on the consumer site
    phoneHours: "Monday to Friday, 9 to 5", // PLACEHOLDER
    storageKey: "trialKit.v1",          // kit state in localStorage (brand-neutral on purpose)

    // Kit price = sum of each item's monthly rent (rentPerMonth in products.js).
    kit: {
      maxItems: 8,           // PLACEHOLDER
      trialMonths: 1,        // PLACEHOLDER — first rental period
      typicalRent: 40,       // PLACEHOLDER — "about $40 a kit" in marketing copy
      sessions: 3,
      rentCreditedToPurchases: true, // PLACEHOLDER — rent paid counts toward items kept
      extendable: true,      // PLACEHOLDER — billed month by month at the same rent
    },

    // Fields shown with a dashed outline when "Highlight placeholders" is on.
    flags: {
      kitRent: PH, maxItems: PH, trialMonths: PH, rentCredit: PH,
      prices: PH, contact: PH, whoPays: PH, damagePolicy: PH,
      medicare: VERIFY, research: VERIFY, cleaning: VERIFY, atAct: VERIFY,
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
        kept: ["EH-101", "TF-101", "BT-201"],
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
})();
