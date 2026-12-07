/* Ace200 illustrations: original flat SVG art, drawn for the app. */
(function () {
  function person(x, o) {
    const s = o.skin, h = o.hair, t = o.top, b = o.bottom, d = o.delay || 0;
    const hairBack = o.afro ? `<circle cx="${x}" cy="74" r="21" fill="${h}"/>` : o.long ? `<rect x="${x - 18}" y="70" width="36" height="42" rx="16" fill="${h}"/>` : '';
    const hairTop = o.afro ? '' : `<path d="M${x - 17} 79 A17 17 0 0 1 ${x + 17} 79 Q${x} 70 ${x - 17} 79Z" fill="${h}"/>`;
    return `<g class="art-bob" style="animation-delay:${d}s">
      <ellipse cx="${x}" cy="206" rx="30" ry="5" fill="rgba(0,0,0,.14)"/>
      <rect x="${x - 15}" y="150" width="13" height="52" rx="6" fill="${b}"/><rect x="${x + 2}" y="150" width="13" height="52" rx="6" fill="${b}"/>
      <ellipse cx="${x - 9}" cy="203" rx="10" ry="4.5" fill="#1d1a17"/><ellipse cx="${x + 9}" cy="203" rx="10" ry="4.5" fill="#1d1a17"/>
      ${hairBack}
      <rect x="${x - 22}" y="98" width="44" height="58" rx="16" fill="${t}"/>
      <rect x="${x - 4}" y="90" width="8" height="12" rx="3" fill="${s}"/>
      <circle cx="${x}" cy="78" r="17" fill="${s}"/>${hairTop}
      <circle cx="${x - 6}" cy="79" r="1.9" fill="#1d1a17"/><circle cx="${x + 6}" cy="79" r="1.9" fill="#1d1a17"/>
      <path d="M${x - 6} 86 Q${x} 92 ${x + 6} 86" fill="none" stroke="#1d1a17" stroke-width="2" stroke-linecap="round"/>
      ${o.prop}
    </g>`;
  }
  const arm = (x1, y1, x2, y2, c) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
  const bubble = (x, y, w, txt, c, d) => `<g class="art-float" style="animation-delay:${d}s"><rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="${c}" stroke="#14110F" stroke-width="2.5"/><text x="${x + w / 2}" y="${y + 18}" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="700" font-size="13" fill="#14110F">${txt}</text></g>`;
  const star = (x, y, r, d) => `<path class="art-twinkle" style="animation-delay:${d}s;transform-origin:${x}px ${y}px" d="M${x} ${y - r} L${x + r * .3} ${y - r * .3} L${x + r} ${y} L${x + r * .3} ${y + r * .3} L${x} ${y + r} L${x - r * .3} ${y + r * .3} L${x - r} ${y} L${x - r * .3} ${y - r * .3}Z" fill="#FFE45C" stroke="#14110F" stroke-width="1.6"/>`;

  const study = `<svg viewBox="0 0 340 220" role="img" aria-label="Three students studying together" class="art-svg">
    <ellipse cx="170" cy="206" rx="160" ry="8" fill="rgba(0,0,0,.12)"/>
    ${person(66, { skin: '#8D5524', hair: '#1d1a17', afro: true, top: '#FFE45C', bottom: '#3B2F8F', delay: 0,
      prop: arm(48, 112, 58, 138, '#8D5524') + arm(84, 112, 96, 136, '#8D5524') + '<rect x="46" y="128" width="58" height="8" rx="3" fill="#14110F"/><path d="M52 128 L58 106 H100 L98 128Z" fill="#cfd8dc" stroke="#14110F" stroke-width="2.5"/><circle cx="78" cy="117" r="3.5" fill="#FF5A1F"/>' })}
    ${person(170, { skin: '#C68642', hair: '#1d1a17', long: true, top: '#12C2A5', bottom: '#14110F', delay: .25,
      prop: arm(150, 112, 166, 138, '#C68642') + arm(190, 112, 180, 136, '#C68642') + '<rect x="156" y="124" width="34" height="26" rx="4" fill="#E23E00" stroke="#14110F" stroke-width="2.5"/><rect x="156" y="124" width="7" height="26" fill="#14110F"/>' })}
    ${person(274, { skin: '#5C3A21', hair: '#14110F', top: '#FF4D8D', bottom: '#2B2B6F', delay: .5,
      prop: arm(254, 112, 240, 100, '#5C3A21') + arm(294, 112, 300, 138, '#5C3A21') + '<path d="M257 76 a17 19 0 0 1 34 0" fill="none" stroke="#14110F" stroke-width="4"/><rect x="252" y="74" width="8" height="14" rx="3" fill="#7C4DFF" stroke="#14110F" stroke-width="2"/><rect x="288" y="74" width="8" height="14" rx="3" fill="#7C4DFF" stroke="#14110F" stroke-width="2"/>' })}
    ${bubble(6, 26, 50, '∀x', '#fff', 0)}${bubble(112, 8, 54, '{ }', '#FFE45C', .6)}${bubble(236, 24, 44, 'A+', '#9DF0DC', 1.1)}${bubble(284, 76, 50, 'C++', '#fff', 1.6)}
    ${star(206, 60, 9, .2)}${star(40, 110, 7, .9)}${star(318, 140, 8, 1.4)}
  </svg>`;

  const empty = `<svg viewBox="0 0 200 160" role="img" aria-label="Student waiting for questions" class="art-svg art-svg--sm">
    <ellipse cx="100" cy="150" rx="70" ry="6" fill="rgba(0,0,0,.12)"/>
    <g class="art-bob">
      <rect x="62" y="104" width="76" height="44" rx="14" fill="#7C4DFF" stroke="#14110F" stroke-width="3"/>
      <circle cx="100" cy="76" r="26" fill="#C68642" stroke="#14110F" stroke-width="3"/>
      <path d="M74 72 A26 26 0 0 1 126 72 Q100 60 74 72Z" fill="#14110F"/>
      <circle cx="91" cy="78" r="3" fill="#14110F"/><circle cx="109" cy="78" r="3" fill="#14110F"/>
      <path d="M92 90 Q100 96 108 90" fill="none" stroke="#14110F" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g class="art-float"><rect x="128" y="22" width="50" height="30" rx="15" fill="#FFE45C" stroke="#14110F" stroke-width="3"/><text x="153" y="43" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="800" font-size="16" fill="#14110F">...</text></g>
  </svg>`;

  window.ACE_ART = { study, empty };
  document.querySelectorAll('[data-art]').forEach(function (el) { el.innerHTML = window.ACE_ART[el.dataset.art] || ''; });
})();
