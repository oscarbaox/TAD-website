/* Patient and family pages: landing (index) and equipment. Explains the service; no ordering. */
(function () {
  const { SITE, CATALOG, SHOP, App } = window;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = SITE.money;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const tierOf = (sku) => SITE.tierFor(CATALOG.bySku[sku].buyPriceNew);
  function thumb(sku, alt = "") {
    const s = SHOP.bySku[sku];
    const inner = s.photo ? `<img src="${esc(s.photo)}" alt="${esc(alt)}">` : window.picture(s.picture, alt);
    return `<span class="pic-bg" data-room="${s.room}">${inner}</span>`;
  }
  const itemsWord = (n) => `${n} item${n === 1 ? "" : "s"}`;

  // ── Product card (no ordering: shows the plan it's in and the price to keep it) ──
  function cardHtml(item, { details = true, h = "h3" } = {}) {
    const p = CATALOG.bySku[item.sku];
    const t = tierOf(p.sku);
    return `<li class="card" id="item-${p.sku}" data-room="${item.room}">
      <a href="equipment.html#item-${p.sku}" tabindex="-1" aria-hidden="true">${thumb(p.sku)}</a>
      <div class="body">
        <${h}><a href="equipment.html#item-${p.sku}">${esc(item.name)}</a></${h}>
        <p class="helps">${esc(item.helps)}</p>
        <span class="plan-tag ${t.id}">In the ${money(t.fee)} plan</span>
        <p class="price"><span class="buy">Keep it for ${money(p.buyPriceNew)}</span></p>
        ${details ? `<ul class="facts">${item.facts.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
        <details><summary>More about this item</summary>
          <dl>
            <dt>Size</dt><dd>${esc(p.dimensions)}</dd>
            ${p.specs.capacity && p.specs.capacity !== "—" ? `<dt>Holds up to</dt><dd>${esc(p.specs.capacity)}</dd>` : ""}
            <dt>Comes with</dt><dd>${esc(p.inBox)}</dd>
            <dt>Cleaning</dt><dd>Inspected and deep-cleaned before every delivery.</dd>
          </dl>
        </details>` : ""}
      </div>
    </li>`;
  }

  // ── Landing ───────────────────────────────────────────────────────────
  function initLanding() {
    if (!$("#example-kit")) return;
    // Example kit: the plan is set by its most expensive item.
    const tier = SITE.tierFor(Math.max(...SHOP.example.map((s) => CATALOG.bySku[s].buyPriceNew)));
    const value = SHOP.example.reduce((s, sku) => s + CATALOG.bySku[sku].buyPriceNew, 0);
    $("#example-list").innerHTML = SHOP.example.map((sku) =>
      `<li><span class="thumb">${thumb(sku)}</span><span>${esc(SHOP.bySku[sku].name)}</span><span class="rent">${money(CATALOG.bySku[sku].buyPriceNew)}</span></li>`).join("");
    $("#example-total").textContent = `${money(tier.fee)} a month`;
    $("#example-value").textContent = money(value);

    // Plans
    $("#plans").innerHTML = SITE.tiers.map((t) =>
      `<li><div class="fee">${money(t.fee)}<small> a month</small></div><p><strong>${esc(t.plain)}</strong></p><p class="ex">Items up to ${money(Math.ceil(t.maxPrice))} each</p></li>`).join("");

    // "What does it cost?" worked example
    const c = CATALOG.bySku[SHOP.costExample];
    const ct = tierOf(c.sku);
    const cName = SHOP.bySku[c.sku].name.toLowerCase();
    $("#cost-text").innerHTML = `For example, a ${esc(cName)} is in the <strong>${money(ct.fee)} plan</strong>. In a store it costs about <strong>${money(c.buyPriceNew)}</strong>, and many stores won't take an opened bathroom item back.`;
    $("#cost-keep-thumb").innerHTML = thumb(c.sku);
    $("#cost-return-thumb").innerHTML = thumb(c.sku);
    $("#cost-keep").textContent = `Pay the store price, ${money(c.buyPriceNew)}, and it's yours.`;
    $("#cost-return").textContent = `Your OT sends it back. You've only paid for your plan.`;

    $("#featured").innerHTML = SHOP.featured.map((sku) => cardHtml(SHOP.bySku[sku], { details: false })).join("");
  }

  // ── Equipment page ────────────────────────────────────────────────────
  function initEquipment() {
    const grid = $("#shop-grid");
    if (!grid) return;
    grid.innerHTML = SHOP.items.map((i) => cardHtml(i)).join("");

    const rooms = $("#rooms");
    rooms.innerHTML = [{ id: "all", name: "Everything" }, ...SHOP.rooms].map((r) =>
      `<li><button type="button" data-room="${r.id}" aria-pressed="${r.id === "all"}">${esc(r.name)}</button></li>`).join("");
    rooms.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-room]");
      if (!b) return;
      $$("button", rooms).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      const room = b.dataset.room;
      let n = 0;
      $$(".card", grid).forEach((card) => { const show = room === "all" || card.dataset.room === room; card.hidden = !show; n += show; });
      App.announce(`Showing ${itemsWord(n)}${room === "all" ? "" : ` for the ${b.textContent.toLowerCase()}`}.`);
    });

    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }

  // ── "Ask your OT": email this page, or print it ────────────────────────
  function initAsk() {
    const url = location.href.split("#")[0].replace(/equipment\.html$/, "index.html");
    $$("[data-share-ot]").forEach((a) => {
      const subject = `Could we try ${SITE.name}?`;
      const body = `Hi,\n\nI read about ${SITE.name}. Occupational therapists can order a kit of home equipment for a patient to try for a month, and the patient keeps only what helps.\n\nCould we try it?\n\n${url}\n`;
      a.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
    $$("[data-print]").forEach((b) => b.addEventListener("click", () => window.print()));
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLanding();
    initEquipment();
    initAsk();
  });
})();
