/* Orders page: order history by reference code, and the keep-or-return report. */
(function () {
  const { SITE, CATALOG, App, KitUI, Orders } = window;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = SITE.money;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const niceDate = (iso) => new Date(iso.length === 10 ? iso + "T12:00:00" : iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  const p = (sku) => CATALOG.bySku[sku];
  const rentalsOf = (o) => o.items.filter((s) => p(s)?.rentable);
  const buysOf = (o) => o.items.filter((s) => p(s) && !p(s).rentable);
  const sum = (skus) => skus.reduce((t, s) => t + p(s).buyPriceNew, 0);

  let reporting = null; // order id with the report form open

  function itemRow(sku, o) {
    const prod = p(sku);
    let right = `<span class="oi-price">${money(prod.buyPriceNew)}</span>`;
    if (reporting === o.id && prod.rentable) {
      right = `<span class="seg" role="radiogroup" aria-label="${esc(prod.name)}">
        <label><input type="radio" name="r-${o.id}-${sku}" value="keep"> Keep</label>
        <label><input type="radio" name="r-${o.id}-${sku}" value="return" checked> Return</label>
      </span>`;
    } else if (o.status === "closed" && prod.rentable) {
      const kept = o.kept.includes(sku);
      right = `<span class="oi-price"><span class="outcome-tag ${kept ? "kept" : "returned"}">${kept ? `Kept · ${money(prod.buyPriceNew)}` : "Returned"}</span></span>`;
    }
    return `<li><span><span>${esc(prod.name)}</span><br><span class="oi-meta">${prod.sku} · ${KitUI.tierBadge(prod)}${prod.rentable ? "" : " the patient's to keep"}</span></span>${right}</li>`;
  }

  function reportSummary(o) {
    const kept = rentalsOf(o).filter((s) => $(`input[name="r-${o.id}-${s}"][value="keep"]`)?.checked);
    const back = rentalsOf(o).length - kept.length;
    return `<p><strong>${kept.length ? `${o.ref} keeps ${kept.length} item${kept.length === 1 ? "" : "s"}: ${money(sum(kept))}` : `${o.ref} keeps nothing`}</strong>${kept.length ? ", charged at retail through the payment link." : "."}</p>
      <p>${back ? `${back} item${back === 1 ? "" : "s"} go${back === 1 ? "es" : ""} back in the prepaid return box. We clean, inspect and restock ${back === 1 ? "it" : "them"}.` : "Nothing to return."}</p>`;
  }

  function orderHtml(o) {
    const closed = o.status === "closed";
    const keptTotal = sum(o.kept || []);
    return `<article class="order" id="o-${o.id}" aria-labelledby="oh-${o.id}">
      <div class="order-head">
        <h2 id="oh-${o.id}">${esc(o.ref)}</h2>
        <span class="muted">${esc(o.id)}</span>
        <span class="status ${closed ? "closed" : ""}">${closed ? "Closed" : "Trial in progress"}</span>
      </div>
      <p class="order-meta">Ordered ${niceDate(o.placed)} · ${esc(o.tier.name)} plan, ${money(o.tier.fee)}/mo · Delivered to ${o.deliverTo === "home" ? "patient's home" : "your office"}</p>
      <ul class="order-items">${[...rentalsOf(o), ...buysOf(o)].map((s) => itemRow(s, o)).join("")}</ul>
      ${reporting === o.id ? `
        <div class="report-sum" id="sum-${o.id}" role="status">${reportSummary(o)}</div>
        <div class="order-actions">
          <button type="button" class="btn btn-go" data-act="submit" data-id="${o.id}">Send report</button>
          <button type="button" class="btn btn-quiet" data-act="cancel" data-id="${o.id}">Cancel</button>
        </div>`
      : closed ? `
        <p class="report-sum">${o.kept.length ? `Kept ${o.kept.length} item${o.kept.length === 1 ? "" : "s"}, ${money(keptTotal)} charged to the patient.` : "Nothing kept."} ${rentalsOf(o).length - o.kept.length} returned. Reported ${niceDate(o.closed)}.</p>`
      : `
        <div class="order-actions">
          <button type="button" class="btn btn-go" data-act="report" data-id="${o.id}">Report keep or return</button>
          <a class="small" data-mailto-order="${o.id}" href="#">Need a swap? Email us with ${esc(o.id)}</a>
        </div>`}
    </article>`;
  }

  function render() {
    const q = $("#o-find").value.trim().toLowerCase();
    const all = Orders.all();
    const shown = all.filter((o) => !q || o.ref.toLowerCase().includes(q));
    $("#orders-empty").hidden = all.length > 0;
    $("#orders-nomatch").hidden = !all.length || shown.length > 0;
    $("#order-list").innerHTML = shown.map(orderHtml).join("");
    $$("[data-mailto-order]").forEach((a) => {
      a.href = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(`Swap request, order ${a.dataset.mailtoOrder}`)}`;
    });
  }

  function onClick(e) {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const o = Orders.get(btn.dataset.id);
    if (btn.dataset.act === "report") {
      reporting = o.id;
      render();
      $(`#o-${o.id} .seg input`)?.focus();
      App.announce(`Reporting for ${o.ref}. Choose keep or return for each item.`);
    } else if (btn.dataset.act === "cancel") {
      reporting = null;
      render();
      $(`#o-${o.id} [data-act="report"]`)?.focus();
    } else if (btn.dataset.act === "submit") {
      const kept = rentalsOf(o).filter((s) => $(`input[name="r-${o.id}-${s}"][value="keep"]`)?.checked);
      Orders.update(o.id, { status: "closed", kept, closed: new Date().toISOString() });
      reporting = null;
      render();
      $(`#oh-${o.id}`).setAttribute("tabindex", "-1");
      $(`#oh-${o.id}`).focus();
      App.announce(`Report sent for ${o.ref}. ${kept.length} kept, ${rentalsOf(o).length - kept.length} returned.`);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    render();
    $("#o-find").addEventListener("input", render);
    $("#order-list").addEventListener("click", onClick);
    $("#order-list").addEventListener("change", (e) => {
      if (reporting && e.target.matches(".seg input")) $(`#sum-${reporting}`).innerHTML = reportSummary(Orders.get(reporting));
    });
    $("#load-sample").addEventListener("click", () => { Orders.addSample(); render(); App.announce("Sample order loaded."); });
  });
})();
