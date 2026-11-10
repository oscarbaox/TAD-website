/*
 * Shared page behavior: brand name, config-bound values, kit state, placeholders.
 *
 *   <span data-brand></span>               → SITE.name
 *   <span data-cfg="kit.maxItems"></span> → value from SITE
 *   <title data-page="Catalog">            → "Catalog — {SITE.name}"
 *   <span data-kit-count></span>           → items in the trial kit
 *   <a data-tel>                           → href="tel:{SITE.phone}"
 */
(function () {
  const { SITE, CATALOG } = window;

  const get = (obj, path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
  const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
    set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* private mode */ } },
  };

  // ── Trial kit ────────────────────────────────────────────────────────────
  const listeners = new Set();
  let items = (store.get(SITE.storageKey) || []).filter((i) => CATALOG.bySku[i.sku]);

  const Kit = {
    key: (sku, cond) => `${sku}:${cond}`,
    items: () => items.slice(),
    count: () => items.length,
    isFull: () => items.length >= SITE.kit.maxItems,
    has: (sku, cond) => items.some((i) => i.sku === sku && i.cond === cond),
    price(i) {
      const p = CATALOG.bySku[i.sku];
      return i.cond === "refurb" ? p.buyPriceRefurb : p.buyPriceNew;
    },
    add(sku, cond) {
      if (Kit.has(sku, cond)) return { ok: false, reason: "already" };
      if (Kit.isFull()) return { ok: false, reason: "full" };
      items.push({ sku, cond });
      commit();
      return { ok: true };
    },
    remove(sku, cond) {
      items = items.filter((i) => !(i.sku === sku && i.cond === cond));
      commit();
    },
    clear() { items = []; commit(); },
    rent(i) { return CATALOG.bySku[i.sku].rentMonthly; },
    totals() {
      const keepAll = items.reduce((s, i) => s + Kit.price(i), 0);
      const rent = items.reduce((s, i) => s + Kit.rent(i), 0) * SITE.kit.trialMonths;
      const credited = SITE.kit.rentCreditedToPurchases;
      return {
        rent,
        keepAll,
        // What the patient pays in total if they keep everything.
        keepAllTotal: credited ? Math.max(rent, keepAll) : rent + keepAll,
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
    const rent = items.reduce((s, i) => s + Kit.rent(i), 0);
    document.querySelectorAll("[data-kit-count]").forEach((el) => {
      el.textContent = items.length;
      el.closest("[data-kit-link]")?.setAttribute("aria-label",
        `Trial kit, ${items.length} item${items.length === 1 ? "" : "s"}${items.length ? `, ${SITE.money(rent)} per month` : ""}`);
    });
    document.querySelectorAll("[data-kit-rent]").forEach((el) => {
      el.textContent = items.length ? `${SITE.money(rent)}/mo` : "";
      el.hidden = !items.length;
    });
  }
  // Keep tabs in sync.
  window.addEventListener("storage", (e) => {
    if (e.key !== SITE.storageKey) return;
    items = (store.get(SITE.storageKey) || []).filter((i) => CATALOG.bySku[i.sku]);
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
    root.querySelectorAll("[data-tel]").forEach((el) => (el.href = "tel:" + SITE.phone.replace(/[^\d+]/g, "")));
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
