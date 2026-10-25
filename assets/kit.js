/* Kit page: review list, mock checkout, confirmation. */
(function () {
  const { SITE, CATALOG, App, KitUI } = window;
  const { Kit } = App;
  const $ = (s, r = document) => r.querySelector(s);
  const money = SITE.money;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const isoDate = (d) => d.toISOString().slice(0, 10);
  const minDate = () => { const d = new Date(); d.setDate(d.getDate() + 2); return isoDate(d); };

  function renderKit() {
    KitUI.list($("#kit-list"));
    KitUI.totals($("#kit-totals"));
    $("#submit").disabled = Kit.count() === 0;
    $("#empty-err").hidden = Kit.count() > 0;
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
  }

  function submit(e) {
    e.preventDefault();
    if (!Kit.count()) { $("#empty-err").hidden = false; return; }
    const f = e.target;
    const checks = [
      ["f-name", !f.elements.name.value.trim()],
      ["f-email", !f.email.value.trim() || !f.email.checkValidity()],
      ["f-clinic", !f.clinic.value.trim()],
      ["f-address", !f.address.value.trim()],
      ["f-date", !f.date.value || f.date.value < minDate()],
    ];
    const firstBad = checks.map(([id, bad]) => setError(id, bad) && id).find(Boolean);
    if (firstBad) { $(`#${firstBad}`).focus(); return; }

    const t = Kit.totals();
    const reqId = "K-" + String(Math.floor(10000 + Math.random() * 89999));
    const arrive = new Date(f.date.value + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    const items = Kit.items().map((i) => {
      const p = CATALOG.bySku[i.sku];
      return `${esc(p.sku)} ${esc(p.name)} <span class="muted">(${esc(KitUI.condLabel(i))})</span>`;
    });
    const rows = [
      ["Request", reqId],
      ["OT", `${esc(f.elements.name.value.trim())}, ${esc(f.clinic.value.trim())}`],
      ["Ship to", f.shipTo.value === "home" ? "Patient's home" : "Clinic"],
      ["Arrive by", arrive],
      ["Reference code", esc(f.ref.value.trim()) || '<span class="muted">None</span>'],
      [`Items (${items.length})`, items.join("<br>")],
      ["Kit price", `${money(t.rent)} for the first month${SITE.kit.rentCreditedToPurchases ? ", credited toward anything kept" : ""}`],
      ["If everything is kept", money(t.keepAllTotal)],
    ];
    $("#confirm-rows").innerHTML = rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join("");
    $("#confirm-lede").textContent = `We'll confirm shipping by email at ${f.email.value.trim()}. Demo only: nothing was sent or charged.`;

    $("#checkout").hidden = true;
    $("#confirm").hidden = false;
    $("#confirm").focus();
    window.scrollTo(0, 0);
    document.title = `Kit requested — ${SITE.name}`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderKit();
    Kit.onChange(renderKit);
    $("#f-date").min = minDate();
    $("#f-ref").addEventListener("input", checkRef);
    // Clear a field's error as soon as it's corrected.
    $("#kit-form").addEventListener("input", (e) => {
      const el = e.target;
      if (el.getAttribute("aria-invalid") !== "true") return;
      const ok = el.type === "date" ? el.value && el.value >= minDate() : el.value.trim() && el.checkValidity();
      if (ok) setError(el.id, false);
    });
    $("#kit-form").addEventListener("submit", submit);
    $("#new-kit").addEventListener("click", () => Kit.clear());
  });
})();
