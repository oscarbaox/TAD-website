/*
 * Shared page behavior: brand name, config-bound values, kit state, placeholders.
 *
 *   <span data-brand></span>               → SITE.name
 *   <span data-cfg="kit.maxItems"></span> → value from SITE
 *   <title data-page="Catalog">            → "Catalog — {SITE.name}"
 *   <span data-kit-count></span>           → items in the trial kit
 *   <span data-kit-plan></span>            → "Medium · $50/mo"
 *   <span data-tier="low" data-tier-field="fee"> → a field of a tier, money-formatted if a price
 */
(function () {
  const { SITE, CATALOG } = window;

  const get = (obj, path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
  const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
    set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* private mode */ } },
  };

  // ── Trial kit ────────────────────────────────────────────────────────────
  // items: [{ sku }]. The plan (tier) is the higher of what the items need and
  // what the OT picked. Class C items are purchases, not rentals.
  const listeners = new Set();
  const tierKey = SITE.storageKey + ".tier";
  const load = () => (store.get(SITE.storageKey) || []).filter((i) => i && CATALOG.bySku[i.sku]);
  let items = load();
  let chosenTier = store.get(tierKey); // tier id or null (automatic)

  const product = (i) => CATALOG.bySku[i.sku || i];
  const Kit = {
    items: () => items.slice(),
    count: () => items.length,
    isFull: () => items.length >= SITE.kit.maxItems,
    has: (sku) => items.some((i) => i.sku === sku),
    price: (i) => product(i).buyPriceNew,
    isRental: (i) => product(i).rentable,
    rentals: () => items.filter((i) => product(i).rentable),
    purchases: () => items.filter((i) => !product(i).rentable),
    // The lowest tier that covers every rental item (Low for any non-empty kit).
    requiredTier() {
      if (!items.length) return null;
      return Kit.rentals().reduce((best, i) => {
        const t = SITE.tierFor(Kit.price(i));
        return SITE.tierIndex(t.id) > SITE.tierIndex(best.id) ? t : best;
      }, SITE.tiers[0]);
    },
    chosenTier: () => chosenTier,
    setTier(id) { chosenTier = id; store.set(tierKey, id); commit(); },
    tier() {
      const req = Kit.requiredTier();
      if (!req) return null;
      const pick = SITE.tiers.find((t) => t.id === chosenTier);
      return pick && SITE.tierIndex(pick.id) > SITE.tierIndex(req.id) ? pick : req;
    },
    // The rental item that sets the required tier (for "set by …" copy).
    priciestRental() {
      return Kit.rentals().map(product).sort((a, b) => b.buyPriceNew - a.buyPriceNew)[0] || null;
    },
    add(sku) {
      if (Kit.has(sku)) return { ok: false, reason: "already" };
      if (Kit.isFull()) return { ok: false, reason: "full" };
      const before = Kit.tier();
      items.push({ sku });
      commit();
      return { ok: true, tierChanged: before?.id !== Kit.tier().id };
    },
    remove(sku) {
      items = items.filter((i) => i.sku !== sku);
      commit();
    },
    clear() { items = []; chosenTier = null; store.set(tierKey, null); commit(); },
    totals() {
      const tier = Kit.tier();
      const fee = tier ? tier.fee : 0;
      const valueOut = Kit.rentals().reduce((s, i) => s + Kit.price(i), 0);
      const buyNew = Kit.purchases().reduce((s, i) => s + Kit.price(i), 0);
      return {
        tier, fee, valueOut, buyNew,
        keepNothing: fee + buyNew,            // fee + items sold new
        keepAll: fee + buyNew + valueOut,     // fee isn't credited toward items kept
      };
    },
    onChange(fn) { listeners.add(fn); },
  };
  function commit() {
    store.set(SITE.storageKey, items);
    renderCounts();
    listeners.forEach((fn) => fn(Kit));
  }
  function renderCounts() {
    const t = Kit.tier();
    document.querySelectorAll("[data-kit-count]").forEach((el) => {
      el.textContent = items.length;
      el.closest("[data-kit-link]")?.setAttribute("aria-label",
        `Trial kit, ${items.length} item${items.length === 1 ? "" : "s"}${t ? `, ${t.name} plan, ${SITE.money(t.fee)} per month` : ""}`);
    });
    document.querySelectorAll("[data-kit-plan]").forEach((el) => {
      el.textContent = t ? `${t.name} · ${SITE.money(t.fee)}/mo` : "";
      el.hidden = !t;
    });
  }
  // Keep tabs in sync.
  window.addEventListener("storage", (e) => {
    if (e.key !== SITE.storageKey && e.key !== tierKey) return;
    items = load();
    chosenTier = store.get(tierKey);
    renderCounts();
    listeners.forEach((fn) => fn(Kit));
  });

  // ── Announcements for screen readers ─────────────────────────────────────
  function announce(msg) {
    const el = document.getElementById("live");
    if (!el) return;
    el.textContent = "";
    requestAnimationFrame(() => (el.textContent = msg));
  }

  // ── Bind brand + config values ───────────────────────────────────────────
  function bind(root = document) {
    root.querySelectorAll("[data-brand]").forEach((el) => (el.textContent = SITE.name));
    root.querySelectorAll("[data-cfg]").forEach((el) => {
      const v = get(SITE, el.dataset.cfg);
      el.textContent = el.dataset.fmt === "money" ? SITE.money(v) : v;
    });
    root.querySelectorAll("[data-mailto]").forEach((el) => (el.href = "mailto:" + SITE.contactEmail));
    root.querySelectorAll("[data-tier]").forEach((el) => {
      const t = SITE.tiers.find((x) => x.id === el.dataset.tier);
      const f = el.dataset.tierField || "fee";
      if (t) el.textContent = ["fee", "maxPrice", "valueOut"].includes(f) ? SITE.money(t[f]) : t[f];
    });
  }

  function initPlaceholders() {
    const on = store.get("showPlaceholders") === true;
    document.body.classList.toggle("show-ph", on);
    document.querySelectorAll("[data-ph-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(on));
      btn.addEventListener("click", () => {
        const next = !document.body.classList.contains("show-ph");
        document.body.classList.toggle("show-ph", next);
        btn.setAttribute("aria-pressed", String(next));
        store.set("showPlaceholders", next);
      });
    });
    // Tooltip text for flagged elements.
    document.querySelectorAll("[data-ph]").forEach((el) => {
      if (!el.title) el.title = el.dataset.ph === "VERIFY" ? "VERIFY before publishing" : "PLACEHOLDER — not decided yet";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const t = document.querySelector("title");
    document.title = t?.dataset.page ? `${t.dataset.page} — ${SITE.name}` : `${SITE.name} — try home equipment before you buy it`;
    document.querySelectorAll("[data-icon]").forEach((el) => (el.innerHTML = window.icon(el.dataset.icon, +(el.dataset.size || 24))));
    bind();
    renderCounts();
    initPlaceholders();
    const y = document.querySelector("[data-year]");
    if (y) y.textContent = new Date().getFullYear();
  });

  window.App = { Kit, bind, announce, get, store };
})();
