/*
 * Patient and family pages: the short list shown on index.html and equipment.html,
 * in plain language. These pages explain the service; only OTs place orders.
 *
 * Each entry points at a SKU in products.js, so prices and tiers stay in one place.
 * `picture` names an illustration in pictures.js. To use a real product photo
 * instead, add `photo: "assets/img/<file>.jpg"` and it replaces the illustration.
 */
(function () {
  const rooms = [
    { id: "living",   name: "Living room" },
    { id: "bathroom", name: "Bathroom" },
    { id: "bedroom",  name: "Bedroom & dressing" },
    { id: "around",   name: "Kitchen & around the house" },
  ];

  const items = [
    { sku: "TF-101", picture: "couchhandle", room: "living", name: "Couch standing handle",
      helps: "A sturdy handle to hold when getting up from the couch.",
      facts: ["Slides under your couch cushion", "No tools, no screws"] },
    { sku: "BS-101", picture: "showerchair", room: "bathroom", name: "Shower chair",
      helps: "Sit down safely while you shower.",
      facts: ["Height adjusts to fit you", "Non-slip rubber feet"] },
    { sku: "BS-103", picture: "transferbench", room: "bathroom", name: "Tub transfer bench",
      helps: "Sit down outside the tub, then slide across. No stepping over the edge.",
      facts: ["Two legs in the tub, two outside", "Has a back to lean on"] },
    { sku: "TA-102", picture: "toiletseat", room: "bathroom", name: "Raised toilet seat with arms",
      helps: "Makes the toilet higher, with arms to push up from.",
      facts: ["Fits most toilets", "Locks in place without tools"] },
    { sku: "BT-201", picture: "tubrail", room: "bathroom", name: "Bathtub rail",
      helps: "Something solid to hold when stepping in and out of the tub.",
      facts: ["Clamps onto the side of the tub", "No drilling into walls"] },
    { sku: "TF-102", picture: "bedrail", room: "bedroom", name: "Bed rail",
      helps: "A handle beside the bed for sitting up and getting out of bed.",
      facts: ["Fits under any mattress", "Held in place by a safety strap"] },
    { sku: "DS-101", picture: "sockaid", room: "bedroom", name: "Sock helper",
      helps: "Put on socks without bending down to your feet.",
      facts: ["Slip the sock on, then pull the cords", "Light and soft"] },
    { sku: "RG-102", picture: "grabber", room: "around", name: "Grabber",
      helps: "Pick things up off the floor or from a high shelf.",
      facts: ["Folds in half to carry", "Rubber tips grip small things"] },
    { sku: "HG-101", picture: "jaropener", room: "around", name: "Jar opener",
      helps: "Opens tight jars and bottle caps with less grip.",
      facts: ["Fits small caps and big lids", "Rubber grip doesn't slip"] },
    { sku: "MD-101", picture: "pillbox", room: "around", name: "Pill box with alarm",
      helps: "Reminds you when it's time for your pills.",
      facts: ["A section for each day of the week", "Up to four alarms a day"] },
  ];

  window.SHOP = {
    rooms,
    items,
    bySku: Object.fromEntries(items.map((i) => [i.sku, i])),
    example: ["BS-101", "TA-102", "RG-102", "DS-101"],   // hero "example trial kit" (bathing & dressing)
    featured: ["BS-103", "BS-101", "TF-102", "RG-102"],  // landing preview cards
    costExample: "BS-101",                               // "What does it cost?" worked example
  };
})();
