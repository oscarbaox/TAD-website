/* Trial-kit list + totals, shared by the catalog drawer and the kit page. */
(function () {
  const { SITE, CATALOG, App } = window;
  const { Kit } = App;
  const money = SITE.money;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function condLabel(i) {
    const p = CATALOG.bySku[i.sku];
    if (p.cleaningClass === "C") return "Demo unit in session; ships new if kept";
    return i.cond === "refurb" ? "Refurbished" : "New";
  }

  function list(container, { onRemove } = {}) {
    const items = Kit.items();
    if (!items.length) {
      container.innerHTML = `<p class="kit-empty">Your kit is empty. Add items from the <a href="catalog.html">catalog</a>; up to ${SITE.kit.maxItems} per kit.</p>`;
      return;
    }
    container.innerHTML = `<ul class="kit-list">${items.map((i) => {
      const p = CATALOG.bySku[i.sku];
      const anchor = i.cond === "refurb" ? `${p.sku}-R` : p.sku;
      return `<li>
        <a class="k-name" href="catalog.html#${anchor}">${esc(p.name)}</a>
        <span class="k-meta">${p.sku} · ${esc(condLabel(i))}</span>
        <span class="k-price"><strong>${money(Kit.rent(i))}<span class="per">/mo</span></strong><span class="k-buy ${i.cond === "refurb" ? "price-refurb" : ""}">Buy ${money(Kit.price(i))}</span></span>
        <span class="k-remove"><button type="button" class="remove-btn" data-remove="${i.sku}:${i.cond}" aria-label="Remove ${esc(p.name)} from kit">Remove</button></span>
      </li>`;
    }).join("")}</ul>`;
    container.querySelectorAll("[data-remove]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const [sku, cond] = btn.dataset.remove.split(":");
        Kit.remove(sku, cond);
        App.announce(`${CATALOG.bySku[sku].name} removed from kit.`);
        onRemove?.();
      }));
  }

  function totals(container) {
    const n = Kit.count(), max = SITE.kit.maxItems;
    const t = Kit.totals();
    container.innerHTML = `
      <div class="small"><strong>${n} of ${max}</strong> items</div>
      <div class="kit-meter" role="progressbar" aria-label="Items in kit" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${n}"><span style="width:${(n / max) * 100}%"></span></div>
      <div class="kit-price" data-ph="PLACEHOLDER">
        <span class="kp-label">Kit price${SITE.kit.trialMonths === 1 ? ", first month" : ` for ${SITE.kit.trialMonths} months`}</span>
        <span class="kp-value">${money(t.rent)}</span>
        <span class="kp-sub">${n ? `Sum of ${n} item rent${n === 1 ? "" : "s"}` : "Each item adds its monthly rent"}</span>
      </div>
      <dl class="totals" data-ph="PLACEHOLDER">
        <dt>Patient pays if they keep nothing</dt><dd>${money(t.rent)}</dd>
        <dt>Value of items in kit</dt><dd>${money(t.keepAll)}</dd>
        <dt class="grand">Patient pays if they keep everything</dt><dd class="grand">${money(t.keepAllTotal)}</dd>
      </dl>
      <p class="kit-note">${SITE.kit.rentCreditedToPurchases ? "Rent paid is credited toward anything your patient keeps. " : ""}${SITE.kit.extendable ? "Need longer? Extensions are billed monthly at the same rent. " : ""}Returns use the prepaid label in the box.</p>`;
  }

  window.KitUI = { list, totals, condLabel };
})();
