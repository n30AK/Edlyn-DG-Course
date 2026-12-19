/* ============================================================
   Edlyn DG Course — Ikon SVG Profil (gaya modern/remaja SMA)
   Stroke-based, 24×24, currentColor. Tanpa emoji, tanpa CDN.
   ============================================================ */
window.EdlynIcons = (function () {
  const P = {
    home:'<path d="M3 10.6 12 3.2l9 7.4"/><path d="M5.5 9.4V20.5h5v-5.7h3v5.7h5V9.4"/>',
    file:'<path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z"/><path d="M14 3v5h5"/><path d="M8.5 13h7M8.5 17h5"/>',
    target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
    book:'<path d="M2.5 5.2c3-1.1 6.2-1.1 9.5.9 3.3-2 6.5-2 9.5-.9v13.2c-3-1.1-6.2-1.1-9.5.9-3.3-2-6.5-2-9.5-.9z"/><path d="M12 6.1v13.2"/>',
    layers:'<path d="m12 3 8.5 4.7L12 12.4 3.5 7.7z"/><path d="m3.5 12.3 8.5 4.7 8.5-4.7"/><path d="m3.5 16.6 8.5 4.7 8.5-4.7"/>',
    chart:'<path d="M3.5 20.5h17"/><rect x="4.5" y="11.5" width="3.6" height="7" rx="1"/><rect x="10.2" y="6.5" width="3.6" height="12" rx="1"/><rect x="15.9" y="14.5" width="3.6" height="4" rx="1"/>',
    message:'<path d="M21 11.7a8.3 8.3 0 0 1-8.3 8.3H4.8l2.3-3A8.3 8.3 0 1 1 21 11.7z"/><path d="M8.5 10.5h7M8.5 14h4.5"/>',
    info:'<circle cx="12" cy="12" r="8.6"/><path d="M12 11.2v5M12 8h.01"/>',
    search:'<circle cx="11" cy="11" r="6.8"/><path d="m20 20-4.4-4.4"/>',
    flame:'<path d="M12 3c.9 2.8-1.9 4.1-1.9 6.9A3.1 3.1 0 0 0 13.2 13c0-1.1-.5-2-1-3 2.1 1.6 3.9 3.7 3.9 6.4A6.1 6.1 0 0 1 6 16.4C6 12.6 9.7 10.6 12 3z"/>',
    star:'<path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 17l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    clock:'<circle cx="12" cy="12" r="8.6"/><path d="M12 7.2V12l3.2 2"/>',
    check:'<path d="m5 12.8 4.4 4.4L19 7.6"/>',
    checkCircle:'<circle cx="12" cy="12" r="8.6"/><path d="m8.2 12.3 2.6 2.6 5-5.4"/>',
    x:'<path d="M6.4 6.4l11.2 11.2M17.6 6.4 6.4 17.6"/>',
    play:'<path d="M8 5.6v12.8L19 12z"/>',
    volume:'<path d="M11.2 4.8 6.4 9H3.2v6h3.2l4.8 4.2z"/><path d="M14.8 9.2a4.2 4.2 0 0 1 0 5.6M17.6 6.6a8 8 0 0 1 0 10.8"/>',
    mic:'<rect x="9.2" y="3" width="5.6" height="10.6" rx="2.8"/><path d="M5.5 11.4a6.5 6.5 0 0 0 13 0M12 18v3.2M9 21.2h6"/>',
    refresh:'<path d="M20.4 12a8.4 8.4 0 1 1-2.5-6"/><path d="M20.4 3.6v5.6h-5.6"/>',
    sparkle:'<path d="M12 3.4v4.2M12 16.4v4.2M3.4 12h4.2M16.4 12h4.2M6.2 6.2l2.6 2.6M15.2 15.2l2.6 2.6M17.8 6.2l-2.6 2.6M8.8 15.2l-2.6 2.6"/>',
    filter:'<path d="M4 6.5h16M7 12h10M10 17.5h4"/>',
    chevronDown:'<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',
    chevronLeft:'<path d="m14.5 6.5-5.5 5.5 5.5 5.5"/>',
    chevronRight:'<path d="m9.5 6.5 5.5 5.5-5.5 5.5"/>',
    arrowLeft:'<path d="M19.5 12H5m6-6-6 6 6 6"/>',
    calendar:'<rect x="3.8" y="5.2" width="16.4" height="15.4" rx="2.2"/><path d="M8.2 3.2v4M15.8 3.2v4M3.8 10.4h16.4"/>',
    award:'<circle cx="12" cy="9.2" r="4.8"/><path d="m8.6 13.2-1.4 7.6 4.8-2.8 4.8 2.8-1.4-7.6"/>',
    shield:'<path d="M12 3.2 5.2 6v5.9c0 4 2.9 7.3 6.8 9 3.9-1.7 6.8-5 6.8-9V6z"/><path d="m9.2 11.9 2.1 2.1 3.7-4"/>',
    zap:'<path d="M13.2 2.6 4.8 14h6.4l-.9 7.4L19.2 10h-6.4z"/>',
    compass:'<circle cx="12" cy="12" r="8.6"/><path d="m15.2 8.8-1.9 4.5-4.5 1.9 1.9-4.5z"/>',
    grad:'<path d="m12 4 9.5 4.8L12 13.6 2.5 8.8z"/><path d="M6.4 10.8v4.7c0 1.6 2.7 3.1 5.6 3.1s5.6-1.5 5.6-3.1v-4.7"/>',
    users:'<circle cx="9" cy="8.6" r="3.4"/><path d="M3.2 20c0-3.1 2.6-5.2 5.8-5.2s5.8 2.1 5.8 5.2"/><path d="M15.8 5.6a3.4 3.4 0 0 1 0 6.6M17.4 15.1c2.4.6 4.2 2.5 4.2 4.9"/>',
    globe:'<circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8M12 3.4c2.8 3.4 2.8 13.8 0 17.2M12 3.4c-2.8 3.4-2.8 13.8 0 17.2"/>',
    bulb:'<path d="M9.4 18.2h5.2M10.4 21.2h3.2"/><path d="M12 3.2a5.8 5.8 0 0 0-3.8 10.2c.8.7 1 1.5 1 2.4h5.6c0-.9.2-1.7 1-2.4A5.8 5.8 0 0 0 12 3.2z"/>',
    list:'<path d="M8.6 6.4h11.8M8.6 12h11.8M8.6 17.6h11.8"/><path d="m3.4 6.2 1.3 1.3 2.1-2.4M3.4 11.8l1.3 1.3 2.1-2.4M3.4 17.4l1.3 1.3 2.1-2.4"/>',
    rotate:'<path d="M3.6 12a8.4 8.4 0 1 0 2.6-6.1"/><path d="M3.6 3.8v5.4h5.4"/>',
    activity:'<path d="M3 12.4h4L10.2 4l4 16 2.8-7.6H21"/>',
    brain:'<path d="M9.6 4.4A2.8 2.8 0 0 0 6.8 7.2a2.6 2.6 0 0 0-1.6 4.4 2.7 2.7 0 0 0 .5 4.6 2.7 2.7 0 0 0 3.9 2.2c.4.3.9.5 1.4.5V4.9c-.6-.2-1.4-.4-2-.5z"/><path d="M14.4 4.4A2.8 2.8 0 0 1 17.2 7.2a2.6 2.6 0 0 1 1.6 4.4 2.7 2.7 0 0 1-.5 4.6 2.7 2.7 0 0 1-3.9 2.2c-.4.3-.9.5-1.4.5V4.9c.6-.2 1.4-.4 2-.5z"/>',
    send:'<path d="M20.6 3.8 3.6 10.6l7 2.7 2.7 7z"/><path d="m10.6 13.3 10-9.5"/>',
    user:'<circle cx="12" cy="8.2" r="3.9"/><path d="M4.4 20.6c0-3.8 3.4-6.2 7.6-6.2s7.6 2.4 7.6 6.2"/>',
    gauge:'<path d="M4.4 17.6a8.6 8.6 0 1 1 15.2 0"/><path d="m12 13.6 3.4-5"/>',
    link:'<path d="M10.2 13.8a4.6 4.6 0 0 0 6.6 0l2.2-2.2a4.6 4.6 0 0 0-6.6-6.6l-1.1 1.1"/><path d="M13.8 10.2a4.6 4.6 0 0 0-6.6 0L5 12.4a4.6 4.6 0 0 0 6.6 6.6l1.1-1.1"/>',
    dot:'<circle cx="12" cy="12" r="3.4"/>'
  };
  function svg(name, size) {
    const s = size || 18;
    return `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.dot}</svg>`;
  }
  function hydrate(root) {
    (root || document).querySelectorAll("[data-icon]").forEach(el => {
      if (el.dataset.iconDone) return;
      el.innerHTML = svg(el.dataset.icon, +(el.dataset.iconSize || 18));
      el.dataset.iconDone = "1";
    });
  }
  return { svg, hydrate, P };
})();
