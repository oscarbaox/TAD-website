/* Trial-kit list, plan picker and totals, shared by the catalog drawer and the kit page. */
(function () {
  const { SITE, CATALOG, App } = window;
  const { Kit } = App;
  const money = SITE.money;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Short label for an item's place in the kit.
  function itemLabel(p) {
    if (!p.rentable) return "Sold new, the patient keeps it";
    return `${SITE.tierFor(p.buyPriceNew).name} tier rental`;
  }
  function tierBadge(p) {
    if (!p.rentable) return `<span class="tier-badge tb-buy" title="Sold new only, never rented">Buy only</span>`;
    const t = SITE.tierFor(p.buyPriceNew);
    return `<span class="tier-badge tb-${t.id}" title="${esc(t.name)} tier: in plans from ${money(t.fee)} a month">${esc(t.name)}</span>`;
  }

  function list(container, { onRemove } = {}) {
    const items = Kit.items();
    if (!items.length) {
      container.innerHTML = `<p class="kit-empty">Your kit is empty. Add items from the <a href="catalog.html">catalog</a>.</p>`;
      return;
    }
    // Rentals first, then purchases.
    const sorted = [...Kit.rentals(), ...Kit.purchases()];
    container.innerHTML = `<ul class="kit-list">${sorted.map((i) => {
      const p = CATALOG.bySku[i.sku];
      return `<li class="${p.rentable ? "" : "is-buy"}">
        <a class="k-name" href="catalog.html#${p.sku}">${esc(p.name)}</a>
        <span class="k-meta">${p.sku} · ${tierBadge(p)}</span>
        <span class="k-price"><strong>${money(p.buyPriceNew)}</strong><span class="k-buy">${p.rentable ? "to keep" : "sold new"}</span></span>
        <span class="k-remove"><button type="button" class="remove-btn" data-remove="${p.sku}" aria-label="Remove ${esc(p.name)} from kit">Remove</button></span>
      </li>`;
    }).join("")}</ul>`;
    container.querySelectorAll("[data-remove]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const sku = btn.dataset.remove;
        Kit.remove(sku);
        const t = Kit.tier();
        App.announce(`${CATALOG.bySku[sku].name} removed from kit.${t ? ` Plan: ${t.name}, ${money(t.fee)} a month.` : ""}`);
        onRemove?.();
      }));
  }

  // Plan picker: the OT can choose a higher plan than the items need (to leave
  // room for swaps), never a lower one.
  function planPicker(container) {
    const req = Kit.requiredTier();
    const cur = Kit.tier();
    const top = Kit.priciestRental();
    container.innerHTML = `
      <fieldset class="plan-pick" data-ph="PLACEHOLDER">
        <legend>Patient's monthly plan</legend>
        <div class="plan-opts">${SITE.tiers.map((t) => {
          const tooLow = req && SITE.tierIndex(t.id) < SITE.tierIndex(req.id);
          return `<label class="plan-opt${tooLow ? " is-off" : ""}">
            <input type="radio" name="plan" value="${t.id}" ${cur?.id === t.id ? "checked" : ""} ${tooLow || !req ? "disabled" : ""}>
            <span class="po-name">${esc(t.name)}</span>
            <span class="po-fee">${money(t.fee)}<small>/mo</small></span>
            <span class="po-covers">${esc(t.covers)}</span>
          </label>`;
        }).join("")}</div>
        <p class="plan-why">${!req ? "The plan is set by the most expensive rental item in the kit."
          : top ? `${esc(top.name)} (${money(top.buyPriceNew)}) needs at least the ${esc(req.name)} plan. Pick a higher plan to leave room for swaps.`
          : `Items sold new don't need a higher plan.`}</p>
      </fieldset>`;
    container.querySelectorAll('input[name="plan"]').forEach((r) =>
      r.addEventListener("change", () => {
        Kit.setTier(r.value);
        App.announce(`Plan set to ${Kit.tier().name}, ${money(Kit.tier().fee)} a month.`);
      }));
  }

  function totals(container) {
    const n = Kit.count(), max = SITE.kit.maxItems;
    const t = Kit.totals();
    const nr = Kit.rentals().length, nb = Kit.purchases().length;
    container.innerHTML = `
      <div class="small"><strong>${n} of ${max}</strong> items out at once</div>
      <div class="kit-meter" role="progressbar" aria-label="Items in kit" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${n}"><span style="width:${(n / max) * 100}%"></span></div>
      <div class="kit-price" data-ph="PLACEHOLDER">
        <span class="kp-label">${t.tier ? `${esc(t.tier.name)} plan, per month` : "Monthly plan"}</span>
        <span class="kp-value">${money(t.fee)}</span>
        <span class="kp-sub">${t.tier ? `Unlimited rentals and swaps in the ${esc(t.tier.name)} tier` : "Set by the most expensive rental item"}</span>
      </div>
      <dl class="totals" data-ph="PLACEHOLDER">
        <dt>Rental items (${nr}), value at retail</dt><dd>${money(t.valueOut)}</dd>
        ${nb ? `<dt>Sold new (${nb}), patient keeps</dt><dd>${money(t.buyNew)}</dd>` : ""}
        <dt>Patient pays if they keep nothing</dt><dd>${money(t.keepNothing)}</dd>
        <dt class="grand">Patient pays if they keep everything</dt><dd class="grand">${money(t.keepAll)}</dd>
      </dl>
      <p class="kit-note">The patient pays through a payment link we send you to pass on. The plan fee covers delivery, cleaning and wear${SITE.kit.feeCreditedToPurchases ? " and is credited toward items kept" : "; it isn't credited toward items kept"}. Items kept are charged at the retail price shown.</p>`;
  }

  window.KitUI = { list, totals, planPicker, tierBadge, itemLabel };
})();
