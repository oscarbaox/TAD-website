/* Kit page: review list, plan, mock order, confirmation. */
(function () {
  const { SITE, CATALOG, App, KitUI, Orders } = window;
  const { Kit } = App;
  const $ = (s, r = document) => r.querySelector(s);
  const money = SITE.money;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const isoDate = (d) => d.toISOString().slice(0, 10);
  const minDate = () => { const d = new Date(); d.setDate(d.getDate() + SITE.kit.leadDays); return isoDate(d); };
  const niceDate = (iso) => new Date(iso + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

  function renderKit() {
    KitUI.list($("#kit-list"));
    KitUI.planPicker($("#kit-plan"));
    KitUI.totals($("#kit-totals"));
    $("#submit").disabled = Kit.count() === 0;
    $("#empty-err").hidden = Kit.count() > 0;
    renderPayText();
  }

  function renderPayText() {
    const t = Kit.totals();
    const ref = $("#f-ref").value.trim();
    const who = ref ? esc(ref) : "this patient";
    $("#pay-text").innerHTML = `<strong>Your patient pays, not you.</strong> After you order, we email you a secure payment link for ${who}. Pass it to your patient or their family. They pay ${t.tier ? `the ${esc(t.tier.name)} plan fee (${money(t.fee)} a month)` : "the monthly plan fee"}${t.buyNew ? ` and ${money(t.buyNew)} for items sold new` : ""} there, and later pay for anything they keep.`;
  }

  function renderAddressHint() {
    const home = $('input[name="shipTo"]:checked').value === "home";
    $("#f-address-hint").textContent = home
      ? `Within ${SITE.serviceArea}. Just the street address; no patient name needed. Home delivery is still being tested and may cost extra.`
      : `Within ${SITE.serviceArea}. We deliver to you so you can bring the kit to the home visit and set it up.`;
  }

  function setError(id, bad) {
    const el = $(`#${id}`), err = $(`#${id}-err`);
    el.setAttribute("aria-invalid", String(bad));
    if (err) {
      err.hidden = !bad;
      if (bad) el.setAttribute("aria-errormessage", `${id}-err`); else el.removeAttribute("aria-errormessage");
    }
    return bad;
  }

  // Light nudge if a reference code looks like "Firstname Lastname".
  function checkRef() {
    const v = $("#f-ref").value.trim();
    $("#f-ref-warn").hidden = !/^[A-Z][a-z]+(\s+[A-Z][a-z]+)+$/.test(v);
    renderPayText();
  }

  function submit(e) {
    e.preventDefault();
    if (!Kit.count()) { $("#empty-err").hidden = false; return; }
    const f = e.target;
    const checks = [
      ["f-name", !f.elements.name.value.trim()],
      ["f-email", !f.email.value.trim() || !f.email.checkValidity()],
      ["f-clinic", !f.clinic.value.trim()],
      ["f-ref", !f.ref.value.trim()],
      ["f-address", !f.address.value.trim()],
      ["f-date", !f.date.value || f.date.value < minDate()],
    ];
    const firstBad = checks.map(([id, bad]) => setError(id, bad) && id).find(Boolean);
    if (firstBad) { $(`#${firstBad}`).focus(); return; }

    const t = Kit.totals();
    const ref = f.ref.value.trim();
    const order = Orders.add({
      ref, needBy: f.date.value, deliverTo: f.shipTo.value, clinic: f.clinic.value.trim(),
      tier: { id: t.tier.id, name: t.tier.name, fee: t.tier.fee },
      items: [...Kit.rentals(), ...Kit.purchases()].map((i) => i.sku),
    });

    const line = (skus) => skus.map((s) => `${esc(s)} ${esc(CATALOG.bySku[s].name)}`).join("<br>");
    const rentals = Kit.rentals().map((i) => i.sku), buys = Kit.purchases().map((i) => i.sku);
    const rows = [
      ["Order", order.id],
      ["Reference code", esc(ref)],
      ["OT", `${esc(f.elements.name.value.trim())}, ${esc(f.clinic.value.trim())}`],
      ["Deliver to", f.shipTo.value === "home" ? "Patient's home" : "Your office or clinic"],
      ["Needed by", niceDate(f.date.value)],
      ["Plan", `${esc(t.tier.name)}, ${money(t.fee)} a month`],
      [`Rentals (${rentals.length})`, line(rentals) || '<span class="muted">None</span>'],
      ...(buys.length ? [[`Sold new (${buys.length})`, `${line(buys)}<br><span class="muted">${money(t.buyNew)}, the patient keeps these</span>`]] : []),
      ["If everything is kept", money(t.keepAll)],
    ];
    $("#confirm-rows").innerHTML = rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join("");
    $("#confirm-lede").textContent = `We'll confirm delivery by email at ${f.email.value.trim()}. Demo only: nothing was sent or charged.`;
    const steps = [
      `We email you a payment link for ${ref}. Pass it to your patient or their family; they pay ${money(t.keepNothing)} to start.`,
      f.shipTo.value === "home" ? `We deliver the kit to the patient's home by ${niceDate(f.date.value)}.` : `We deliver the kit to your office by ${niceDate(f.date.value)}. Bring it to the home visit and set it up.`,
      `During the month, swap or add any ${t.tier.name}-tier item at no extra cost.`,
      `When the trial ends, report what ${ref} keeps on your Orders page. We charge the retail price through the same link, and the rest goes back in the prepaid return box.`,
    ];
    $("#next-steps").innerHTML = steps.map((s) => `<li>${esc(s)}</li>`).join("");

    Kit.clear(); // the kit is now an order
    $("#checkout").hidden = true;
    $("#confirm").hidden = false;
    $("#confirm").focus();
    window.scrollTo(0, 0);
    document.title = `Kit ordered — ${SITE.name}`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderKit();
    renderAddressHint();
    Kit.onChange(() => { if ($("#confirm").hidden) renderKit(); });
    $("#f-date").min = minDate();
    $("#f-ref").addEventListener("input", checkRef);
    document.querySelectorAll('input[name="shipTo"]').forEach((r) => r.addEventListener("change", renderAddressHint));
    // Clear a field's error as soon as it's corrected.
    $("#kit-form").addEventListener("input", (e) => {
      const el = e.target;
      if (el.getAttribute("aria-invalid") !== "true") return;
      const ok = el.type === "date" ? el.value && el.value >= minDate() : el.value.trim() && el.checkValidity();
      if (ok) setError(el.id, false);
    });
    $("#kit-form").addEventListener("submit", submit);
  });
})();
