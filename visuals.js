/* Ace200 visuals: logic gates, timing waves, K-maps, graphs and interactive demos.
   Lessons place <div data-viz='{"t":"gate","g":"AND"}'></div> and ACE_VIS.mount() draws it. */
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ON = '#FF5A36', OFFC = '#8a8fa3';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const col = v => v === 1 ? ON : v === 0 ? OFFC : 'currentColor';

  /* ---------- logic gate symbols ---------- */
  const OR_PATH = 'M20 8 Q48 8 72 30 Q48 52 20 52 Q32 30 20 8 Z';
  function gate(t, o) {
    o = o || {}; const two = t !== 'NOT' && t !== 'BUF'; let body = '', bub = 0, tip, inX;
    if (t === 'AND' || t === 'NAND') { body = '<path d="M22 8 H46 A22 22 0 0 1 46 52 H22 Z"/>'; tip = 68; inX = 22; bub = t === 'NAND'; }
    else if (t === 'OR' || t === 'NOR') { body = `<path d="${OR_PATH}"/>`; tip = 72; inX = 24; bub = t === 'NOR'; }
    else if (t === 'XOR' || t === 'XNOR') { body = `<path d="${OR_PATH}" transform="translate(6 0)"/><path d="M14 8 Q26 30 14 52" fill="none"/>`; tip = 78; inX = 18; bub = t === 'XNOR'; }
    else { body = '<path d="M22 10 L22 50 L64 30 Z"/>'; tip = 64; inX = 22; bub = t === 'NOT'; }
    const oy = 30, ox = bub ? tip + 8 : tip, ly = two ? [20, 40] : [30];
    let s = `<svg viewBox="0 0 120 60" class="viz-svg gate-svg" role="img" aria-label="${esc(t)} gate">`;
    ly.forEach((y, i) => { const v = i === 0 ? o.a : o.b; s += `<line x1="6" y1="${y}" x2="${inX}" y2="${y}" class="vz-ln" style="stroke:${col(v)}"/><text x="0" y="${y - 3}" class="vz-t">${two ? (i ? 'B' : 'A') : 'A'}</text>`; });
    s += `<g class="vz-body">${body}</g>`;
    if (bub) s += `<circle cx="${tip + 4}" cy="${oy}" r="4" class="vz-body"/>`;
    s += `<line x1="${ox}" y1="${oy}" x2="104" y2="${oy}" class="vz-ln" style="stroke:${col(o.y)}"/><text x="106" y="${oy + 4}" class="vz-t">Y</text></svg>`;
    return s;
  }

  /* ---------- timing waves ---------- */
  function wave(rows, o) {
    o = o || {}; const step = o.step || 26, left = 46, h = 30, gap = 16, n = Math.max.apply(null, rows.map(r => r.bits.length));
    const W = left + n * step + 8, H = rows.length * (h + gap) + 6;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="viz-svg wave-svg" role="img" aria-label="Timing diagram">`;
    for (let k = 0; k <= n; k++) s += `<line x1="${left + k * step}" y1="0" x2="${left + k * step}" y2="${H}" class="vz-grid"/>`;
    rows.forEach((r, i) => {
      const y0 = 6 + i * (h + gap), hi = y0 + 4, lo = y0 + h - 4; let d = '', prev = null;
      s += `<text x="0" y="${y0 + h / 2 + 4}" class="vz-t">${esc(r.n)}</text>`;
      for (let k = 0; k < r.bits.length; k++) { const b = r.bits[k] === '1' ? 1 : 0, y = b ? hi : lo, x = left + k * step; if (prev === null) d += `M${x} ${y}`; else if (prev !== b) d += `L${x} ${prev ? hi : lo}L${x} ${y}`; d += `L${x + step} ${y}`; prev = b; }
      s += `<path d="${d}" class="vz-w" style="stroke:${r.c || ON}"/>`;
    });
    return s + '</svg>';
  }

  /* ---------- Karnaugh map ---------- */
  const GRAY = [0, 1, 3, 2], GL = ['00', '01', '11', '10'];
  function kmap(o) {
    const v = o.vars || 4, ones = o.ones || [], dc = o.dc || [], groups = o.groups || [], cs = 44, ox = 54, oy = 30;
    const rows = v === 4 ? 4 : 2, cols = v === 2 ? 2 : 4, names = ['A', 'B', 'C', 'D'];
    const rn = v === 4 ? 'AB' : 'A', cn = v === 4 ? 'CD' : v === 3 ? 'BC' : 'B';
    const rg = v === 4 ? GRAY : [0, 1], cg = v === 2 ? [0, 1] : GRAY, rl = v === 4 ? GL : ['0', '1'], cl = v === 2 ? ['0', '1'] : GL;
    const cellMin = (r, c) => v === 4 ? (rg[r] << 2) | cg[c] : v === 3 ? (rg[r] << 2) | cg[c] : (rg[r] << 1) | cg[c];
    const W = ox + cols * cs + 8, H = oy + rows * cs + 8;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="viz-svg kmap-svg" role="img" aria-label="Karnaugh map">`;
    s += `<text x="4" y="${oy - 8}" class="vz-t vz-s">${rn}\\${cn}</text>`;
    cl.forEach((t, c) => s += `<text x="${ox + c * cs + cs / 2}" y="${oy - 8}" class="vz-t vz-s" text-anchor="middle">${t}</text>`);
    rl.forEach((t, r) => s += `<text x="${ox - 8}" y="${oy + r * cs + cs / 2 + 4}" class="vz-t vz-s" text-anchor="end">${t}</text>`);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const m = cellMin(r, c), val = ones.includes(m) ? '1' : dc.includes(m) ? 'X' : '0', x = ox + c * cs, y = oy + r * cs;
      s += `<rect x="${x}" y="${y}" width="${cs}" height="${cs}" class="vz-cell"/><text x="${x + 4}" y="${y + 11}" class="vz-t vz-xs">${m}</text><text x="${x + cs / 2}" y="${y + cs / 2 + 7}" class="vz-t vz-v${val === '1' ? ' vz-one' : ''}" text-anchor="middle">${val}</text>`;
    }
    groups.forEach((g, gi) => g.cells.forEach(m => {
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (cellMin(r, c) === m) { const i = 3 + gi * 3; s += `<rect x="${ox + c * cs + i}" y="${oy + r * cs + i}" width="${cs - 2 * i}" height="${cs - 2 * i}" rx="8" fill="${g.c}" fill-opacity=".22" stroke="${g.c}" stroke-width="2.4"/>`; }
    }));
    return s + '</svg>';
  }

  /* ---------- truth table ---------- */
  function tt(o) {
    return '<table class="vz-tt"><thead><tr>' + o.h.map((h, i) => `<th${o.out && i >= o.h.length - o.out ? ' class="o"' : ''}>${esc(h)}</th>`).join('') + '</tr></thead><tbody>' +
      o.r.map((r, i) => `<tr${(o.hl || []).includes(i) ? ' class="hl"' : ''}>` + r.map((c, j) => `<td${o.out && j >= o.h.length - o.out ? ' class="o"' : ''}>${esc(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table>';
  }

  /* ---------- place-value boxes (for number systems) ---------- */
  function place(o) {
    const d = String(o.n).split(''), b = o.b || 2, pre = o.pre || 0; let s = '<div class="vz-place">';
    d.forEach((ch, i) => { const k = d.length - 1 - i; const val = parseInt(ch, 16); s += `<div class="pl"><div class="pw">${b}<sup>${k}</sup></div><div class="pd">${esc(ch)}</div><div class="pp">${val * Math.pow(b, k)}</div></div>`; });
    return s + '</div>';
  }


  /* ---------- bit boxes and nibble grouping ---------- */
  function bits(o) {
    return '<div class="vz-bits">' + o.rows.map(r => `<div class="vb-row"><span class="vb-n">${esc(r.n)}</span>` + String(r.b).split('').map((ch, i) => `<span class="vb${(r.hl || []).includes(i) ? ' hl' : ''}${i === 0 && r.sign ? ' sg' : ''}">${esc(ch)}</span>`).join('') + (r.note ? `<span class="vb-e">${esc(r.note)}</span>` : '') + '</div>').join('') + '</div>';
  }
  function group(o) {
    const g = o.g || 4; let n = String(o.n); while (n.length % g) n = '0' + n; const out = [];
    for (let i = 0; i < n.length; i += g) { const chunk = n.slice(i, i + g); out.push(`<div class="vg"><span class="vg-b">${chunk}</span><b class="vg-d">${parseInt(chunk, 2).toString(g === 4 ? 16 : 8).toUpperCase()}</b></div>`); }
    return '<div class="vz-grp">' + out.join('') + '</div>';
  }

  /* ---------- function graphs ---------- */
  const cache = {};
  function fn(expr) {
    if (cache[expr]) return cache[expr];
    if (!/^[0-9a-zA-Z+\-*/^().,\s]*$/.test(expr)) return () => NaN;
    const code = expr.replace(/\^/g, '**').replace(/\b(sin|cos|tan|asin|acos|atan|exp|log|sqrt|abs|pow)\b/g, 'Math.$1').replace(/\bpi\b/gi, 'Math.PI').replace(/\be\b(?!\w)/g, 'Math.E');
    let f; try { f = new Function('x', 'return (' + code + ');'); } catch (e) { f = () => NaN; }
    return cache[expr] = f;
  }
  function plot(o) {
    const W = o.w || 320, H = o.h || 220, m = 26, x0 = o.xr[0], x1 = o.xr[1], y0 = o.yr[0], y1 = o.yr[1];
    const X = x => m + (x - x0) / (x1 - x0) * (W - 2 * m), Y = y => H - m - (y - y0) / (y1 - y0) * (H - 2 * m);
    let s = `<svg viewBox="0 0 ${W} ${H}" class="viz-svg plot-svg" role="img" aria-label="Graph">`;
    const tx = o.tx || 1, ty = o.ty || 1;
    for (let x = Math.ceil(x0 / tx) * tx; x <= x1 + 1e-9; x += tx) s += `<line x1="${X(x)}" y1="${m / 2}" x2="${X(x)}" y2="${H - m}" class="vz-grid"/><text x="${X(x)}" y="${H - m + 13}" class="vz-t vz-xs" text-anchor="middle">${+x.toFixed(2)}</text>`;
    for (let y = Math.ceil(y0 / ty) * ty; y <= y1 + 1e-9; y += ty) s += `<line x1="${m}" y1="${Y(y)}" x2="${W - m / 2}" y2="${Y(y)}" class="vz-grid"/><text x="${m - 4}" y="${Y(y) + 3}" class="vz-t vz-xs" text-anchor="end">${+y.toFixed(2)}</text>`;
    if (y0 <= 0 && y1 >= 0) s += `<line x1="${m}" y1="${Y(0)}" x2="${W - m / 2}" y2="${Y(0)}" class="vz-axis"/>`;
    if (x0 <= 0 && x1 >= 0) s += `<line x1="${X(0)}" y1="${m / 2}" x2="${X(0)}" y2="${H - m}" class="vz-axis"/>`;
    (o.areas || []).forEach(A => {
      const f = fn(A.f), g = A.g ? fn(A.g) : () => 0, n = 80; let up = '', dn = '';
      for (let i = 0; i <= n; i++) { const x = A.x1 + (A.x2 - A.x1) * i / n; up += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); dn = 'L' + X(x).toFixed(1) + ' ' + Y(g(x)).toFixed(1) + dn; }
      s += `<path d="${up}${dn}Z" fill="${A.c || '#6b7cff'}" fill-opacity="${A.o || 0.28}" stroke="none"/>`;
    });
    (o.rects || []).forEach(R => { const ya = Y(R.h), yb = Y(0); s += `<rect x="${X(R.x).toFixed(1)}" y="${Math.min(ya, yb).toFixed(1)}" width="${(X(R.x + R.w) - X(R.x)).toFixed(1)}" height="${Math.abs(yb - ya).toFixed(1)}" fill="${R.c || '#6b7cff'}" fill-opacity=".30" stroke="${R.c || '#6b7cff'}" stroke-width="1"/>`; });
    (o.fns || []).forEach(F => {
      const f = fn(F.f); let d = '', pen = false;
      for (let i = 0; i <= 240; i++) { const x = x0 + (x1 - x0) * i / 240, y = f(x); if (!isFinite(y) || y > y1 * 3 + 50 || y < y0 * 3 - 50) { pen = false; continue; } d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); pen = true; }
      s += `<path d="${d}" class="vz-curve" style="stroke:${F.c || ON}${F.dash ? ';stroke-dasharray:6 4' : ''}"/>`;
    });
    (o.lines || []).forEach(L => {
      let a = L.x1, b = L.y1, c = L.x2, d = L.y2;
      if (L.slope !== undefined) { a = x0; c = x1; b = L.y + L.slope * (a - L.x); d = L.y + L.slope * (c - L.x); }
      s += `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(c)}" y2="${Y(d)}" class="vz-curve" style="stroke:${L.c || '#6b7cff'}${L.dash ? ';stroke-dasharray:6 4' : ''}"/>`;
    });
    (o.pts || []).forEach(P => s += `<circle cx="${X(P.x)}" cy="${Y(P.y)}" r="4.5" fill="${P.c || ON}" stroke="#fff" stroke-width="1.5"/>${P.l ? `<text x="${X(P.x) + 7}" y="${Y(P.y) - 7}" class="vz-t vz-s">${esc(P.l)}</text>` : ''}`);
    (o.labels || []).forEach(L => s += `<text x="${X(L.x)}" y="${Y(L.y)}" class="vz-t vz-s" style="fill:${L.c || 'currentColor'}">${esc(L.t)}</text>`);
    return s + '</svg>';
  }

  /* ---------- mount ---------- */
  const fig = (inner, cap) => `<figure class="viz">${inner}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  function render(sp) {
    try {
      switch (sp.t) {
        case 'gate': return fig(gate(sp.g), sp.cap || '');
        case 'gates': return `<div class="viz-row">${sp.list.map(g => fig(gate(g[0]), `<b>${esc(g[0])}</b>${g[1] ? '<br>' + g[1] : ''}`)).join('')}</div>`;
        case 'wave': return fig(wave(sp.rows, sp), sp.cap || '');
        case 'kmap': return fig(kmap(sp), sp.cap || '');
        case 'plot': return fig(plot(sp), sp.cap || '');
        case 'tt': return fig(tt(sp), sp.cap || '');
        case 'place': return fig(place(sp), sp.cap || '');
        case 'bits': return fig(bits(sp), sp.cap || '');
        case 'group': return fig(group(sp), sp.cap || '');
        case 'html': return fig(sp.h, sp.cap || '');
      }
    } catch (e) { }
    return '';
  }
  function mount(root) { $$('[data-viz]', root).forEach(el => { if (el.dataset.done) return; el.dataset.done = 1; let sp; try { sp = JSON.parse(el.dataset.viz); } catch (e) { return; } el.outerHTML = render(sp); }); }

  window.ACE_VIS = { gate, wave, kmap, tt, place, bits, group, plot, fn, mount, render, esc, ON, OFFC };
  const D = window.ACE_DEMOS = {};
  const box = (title, inner) => `<div class="demo-box"><span class="mono" style="font-weight:700;font-size:14px;">${title}</span>${inner}</div>`;

  /* ---------- demo: bits <-> decimal <-> octal <-> hex ---------- */
  D.baseconv = function (slot) {
    let bits = [0, 0, 0, 1, 0, 1, 1, 0], W = [128, 64, 32, 16, 8, 4, 2, 1];
    slot.innerHTML = box('TAP THE BITS · WATCH THE NUMBER CHANGE', '<div class="bits-row" id="bcR"></div><div class="bits-sum" id="bcS"></div><div class="bits-out" id="bcO"></div>');
    const draw = () => {
      const n = bits.reduce((a, b, i) => a + b * W[i], 0), b2 = bits.join('');
      $('#bcR', slot).innerHTML = bits.map((b, i) => `<button type="button" class="bitb${b ? ' on' : ''}" data-i="${i}"><span class="bw">${W[i]}</span><b>${b}</b></button>`).join('');
      const terms = bits.map((b, i) => b ? W[i] : null).filter(x => x !== null);
      $('#bcS', slot).innerHTML = terms.length ? terms.join(' + ') + ' = <b>' + n + '</b>' : '= <b>0</b>';
      $('#bcO', slot).innerHTML = `<div><span>Decimal</span><b>${n}</b></div><div><span>Binary</span><b>${b2.slice(0, 4)} ${b2.slice(4)}</b></div><div><span>Octal</span><b>${n.toString(8)}</b></div><div><span>Hex</span><b>${n.toString(16).toUpperCase()}</b></div>`;
    };
    slot.addEventListener('click', e => { const b = e.target.closest('.bitb'); if (!b) return; bits[+b.dataset.i] ^= 1; draw(); });
    draw();
  };

  /* ---------- demo: logic gate simulator ---------- */
  const GF = { AND: (a, b) => a & b, OR: (a, b) => a | b, NAND: (a, b) => 1 ^ (a & b), NOR: (a, b) => 1 ^ (a | b), XOR: (a, b) => a ^ b, XNOR: (a, b) => 1 ^ (a ^ b), NOT: a => 1 ^ a };
  D.gatesim = function (slot) {
    let g = 'AND', a = 0, b = 0;
    slot.innerHTML = box('FLIP THE SWITCHES · SEE THE OUTPUT', `<div class="chip-row" id="gsG">${Object.keys(GF).map(k => `<button type="button" class="chip" data-g="${k}">${k}</button>`).join('')}</div><div class="gs-main"><div class="gs-sw" id="gsS"></div><div id="gsV"></div><div class="gs-lamp" id="gsL"></div></div><div id="gsT"></div>`);
    const draw = () => {
      const one = g === 'NOT', y = one ? GF.NOT(a) : GF[g](a, b);
      $$('#gsG .chip', slot).forEach(c => c.classList.toggle('is-active', c.dataset.g === g));
      $('#gsS', slot).innerHTML = `<button type="button" class="sw${a ? ' on' : ''}" data-s="a"><span>A</span><b>${a}</b></button>` + (one ? '' : `<button type="button" class="sw${b ? ' on' : ''}" data-s="b"><span>B</span><b>${b}</b></button>`);
      $('#gsV', slot).innerHTML = gate(g, { a, b: one ? undefined : b, y });
      $('#gsL', slot).innerHTML = `<div class="lamp${y ? ' on' : ''}"></div><b>Y = ${y}</b>`;
      const rows = one ? [[0, 1], [1, 0]] : [[0, 0], [0, 1], [1, 0], [1, 1]].map(r => r.concat(GF[g](r[0], r[1])));
      $('#gsT', slot).innerHTML = tt({ h: one ? ['A', 'Y'] : ['A', 'B', 'Y'], r: rows, out: 1, hl: [one ? a : a * 2 + b] });
    };
    slot.addEventListener('click', e => {
      const c = e.target.closest('[data-g]'), s = e.target.closest('[data-s]');
      if (c) { g = c.dataset.g; draw(); } else if (s) { if (s.dataset.s === 'a') a ^= 1; else b ^= 1; draw(); }
    });
    draw();
  };

  /* ---------- demo: one pattern, three meanings ---------- */
  D.twos = function (slot) {
    let b = [1, 0, 1, 1], Wt = [-8, 4, 2, 1];
    slot.innerHTML = box('TAP THE BITS · ONE PATTERN, THREE MEANINGS', '<div class="bits-row" id="twR"></div><div class="bits-sum" id="twS"></div><div class="bits-out" id="twO"></div><p class="muted" style="font-size:13px;margin:8px 0 0;">Two\u2019s complement gives the leftmost bit a NEGATIVE weight (\u22128). That is why it works for subtraction.</p>');
    const draw = () => {
      const sign = b[0], mag = b[1] * 4 + b[2] * 2 + b[3], u = sign * 8 + mag;
      const sm = sign ? -mag : mag, oc = sign ? -(7 - mag) : mag, tc = sign ? mag - 8 : mag;
      $('#twR', slot).innerHTML = b.map((x, i) => `<button type="button" class="bitb${x ? ' on' : ''}" data-i="${i}"><span class="bw">${Wt[i]}</span><b>${x}</b></button>`).join('');
      const terms = b.map((x, i) => x ? Wt[i] : null).filter(x => x !== null);
      $('#twS', slot).innerHTML = (terms.length ? terms.join(' + ').replace(/\+ -/g, '- ') : '0') + ' = <b>' + tc + '</b>';
      $('#twO', slot).innerHTML = `<div><span>Unsigned</span><b>${u}</b></div><div><span>Sign-magnitude</span><b>${sm}</b></div><div><span>One\u2019s comp.</span><b>${oc}</b></div><div><span>Two\u2019s comp.</span><b>${tc}</b></div>`;
    };
    slot.addEventListener('click', e => { const x = e.target.closest('.bitb'); if (!x) return; b[+x.dataset.i] ^= 1; draw(); });
    draw();
  };
  /* ---------- demo: clickable K-map simplifier (Quine-McCluskey) ---------- */
  function qmSolve(n, ones, dc) {
    const all = [...new Set([...ones, ...dc])]; let imps = new Map(all.map(m => [m + ':0', [m, 0]])), primes = [];
    while (imps.size) {
      const L = [...imps.values()], used = new Set(), nx = new Map();
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const [a, ma] = L[i], [b, mb] = L[j], d = a ^ b;
        if (ma === mb && d && !(d & (d - 1))) { const v = a & ~d, m = ma | d; nx.set(v + ':' + m, [v, m]); used.add(i); used.add(j); }
      }
      L.forEach((x, i) => { if (!used.has(i)) primes.push(x); }); imps = nx;
    }
    const cov = p => all.filter(m => (m & ~p[1]) === p[0]), chosen = []; let left = new Set(ones);
    ones.forEach(m => { const c = primes.filter(p => cov(p).includes(m)); if (c.length === 1 && !chosen.includes(c[0])) chosen.push(c[0]); });
    chosen.forEach(p => cov(p).forEach(m => left.delete(m)));
    while (left.size) { let best = null, bn = -1; primes.forEach(p => { const k = cov(p).filter(m => left.has(m)).length; if (k > bn) { bn = k; best = p; } }); chosen.push(best); cov(best).forEach(m => left.delete(m)); }
    return chosen.map(p => ({ cells: cov(p), term: (() => { let t = ''; for (let i = 0; i < n; i++) { const b = 1 << (n - 1 - i); if (!(p[1] & b)) t += 'ABCD'[i] + ((p[0] & b) ? '' : '′'); } return t || '1'; })() }));
  }
  D.kmapsolve = function (slot) {
    let n = 3, st = {}; const COLS = ['#6b7cff', '#1f9d55', '#e8590c', '#c2255c'];
    const cellMin = (r, c) => n === 4 ? (GRAY[r] << 2) | GRAY[c] : (r << 2) | GRAY[c];
    slot.innerHTML = box('TAP CELLS: 0 → 1 → X (don’t care)', '<div class="chip-row" id="kmN"><button type="button" class="chip" data-n="3">3 variables</button><button type="button" class="chip" data-n="4">4 variables</button><button type="button" class="chip" data-n="0">Clear</button></div><div id="kmG" class="km-grid"></div><div id="kmR"></div>');
    const draw = () => {
      $$('#kmN .chip', slot).forEach(c => c.classList.toggle('is-active', +c.dataset.n === n));
      const rows = n === 4 ? 4 : 2, cols = 4; let g = `<div class="km-corner">${n === 4 ? 'AB\\CD' : 'A\\BC'}</div>` + GL.map(t => `<div class="km-h">${t}</div>`).join('');
      for (let r = 0; r < rows; r++) { g += `<div class="km-h">${n === 4 ? GL[r] : r}</div>`; for (let c = 0; c < cols; c++) { const m = cellMin(r, c), v = st[m] || 0; g += `<button type="button" class="km-c v${v}" data-m="${m}"><i>${m}</i>${v === 1 ? '1' : v === 2 ? 'X' : '0'}</button>`; } }
      $('#kmG', slot).innerHTML = g;
      const lim = 1 << n, ones = [], dc = []; for (let m = 0; m < lim; m++) { if (st[m] === 1) ones.push(m); else if (st[m] === 2) dc.push(m); }
      let out;
      if (!ones.length) out = '<p class="km-ans">F = 0</p>';
      else if (ones.length + dc.length === lim) out = '<p class="km-ans">F = 1</p><p>Every cell is 1 or X: one big group covers the whole map.</p>';
      else {
        const sol = qmSolve(n, ones, dc), gr = sol.map((x, i) => ({ cells: x.cells, c: COLS[i % 4] }));
        out = fig(kmap({ vars: n, ones, dc, groups: gr }), '') + `<p class="km-ans">F = ${sol.map(x => x.term).join(' + ')}</p><p class="km-legend">${sol.map((x, i) => `<span style="color:${COLS[i % 4]}">■</span> ${x.term} (${x.cells.length} cells)`).join(' &nbsp; ')}</p>`;
      }
      $('#kmR', slot).innerHTML = out;
    };
    slot.addEventListener('click', e => {
      const c = e.target.closest('[data-n]'), m = e.target.closest('[data-m]');
      if (c) { const v = +c.dataset.n; if (v) n = v; st = {}; draw(); }
      else if (m) { const k = +m.dataset.m; st[k] = ((st[k] || 0) + 1) % 3; draw(); }
    });
    draw();
  };
  /* ---------- demo: 4-bit ripple-carry adder ---------- */
  D.adder4 = function (slot) {
    let A = [0, 1, 1, 0], B = [0, 1, 1, 1];
    slot.innerHTML = box('TAP A AND B BITS · WATCH THE CARRIES RIPPLE', '<div id="adG" class="ad-grid"></div><div id="adR" class="km-ans"></div>');
    const draw = () => {
      const c = [0, 0, 0, 0, 0], sm = [0, 0, 0, 0]; // index 0 = LSB
      for (let i = 0; i < 4; i++) { const a = A[3 - i], b = B[3 - i], t = a + b + c[i]; sm[i] = t & 1; c[i + 1] = t >> 1; }
      const cell = (v, cls) => `<div class="ad-c ${cls || ''}">${v}</div>`, btn = (arr, k, i) => `<button type="button" class="km-c v${arr[i]}" data-k="${k}" data-i="${i}">${arr[i]}</button>`;
      let g = cell('carry', 'ad-l'); for (let i = 4; i >= 0; i--) g += cell(c[i], c[i] ? 'ad-on' : 'ad-dim');
      g += cell('A', 'ad-l') + cell('') + [0, 1, 2, 3].map(i => btn(A, 'A', i)).join('');
      g += cell('B', 'ad-l') + cell('') + [0, 1, 2, 3].map(i => btn(B, 'B', i)).join('');
      g += cell('Sum', 'ad-l') + cell(c[4], c[4] ? 'ad-on' : 'ad-dim') + [3, 2, 1, 0].map(i => cell(sm[i], 'ad-sum')).join('');
      $('#adG', slot).innerHTML = g;
      const n = x => parseInt(x.join(''), 2);
      $('#adR', slot).textContent = `${n(A)} + ${n(B)} = ${c[4] * 16 + n([sm[3], sm[2], sm[1], sm[0]])}` + (c[4] ? '  (carry out!)' : '');
    };
    slot.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const arr = b.dataset.k === 'A' ? A : B; arr[+b.dataset.i] ^= 1; draw(); });
    draw();
  };
  /* ---------- demo: 4:1 multiplexer ---------- */
  D.mux4 = function (slot) {
    let I = [0, 1, 1, 0], S = [0, 0]; // S = [S1, S0]
    slot.innerHTML = box('SET THE DATA INPUTS · THEN CHOOSE WITH S1 S0', '<div id="mxG" class="mx-grid"></div><div id="mxR" class="km-ans"></div>');
    const draw = () => {
      const sel = S[0] * 2 + S[1];
      $('#mxG', slot).innerHTML = '<div class="ad-l">DATA</div>' + [0, 1, 2, 3].map(i => `<button type="button" class="km-c v${I[i]}${i === sel ? ' mx-sel' : ''}" data-i="${i}"><i>I${i}</i>${I[i]}</button>`).join('') +
        '<div class="ad-l">SELECT</div>' + ['S1', 'S0'].map((n, k) => `<button type="button" class="km-c v${S[k]}" data-s="${k}"><i>${n}</i>${S[k]}</button>`).join('') + '<div class="ad-c ad-l" style="grid-column:span 2">= pick I' + sel + '</div>';
      $('#mxR', slot).textContent = `Y = I${sel} = ${I[sel]}`;
    };
    slot.addEventListener('click', e => { const a = e.target.closest('[data-i]'), b = e.target.closest('[data-s]'); if (a) I[+a.dataset.i] ^= 1; else if (b) S[+b.dataset.s] ^= 1; else return; draw(); });
    draw();
  };
  /* ---------- demo: flip-flop simulator ---------- */
  D.ffsim = function (slot) {
    let type = 'D', x = { D: 0, T: 0, J: 0, K: 0, S: 0, R: 0 }, Q = 0, warn = '', n = 0;
    const IN = { D: ['D'], T: ['T'], JK: ['J', 'K'], SR: ['S', 'R'] };
    slot.innerHTML = box('SET THE INPUTS · THEN PRESS THE CLOCK', '<div class="chip-row" id="ffT"></div><div id="ffI" class="ff-in"></div><button type="button" class="btn btn-primary ff-clk" id="ffC">⬆ Clock pulse</button><div id="ffO" class="ff-out"></div><div id="ffH" class="ff-h"></div>');
    let hist = [];
    const next = () => {
      if (type === 'D') return x.D;
      if (type === 'T') return x.T ? 1 - Q : Q;
      if (type === 'JK') return x.J && x.K ? 1 - Q : x.J ? 1 : x.K ? 0 : Q;
      if (x.S && x.R) return null; return x.S ? 1 : x.R ? 0 : Q;
    };
    const draw = () => {
      $('#ffT', slot).innerHTML = Object.keys(IN).map(k => `<button type="button" class="chip${k === type ? ' is-active' : ''}" data-t="${k}">${k}</button>`).join('');
      $('#ffI', slot).innerHTML = IN[type].map(k => `<button type="button" class="km-c v${x[k]}" data-x="${k}"><i>${k}</i>${x[k]}</button>`).join('');
      $('#ffO', slot).innerHTML = `<div class="lamp${Q ? ' on' : ''}"></div><b>Q = ${Q}</b> &nbsp; <span style="opacity:.6">Q′ = ${1 - Q}</span>` + (warn ? `<div class="ff-warn">${warn}</div>` : '');
      $('#ffH', slot).textContent = hist.length ? 'Q after each clock: ' + hist.slice(-12).join(' ') : 'Q after each clock will appear here.';
    };
    slot.addEventListener('click', e => {
      const t = e.target.closest('[data-t]'), i = e.target.closest('[data-x]'), c = e.target.closest('#ffC');
      if (t) { type = t.dataset.t; Q = 0; hist = []; warn = ''; }
      else if (i) { x[i.dataset.x] ^= 1; }
      else if (c) { const v = next(); if (v === null) warn = 'S = R = 1 is the forbidden input. Q is unpredictable.'; else { warn = ''; Q = v; hist.push(Q); } }
      else return; draw();
    });
    draw();
  };
  /* ---------- demo: counters ---------- */
  D.counter4 = function (slot) {
    let mode = 'Up', v = [0, 0, 0, 0], k = 0; // v = [Q3,Q2,Q1,Q0]
    const NAMES = { Up: 'Binary UP counter', Down: 'Binary DOWN counter', Ring: 'Ring counter', Johnson: 'Johnson counter' };
    slot.innerHTML = box('PICK A COUNTER · PRESS THE CLOCK', '<div class="chip-row" id="cnT"></div><div class="cn-bits" id="cnB"></div><div class="km-ans" id="cnN"></div><div class="chip-row"><button type="button" class="btn btn-primary ff-clk" id="cnC">⬆ Clock pulse</button><button type="button" class="chip" id="cnR">Reset</button></div><div class="ff-h" id="cnH"></div>');
    const reset = () => { k = 0; v = mode === 'Ring' ? [1, 0, 0, 0] : [0, 0, 0, 0]; };
    const step = () => {
      if (mode === 'Up' || mode === 'Down') { let n = parseInt(v.join(''), 2); n = (n + (mode === 'Up' ? 1 : 15)) & 15; v = n.toString(2).padStart(4, '0').split('').map(Number); }
      else if (mode === 'Ring') v = [v[3], v[0], v[1], v[2]];
      else v = [1 - v[3], v[0], v[1], v[2]];
      k++;
    };
    const draw = () => {
      $('#cnT', slot).innerHTML = Object.keys(NAMES).map(m => `<button type="button" class="chip${m === mode ? ' is-active' : ''}" data-m="${m}">${m}</button>`).join('');
      $('#cnB', slot).innerHTML = v.map((b, i) => `<div class="cn-b"><div class="lamp${b ? ' on' : ''}"></div><span>Q${3 - i}</span><b>${b}</b></div>`).join('');
      const isBin = mode === 'Up' || mode === 'Down';
      $('#cnN', slot).textContent = (isBin ? `Count = ${parseInt(v.join(''), 2)}` : `State = ${v.join('')}`) + `   (pulse ${k})`;
      $('#cnH', slot).textContent = NAMES[mode] + (isBin ? ': 16 states (mod-16), then it wraps around.' : mode === 'Ring' ? ': one 1 circulates. 4 flip-flops give 4 states.' : ': twisted ring. 4 flip-flops give 8 states.');
    };
    reset();
    slot.addEventListener('click', e => {
      const m = e.target.closest('[data-m]');
      if (m) { mode = m.dataset.m; reset(); }
      else if (e.target.closest('#cnC')) step();
      else if (e.target.closest('#cnR')) reset();
      else return; draw();
    });
    draw();
  };
  /* ---------- demo: 8 x 4 RAM ---------- */
  D.memsim = function (slot) {
    let mem = ['0000', '0000', '0000', '0000', '0000', '0000', '0000', '0000'], A = [0, 0, 0], Dd = [1, 0, 1, 1], out = '----', note = 'Press Write to store the data, Read to fetch it.';
    slot.innerHTML = box('8 × 4 RAM · 3 ADDRESS LINES, 4 DATA LINES', '<div class="ff-h" style="margin:0">ADDRESS A2 A1 A0</div><div class="ff-in" id="mmA"></div><div class="ff-h" style="margin:0">DATA IN D3..D0</div><div class="ff-in" id="mmD"></div><div class="chip-row"><button type="button" class="btn btn-primary ff-clk" id="mmW">Write</button><button type="button" class="btn btn-primary ff-clk" id="mmR">Read</button></div><div class="km-ans" id="mmO"></div><div id="mmT"></div>');
    const draw = () => {
      const ad = A[0] * 4 + A[1] * 2 + A[2];
      $('#mmA', slot).innerHTML = A.map((v, i) => `<button type="button" class="km-c v${v}" data-a="${i}"><i>A${2 - i}</i>${v}</button>`).join('');
      $('#mmD', slot).innerHTML = Dd.map((v, i) => `<button type="button" class="km-c v${v}" data-d="${i}"><i>D${3 - i}</i>${v}</button>`).join('');
      $('#mmO', slot).textContent = 'Data out = ' + out;
      $('#mmT', slot).innerHTML = tt({ h: ['Address', 'Contents'], r: mem.map((m, i) => [i.toString(2).padStart(3, '0'), m]), out: 1, hl: [ad] }) + `<p class="ff-h">${note}</p>`;
    };
    slot.addEventListener('click', e => {
      const a = e.target.closest('[data-a]'), d = e.target.closest('[data-d]'), w = e.target.closest('#mmW'), r = e.target.closest('#mmR'), ad = () => A[0] * 4 + A[1] * 2 + A[2];
      if (a) A[+a.dataset.a] ^= 1; else if (d) Dd[+d.dataset.d] ^= 1;
      else if (w) { mem[ad()] = Dd.join(''); note = `Wrote ${Dd.join('')} into address ${A.join('')}.`; }
      else if (r) { out = mem[ad()]; note = `Read address ${A.join('')}: contents ${out}. Reading does not erase it.`; }
      else return; draw();
    });
    draw();
  };
  /* ---------- demo: 101 sequence detector (Mealy FSM) ---------- */
  D.fsm101 = function (slot) {
    const TR = { S0: { 0: ['S0', 0], 1: ['S1', 0] }, S1: { 0: ['S2', 0], 1: ['S1', 0] }, S2: { 0: ['S0', 0], 1: ['S1', 1] } };
    let st = 'S0', hist = [], note = 'Send bits. The machine outputs 1 each time it completes 1 0 1.';
    slot.innerHTML = box('SEQUENCE DETECTOR · FIND 1 0 1', '<div class="fsm-row" id="fsS"></div><div class="chip-row"><button type="button" class="btn btn-primary ff-clk" data-b="0">Send 0</button><button type="button" class="btn btn-primary ff-clk" data-b="1">Send 1</button><button type="button" class="chip" id="fsR">Reset</button></div><div class="km-ans" id="fsO"></div><div class="ff-h" id="fsH"></div>');
    const draw = () => {
      $('#fsS', slot).innerHTML = ['S0', 'S1', 'S2'].map(n => `<div class="fsm-s${n === st ? ' on' : ''}">${n}<small>${{ S0: 'nothing yet', S1: 'seen 1', S2: 'seen 10' }[n]}</small></div>`).join('');
      $('#fsO', slot).textContent = 'Inputs : ' + (hist.map(h => h[0]).join(' ') || '–') + '\nOutput: ' + (hist.map(h => h[1]).join(' ') || '–');
      $('#fsO', slot).style.whiteSpace = 'pre'; $('#fsH', slot).textContent = note;
    };
    slot.addEventListener('click', e => {
      const b = e.target.closest('[data-b]');
      if (b) { const x = +b.dataset.b, [n, z] = TR[st][x]; note = `${st} + input ${x} → ${n}, output ${z}` + (z ? '   ✔ 1 0 1 found!' : ''); st = n; hist.push([x, z]); if (hist.length > 10) hist.shift(); }
      else if (e.target.closest('#fsR')) { st = 'S0'; hist = []; note = 'Reset to S0.'; }
      else return; draw();
    });
    draw();
  };
  /* ---------- demo: tangent & secant lab ---------- */
  D.tangentlab = function (slot) {
    const FN = [{ k: 'x²', f: 'x^2', xr: [-4, 4], yr: [-2, 12] }, { k: 'x³ − 3x + 5', f: 'x^3-3*x+5', xr: [-3, 3], yr: [-2, 12] }, { k: 'sin x', f: 'sin(x)', xr: [-6.3, 6.3], yr: [-2, 2] }];
    let k = 0, a = 1, h = 1.5;
    slot.innerHTML = box('DRAG x AND h · SEE THE SECANT BECOME THE TANGENT', '<div class="chip-row" id="tlF"></div><label class="tl-l">point x = <b id="tlA"></b><input type="range" id="tlX" min="-3" max="3" step="0.1" value="1"></label><label class="tl-l">gap h = <b id="tlH"></b><input type="range" id="tlHr" min="0.01" max="2" step="0.01" value="1.5"></label><div id="tlP"></div><div id="tlR" class="tl-r"></div>');
    const draw = () => {
      const F = FN[k], f = fn(F.f), d = x => (f(x + 1e-5) - f(x - 1e-5)) / 2e-5;
      $('#tlF', slot).innerHTML = FN.map((q, i) => `<button type="button" class="chip${i === k ? ' is-active' : ''}" data-k="${i}">${q.k}</button>`).join('');
      $('#tlA', slot).textContent = a.toFixed(1); $('#tlH', slot).textContent = h.toFixed(2);
      const ya = f(a), yb = f(a + h), ms = (yb - ya) / h, mt = d(a);
      $('#tlP', slot).innerHTML = fig(plot({ xr: F.xr, yr: F.yr, tx: k === 2 ? 2 : 1, ty: k === 2 ? 1 : 2, fns: [{ f: F.f }], lines: [{ slope: ms, x: a, y: ya, c: '#e8590c', dash: true }, { slope: mt, x: a, y: ya, c: '#1f9d55' }], pts: [{ x: a, y: ya, l: 'P' }, { x: a + h, y: yb, l: 'Q', c: '#e8590c' }] }), 'Orange dashed = secant PQ. Green = tangent at P.');
      $('#tlR', slot).innerHTML = `Secant slope = <b style="color:#e8590c">${ms.toFixed(3)}</b><br>Tangent slope f′(x) = <b style="color:#1f9d55">${mt.toFixed(3)}</b>`;
    };
    slot.addEventListener('input', e => { if (e.target.id === 'tlX') a = +e.target.value; else if (e.target.id === 'tlHr') h = +e.target.value; else return; draw(); });
    slot.addEventListener('click', e => { const c = e.target.closest('[data-k]'); if (!c) return; k = +c.dataset.k; draw(); });
    draw();
  };
  /* ---------- demo: particle on a line ---------- */
  D.particle = function (slot) {
    const S = t => t * t * t - 6 * t * t + 9 * t, V = t => 3 * t * t - 12 * t + 9, A = t => 6 * t - 12;
    let t = 0.5;
    slot.innerHTML = box('DRAG TIME t · WATCH THE PARTICLE MOVE', '<label class="tl-l">time t = <b id="paT"></b> s<input type="range" id="paR" min="0" max="4" step="0.05" value="0.5"></label><div id="paTrack" class="pa-track"></div><div id="paP"></div><div id="paO" class="tl-r"></div>');
    const draw = () => {
      const sv = S(t), vv = V(t), av = A(t), eps = 0.02;
      $('#paT', slot).textContent = t.toFixed(2);
      const pos = Math.max(0, Math.min(1, sv / 4.2)) * 100;
      $('#paTrack', slot).innerHTML = `<div class="pa-line"></div><span class="pa-tick" style="left:0">0</span><span class="pa-tick" style="left:${4 / 4.2 * 100}%">4</span><div class="pa-dot" style="left:${pos}%"></div>`;
      $('#paP', slot).innerHTML = fig(plot({ xr: [0, 4], yr: [-1, 5], tx: 1, ty: 1, fns: [{ f: 'x^3-6*x^2+9*x' }], lines: [{ slope: vv, x: t, y: sv, c: '#1f9d55' }], pts: [{ x: t, y: sv }] }), 'Position s against time t. The green line is the tangent: its slope is the velocity.');
      let msg;
      if (Math.abs(vv) < eps) msg = 'Stopped for a moment: it is turning around.';
      else msg = (vv > 0 ? 'Moving forward (+). ' : 'Moving backward (−). ') + (vv * av > 0 ? 'Speeding UP (v and a have the same sign).' : 'Slowing DOWN (v and a have opposite signs).');
      $('#paO', slot).innerHTML = `Position s = <b>${sv.toFixed(2)}</b> m<br>Velocity v = <b style="color:#1f9d55">${vv.toFixed(2)}</b> m/s<br>Acceleration a = <b style="color:#e8590c">${av.toFixed(2)}</b> m/s²<br>${msg}`;
    };
    slot.addEventListener('input', e => { if (e.target.id !== 'paR') return; t = +e.target.value; draw(); });
    draw();
  };
  /* ---------- demo: skinny strips (Riemann sums) ---------- */
  D.strips = function (slot) {
    const FN = [{ k: 'y = x²', f: 'x^2', a: 0, b: 3, ex: 9, yr: [-1, 10] }, { k: 'y = 4x − x²', f: '4*x-x^2', a: 0, b: 4, ex: 32 / 3, yr: [-1, 5] }];
    let k = 0, n = 4;
    slot.innerHTML = box('MORE STRIPS = A BETTER ANSWER', '<div class="chip-row" id="stF"></div><label class="tl-l">strips n = <b id="stN"></b><input type="range" id="stR" min="1" max="60" step="1" value="4"></label><div id="stP"></div><div id="stO" class="tl-r"></div>');
    const draw = () => {
      const F = FN[k], f = fn(F.f), w = (F.b - F.a) / n; let sum = 0; const rects = [];
      for (let i = 0; i < n; i++) { const x = F.a + i * w, h = f(x + w / 2); sum += h * w; rects.push({ x, w, h }); }
      $('#stF', slot).innerHTML = FN.map((q, i) => `<button type="button" class="chip${i === k ? ' is-active' : ''}" data-k="${i}">${q.k}</button>`).join('');
      $('#stN', slot).textContent = n;
      $('#stP', slot).innerHTML = fig(plot({ xr: [0, F.b + 0.5], yr: F.yr, tx: 1, ty: k ? 1 : 2, rects, fns: [{ f: F.f }] }), 'Each strip: height × width. Add them all up.');
      $('#stO', slot).innerHTML = `Strips added up = <b style="color:#e8590c">${sum.toFixed(3)}</b><br>Exact area (integral) = <b style="color:#1f9d55">${F.ex.toFixed(3)}</b><br>Gap = ${Math.abs(F.ex - sum).toFixed(3)}`;
    };
    slot.addEventListener('input', e => { if (e.target.id !== 'stR') return; n = +e.target.value; draw(); });
    slot.addEventListener('click', e => { const c = e.target.closest('[data-k]'); if (!c) return; k = +c.dataset.k; draw(); });
    draw();
  };
  /* ---------- demo: Mean Value Theorem lab ---------- */
  D.mvtlab = function (slot) {
    const FN = [{ k: 'x²', f: 'x^2', xr: [-1, 5], yr: [-2, 18], a: 1, b: 4 }, { k: 'x³ − 3x', f: 'x^3-3*x', xr: [-3, 3], yr: [-4, 4], a: -2, b: 2.5 }, { k: 'sin x', f: 'sin(x)', xr: [0, 6.3], yr: [-1.5, 1.5], a: 0.5, b: 5 }];
    let k = 0, a = FN[0].a, b = FN[0].b;
    slot.innerHTML = box('SLIDE a AND b · FIND WHERE THE TANGENT MATCHES THE SECANT', '<div class="chip-row" id="mvF"></div><label class="tl-l">a = <b id="mvA"></b><input type="range" id="mvAr" step="0.1"></label><label class="tl-l">b = <b id="mvB"></b><input type="range" id="mvBr" step="0.1"></label><div id="mvP"></div><div id="mvR" class="tl-r"></div>');
    const draw = () => {
      const F = FN[k], f = fn(F.f), d = x => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
      const ar = $('#mvAr', slot), br = $('#mvBr', slot);
      ar.min = F.xr[0]; ar.max = F.xr[1]; br.min = F.xr[0]; br.max = F.xr[1]; ar.value = a; br.value = b;
      $('#mvF', slot).innerHTML = FN.map((q, i) => `<button type="button" class="chip${i === k ? ' is-active' : ''}" data-k="${i}">${q.k}</button>`).join('');
      $('#mvA', slot).textContent = a.toFixed(1); $('#mvB', slot).textContent = b.toFixed(1);
      if (b - a < 0.3) { $('#mvP', slot).innerHTML = ''; $('#mvR', slot).textContent = 'Make b bigger than a.'; return; }
      const m = (f(b) - f(a)) / (b - a), cs = []; let prev = d(a) - m, px = a;
      for (let i = 1; i <= 400; i++) { const x = a + (b - a) * i / 400, v = d(x) - m; if (prev * v < 0) { let lo = px, hi = x; for (let j = 0; j < 40; j++) { const mid = (lo + hi) / 2; if ((d(lo) - m) * (d(mid) - m) <= 0) hi = mid; else lo = mid; } cs.push((lo + hi) / 2); } prev = v; px = x; }
      const lines = [{ slope: m, x: a, y: f(a), c: '#e8590c', dash: true }].concat(cs.map(c => ({ slope: m, x: c, y: f(c), c: '#1f9d55' })));
      const pts = [{ x: a, y: f(a), l: 'a' }, { x: b, y: f(b), l: 'b' }].concat(cs.map(c => ({ x: c, y: f(c), l: 'c', c: '#1f9d55' })));
      $('#mvP', slot).innerHTML = fig(plot({ xr: F.xr, yr: F.yr, tx: 1, ty: k === 0 ? 4 : 1, fns: [{ f: F.f }], lines, pts }), 'Orange dashed: the secant from a to b. Green: tangent(s) parallel to it, touching at c.');
      $('#mvR', slot).innerHTML = `Average slope (secant) = <b style="color:#e8590c">${m.toFixed(3)}</b><br>` + (cs.length ? `Tangent has the same slope at c = <b style="color:#1f9d55">${cs.map(c => c.toFixed(3)).join(' and ')}</b>` : 'No c found');
    };
    slot.addEventListener('input', e => { if (e.target.id === 'mvAr') a = +e.target.value; else if (e.target.id === 'mvBr') b = +e.target.value; else return; draw(); });
    slot.addEventListener('click', e => { const c = e.target.closest('[data-k]'); if (!c) return; k = +c.dataset.k; a = FN[k].a; b = FN[k].b; draw(); });
    draw();
  };
  /* ---------- demo: Taylor / Maclaurin polynomial lab ---------- */
  D.taylorlab = function (slot) {
    const fact = k => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
    const alt = (n, m) => Array.from({ length: n }, (_, k) => m(k));
    const FN = [
      { k: 'sin x', f: 'sin(x)', xr: [-6.3, 6.3], yr: [-3, 3], c: alt(10, k => k % 2 ? (((k - 1) / 2) % 2 ? -1 : 1) / fact(k) : 0), L: ['', 'x', '', '−x³/6', '', 'x⁵/120', '', '−x⁷/5040', '', 'x⁹/362880'] },
      { k: 'cos x', f: 'cos(x)', xr: [-6.3, 6.3], yr: [-3, 3], c: alt(10, k => k % 2 ? 0 : ((k / 2) % 2 ? -1 : 1) / fact(k)), L: ['1', '', '−x²/2', '', 'x⁴/24', '', '−x⁶/720', '', 'x⁸/40320', ''] },
      { k: 'eˣ', f: 'exp(x)', xr: [-3, 3], yr: [-1, 10], c: alt(10, k => 1 / fact(k)), L: ['1', 'x', 'x²/2', 'x³/6', 'x⁴/24', 'x⁵/120', 'x⁶/720', 'x⁷/5040', 'x⁸/40320', 'x⁹/362880'] },
      { k: 'ln(1 + x)', f: 'log(1+x)', xr: [-0.95, 3], yr: [-3, 3], c: alt(10, k => k ? (k % 2 ? 1 : -1) / k : 0), L: ['', 'x', '−x²/2', 'x³/3', '−x⁴/4', 'x⁵/5', '−x⁶/6', 'x⁷/7', '−x⁸/8', 'x⁹/9'] }];
    let k = 0, n = 3;
    slot.innerHTML = box('MORE TERMS = A BETTER MATCH', '<div class="chip-row" id="tyF"></div><label class="tl-l">highest power n = <b id="tyN"></b><input type="range" id="tyR" min="1" max="9" step="1" value="3"></label><div id="tyP"></div><div id="tyO" class="tl-r"></div>');
    const draw = () => {
      const F = FN[k]; let poly = '0'; for (let i = 0; i <= n; i++) if (F.c[i]) poly += '+(' + F.c[i].toFixed(10) + ')*x^' + i;
      let txt = ''; for (let i = 0; i <= n; i++) if (F.L[i]) txt += (txt ? (F.L[i][0] === '−' ? ' − ' + F.L[i].slice(1) : ' + ' + F.L[i]) : F.L[i]);
      $('#tyF', slot).innerHTML = FN.map((q, i) => `<button type="button" class="chip${i === k ? ' is-active' : ''}" data-k="${i}">${q.k}</button>`).join('');
      $('#tyN', slot).textContent = n;
      $('#tyP', slot).innerHTML = fig(plot({ xr: F.xr, yr: F.yr, tx: k === 3 ? 0.5 : 1, ty: 1, fns: [{ f: F.f }, { f: poly, c: '#e8590c' }] }), 'Blue: the real function. Orange: the polynomial. Near x = 0 they hug each other.');
      $('#tyO', slot).innerHTML = `${F.k} ≈ <b style="color:#e8590c">${txt}</b>` + (k === 3 ? '<br><span style="opacity:.7">This one only works for −1 &lt; x ≤ 1. Past that, the polynomial runs away.</span>' : '');
    };
    slot.addEventListener('input', e => { if (e.target.id !== 'tyR') return; n = +e.target.value; draw(); });
    slot.addEventListener('click', e => { const c = e.target.closest('[data-k]'); if (!c) return; k = +c.dataset.k; draw(); });
    draw();
  };
})();
