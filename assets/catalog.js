/* Catalog: renders every family table once, then filters rows in place. */
(function () {
  const { SITE, CATALOG, App, KitUI } = window;
  const { Kit } = App;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = SITE.money;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const INSTALL = { none: "None", "clamp-on": "Clamp-on, tool-free", "tension-mount": "Tension-mounted, no screws", freestanding: "Freestanding" };

  // ── Search index ──────────────────────────────────────────────────────
  const norm = (s) => s.toLowerCase().replace(/[’']s\b/g, "").replace(/[’'"]/g, "").replace(/[^a-z0-9.\-/ ]+/g, " ").replace(/\s+/g, " ").trim();
  // Index text also splits on "-" and "/" so "up" finds "built-up" and "pull" finds "push/pull".
  const indexText = (s) => { const n = norm(s); return " " + n + " " + n.replace(/[-/]/g, " "); };
  const index = new Map(); // sku → { text, good:Set }
  for (const p of CATALOG.products) {
    const fam = CATALOG.famById[p.family];
    const cat = CATALOG.catById[p.category];
    index.set(p.sku, {
      text: indexText([p.sku, p.name, fam.name, cat.name, ...p.synonyms, ...p.goodFor, ...Object.values(p.specs), p.notes, p.materials].join(" ")),
      good: new Set(p.goodFor),
    });
  }

  // A query is split into terms; every term must match. A term that names a
  // condition ("parkinson's", "stroke") matches the goodFor tags it maps to.
  function parseQuery(q) {
    let rest = norm(q);
    const terms = [];
    // Multi-word conditions first ("low vision").
    for (const key of Object.keys(SITE.conditionSynonyms).filter((k) => k.includes(" "))) {
      if (rest.includes(key)) { terms.push({ word: key, tags: SITE.conditionSynonyms[key] }); rest = rest.replace(key, " "); }
    }
    for (const w of rest.split(" ").filter(Boolean)) {
      terms.push({ word: w, tags: SITE.conditionSynonyms[w] || null });
    }
    return terms;
  }
  function matches(sku, terms) {
    const ix = index.get(sku);
    // Match at word starts so "reach" finds "reacher" but "ra" doesn't match "tray".
    return terms.every((t) => (t.tags && t.tags.some((g) => ix.good.has(g))) || ix.text.includes(" " + t.word));
  }

  // ── Render ────────────────────────────────────────────────────────────
  const colsFor = (fam) => fam.cols.filter((c) => c.key !== "type");

  function rowHtml(p, fam, cond) {
    const id = cond === "refurb" ? `${p.sku}-R` : p.sku;
    const cols = colsFor(fam);
    const isC = p.cleaningClass === "C";
    const price = cond === "refurb"
      ? `<span class="price-refurb">${money(p.buyPriceRefurb)}</span><span class="price-was"><span class="sr-only">was </span>${money(p.buyPriceNew)}</span>`
      : money(p.buyPriceNew);
    const condHtml = cond === "refurb" ? `<span class="cond cond-refurb">Refurb</span>`
      : isC ? `<span class="cond cond-newonly">New only</span>` : `<span class="cond">New</span>`;
    const add = p.inStock
      ? `<span class="added-note" aria-hidden="true"></span><button type="button" class="add-btn" data-add="${p.sku}" data-cond="${cond}"></button>`
      : `<span class="oos">Out of stock</span>`;
    return `<tr class="row" id="${id}" data-sku="${p.sku}" data-cond="${cond}">
      <td class="sku-cell" data-label="Item #"><button type="button" class="sku-btn" aria-expanded="false" aria-controls="d-${id}">${p.sku}${cond === "refurb" ? "-R" : ""}</button></td>
      <td class="name-cell" data-label="Item">${esc(p.name)}</td>
      ${cols.map((c) => `<td data-label="${esc(c.label)}" class="${c.num ? "n" : ""}">${esc(p.specs[c.key] ?? "—")}</td>`).join("")}
      <td data-label="Clean"><span class="cc cc-${p.cleaningClass}" title="${esc(CATALOG.cleaningClasses[p.cleaningClass].label + ": " + CATALOG.cleaningClasses[p.cleaningClass].short)}"><span aria-hidden="true">${p.cleaningClass}</span><span class="sr-only">Class ${p.cleaningClass}, ${esc(CATALOG.cleaningClasses[p.cleaningClass].short)}</span></span></td>
      <td data-label="Condition">${condHtml}</td>
      <td data-label="Rent / mo" class="n rent-cell">${money(p.rentMonthly)}</td>
      <td data-label="Buy" class="n">${price}</td>
      <td class="add-cell">${add}</td>
    </tr>`;
  }

  function detailHtml(p, cond, colspan) {
    const id = cond === "refurb" ? `${p.sku}-R` : p.sku;
    const cc = CATALOG.cleaningClasses[p.cleaningClass];
    const fam = CATALOG.famById[p.family];
    const specs = Object.entries(p.specs).map(([k, v]) => {
      const col = fam.cols.find((c) => c.key === k);
      return `${esc(col ? col.label : k)}: ${esc(v)}`;
    }).join(" · ");
    return `<tr class="detail" id="d-${id}"><td colspan="${colspan}">
      <div class="detail-grid">
        <div class="detail-wide"><h4>Clinical notes</h4><p>${esc(p.notes)}</p></div>
        <div><h4>Good for</h4><div class="tags">${p.goodFor.map((g) => `<span class="tag">${esc(g)}</span>`).join("")}</div></div>
        <div><h4>Specs</h4><p>${specs}</p></div>
        <div><h4>Dimensions</h4><p>${esc(p.dimensions)}</p></div>
        <div><h4>Materials</h4><p>${esc(p.materials)}</p></div>
        <div><h4>In the box</h4><p>${esc(p.inBox)}</p></div>
        <div><h4>Install</h4><p>${esc(INSTALL[p.install])}</p></div>
        <div><h4>Cleaning</h4><p><strong>${cc.label}.</strong> ${esc(cc.desc)}</p></div>
        <div><h4>Price</h4><p><strong>${money(p.rentMonthly)}/month</strong> in a trial kit</p><p>Buy: ${money(p.buyPriceNew)} new${p.refurbAvailable ? ` · <span class="price-refurb">${money(p.buyPriceRefurb)} refurbished</span>` : ""}</p></div>
        <div><h4>Link</h4><p><button type="button" class="copy-link" data-copy="${id}">Copy link to ${id}</button></p></div>
      </div>
    </td></tr>`;
  }

  function render() {
    $("#cat-sections").innerHTML = CATALOG.categories.map((cat) => {
      const fams = CATALOG.families.filter((f) => f.category === cat.id);
      return `<section class="cat-section" id="cat-${cat.id}" data-cat="${cat.id}" aria-labelledby="h-${cat.id}">
        <h2 class="cat-title" id="h-${cat.id}"><span class="swatch" style="background:${cat.swatch}" aria-hidden="true"></span>${esc(cat.name)}</h2>
        ${fams.map((fam) => {
          const prods = CATALOG.products.filter((p) => p.family === fam.id);
          const cols = colsFor(fam);
          return `<div class="family" id="${fam.id}" data-fam="${fam.id}">
            <div class="fam-head">
              <span class="fam-icon">${window.icon(fam.icon, 26)}</span>
              <div><h3>${esc(fam.name)}</h3><p>${esc(fam.desc)}</p></div>
            </div>
            <div class="table-scroll"><table class="spec">
              <caption class="sr-only">${esc(fam.name)}: specifications and prices</caption>
              <thead><tr>
                <th scope="col">Item #</th><th scope="col">Item</th>
                ${cols.map((c) => `<th scope="col" class="${c.num ? "n" : ""}">${esc(c.label)}</th>`).join("")}
                <th scope="col"><abbr title="Cleaning class">Clean</abbr></th><th scope="col">Cond.</th><th scope="col" class="n"><abbr title="Rent per month in a trial kit">Rent/mo</abbr></th><th scope="col" class="n">Buy</th><th scope="col"><span class="sr-only">Add to kit</span></th>
              </tr></thead>
              <tbody>${prods.map((p) => rowHtml(p, fam, "new") + (p.refurbAvailable ? rowHtml(p, fam, "refurb") : "")).join("")}</tbody>
            </table></div>
          </div>`;
        }).join("")}
      </section>`;
    }).join("");

    $("#rail-cats").innerHTML = CATALOG.categories.map((c) =>
      `<li data-cat="${c.id}"><a href="#cat-${c.id}"><span class="swatch" style="background:${c.swatch}" aria-hidden="true"></span>${esc(c.name)}<span class="count"></span></a></li>`).join("");
  }

  // ── Add-to-kit buttons ───────────────────────────────────────────────
  function paintButtons() {
    $$(".add-btn").forEach((btn) => {
      const { add: sku, cond } = btn.dataset;
      const p = CATALOG.bySku[sku];
      const label = `${p.name}${cond === "refurb" ? ", refurbished" : ""}`;
      const inKit = Kit.has(sku, cond);
      btn.classList.toggle("in", inKit);
      btn.setAttribute("aria-pressed", String(inKit));
      btn.innerHTML = inKit ? "✓ In kit" : "+ Add";
      btn.setAttribute("aria-label", inKit ? `${label} is in your kit. Activate to remove.` : `Add ${label} to kit`);
    });
  }
  const noteTimers = new WeakMap();
  function flashNote(row, text, ok = true) {
    const note = row.querySelector(".added-note");
    if (!note) return;
    note.textContent = text;
    note.style.color = ok ? "" : "var(--stop)";
    clearTimeout(noteTimers.get(note));
    noteTimers.set(note, setTimeout(() => (note.textContent = ""), 2600));
  }
  function onAdd(btn) {
    const { add: sku, cond } = btn.dataset;
    const p = CATALOG.bySku[sku];
    const row = btn.closest("tr");
    if (Kit.has(sku, cond)) {
      Kit.remove(sku, cond);
      flashNote(row, `Removed · kit ${money(Kit.totals().rent)}/mo`);
      App.announce(`${p.name} removed from kit. ${Kit.count()} of ${SITE.kit.maxItems} items, ${money(Kit.totals().rent)} per month.`);
      return;
    }
    const r = Kit.add(sku, cond);
    if (r.ok) {
      flashNote(row, `Added · kit ${money(Kit.totals().rent)}/mo`);
      App.announce(`${p.name} added to kit, ${money(p.rentMonthly)} per month. Kit is now ${Kit.count()} of ${SITE.kit.maxItems} items, ${money(Kit.totals().rent)} per month.`);
    } else if (r.reason === "full") {
      flashNote(row, `Kit is full (${SITE.kit.maxItems})`, false);
      App.announce(`Your kit is full. Kits hold up to ${SITE.kit.maxItems} items.`);
    }
  }

  // ── Expand rows ──────────────────────────────────────────────────────
  function toggleRow(row, open) {
    const btn = row.querySelector(".sku-btn");
    const willOpen = open ?? btn.getAttribute("aria-expanded") !== "true";
    let detail = row.nextElementSibling?.classList.contains("detail") ? row.nextElementSibling : null;
    if (willOpen && !detail) {
      const p = CATALOG.bySku[row.dataset.sku];
      row.insertAdjacentHTML("afterend", detailHtml(p, row.dataset.cond, row.children.length));
      detail = row.nextElementSibling;
    }
    btn.setAttribute("aria-expanded", String(willOpen));
    row.classList.toggle("open", willOpen);
    if (detail) detail.hidden = !willOpen;
  }

  // ── Filtering ────────────────────────────────────────────────────────
  function applyFilters() {
    const q = $("#q").value;
    const terms = parseQuery(q);
    const fRefurb = $("#f-refurb").checked;
    const fNoInstall = $("#f-noinstall").checked;
    const fStock = $("#f-stock").checked;
    const classes = new Set($$('input[name="clean"]:checked').map((i) => i.value));

    const okSku = new Set(CATALOG.products.filter((p) =>
      (!fRefurb || p.refurbAvailable) &&
      (!fNoInstall || p.install === "none" || p.install === "freestanding") &&
      (!fStock || p.inStock) &&
      classes.has(p.cleaningClass) &&
      (!terms.length || matches(p.sku, terms))).map((p) => p.sku));

    const shownSkus = new Set();
    $$("tr.row").forEach((tr) => {
      // With the refurb filter on, show only refurb rows.
      const vis = okSku.has(tr.dataset.sku) && (!fRefurb || tr.dataset.cond === "refurb");
      tr.hidden = !vis;
      const d = tr.nextElementSibling?.classList.contains("detail") ? tr.nextElementSibling : null;
      if (d) d.hidden = !vis || tr.querySelector(".sku-btn").getAttribute("aria-expanded") !== "true";
      if (vis) shownSkus.add(tr.dataset.sku);
    });
    $$(".family").forEach((f) => (f.hidden = !f.querySelector("tr.row:not([hidden])")));
    $$(".cat-section").forEach((s) => (s.hidden = !s.querySelector(".family:not([hidden])")));

    for (const li of $$("#rail-cats li")) {
      const n = new Set($$(`#cat-${li.dataset.cat} tr.row:not([hidden])`).map((tr) => tr.dataset.sku)).size;
      li.querySelector(".count").textContent = n;
      li.classList.toggle("empty", n === 0);
    }

    const shown = shownSkus.size, total = CATALOG.products.length;
    $("#result-count").textContent = shown !== total ? `${shown} of ${total} products` : `${total} products`;
    $("#empty").hidden = shown > 0;

    const tags = [...new Set(terms.flatMap((t) => t.tags || []))];
    $("#match-hint").innerHTML = tags.length ? `Including items good for: <b>${tags.map(esc).join(", ")}</b>` : "";

    // Keep ?q= in the URL so a search can be shared.
    const url = new URL(location.href);
    if (q.trim()) url.searchParams.set("q", q.trim()); else url.searchParams.delete("q");
    try { history.replaceState(null, "", url); } catch { /* file:// in some browsers */ }
  }

  function resetAll() {
    $("#q").value = "";
    $("#f-refurb").checked = $("#f-noinstall").checked = $("#f-stock").checked = false;
    $$('input[name="clean"]').forEach((i) => (i.checked = true));
    applyFilters();
    $("#q").focus();
  }

  // ── Kit drawer ───────────────────────────────────────────────────────
  function renderDrawer() {
    KitUI.list($("#drawer-list"));
    KitUI.totals($("#drawer-totals"));
    const empty = Kit.count() === 0;
    $("#drawer-checkout").setAttribute("aria-disabled", String(empty));
    $("#drawer-checkout").style.display = empty ? "none" : "";
  }

  // ── Deep links: #RG-102, #RG-102-R, #cat-bathing, #tub-safety ────────
  function openHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    if (el.matches("tr.row")) {
      if (el.hidden) resetAll();
      toggleRow(el, true);
      el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
      el.querySelector(".sku-btn").focus({ preventScroll: true });
    }
    el.scrollIntoView({ block: el.matches("tr.row") ? "center" : "start" });
  }

  // ── Rail: highlight the category in view ─────────────────────────────
  function trackCategory() {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        $$("#rail-cats a").forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === `#${e.target.id}`)));
      }
    }, { rootMargin: "-20% 0px -70% 0px" });
    $$(".cat-section").forEach((s) => io.observe(s));
  }

  document.addEventListener("DOMContentLoaded", () => {
    render();
    paintButtons();

    const q = new URL(location.href).searchParams.get("q");
    if (q) $("#q").value = q;
    applyFilters();

    $("#q").addEventListener("input", applyFilters);
    $("#q").addEventListener("keydown", (e) => {
      if (e.key === "Escape" && $("#q").value) { e.preventDefault(); $("#q").value = ""; applyFilters(); }
      if (e.key === "Enter") { e.preventDefault(); $("#results").focus({ preventScroll: true }); $("#results").scrollIntoView(); }
    });
    $$(".rail input").forEach((i) => i.addEventListener("change", applyFilters));
    $("#reset").addEventListener("click", resetAll);
    $("#empty-reset").addEventListener("click", resetAll);

    // "/" focuses search (unless typing already).
    document.addEventListener("keydown", (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      $("#q").focus();
      $("#q").select();
    });

    // Table clicks: add, expand, copy link.
    $("#cat-sections").addEventListener("click", (e) => {
      const add = e.target.closest(".add-btn");
      if (add) return onAdd(add);
      const copy = e.target.closest("[data-copy]");
      if (copy) {
        const url = `${location.origin}${location.pathname}#${copy.dataset.copy}`;
        navigator.clipboard?.writeText(url).then(() => { copy.textContent = "Link copied"; App.announce("Link copied"); }, () => {});
        return;
      }
      const row = e.target.closest("tr.row");
      if (row && !e.target.closest("a, input, select")) toggleRow(row);
    });

    // Mobile rail toggle.
    const railBtn = $(".rail-toggle"), railBody = $("#rail-body");
    railBtn.addEventListener("click", () => {
      const open = railBtn.getAttribute("aria-expanded") !== "true";
      railBtn.setAttribute("aria-expanded", String(open));
      railBody.classList.toggle("open", open);
    });
    $("#rail-cats").addEventListener("click", (e) => {
      if (e.target.closest("a") && window.matchMedia("(max-width: 959px)").matches) {
        railBtn.setAttribute("aria-expanded", "false");
        railBody.classList.remove("open");
      }
    });

    // Drawer.
    const drawer = $("#kit-drawer");
    $("#open-kit").addEventListener("click", () => { renderDrawer(); drawer.showModal(); });
    $("#close-kit").addEventListener("click", () => drawer.close());
    drawer.addEventListener("click", (e) => { if (e.target === drawer) drawer.close(); });

    Kit.onChange(() => { paintButtons(); if (drawer.open) renderDrawer(); });

    window.addEventListener("hashchange", openHash);
    openHash();
    trackCategory();
  });
})();
