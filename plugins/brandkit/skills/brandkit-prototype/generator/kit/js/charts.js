/* Brandkit charts: line, bar and donut drawn as SVG, colored by --color-chart-1..8.

   ds.chart(el, config)  or  <div data-ds-chart><script type="application/json">{config}</script></div>
   config = {
     type: 'line' | 'bar' | 'donut',
     title, subtitle,
     labels: ['ม.ค.', 'ก.พ.', ...],               // x categories (line, bar) or slices (donut)
     series: [{ name, data: [..], color: 1-8, dash: true }],   // donut: one series
     stacked: false,         // bar
     area: false,            // line: 10% fill under each line
     format: 'number' | 'percent' | 'compact' | 'baht' | fn(v),
     height: 240,
     table: true             // "view as table" under the chart (keep it unless the data is shown elsewhere)
   }
   Rules from the dataviz method: series keep their color slot in a fixed order; status colors are
   never series; text uses text colors, not the series color; one y axis; hover gives a tooltip;
   >= 2 series get a legend.
*/
(function () {
  'use strict';
  const ds = window.ds;
  const NS = 'http://www.w3.org/2000/svg';
  const lang = () => ((document.documentElement.lang || 'th').startsWith('th') ? 'th' : 'en');
  const T = { th: { table: 'ดูเป็นตาราง', total: 'รวม', item: 'รายการ', empty: 'ยังไม่มีข้อมูล' }, en: { table: 'View as table', total: 'Total', item: 'Item', empty: 'No data yet' } };

  function el(tag, attrs, parent, text) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  function h(tag, cls, parent, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  function formatter(f) {
    if (typeof f === 'function') return f;
    const loc = lang() === 'th' ? 'th-TH' : 'en-US';
    const opts = f === 'percent' ? { style: 'percent', maximumFractionDigits: 1 }
      : f === 'compact' ? { notation: 'compact', maximumFractionDigits: 1 }
      : f === 'baht' ? { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }
      : { maximumFractionDigits: 2 };
    const nf = new Intl.NumberFormat(loc, opts);
    return v => (v == null || isNaN(v) ? '–' : nf.format(v));
  }
  const color = (s, i) => 'var(--color-chart-' + (((s.color || i + 1) - 1) % 8 + 1) + ')';

  // "nice" axis: 4-6 ticks on round numbers
  function ticks(min, max, count) {
    if (min === max) { max = min + 1; }
    const span = max - min, raw = span / (count || 5);
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw);
    const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step, out = [];
    for (let v = lo; v <= hi + step / 2; v += step) out.push(+v.toFixed(10));
    return out;
  }
  // a bar with a 4px rounded data end and a square end at the baseline
  function barPath(x, y0, w, y1, r) {
    const up = y1 < y0, hgt = Math.abs(y0 - y1);
    r = Math.min(r, w / 2, hgt);
    if (hgt < 0.5) return '';
    if (up) return 'M' + x + ',' + y0 + 'V' + (y1 + r) + 'Q' + x + ',' + y1 + ' ' + (x + r) + ',' + y1 + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y1 + ' ' + (x + w) + ',' + (y1 + r) + 'V' + y0 + 'Z';
    return 'M' + x + ',' + y0 + 'V' + (y1 - r) + 'Q' + x + ',' + y1 + ' ' + (x + r) + ',' + y1 + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y1 + ' ' + (x + w) + ',' + (y1 - r) + 'V' + y0 + 'Z';
  }

  function tooltip(plot) {
    let tip = plot.querySelector('.ds-chart-tip');
    if (!tip) { tip = h('div', 'ds-chart-tip', plot); tip.hidden = true; tip.setAttribute('aria-hidden', 'true'); }
    return {
      show(title, rows, x, y) {
        tip.textContent = '';
        if (title) h('div', 'ds-chart-tip-title', tip, title);
        rows.forEach(r => {
          const row = h('div', 'ds-chart-tip-row', tip);
          const i = h('i', null, row); i.style.background = r.color; if (r.square) { i.style.height = '10px'; i.style.borderRadius = '2px'; }
          h('span', null, row, r.name);
          const b = h('b', null, row, r.value); b.style.marginLeft = 'auto';
        });
        tip.hidden = false;
        const pw = plot.clientWidth, tw = tip.offsetWidth, th = tip.offsetHeight;
        let left = x + 12; if (left + tw > pw) left = x - tw - 12; if (left < 0) left = Math.max(0, Math.min(pw - tw, x - tw / 2));
        tip.style.left = left + 'px';
        tip.style.top = Math.max(0, y - th - 8) + 'px';
      },
      hide() { tip.hidden = true; },
    };
  }

  // ---------------- line & bar (shared axes) ----------------
  function cartesian(svgRoot, plot, cfg, W, H, fmt) {
    const labels = cfg.labels || [], series = cfg.series || [], n = labels.length;
    const stacked = cfg.type === 'bar' && cfg.stacked;
    let lo = Infinity, hi = -Infinity;
    if (stacked) labels.forEach((_, i) => {
      let p = 0, m = 0;
      series.forEach(s => { const v = +s.data[i] || 0; if (v >= 0) p += v; else m += v; });
      hi = Math.max(hi, p); lo = Math.min(lo, m);
    });
    else series.forEach(s => s.data.forEach(v => { if (v != null) { hi = Math.max(hi, v); lo = Math.min(lo, v); } }));
    if (!isFinite(hi)) { hi = 1; lo = 0; }
    if (cfg.type === 'bar' || cfg.zero !== false) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
    const ys = ticks(lo, hi, H < 200 ? 4 : 5);
    const yMin = ys[0], yMax = ys[ys.length - 1];

    // left margin from the widest tick label
    const probe = el('text', { x: 0, y: 0 }, svgRoot);
    let lw = 0;
    ys.forEach(v => { probe.textContent = fmt(v); lw = Math.max(lw, probe.getComputedTextLength ? probe.getComputedTextLength() : 30); });
    probe.remove();
    const m = { t: 8, r: cfg.type === 'line' ? 12 : 4, b: 26, l: Math.ceil(lw) + 10 };
    const pw = W - m.l - m.r, ph = H - m.t - m.b;
    const y = v => m.t + ph - (v - yMin) / (yMax - yMin) * ph;
    const band = pw / Math.max(n, 1);
    const x = i => cfg.type === 'line' ? m.l + (n === 1 ? pw / 2 : i * pw / (n - 1)) : m.l + band * i + band / 2;

    const gGrid = el('g', {}, svgRoot);
    ys.forEach(v => {
      el('line', { class: v === 0 ? 'ds-chart-axis' : 'ds-chart-grid', x1: m.l, x2: W - m.r, y1: Math.round(y(v)) + 0.5, y2: Math.round(y(v)) + 0.5 }, gGrid);
      el('text', { x: m.l - 8, y: y(v), 'text-anchor': 'end', 'dominant-baseline': 'middle' }, gGrid, fmt(v));
    });
    // x labels: skip some so they never collide
    const probe2 = el('text', {}, svgRoot);
    let maxW = 0;
    labels.forEach(l => { probe2.textContent = l; maxW = Math.max(maxW, probe2.getComputedTextLength ? probe2.getComputedTextLength() : 30); });
    probe2.remove();
    const room = cfg.type === 'line' ? pw / Math.max(n - 1, 1) : band;
    const every = Math.max(1, Math.ceil((maxW + 12) / room));
    labels.forEach((l, i) => {
      if (i % every && i !== n - 1) return;
      if (i === n - 1 && i % every && (n - 1) % every < every / 2 + 0.5) return;
      const anchor = cfg.type === 'line' ? (i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle') : 'middle';
      el('text', { x: x(i), y: H - 6, 'text-anchor': anchor }, gGrid, l);
    });

    const marks = el('g', {}, svgRoot);
    const tip = tooltip(plot);
    const rows = i => series.map((s, k) => ({ name: s.name, value: fmt(s.data[i]), color: color(s, k), square: cfg.type === 'bar' }));

    if (cfg.type === 'line') {
      series.forEach((s, k) => {
        const pts = s.data.map((v, i) => (v == null ? null : [x(i), y(v)]));
        let d = '', started = false;
        pts.forEach(p => { if (!p) { started = false; return; } d += (started ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); started = true; });
        if (cfg.area && !s.dash) { // a dashed line (plan, target) is a reference, not an amount: no fill
          const valid = pts.filter(Boolean);
          if (valid.length > 1) el('path', { d: d + 'L' + valid[valid.length - 1][0] + ',' + y(Math.max(yMin, 0)) + 'L' + valid[0][0] + ',' + y(Math.max(yMin, 0)) + 'Z', fill: color(s, k), 'fill-opacity': 0.1, stroke: 'none' }, marks);
        }
        el('path', { class: 'ds-chart-mark', d, fill: 'none', stroke: color(s, k), 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-dasharray': s.dash ? '5 4' : null }, marks);
        const last = pts.map((p, i) => [p, i]).filter(a => a[0]).pop();
        if (last) el('circle', { cx: last[0][0], cy: last[0][1], r: 4, fill: color(s, k), stroke: 'var(--color-surface)', 'stroke-width': 2 }, marks);
      });
      // the single series gets its last value written next to the end dot
      if (series.length === 1) {
        const s = series[0], i = s.data.length - 1;
        if (s.data[i] != null) el('text', { class: 'ds-chart-value', x: x(i) - 8, y: y(s.data[i]) - 10, 'text-anchor': 'end' }, marks, fmt(s.data[i]));
      }
      const cross = el('line', { class: 'ds-chart-cross', y1: m.t, y2: m.t + ph, visibility: 'hidden' }, svgRoot);
      const dots = series.map((s, k) => el('circle', { r: 4, fill: color(s, k), stroke: 'var(--color-surface)', 'stroke-width': 2, visibility: 'hidden', 'pointer-events': 'none' }, svgRoot));
      const hit = el('rect', { x: m.l, y: m.t, width: pw, height: ph, fill: 'transparent' }, svgRoot);
      hit.addEventListener('pointermove', e => {
        const r = svgRoot.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width;
        const i = Math.max(0, Math.min(n - 1, Math.round((px - m.l) / (pw / Math.max(n - 1, 1)))));
        const cx = Math.round(x(i)) + 0.5;
        cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.setAttribute('visibility', 'visible');
        series.forEach((s, k) => {
          if (s.data[i] == null) { dots[k].setAttribute('visibility', 'hidden'); return; }
          dots[k].setAttribute('cx', x(i)); dots[k].setAttribute('cy', y(s.data[i])); dots[k].setAttribute('visibility', 'visible');
        });
        const top = Math.min(...series.map(s => (s.data[i] == null ? H : y(s.data[i]))));
        tip.show(labels[i], rows(i).map(r => Object.assign(r, { square: false })), x(i) * r.width / W, top * r.height / H);
      });
      hit.addEventListener('pointerleave', () => { cross.setAttribute('visibility', 'hidden'); dots.forEach(d => d.setAttribute('visibility', 'hidden')); tip.hide(); });
    } else {
      const groups = stacked ? 1 : series.length;
      const gap = 2;
      const bw = Math.max(2, Math.min(24, (band * 0.7 - gap * (groups - 1)) / groups));
      const total = bw * groups + gap * (groups - 1);
      const showValues = cfg.values !== false && series.length === 1 && every === 1 && bw >= 16;
      labels.forEach((_, i) => {
        const g = el('g', { class: 'ds-chart-mark' }, marks);
        let pos = 0, neg = 0;
        const top = series.map(s => +s.data[i] || 0);
        // the outermost segment of a stack carries the rounded end
        const lastPos = stacked ? top.map((v, k) => (v > 0 ? k : -1)).filter(k => k >= 0).pop() : -1;
        const lastNeg = stacked ? top.map((v, k) => (v < 0 ? k : -1)).filter(k => k >= 0).pop() : -1;
        series.forEach((s, k) => {
          const v = +s.data[i] || 0;
          if (!v) return;
          let x0, b0, b1, r = 4;
          if (stacked) {
            x0 = x(i) - bw / 2;
            const base = v >= 0 ? pos : neg;
            b0 = y(base); b1 = y(base + v);
            if (v >= 0) pos += v; else neg += v;
            // 2px surface gap between stacked segments
            if (base !== 0) b0 += v >= 0 ? -gap : gap;
            r = (v >= 0 ? k === lastPos : k === lastNeg) ? 4 : 0;
          } else {
            x0 = x(i) - total / 2 + k * (bw + gap);
            b0 = y(0); b1 = y(v);
          }
          el('path', { d: barPath(x0, b0, bw, b1, r), fill: color(s, k) }, g);
          if (showValues) el('text', { class: 'ds-chart-value', x: x0 + bw / 2, y: v >= 0 ? b1 - 6 : b1 + 14, 'text-anchor': 'middle' }, g, fmt(v));
        });
        const hit = el('rect', { x: m.l + band * i, y: m.t, width: band, height: ph, fill: 'transparent' }, g);
        hit.addEventListener('pointerenter', () => {
          plot.classList.add('is-hovering'); g.classList.add('is-hover');
          const r = svgRoot.getBoundingClientRect();
          const rs = rows(i);
          if (stacked && series.length > 1) rs.push({ name: T[lang()].total, value: fmt(top.reduce((a, b) => a + b, 0)), color: 'transparent' });
          tip.show(labels[i], rs, x(i) * r.width / W, y(Math.max(pos, 0)) * r.height / H);
        });
        hit.addEventListener('pointerleave', () => { plot.classList.remove('is-hovering'); g.classList.remove('is-hover'); tip.hide(); });
      });
    }
  }

  // ---------------- donut ----------------
  function donut(svgRoot, plot, cfg, W, H, fmt) {
    const s = (cfg.series || [])[0] || { data: [] };
    const labels = cfg.labels || [];
    const vals = s.data.map(v => Math.max(0, +v || 0));
    const sum = vals.reduce((a, b) => a + b, 0) || 1;
    const R = Math.min(W, H) / 2 - 4, r0 = R * 0.62, cx = W / 2, cy = H / 2;
    const tip = tooltip(plot);
    let a = -Math.PI / 2;
    const pt = (ang, rad) => [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)];
    vals.forEach((v, i) => {
      if (!v) return;
      const a1 = a + v / sum * Math.PI * 2;
      const big = a1 - a > Math.PI ? 1 : 0;
      let d;
      if (v === sum) d = 'M' + (cx - R) + ',' + cy + 'a' + R + ',' + R + ' 0 1,0 ' + 2 * R + ',0a' + R + ',' + R + ' 0 1,0 ' + -2 * R + ',0M' + (cx - r0) + ',' + cy + 'a' + r0 + ',' + r0 + ' 0 1,1 ' + 2 * r0 + ',0a' + r0 + ',' + r0 + ' 0 1,1 ' + -2 * r0 + ',0Z';
      else {
        const [x1, y1] = pt(a, R), [x2, y2] = pt(a1, R), [x3, y3] = pt(a1, r0), [x4, y4] = pt(a, r0);
        d = 'M' + x1 + ',' + y1 + 'A' + R + ',' + R + ' 0 ' + big + ',1 ' + x2 + ',' + y2 + 'L' + x3 + ',' + y3 + 'A' + r0 + ',' + r0 + ' 0 ' + big + ',0 ' + x4 + ',' + y4 + 'Z';
      }
      const c = color({ color: (cfg.colors || [])[i] }, i);
      // 2px surface line between slices
      const p = el('path', { class: 'ds-chart-mark', d, fill: c, stroke: 'var(--color-surface)', 'stroke-width': 2, 'stroke-linejoin': 'round', 'fill-rule': 'evenodd' }, svgRoot);
      const mid = (a + a1) / 2;
      p.addEventListener('pointerenter', () => {
        plot.classList.add('is-hovering'); p.classList.add('is-hover');
        const r = svgRoot.getBoundingClientRect(), [tx, ty] = pt(mid, R);
        tip.show(null, [{ name: labels[i], value: fmt(v) + ' · ' + Math.round(v / sum * 100) + '%', color: c, square: true }], tx * r.width / W, ty * r.height / H);
      });
      p.addEventListener('pointerleave', () => { plot.classList.remove('is-hovering'); p.classList.remove('is-hover'); tip.hide(); });
      a = a1;
    });
    el('text', { class: 'ds-chart-center', x: cx, y: cy - 2, 'text-anchor': 'middle', 'dominant-baseline': 'auto' }, svgRoot, cfg.center != null ? cfg.center : fmt(vals.reduce((x, y) => x + y, 0)));
    el('text', { x: cx, y: cy + 18, 'text-anchor': 'middle' }, svgRoot, cfg.centerLabel || s.name || T[lang()].total);
  }

  function legend(root, cfg, fmt) {
    const ul = h('ul', 'ds-chart-legend', root);
    if (cfg.type === 'donut') {
      const s = cfg.series[0], sum = s.data.reduce((a, b) => a + (+b || 0), 0) || 1;
      (cfg.labels || []).forEach((l, i) => {
        const li = h('li', null, ul); const sw = h('i', null, li); sw.style.background = color({ color: (cfg.colors || [])[i] }, i);
        h('span', null, li, l); h('b', null, li, Math.round((+s.data[i] || 0) / sum * 100) + '%');
      });
      return;
    }
    cfg.series.forEach((s, k) => {
      const li = h('li', null, ul);
      const sw = h('i', cfg.type === 'line' ? (s.dash ? 'is-dash' : 'is-line') : null, li);
      if (s.dash) sw.style.borderColor = color(s, k); else sw.style.background = color(s, k);
      h('span', null, li, s.name);
    });
  }

  function table(root, cfg, fmt) {
    const d = h('details', 'ds-chart-table', root);
    h('summary', null, d, T[lang()].table);
    const t = h('table', 'ds-table ds-table-compact', d);
    const hr = h('tr', null, h('thead', null, t));
    h('th', null, hr, cfg.type === 'donut' ? T[lang()].item : '');
    const series = cfg.series || [];
    series.forEach(s => { const th = h('th', 'is-num', hr, s.name || T[lang()].total); th.scope = 'col'; });
    const tb = h('tbody', null, t);
    (cfg.labels || []).forEach((l, i) => {
      const tr = h('tr', null, tb);
      const th = h('th', null, tr, l); th.scope = 'row'; th.style.fontWeight = 'inherit';
      series.forEach(s => h('td', 'is-num', tr, fmt(s.data[i])));
    });
  }

  function draw(root) {
    const cfg = root._dsChart;
    const fmt = formatter(cfg.format);
    root.textContent = '';
    root.classList.add('ds-chart');
    if (cfg.title || cfg.subtitle) {
      const head = h('div', 'ds-chart-head', root), t = h('div', null, head);
      if (cfg.title) h('div', 'ds-chart-title', t, cfg.title);
      if (cfg.subtitle) h('div', 'ds-chart-sub', t, cfg.subtitle);
    }
    const plot = h('div', 'ds-chart-plot', root);
    // no series yet (data still loading): an empty state instead of a crash; call ds.chart again with data
    if (!(cfg.series || []).some(s => (s.data || []).length)) { const e = h('div', 'ds-empty', plot); h('p', null, e, T[lang()].empty); root._dsW = 0; return; }
    const W = Math.max(160, Math.round(plot.clientWidth || root.clientWidth || 480));
    const H = cfg.height || (cfg.type === 'donut' ? 200 : 240);
    const svgRoot = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img', 'aria-label': cfg.title || cfg.label || '' }, plot);
    if (cfg.type === 'donut') { svgRoot.setAttribute('width', Math.min(W, H)); svgRoot.setAttribute('viewBox', '0 0 ' + Math.min(W, H) + ' ' + H); svgRoot.style.width = Math.min(W, H) + 'px'; svgRoot.style.margin = '0 auto'; donut(svgRoot, plot, cfg, Math.min(W, H), H, fmt); }
    else cartesian(svgRoot, plot, cfg, W, H, fmt);
    if (cfg.type === 'donut' || (cfg.series || []).length > 1) legend(root, cfg, fmt);
    if (cfg.table !== false) table(root, cfg, fmt);
    root._dsW = W;
  }

  const ro = 'ResizeObserver' in window ? new ResizeObserver(entries => entries.forEach(e => {
    const root = e.target;
    if (root._dsChart && Math.abs(Math.round(e.contentRect.width) - (root._dsW || 0)) > 4) draw(root);
  })) : null;

  function chart(target, cfg) {
    const root = typeof target === 'string' ? document.querySelector(target) : target;
    if (!root) return null;
    root._dsChart = Object.assign({ type: 'line', labels: [], series: [] }, cfg);
    draw(root);
    if (ro) ro.observe(root);
    return { update(next) { Object.assign(root._dsChart, next); draw(root); }, el: root };
  }

  ds._enhancers.push(rootEl => {
    rootEl.querySelectorAll('[data-ds-chart]:not([data-ds-done])').forEach(n => {
      n.setAttribute('data-ds-done', '');
      const s = n.querySelector('script[type="application/json"]');
      try { chart(n, s ? JSON.parse(s.textContent) : {}); } catch (err) { console.warn('[ds] chart config is not valid JSON', err); }
    });
  });
  // theme changes swap CSS variables only, so nothing to redraw
  ds.chart = chart;
})();
