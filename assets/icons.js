/* Original line icons, one per product family. 24×24, stroke-only. */
(function () {
  const P = {
    builtup: '<ellipse cx="12" cy="5" rx="3" ry="3.5"/><path d="M12 8.5V12"/><rect x="9" y="12" width="6" height="10" rx="3"/><path d="M9 15.5h6M9 18.5h6"/>',
    weighted: '<path d="M9 2v5a3 3 0 0 0 6 0V2M12 2v5M12 10v3"/><rect x="9.5" y="13" width="5" height="9" rx="2"/><path d="M9.5 17.5h5" stroke-width="3"/>',
    plate: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><path d="M5 6.5A9.5 9.5 0 0 1 19 6.5" stroke-width="2.6"/>',
    mat: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M7 9h.01M12 9h.01M17 9h.01M9.5 12h.01M14.5 12h.01M7 15h.01M12 15h.01M17 15h.01" stroke-width="2"/>',
    sock: '<path d="M9 2h6v10l3.5 3.5a3 3 0 0 1-4.2 4.3L9 14.5Z"/><path d="M9 5.5h6"/><path d="M9 2 5 8M15 2l4 6" stroke-dasharray="1.5 1.5"/>',
    stick: '<path d="M6 21 18.5 4"/><path d="M18.5 4a2 2 0 1 1 2.8 1.2"/><path d="M6 21l-1.5-1 1-1.5"/>',
    button: '<circle cx="9" cy="13" r="6"/><path d="M7.5 11.5h.01M10.5 11.5h.01M7.5 14.5h.01M10.5 14.5h.01" stroke-width="2"/><path d="M14 8 20 2M17 2h3v3"/>',
    chair: '<path d="M6 3v10M6 13h12M7 13l-2 8M17 13l2 8M6 8h4"/><path d="M8 17h8"/>',
    tubrail: '<path d="M2 12h20v3a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5Z"/><path d="M6 12V5h5v7"/><path d="M5 12h7" stroke-width="2.5"/>',
    sponge: '<path d="M4 21 15 10"/><rect x="14" y="3" width="7" height="8" rx="3" transform="rotate(45 17.5 7)"/>',
    toilet: '<path d="M5 3h5v8H5Z"/><path d="M5 11h14v1.5a6 6 0 0 1-6 6h-1l1 3H8l.5-3.5A7 7 0 0 1 5 12.5Z"/><path d="M10 8.5h10" stroke-width="2"/>',
    comb: '<path d="M3 21 12 12"/><rect x="11" y="3" width="10" height="5" rx="1" transform="rotate(-45 16 5.5)"/><path d="M13.4 9.8l1.4 1.4M15.5 7.7l1.4 1.4M17.6 5.6l1.4 1.4"/>',
    reacher: '<path d="M4 20 17 7"/><path d="M4 20l-1-4 3-1"/><path d="M17 7l1.5-4M17 7l4-1.5"/><path d="M6 15.5l2.5 2.5"/>',
    sofa: '<path d="M3 11v7h18v-7M3 11a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0"/><path d="M5 18v2M19 18v2M7 9V6h10v3"/><path d="M14 4v10" stroke-width="2.2"/>',
    belt: '<rect x="2" y="8" width="20" height="8" rx="4"/><rect x="9" y="6.5" width="6" height="11" rx="1"/><path d="M12 9.5v5"/>',
    jar: '<rect x="6" y="3" width="12" height="4" rx="1"/><path d="M7 7h10v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2Z"/><path d="M4 5h2M18 5h2" stroke-width="2"/>',
    knife: '<path d="M4 16c4 4 12 4 16 0Z"/><path d="M12 15V5M9 5h6"/>',
    pole: '<path d="M2 2h20M2 22h20M12 2v20"/><path d="M12 9h6a2 2 0 0 1 0 4h-6"/>',
    pills: '<rect x="2" y="7" width="20" height="10" rx="1.5"/><path d="M6 7v10M10 7v10M14 7v10M18 7v10"/><path d="M15.5 4.5 18 3l2.5 1.5"/>',
    pen: '<path d="M17 3l4 4L8 20H4v-4Z"/><path d="M13.5 6.5l4 4"/><path d="M5.5 15.5l3 3" stroke-width="3"/>',
    liftchair: '<path d="M5 20h14"/><path d="M8 20l2-3"/><path d="M6 6a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v7H6Z"/><path d="M6 13h11a2 2 0 0 1 2 2v1H6Z"/><path d="M20 4v6M18 6l2-2 2 2"/>',
    walker: '<path d="M7 20 11 4h7l1 16"/><path d="M9 12h9"/><circle cx="7" cy="20" r="1.5"/><circle cx="19" cy="20" r="1.5"/><path d="M11 4h-3"/>',
    kit: '<rect x="3" y="7" width="18" height="13" rx="1.5"/><path d="M9 7V4h6v3M3 12h18M10.5 12v2h3v-2"/>',
  };
  window.ICONS = P;
  window.icon = (name, size = 24, label) =>
    `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${P[name] || ""}</svg>`;
})();
