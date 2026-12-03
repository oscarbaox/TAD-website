/*
 * Product illustrations for the consumer shop. Original drawings, 240×180.
 * PLACEHOLDER: swap for real product photos (see `photo` in shop-data.js).
 */
(function () {
  const INK = "#1E2A36", SOFT = "#CFE5DA", SAND = "#EBD9BC", GO = "#22775A", WHITE = "#FFFFFF", WATER = "#7FB2DE";
  const floor = `<path d="M24 158h192" stroke="${INK}" stroke-opacity=".25" stroke-width="2"/>`;

  const P = {
    couchhandle: `${floor}
      <rect x="22" y="58" width="146" height="54" rx="16" fill="${SAND}"/>
      <rect x="28" y="104" width="140" height="30" rx="10" fill="#D9C19A"/>
      <rect x="14" y="80" width="30" height="58" rx="13" fill="${SAND}"/>
      <path d="M36 138v16M156 138v16" stroke="${INK}" stroke-width="5"/>
      <path d="M118 132h70" stroke="${INK}" stroke-width="4" stroke-dasharray="6 5"/>
      <path d="M188 132V68" stroke="${GO}" stroke-width="7"/>
      <path d="M188 70c0-14 8-20 22-20" stroke="${INK}" stroke-width="13" fill="none"/>
      <path d="M188 154v-22" stroke="${GO}" stroke-width="7"/><path d="M176 156h24" stroke="${INK}" stroke-width="5"/>`,

    showerchair: `${floor}
      <path d="M190 30c-6 9-9 14-9 18a9 9 0 0 0 18 0c0-4-3-9-9-18Z" fill="${WATER}"/>
      <path d="M210 58c-4 6-6 9-6 12a6 6 0 0 0 12 0c0-3-2-6-6-12Z" fill="${WATER}"/>
      <path d="M90 82V96M150 82V96" stroke="${INK}" stroke-width="5"/>
      <rect x="78" y="40" width="84" height="44" rx="10" fill="${WHITE}"/>
      <rect x="64" y="94" width="112" height="18" rx="7" fill="${WHITE}"/>
      <circle cx="100" cy="103" r="2.5" fill="${INK}"/><circle cx="120" cy="103" r="2.5" fill="${INK}"/><circle cx="140" cy="103" r="2.5" fill="${INK}"/>
      <path d="M78 112l-8 40M162 112l8 40M98 112l-3 34M142 112l3 34" stroke="${INK}" stroke-width="5"/>
      <path d="M64 154h12M164 154h12" stroke="${GO}" stroke-width="7"/>
      <path d="M92 146h6M142 146h6" stroke="${GO}" stroke-width="6"/>`,

    toiletseat: `${floor}
      <rect x="148" y="36" width="44" height="66" rx="6" fill="${WHITE}"/>
      <path d="M78 116h100c0 22-14 34-38 36v6h-34v-6c-18-4-28-16-28-36Z" fill="${WHITE}"/>
      <rect x="72" y="96" width="110" height="20" rx="7" fill="${SOFT}"/>
      <path d="M86 96V66M134 96V66" stroke="${INK}" stroke-width="5"/>
      <rect x="70" y="58" width="74" height="12" rx="6" fill="${GO}"/>
      <path d="M44 116V80M34 90l10-12 10 12" stroke="${GO}" stroke-width="5" fill="none"/>`,

    tubrail: `${floor}
      <path d="M26 100h188v18c0 18-14 30-32 30H58c-18 0-32-12-32-30Z" fill="${WHITE}"/>
      <path d="M44 148v8M196 148v8" stroke="${INK}" stroke-width="5"/>
      <path d="M40 112c14 6 28-6 42 0s28 6 42 0 28-6 42 0 22 4 30 0" stroke="${WATER}" stroke-width="4" fill="none"/>
      <path d="M86 98V54c0-8 4-12 12-12h18c8 0 12 4 12 12v44" stroke="${GO}" stroke-width="9" fill="none"/>
      <rect x="76" y="94" width="62" height="14" rx="4" fill="${INK}"/>`,

    bedrail: `${floor}
      <rect x="18" y="122" width="204" height="14" rx="4" fill="#D9C19A"/>
      <path d="M28 136v18M212 136v18" stroke="${INK}" stroke-width="5"/>
      <rect x="18" y="94" width="204" height="30" rx="8" fill="${WHITE}"/>
      <rect x="28" y="78" width="60" height="22" rx="10" fill="${SOFT}"/>
      <path d="M150 120H86" stroke="${INK}" stroke-width="4" stroke-dasharray="6 5"/>
      <path d="M150 122V54h36v40" stroke="${GO}" stroke-width="7" fill="none"/>
      <path d="M150 54h36" stroke="${INK}" stroke-width="13"/>`,

    sockaid: `
      <path d="M58 60c40 14 84 14 124 0l-10 56c-34 12-70 12-104 0Z" fill="${SOFT}"/>
      <path d="M80 68c27 8 53 8 80 0v40c0 6 4 9 12 13 15 8 11 29-8 29h-46c-24 0-38-16-38-42Z" fill="${SAND}"/>
      <path d="M150 128c6 2 10 8 10 14" stroke="${INK}" stroke-opacity=".4"/>
      <path d="M78 80c28 8 56 8 84 0" stroke="${INK}" stroke-opacity=".4"/>
      <path d="M60 64C46 44 40 30 34 22M180 64c14-20 20-34 26-42" stroke="${INK}" stroke-width="4" fill="none"/>
      <circle cx="30" cy="18" r="10" fill="none" stroke="${GO}" stroke-width="5"/><circle cx="210" cy="18" r="10" fill="none" stroke="${GO}" stroke-width="5"/>`,

    grabber: `${floor}
      <rect x="182" y="30" width="18" height="22" rx="3" transform="rotate(35 191 41)" fill="${SAND}"/>
      <path d="M78 124 174 52" stroke="${INK}" stroke-width="7"/>
      <path d="M78 124 64 154" stroke="${GO}" stroke-width="14"/>
      <path d="M90 128c8 4 10 13 5 20" stroke="${INK}" stroke-width="4" fill="none"/>
      <path d="M174 52l2-24M174 52l26 2" stroke="${INK}" stroke-width="5"/>
      <circle cx="176" cy="26" r="6" fill="${GO}"/><circle cx="202" cy="54" r="6" fill="${GO}"/>`,

    transferbench: `${floor}
      <path d="M156 98v44M198 98v40" stroke="${INK}" stroke-width="5"/>
      <path d="M118 96h102v30c0 18-12 30-30 30h-42c-18 0-30-12-30-30Z" fill="${WHITE}"/>
      <path d="M132 112c12 5 24-5 36 0s24 5 36 0" stroke="${WATER}" stroke-width="4" fill="none"/>
      <path d="M160 84V50M200 84V50" stroke="${INK}" stroke-width="5"/>
      <rect x="150" y="38" width="62" height="16" rx="7" fill="${SOFT}"/>
      <rect x="26" y="80" width="190" height="16" rx="7" fill="${SOFT}"/>
      <circle cx="70" cy="88" r="2.5" fill="${INK}"/><circle cx="96" cy="88" r="2.5" fill="${INK}"/><circle cx="122" cy="88" r="2.5" fill="${INK}"/>
      <path d="M44 96v58M96 96v58" stroke="${INK}" stroke-width="5"/>
      <path d="M38 156h12M90 156h12" stroke="${GO}" stroke-width="6"/>
      <path d="M66 64h46M100 54l12 10-12 10" stroke="${GO}" stroke-width="5" fill="none"/>`,

    jaropener: `${floor}
      <rect x="132" y="72" width="70" height="84" rx="12" fill="${WHITE}"/>
      <rect x="140" y="96" width="54" height="52" rx="7" fill="${SAND}"/>
      <rect x="126" y="56" width="82" height="20" rx="6" fill="${GO}"/>
      <g transform="rotate(-28 78 112)">
        <rect x="18" y="98" width="128" height="28" rx="14" fill="${SOFT}"/>
        <circle cx="50" cy="112" r="7" fill="${WHITE}"/><circle cx="80" cy="112" r="9" fill="${WHITE}"/><circle cx="114" cy="112" r="11" fill="${WHITE}"/>
      </g>
      <path d="M214 50c6 6 6 16 0 22" stroke="${GO}" stroke-width="4" fill="none"/>`,

    pillbox: `${floor}
      <rect x="22" y="92" width="196" height="54" rx="10" fill="${WHITE}"/>
      ${["S", "M", "T", "W", "T", "F", "S"].map((d, i) => {
        const x = 30 + i * 26.6;
        return `<rect x="${x}" y="86" width="22" height="22" rx="4" fill="${i === 2 ? GO : SOFT}"/>
          <text x="${x + 11}" y="132" text-anchor="middle" font-family="system-ui, sans-serif" font-size="15" font-weight="700" fill="${INK}" stroke="none">${d}</text>`;
      }).join("")}
      <circle cx="120" cy="44" r="22" fill="${SAND}"/>
      <path d="M120 32v12l8 6" stroke="${INK}" stroke-width="4" fill="none"/>
      <path d="M154 30c6 8 6 20 0 28M164 22c10 12 10 32 0 44M86 30c-6 8-6 20 0 28M76 22c-10 12-10 32 0 44" stroke="${GO}" stroke-width="4" fill="none"/>`,
  };

  window.PICTURES = P;
  // Returns an <svg> string. Pass alt text for a meaningful image, or "" for decorative.
  window.picture = (name, alt = "") =>
    `<svg class="pic" viewBox="0 0 240 180" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" ${alt ? `role="img" aria-label="${alt.replace(/"/g, "&quot;")}"` : 'aria-hidden="true"'}>${P[name] || ""}</svg>`;
})();
