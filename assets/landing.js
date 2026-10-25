/* Landing page: recommendation slip, the list played out, generated sections. */
(function () {
  const { SITE, CATALOG, App } = window;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = SITE.money;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const story = SITE.story;
  const items = story.list.map((sku) => CATALOG.bySku[sku]);
  const sum = (skus) => skus.reduce((s, sku) => s + CATALOG.bySku[sku].buyPriceNew, 0);
  const listTotal = sum(story.list);

  // ── Hero slip ─────────────────────────────────────────────────────────
  function renderSlip() {
    $("#slip-patient").textContent = story.patient;
    $("#slip-list").innerHTML = items.map((p) =>
      `<li><span class="slip-box" aria-hidden="true"></span><span>${esc(p.name)}</span><span class="slip-price">${money(p.buyPriceNew)}</span></li>`).join("");
    $("#slip-total").textContent = money(listTotal);
    $$("[data-story]").forEach((el) => {
      el.textContent = { patient: story.patient, count: numberWord(items.length), total: money(listTotal) }[el.dataset.story];
    });
  }
  const numberWord = (n) => ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] || String(n);

  // ── The list, played out ──────────────────────────────────────────────
  const W = story.withoutTrial, T = story.withTrial;
  const closet = W.bought.filter((s) => !W.used.includes(s));
  const returned = story.list.filter((s) => !T.kept.includes(s));
  const kitRent = story.list.reduce((s, sku) => s + CATALOG.bySku[sku].rentMonthly, 0) * SITE.kit.trialMonths;
  const keptSpend = sum(T.kept);
  const credited = SITE.kit.rentCreditedToPurchases;
  const withTotal = credited ? Math.max(kitRent, keptSpend) : kitRent + keptSpend;

  const TAGS = { bought: "Bought", used: "Used daily", closet: "In closet", inkit: "In kit", kept: "Kept", returned: "Returned", skip: "", idle: "" };
  const CHECK = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2.5 7.5 3 3 6-7"/></svg>';

  const plan = {
    without: {
      steps: [
        `Her family orders ${numberWord(W.bought.length)} of the ${numberWord(items.length)} online for ${money(sum(W.bought))}.`,
        `${story.patient} uses ${numberWord(W.used.length)} of them every day.`,
        `The other ${numberWord(closet.length)} go in the closet. She's wary of buying anything else.`,
      ],
      states: [
        (sku) => (W.bought.includes(sku) ? "bought" : "skip"),
        (sku) => (W.used.includes(sku) ? "used" : W.bought.includes(sku) ? "bought" : "skip"),
        (sku) => (W.used.includes(sku) ? "used" : closet.includes(sku) ? "closet" : "skip"),
      ],
      result: [
        ["Spent", money(sum(W.bought))],
        ["On things that don't help", money(sum(closet)), "bad big"],
        ["In use", `${W.used.length} of ${W.bought.length} bought`],
      ],
    },
    with: {
      steps: [
        `Her OT orders a kit of all ${numberWord(items.length)}: ${money(kitRent)} for the month, the sum of each item's rent.`,
        `${story.patient} tries them at home and in ${numberWord(SITE.kit.sessions)} sessions.`,
        `She keeps the ${numberWord(T.kept.length)} that help.${credited ? ` The ${money(kitRent)} rent is credited toward them.` : ""}`,
        `The other ${numberWord(returned.length)} go back on the shelf for the next patient.`,
      ],
      states: [
        () => "inkit",
        () => "inkit",
        (sku) => (T.kept.includes(sku) ? "kept" : "inkit"),
        (sku) => (T.kept.includes(sku) ? "kept" : "returned"),
      ],
      result: [
        ["Spent", money(withTotal)],
        ["On things that don't help", money(0), "good big"],
        ["Back on the shelf", `${returned.length} items`],
      ],
    },
  };

  function renderPlayout() {
    for (const col of ["without", "with"]) {
      $(`.po-list[data-col="${col}"]`).innerHTML = items.map((p) =>
        `<li data-sku="${p.sku}" data-s="idle"><span class="po-mark">${CHECK}</span><span class="po-name">${esc(p.name)}</span><span class="po-tag"></span><span class="po-price">${money(p.buyPriceNew)}</span></li>`).join("");
      $(`.po-steps[data-col="${col}"]`).innerHTML = plan[col].steps.map((s) => `<li class="pending">${esc(s)}</li>`).join("");
      $(`.po-result[data-col="${col}"]`).innerHTML = plan[col].result.map(([k, v, cls = ""]) =>
        `<dt>${esc(k)}</dt><dd class="${cls}">${esc(v)}</dd>`).join("");
    }
  }

  function setStep(col, i) { // i = -1 → nothing shown yet
    const p = plan[col];
    $$(`.po-steps[data-col="${col}"] li`).forEach((li, n) => {
      li.classList.toggle("pending", n > i);
      li.classList.toggle("on", n === i || (i >= p.steps.length - 1 && n <= i));
    });
    $$(`.po-list[data-col="${col}"] li`).forEach((li) => {
      const s = i < 0 ? "idle" : p.states[Math.min(i, p.states.length - 1)](li.dataset.sku);
      li.dataset.s = s;
      li.querySelector(".po-tag").textContent = TAGS[s];
    });
    $(`.po-result[data-col="${col}"]`).style.visibility = i >= p.steps.length - 1 ? "visible" : "hidden";
  }
  function setSessions(n) { $$(".po-sessions i").forEach((d, k) => d.classList.toggle("on", k < n)); }

  function showFinal() {
    run++;
    setStep("without", plan.without.steps.length - 1);
    setStep("with", plan.with.steps.length - 1);
    setSessions(3);
    $("#po-play").textContent = "Replay";
  }

  let run = 0;
  const wait = (ms, id) => new Promise((res, rej) => setTimeout(() => (id === run ? res() : rej()), ms));
  async function play() {
    const id = ++run;
    $("#po-play").textContent = "Replay";
    setStep("without", -1); setStep("with", -1); setSessions(0);
    try {
      await wait(400, id);
      // Steps advance in parallel; the "with" column has a 4th step.
      for (let i = 0; i < 4; i++) {
        if (i < plan.without.steps.length) setStep("without", i);
        setStep("with", i);
        if (i === 1) { for (let s = 1; s <= 3; s++) { await wait(450, id); setSessions(s); } }
        await wait(1500, id);
      }
      App.announce(`Without a trial, ${money(sum(closet))} spent on things that don't help. With a trial, ${money(withTotal)} spent, all on items she uses, and ${returned.length} items returned for the next patient.`);
    } catch { /* superseded by a newer run */ }
  }

  function initPlayout() {
    renderPlayout();
    if (reduceMotion || !("IntersectionObserver" in window)) {
      showFinal();
      $("#po-play").hidden = true;
      $("#po-skip").hidden = true;
      return;
    }
    setStep("without", -1); setStep("with", -1);
    $("#po-play").addEventListener("click", play);
    $("#po-skip").addEventListener("click", showFinal);
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); play(); }
    }, { threshold: 0.45 });
    io.observe($("#playout"));
  }

  // ── Pricing: rent range and Suzie's kit as a worked example ─────────────
  function renderPricing() {
    const rents = CATALOG.products.map((p) => p.rentMonthly);
    $("#rent-min").textContent = money(Math.min(...rents));
    $("#rent-max").textContent = money(Math.max(...rents));
    $("#rent-rows").innerHTML = items.map((p) =>
      `<tr><th scope="row">${esc(p.name)}</th><td>${money(p.rentMonthly)}</td></tr>`).join("");
    $("#rent-total").textContent = money(kitRent / SITE.kit.trialMonths);
  }

  // ── Generated sections ────────────────────────────────────────────────
  function renderSources() {
    $("#sources").innerHTML = SITE.sources.map((s) =>
      `<li id="src-${s.id}">${s.url ? `<a href="${esc(s.url)}">${esc(s.label)}</a>` : esc(s.label)}</li>`).join("");
  }

  function renderCatIndex() {
    $("#cat-index").innerHTML = CATALOG.categories.map((c) => {
      const fams = CATALOG.families.filter((f) => f.category === c.id);
      const n = CATALOG.products.filter((p) => p.category === c.id).length;
      return `<li><a href="catalog.html#cat-${c.id}">
        <span class="swatch" style="background:${c.swatch}" aria-hidden="true"></span>
        <span><span>${esc(c.name)}</span><span class="fams">${esc(fams.map((f) => f.name).join(", "))}</span></span>
        <span class="count">${n} items</span></a></li>`;
    }).join("");
  }

  function renderCleaning() {
    $("#clean-rows").innerHTML = Object.entries(CATALOG.cleaningClasses).map(([k, c]) => {
      const ex = [...new Set(CATALOG.products.filter((p) => p.cleaningClass === k).map((p) => CATALOG.famById[p.family].name.toLowerCase()))].slice(0, 4);
      return `<tr><th scope="row"><span class="cc cc-${k}" aria-hidden="true">${k}</span> ${esc(c.short)}</th>
        <td>${esc(c.desc)}</td><td class="ex">For example: ${esc(ex.join(", "))}</td></tr>`;
    }).join("");
  }

  function initEarlyForm() {
    const form = $("#early-form"), ok = $("#early-ok");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let bad = null;
      for (const el of [form.elements.name, form.elements.email]) {
        const valid = el.value.trim() && el.checkValidity();
        el.setAttribute("aria-invalid", String(!valid));
        if (!valid && !bad) bad = el;
      }
      if (bad) { bad.focus(); return; }
      ok.hidden = false;
      ok.textContent = `Thanks, ${form.elements.name.value.trim()}. We'll be in touch at ${form.elements.email.value.trim()}. (Demo: nothing was sent.)`;
      form.reset();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderSlip();
    initPlayout();
    renderPricing();
    renderSources();
    renderCatIndex();
    renderCleaning();
    initEarlyForm();
    const mail = $("#contact-email");
    mail.textContent = SITE.contactEmail;
    mail.href = `mailto:${SITE.contactEmail}`;
    App.bind($("#playout"));
  });
})();
