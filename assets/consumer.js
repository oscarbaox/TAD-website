/* Consumer pages: landing (index), shop, my-kit. Each init runs only if its elements exist. */
(function () {
  const { SITE, CATALOG, SHOP, App } = window;
  const { Kit } = App;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = SITE.money;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const COND = "new"; // consumers always order new-condition stock; refurb is an OT-catalog option

  // Friendly name + picture for any kit item, including ones added from the OT catalog.
  const nameOf = (sku) => SHOP.bySku[sku]?.name || CATALOG.bySku[sku].name;
  function thumb(sku, alt = "") {
    const s = SHOP.bySku[sku];
    const room = s?.room || "";
    const inner = s?.photo ? `<img src="${esc(s.photo)}" alt="${esc(alt)}">`
      : s ? window.picture(s.picture, alt)
      : window.icon(CATALOG.famById[CATALOG.bySku[sku].family].icon, 44);
    return `<span class="pic-bg" data-room="${room}">${inner}</span>`;
  }
  const kitRent = () => Kit.items().reduce((s, i) => s + Kit.rent(i), 0);
  const itemsWord = (n) => `${n} item${n === 1 ? "" : "s"}`;

  // ── Product card ──────────────────────────────────────────────────────
  function cardHtml(item, { details = true, h = "h3" } = {}) {
    const p = CATALOG.bySku[item.sku];
    const big = item.setup;
    return `<li class="card" id="item-${p.sku}" data-room="${item.room}">
      <a href="shop.html#item-${p.sku}" tabindex="-1" aria-hidden="true">${thumb(p.sku)}</a>
      <div class="body">
        <${h}><a href="shop.html#item-${p.sku}">${esc(item.name)}</a></${h}>
        <p class="helps">${esc(item.helps)}</p>
        <p class="price"><strong>${money(p.rentMonthly)} a month</strong><span class="buy">or buy for ${money(p.buyPriceNew)}</span></p>
        ${details ? `<ul class="facts">${item.facts.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
        <details><summary>More about this item</summary>
          <dl>
            <dt>Size</dt><dd>${esc(p.dimensions)}</dd>
            ${p.specs.capacity && p.specs.capacity !== "—" ? `<dt>Holds up to</dt><dd>${esc(p.specs.capacity)}</dd>` : ""}
            <dt>Comes with</dt><dd>${esc(p.inBox)}</dd>
            <dt>Cleaning</dt><dd>${p.cleaningClass === "C" ? "Always sent brand new." : "Inspected and deep-cleaned before every delivery."}</dd>
            ${big ? `<dt>Delivery</dt><dd>We bring it in, set it up, and show you how it works.</dd>` : ""}
          </dl>
        </details>` : ""}
        <div class="actions">
          ${p.inStock ? `<button type="button" class="btn btn-go add" data-add="${p.sku}"></button><p class="note" aria-hidden="true"></p>`
            : `<p class="note warn">Out of stock right now. Call us to be told when it's back.</p>`}
        </div>
      </div>
    </li>`;
  }

  function paintCards() {
    $$("[data-add]").forEach((btn) => {
      const sku = btn.dataset.add, inKit = Kit.has(sku, COND);
      const card = btn.closest(".card");
      card.classList.toggle("in-kit", inKit);
      btn.className = `btn add ${inKit ? "btn-line" : "btn-go"}`;
      btn.textContent = inKit ? "Remove from my kit" : "Add to my kit";
      btn.setAttribute("aria-label", inKit ? `Remove ${nameOf(sku)} from my kit` : `Add ${nameOf(sku)} to my kit`);
      const note = card.querySelector(".note");
      if (note && !note.dataset.flash) note.textContent = inKit ? "✓ This is in your kit" : "";
    });
  }

  function flash(card, text, warn) {
    const note = card.querySelector(".note");
    note.textContent = text;
    note.classList.toggle("warn", !!warn);
    note.dataset.flash = "1";
    clearTimeout(note._t);
    note._t = setTimeout(() => { delete note.dataset.flash; note.classList.remove("warn"); paintCards(); }, 3000);
  }

  function initAddButtons() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add]");
      if (!btn) return;
      const sku = btn.dataset.add, card = btn.closest(".card"), name = nameOf(sku);
      if (Kit.has(sku, COND)) {
        Kit.remove(sku, COND);
        App.announce(`${name} removed. Your kit is now ${itemsWord(Kit.count())}, ${money(kitRent())} a month.`);
        return;
      }
      const r = Kit.add(sku, COND);
      if (r.ok) {
        flash(card, `✓ Added. Your kit is now ${money(kitRent())} a month.`);
        App.announce(`${name} added. Your kit is now ${itemsWord(Kit.count())}, ${money(kitRent())} a month.`);
      } else if (r.reason === "full") {
        flash(card, `Your kit is full. A kit holds up to ${SITE.kit.maxItems} items.`, true);
        App.announce(`Your kit is full. A kit holds up to ${SITE.kit.maxItems} items.`);
      }
    });
    paintCards();
    Kit.onChange(paintCards);
  }

  // ── Landing ───────────────────────────────────────────────────────────
  function initLanding() {
    const ex = $("#example-kit");
    if (!ex) return;
    const total = SHOP.example.reduce((s, sku) => s + CATALOG.bySku[sku].rentMonthly, 0);
    $("#example-list").innerHTML = SHOP.example.map((sku) =>
      `<li><span class="thumb">${thumb(sku)}</span><span>${esc(nameOf(sku))}</span><span class="rent">${money(CATALOG.bySku[sku].rentMonthly)} a month</span></li>`).join("");
    $("#example-total").textContent = money(total);

    // "What does it cost?" worked example
    const c = CATALOG.bySku[SHOP.costExample];
    const cName = nameOf(c.sku).toLowerCase();
    const credited = SITE.kit.rentCreditedToPurchases;
    $("#cost-text").innerHTML = `For example, a ${esc(cName)} is <strong>${money(c.rentMonthly)} a month</strong>. To buy one outright is <strong>${money(c.buyPriceNew)}</strong>.`;
    $("#cost-keep-thumb").innerHTML = thumb(c.sku);
    $("#cost-return-thumb").innerHTML = thumb(c.sku);
    $("#cost-keep").textContent = credited
      ? `Pay the other ${money(c.buyPriceNew - c.rentMonthly)} and it's yours. The ${money(c.rentMonthly)} you already paid counts toward the price.`
      : `Pay ${money(c.buyPriceNew)} and it's yours.`;
    $("#cost-return").textContent = `We pick it up. You've spent ${money(c.rentMonthly)}, not ${money(c.buyPriceNew)}.`;

    $("#featured").innerHTML = SHOP.featured.map((sku) => cardHtml(SHOP.bySku[sku], { details: false })).join("");
  }

  // ── Shop ──────────────────────────────────────────────────────────────
  function initShop() {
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

    // Sticky bar with the running total
    const bar = $("#kit-bar");
    const paintBar = () => {
      const n = Kit.count();
      bar.hidden = !n;
      $("#bar-text").innerHTML = `My kit: <strong>${itemsWord(n)}</strong>, <strong>${money(kitRent())} a month</strong>`;
    };
    paintBar();
    Kit.onChange(paintBar);

    // Deep link to a card
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }

  // ── My kit ────────────────────────────────────────────────────────────
  function initMyKit() {
    const listEl = $("#mk-list");
    if (!listEl) return;

    function render() {
      const items = Kit.items();
      const empty = !items.length;
      $("#mk-filled").hidden = empty;
      $("#mk-empty").hidden = !empty;
      if (empty) return;
      listEl.innerHTML = items.map((i) => {
        const p = CATALOG.bySku[i.sku];
        return `<li>
          <span class="thumb">${thumb(i.sku)}</span>
          <span><span class="name">${esc(nameOf(i.sku))}</span><span class="meta">Buy for ${money(Kit.price(i))} if you keep it</span></span>
          <span class="end"><span class="rent">${money(p.rentMonthly)} a month</span><br><button type="button" class="remove" data-remove="${i.sku}:${i.cond}" aria-label="Remove ${esc(nameOf(i.sku))}">Remove</button></span>
        </li>`;
      }).join("");
      const t = Kit.totals();
      $("#mk-count").textContent = itemsWord(items.length);
      $("#mk-first").textContent = money(t.rent);
      $("#mk-none").textContent = money(t.rent);
      $("#mk-all").textContent = money(t.keepAllTotal);
      $("#mk-credit").hidden = !SITE.kit.rentCreditedToPurchases;
      const big = items.map((i) => CATALOG.bySku[i.sku]).filter((p) => SHOP.bySku[p.sku]?.setup);
      $("#mk-big").hidden = !big.length;
      $("#mk-big").textContent = big.length
        ? `We'll bring the ${big.map((p) => nameOf(p.sku).toLowerCase()).join(" and ")} into your home and set it up. If you send it back, we pick it up.` : "";
    }
    listEl.addEventListener("click", (e) => {
      const b = e.target.closest("[data-remove]");
      if (!b) return;
      const [sku, cond] = b.dataset.remove.split(":");
      Kit.remove(sku, cond);
      App.announce(`${nameOf(sku)} removed. Your kit is now ${itemsWord(Kit.count())}.`);
      $("#mk-title").focus();
    });
    render();
    Kit.onChange(render);
    initOrderForm();
  }

  function initOrderForm() {
    const f = $("#order");
    const minDate = new Date(); minDate.setDate(minDate.getDate() + 2);
    f.date.min = minDate.toISOString().slice(0, 10);

    const rules = {
      name: (v) => v ? "" : "Please enter your name.",
      phone: (v) => v.replace(/\D/g, "").length >= 10 ? "" : "Please enter a phone number with area code, like (555) 010-0100.",
      email: (v) => !v || /^\S+@\S+\.\S+$/.test(v) ? "" : "That email address doesn't look right. You can also leave it empty.",
      street: (v) => v ? "" : "Please enter the street address.",
      town: (v) => v ? "" : "Please enter the town and ZIP code.",
      date: (v) => !v || v >= f.date.min ? "" : "Please pick a day at least two days from today.",
    };
    function check(name) {
      const el = f.elements[name], msg = rules[name](el.value.trim());
      el.setAttribute("aria-invalid", String(!!msg));
      const err = $(`#err-${name}`);
      err.textContent = msg;
      err.hidden = !msg;
      return !msg;
    }
    Object.keys(rules).forEach((name) => f.elements[name].addEventListener("input", () => {
      if (f.elements[name].getAttribute("aria-invalid") === "true") check(name);
    }));

    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const bad = Object.keys(rules).filter((n) => !check(n));
      if (bad.length) { f.elements[bad[0]].focus(); return; }
      if (!Kit.count()) return;
      const t = Kit.totals();
      const reqId = "C-" + String(Math.floor(10000 + Math.random() * 89999));
      const when = f.date.value ? new Date(f.date.value + "T12:00:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) : "As soon as possible";
      const rows = [
        ["Request number", reqId],
        ["Items", Kit.items().map((i) => esc(nameOf(i.sku))).join("<br>")],
        ["First month", money(t.rent)],
        ["Deliver to", `${esc(f.street.value.trim())}<br>${esc(f.town.value.trim())}`],
        ["Delivery day", esc(when)],
        ["For", f.who.value === "me" ? "Me" : "Someone I care for"],
      ];
      $("#done-rows").innerHTML = rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join("");
      $("#done-phone").textContent = f.phone.value.trim();
      $("#mk-main").hidden = true;
      const done = $("#mk-done");
      done.hidden = false;
      done.focus();
      window.scrollTo(0, 0);
      document.title = `Request sent — ${SITE.name}`;
    });
    $("#done-new").addEventListener("click", () => { Kit.clear(); location.href = "shop.html"; });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLanding();
    initShop();
    if ($("[data-add]") || $("#shop-grid")) initAddButtons();
    initMyKit();
  });
})();
