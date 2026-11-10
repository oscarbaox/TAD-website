/*
 * Consumer shop: the short list shown on index.html and shop.html, in plain language.
 *
 * Each entry points at a SKU in products.js, so prices and rent stay in one place.
 * `picture` names an illustration in pictures.js. To use a real product photo
 * instead, add `photo: "assets/img/<file>.jpg"` and it replaces the illustration.
 * `setup: true` marks large items our team delivers, sets up and collects.
 */
(function () {
  const rooms = [
    { id: "living",   name: "Living room" },
    { id: "bathroom", name: "Bathroom" },
    { id: "bedroom",  name: "Bedroom & dressing" },
    { id: "around",   name: "Around the house" },
  ];

  const items = [
    { sku: "TL-101", picture: "liftchair", room: "living", name: "Lift chair", setup: true,
      helps: "Gently lifts you up to standing, at the press of a button.",
      facts: ["Works like a regular recliner", "We deliver it, set it up, and take it away if you send it back"] },
    { sku: "TF-101", picture: "couchhandle", room: "living", name: "Couch standing handle",
      helps: "A sturdy handle to hold when getting up from the couch.",
      facts: ["Slides under your couch cushion", "No tools, no screws"] },
    { sku: "BS-101", picture: "showerchair", room: "bathroom", name: "Shower chair",
      helps: "Sit down safely while you shower.",
      facts: ["Height adjusts to fit you", "Non-slip rubber feet"] },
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
    { sku: "TW-201", picture: "walker", room: "around", name: "Walker with seat",
      helps: "Walk steadily, and sit down to rest whenever you need to.",
      facts: ["Hand brakes that lock", "Folds to fit in a car"] },
    { sku: "RG-102", picture: "grabber", room: "around", name: "Grabber",
      helps: "Pick things up off the floor or from a high shelf.",
      facts: ["Folds in half to carry", "Rubber tips grip small things"] },
    { sku: "MD-101", picture: "pillbox", room: "around", name: "Pill box with alarm",
      helps: "Reminds you when it's time for your pills.",
      facts: ["A section for each day of the week", "Up to four alarms a day"] },
  ];

  window.SHOP = {
    rooms,
    items,
    bySku: Object.fromEntries(items.map((i) => [i.sku, i])),
    example: ["BS-101", "TA-102", "RG-102"],         // hero "example trial kit"
    featured: ["TL-101", "BS-101", "TW-201", "RG-102"], // landing preview cards
    costExample: "BS-101",                            // "What does it cost?" worked example
  };
})();
