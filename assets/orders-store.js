/*
 * Demo order history, kept in this browser's localStorage.
 * A real build replaces this with the ordering API; the page code only uses
 * Orders.all / add / update.
 *
 * Order: { id, ref, placed, needBy, deliverTo, clinic, tier: {id,name,fee},
 *          items: [sku], status: "active" | "closed", kept: [sku] }
 */
(function () {
  const { SITE, App } = window;
  const key = SITE.storageKey + ".orders";
  const read = () => App.store.get(key) || [];
  const write = (list) => App.store.set(key, list);

  const newId = () => "K-" + String(Math.floor(10000 + Math.random() * 89999));

  window.Orders = {
    all: () => read().sort((a, b) => b.placed.localeCompare(a.placed)),
    get: (id) => read().find((o) => o.id === id),
    add(order) {
      const o = { id: newId(), placed: new Date().toISOString(), status: "active", kept: [], ...order };
      write([...read(), o]);
      return o;
    },
    update(id, patch) {
      write(read().map((o) => (o.id === id ? { ...o, ...patch } : o)));
    },
    // A sample order from the story's rental items, so the page has something to show.
    addSample() {
      const items = SITE.story.list.filter((sku) => window.CATALOG.bySku[sku].rentable);
      const top = items.map((s) => window.CATALOG.bySku[s].buyPriceNew).reduce((a, b) => Math.max(a, b), 0);
      const t = SITE.tierFor(top);
      const d = new Date(); d.setDate(d.getDate() - 9);
      return window.Orders.add({
        ref: "PT-0412", needBy: d.toISOString().slice(0, 10), deliverTo: "ot", clinic: "Sample clinic",
        tier: { id: t.id, name: t.name, fee: t.fee }, items, placed: new Date(Date.now() - 12 * 864e5).toISOString(),
      });
    },
  };
})();
