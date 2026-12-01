/* @ds-bundle: {"format":4,"namespace":"Upstate","components":[{"name":"DitherField"},{"name":"Button"},{"name":"NavBar"},{"name":"Menu"},{"name":"GlassCard"},{"name":"OfferCard"},{"name":"SegmentedControl"},{"name":"TextField"},{"name":"ThemeToggle"},{"name":"SoftLight"},{"name":"HoursBack"},{"name":"Reveal"},{"name":"Accordion"}]} */
(function () {
  var React = window.React;
  var h = React.createElement;
  var useRef = React.useRef, useEffect = React.useEffect, useState = React.useState;

  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }

  /* ---------- Icons: 1.5px stroke, 24 grid, round caps ---------- */
  var PATHS = {
    'arrow-up-right': 'M7 17L17 7M8 7h9v9',
    'arrow-right': 'M5 12h14M13 6l6 6-6 6',
    'chevron-down': 'M6 9l6 6 6-6',
    'check': 'M5 12.5l4.5 4.5L19 7.5',
    'compass': 'M12 21a9 9 0 100-18 9 9 0 000 18zM15.5 8.5l-2 5-5 2 2-5 5-2z',
    'audit': 'M9 4h6M9 4a1 1 0 00-1 1v1h8V5a1 1 0 00-1-1M8 6H6a1 1 0 00-1 1v13a1 1 0 001 1h12a1 1 0 001-1V7a1 1 0 00-1-1h-2M9 13l2 2 4-4',
    'agent': 'M12 3v3M7 9h10a2 2 0 012 2v6a2 2 0 01-2 2H7a2 2 0 01-2-2v-6a2 2 0 012-2zM9.5 13.5v1M14.5 13.5v1M3 13v2M21 13v2',
    'refresh': 'M20 11a8 8 0 00-14.9-3.5M4 4v4h4M4 13a8 8 0 0014.9 3.5M20 20v-4h-4',
    'shield': 'M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3zM9 12l2 2 4-4',
    'server': 'M5 4h14a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1zM5 13h14a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1v-5a1 1 0 011-1zM8 7.5h.01M8 16.5h.01',
    'chart': 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    'people': 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M16 3.5a4 4 0 010 7.5M22 21a7 7 0 00-4-6.3',
    'book': 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5zM4 19a2 2 0 012-2h13',
    'mail': 'M4 6h16a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V7a1 1 0 011-1zM3.5 7l8.5 6 8.5-6',
    'sun': 'M12 16a4 4 0 100-8 4 4 0 000 8zM12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4',
    'moon': 'M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z',
    'calendar': 'M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z',
    'receipt': 'M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6M9 16h3',
    'inbox': 'M4 13l2.5-8h11L20 13M4 13v6h16v-6M4 13h5l1 2h4l1-2h5',
    'clock': 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
    'file': 'M7 3h7l5 5v13H7V3zM14 3v5h5M10 13h6M10 17h4',
    'plus': 'M12 5v14M5 12h14'
  };
  function Icon(p) {
    var d = PATHS[p.name] || '';
    return h('svg', { className: cx('up-icon', p.className), viewBox: '0 0 24 24', 'aria-hidden': 'true' }, h('path', { d: d }));
  }

  /* ---------- Colour helpers for the canvas ---------- */
  function parseColor(s) {
    s = (s || '').trim();
    if (s.charAt(0) === '#') {
      var hx = s.slice(1);
      if (hx.length === 3) hx = hx.replace(/(.)/g, '$1$1');
      var n = parseInt(hx.slice(0, 6), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    var m = s.match(/[\d.]+/g);
    return m ? [+m[0], +m[1], +m[2]] : [0, 0, 0];
  }
  function mixRGB(a, b, t) {
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* ---------- Fields: (x, y in 0..1, aspect, t seconds) -> brightness 0..1 ---------- */
  var FIELDS = {
    drift: function (x, y, a, t) {
      var X = x * a, v = 0;
      var b = [[0.25 + 0.15 * Math.sin(t * 0.21), 0.4 + 0.2 * Math.cos(t * 0.17), 0.32],
               [0.7 + 0.2 * Math.cos(t * 0.13), 0.55 + 0.15 * Math.sin(t * 0.19), 0.38],
               [0.5 + 0.3 * Math.sin(t * 0.09 + 2), 0.2 + 0.1 * Math.cos(t * 0.23), 0.22]];
      for (var i = 0; i < b.length; i++) {
        var dx = X - b[i][0] * a, dy = y - b[i][1], r = b[i][2];
        v += Math.exp(-(dx * dx + dy * dy) / (r * r));
      }
      v = v * 0.6 + 0.12 * Math.sin(X * 9 + t * 0.6) * Math.cos(y * 7 - t * 0.4);
      return clamp(v);
    },
    ridge: function (x, y, a, t, hz) {
      /* layered hills, farthest brightest, with a low sun; hz pushes the horizon down */
      var X = x * a; hz = hz || 0;
      var sx = 0.68 * a, sy = 0.34 + hz, dx = X - sx, dy = y - sy;
      var sun = Math.exp(-(dx * dx + dy * dy) / 0.012) * 1.1 + Math.exp(-(dx * dx + dy * dy) / 0.09) * 0.25;
      var sky = 0.08 + 0.18 * (1 - y);
      var layers = [
        { base: 0.50, amp: 0.08, f: 3.1, p: 0.4, v: 0.78, s: 0.010 },
        { base: 0.61, amp: 0.08, f: 2.3, p: 2.1, v: 0.56, s: 0.018 },
        { base: 0.73, amp: 0.06, f: 3.7, p: 4.0, v: 0.36, s: 0.028 },
        { base: 0.85, amp: 0.05, f: 2.9, p: 1.3, v: 0.18, s: 0.040 }
      ];
      var val = sky + sun;
      for (var i = 0; i < layers.length; i++) {
        var L = layers[i];
        var hgt = L.base + hz * (1 - L.base) * 1.6 - L.amp * (Math.sin(X * L.f + L.p + t * L.s) * 0.7 + Math.sin(X * L.f * 2.3 + L.p * 1.7) * 0.3);
        if (y > hgt) {
          var mist = Math.max(0, 1 - (y - hgt) * 9) * 0.25;
          val = L.v + mist;
        }
      }
      return clamp(val + 0.05 * Math.sin(X * 40 + t * 0.8) * Math.sin(y * 30));
    },
    valley: function (x, y, a, t) { return valleyField(x, y, a, t); },
    signal: function (x, y, a, t) {
      /* concentric rings pulsing outward: data moving through a system */
      var dx = (x - 0.5) * a, dy = y - 0.5, d = Math.sqrt(dx * dx + dy * dy);
      var ring = 0.5 + 0.5 * Math.sin(d * 34 - t * 1.4);
      var fall = Math.exp(-d * d / 0.18);
      return clamp(ring * fall * 0.9 + fall * 0.15);
    },
    rise: function (x, y, a, t) {
      /* columns climbing left to right with bright caps: returns that compound */
      var n = 7, gap = 0.28, slot = x * n, i = Math.floor(slot), f = slot - i;
      if (i < 0 || i >= n || f < gap / 2 || f > 1 - gap / 2) return 0.04 * (1 - y);
      var k = i / (n - 1);
      var hgt = 0.22 + 0.62 * Math.pow(k, 1.35) + 0.035 * Math.sin(t * 1.2 + i * 0.9);
      var topY = 0.92 - hgt;
      if (y < topY - 0.02 || y > 0.92) return 0;
      var cap = Math.exp(-((y - topY) * (y - topY)) / 0.0012);
      var body = 0.32 + 0.3 * k + 0.12 * Math.sin(y * 30 - t * 2 + i);
      return clamp(Math.max(body * (y >= topY ? 1 : 0), cap));
    },
    shield: function (x, y, a, t) {
      /* a shield outline with a padlock inside and a slow scan line: security, data that stays put */
      var X = (x - 0.5) * a, Y = y - 0.5, ax = Math.abs(X);
      var hw = 0.27, top = -0.34 - 0.03 * (1 - Math.min(1, (X / hw) * (X / hw)));
      var w = Y < 0.02 ? hw : hw * Math.pow(Math.max(0, Math.cos(Math.min(1, (Y - 0.02) / 0.36) * 1.5708)), 0.9);
      var e = Math.max(ax - w, top - Y, Y - 0.38);
      var ring = Math.pow(clamp(1 - Math.abs(e + 0.042) / 0.04), 0.5);
      var halo = e > 0 ? Math.exp(-e * 14) * 0.28 : 0.08 + Math.exp(e * 22) * 0.2;
      var lock = 0;
      var dB = Math.max(ax - 0.085, Math.abs(Y - 0.07) - 0.07);
      if (dB < 0) {
        lock = 0.78;
        var kx = X, ky = Y - 0.055;
        if (kx * kx + ky * ky < 0.0004 || (ax < 0.008 && Y > 0.055 && Y < 0.1)) lock = 0.12;
      }
      var rr = Math.sqrt(X * X + Y * Y);
      if (Y < 0.004 && Math.abs(rr - 0.062) < 0.022) lock = Math.max(lock, 0.72);
      lock *= 0.85 + 0.15 * Math.sin(t * 1.6);
      var scanY = ((t * 0.12) % 1.1) - 0.45;
      var scan = e < 0 ? Math.exp(-((Y - scanY) * (Y - scanY)) / 0.0015) * 0.3 : 0;
      return clamp(Math.max(ring, lock) + halo + scan + 0.03 * Math.sin(X * 50 + t) * Math.sin(Y * 40));
    }
  };


  /* ---------- Valley: an engraved Upstate landscape ---------- */
  function vhash(ix, iy) { var q = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453; return q - Math.floor(q); }
  function vnoise(x, y) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var A = vhash(ix, iy), B = vhash(ix + 1, iy), C = vhash(ix, iy + 1), D = vhash(ix + 1, iy + 1);
    return A + (B - A) * fx + (C - A) * fy + (A - B - C + D) * fx * fy;
  }
  function fbm(x, y) { var sum = 0, amp = 0.5, f = 1; for (var i = 0; i < 4; i++) { sum += amp * vnoise(x * f, y * f); f *= 2.03; amp *= 0.5; } return sum / 0.9375; }
  function smooth(e0, e1, v) { v = clamp((v - e0) / (e1 - e0)); return v * v * (3 - 2 * v); }
  /* peaks: [centre u, summit y, left slope, right slope]; flanks are concave, so summits read sharp */
  var VLAYERS = [
    { k: 1, ink: 1, jag: 0.055, snow: 0.47, peaks: [[-0.74, 0.25, 1.05, 0.95], [-0.92, 0.35, 0.8, 1.1], [-1.06, 0.31, 0.7, 0.9], [-0.57, 0.41, 1.2, 1.25],
                                                   [0.78, 0.3, 1.0, 1.0], [0.93, 0.39, 1.1, 0.8], [0.63, 0.45, 1.25, 1.1], [1.07, 0.35, 0.9, 0.7]] },
    { k: 2, ink: 0.7, jag: 0.04, snow: 0.6, peaks: [[-0.44, 0.56, 1.0, 1.1], [0.46, 0.58, 1.1, 1.0], [-0.28, 0.64, 0.9, 1.0], [0.3, 0.65, 1.0, 0.9]] },
    { k: 3, ink: 0.42, jag: 0.025, snow: 0.72, peaks: [[-0.12, 0.68, 0.8, 0.9], [0.14, 0.7, 0.9, 0.8], [0.0, 0.72, 0.7, 0.7]] }
  ];
  var VCACHE = { a: 0, m: {} }, VTREES = null;
  function ridged(x, y) { var n = 1 - Math.abs(2 * fbm(x, y) - 1); return n * n; }
  function vridge(L, u, hw) {
    var key = L.k + ':' + Math.round(u * 3000), hit = VCACHE.m[key];
    if (hit !== undefined) return hit;
    var r = 9;
    for (var i = 0; i < L.peaks.length; i++) {
      var P = L.peaks[i], du = u - P[0], yy = P[1] + (du < 0 ? P[2] : P[3]) * Math.pow(Math.abs(du), 0.82);
      if (yy < r) r = yy;
    }
    var X = u * hw;
    /* crags: ridged noise makes notches and pinnacles rather than soft bumps */
    r += L.jag * ((fbm(X * 3 + L.k * 7, L.k) - 0.5) * 1.6 - 0.9 * (ridged(X * 9 + L.k, L.k * 2) - 0.3) + 0.35 * (fbm(X * 28, L.k * 3) - 0.5));
    VCACHE.m[key] = r;
    return r;
  }
  function vmountain(u, y, hw) {
    for (var i = 0; i < VLAYERS.length; i++) {
      var L = VLAYERS[i], r = vridge(L, u, hw);
      if (y <= r) continue;
      var d = y - r, X = u * hw;
      var dr = vridge(L, u + 0.004, hw) - vridge(L, u - 0.004, hw);
      var lit = dr < 0, steep = Math.min(1, Math.abs(dr) / 0.012);
      /* gullies run down the fall line, tilted with the slope */
      var across = X + (lit ? 1 : -1) * d * (0.6 + 0.6 * steep);
      var g = ridged(across * 26 + L.k * 5, d * 2.2); g = g * g;
      var rock = fbm(X * 40 + L.k, y * 40);
      var snowy = y < L.snow + 0.04 * (fbm(X * 6, L.k) - 0.5);
      var v;
      if (snowy) v = lit ? 0.03 + 0.55 * g : 0.22 + 0.55 * g + 0.12 * rock;
      else v = lit ? 0.1 + 0.5 * g + (rock > 0.6 ? 0.22 : 0) : 0.42 + 0.38 * g + 0.22 * rock;
      v = Math.max(v, 0.95 * Math.exp(-d * 85));
      v *= 0.12 + 0.88 * Math.exp(-d * 3.6);
      return v * L.ink;
    }
    return -1;
  }
  function vtrees() {
    if (VTREES) return VTREES;
    var T = [], i, j;
    /* back rows: small pines along the far shores */
    for (i = 0; i < 9; i++) { var uL = -1.0 + i * 0.058 + (vhash(i, 1) - 0.5) * 0.02; T.push([uL, 0.85 + (-uL - 0.5) * 0.07, 0.1 + 0.07 * vhash(i, 2)]); }
    for (i = 0; i < 10; i++) { var uR = 0.48 + i * 0.058 + (vhash(i, 3) - 0.5) * 0.02; T.push([uR, 0.83 + (uR - 0.48) * 0.09, 0.07 + 0.08 * vhash(i, 4)]); }
    /* front: a few tall pines framing the corners */
    var front = [[-0.97, 1.05, 0.5], [-0.86, 1.02, 0.4], [-0.76, 1.04, 0.3], [-0.67, 1.01, 0.24], [-0.58, 1.03, 0.17],
                 [0.62, 0.98, 0.17], [0.72, 1.0, 0.24], [0.82, 1.02, 0.3], [0.91, 1.0, 0.36], [1.0, 1.04, 0.44]];
    for (j = 0; j < front.length; j++) T.push(front[j]);
    for (i = 0; i < T.length; i++) T[i][3] = T[i][2] * 0.25;
    T.sort(function (p, q) { return q[1] - p[1]; });
    return (VTREES = T);
  }
  var VCLOUDS = [[-0.78, 0.27, 0.17], [-0.95, 0.4, 0.08], [-0.6, 0.18, 0.07], [0.82, 0.3, 0.15], [0.66, 0.19, 0.08], [0.97, 0.22, 0.06]];
  function valleyField(x, y, a, t) {
    var hw = a / 2, u = (x * a - hw) / hw, X = u * hw;
    if (VCACHE.a !== a) { VCACHE.a = a; VCACHE.m = {}; }
    var e = (u / 0.56) * (u / 0.56) + ((y - 0.4) / 0.25) * ((y - 0.4) / 0.25);
    var safe = e < 1 ? 0.1 + 0.9 * smooth(0.5, 1, e) : 1;
    /* pines, nearest first */
    var T = vtrees();
    for (var i = 0; i < T.length; i++) {
      var P = T[i], top = P[1] - P[2];
      if (y < top || y > P[1]) continue;
      var dxy = Math.abs((u - P[0]) * hw);
      if (dxy > P[3] * 1.1 + 0.006) continue;
      var ty = (y - top) / P[2], n = Math.max(4, Math.round(P[2] * 26)), f = ty * n - Math.floor(ty * n);
      var row = Math.floor(y * 700);
      var w = P[3] * Math.pow(ty, 0.7) * (0.3 + 0.7 * f) * (0.8 + 0.4 * vhash(row, i)) + 0.002;
      if (ty > 0.93 && dxy < 0.0045) return [0.55 * safe, 0, 0];
      if (dxy < w) {
        var core = 1 - dxy / w, far = 0.55 + 0.45 * Math.min(1, P[2] / 0.22);
        var v = (0.62 + 0.3 * core + 0.1 * f) * far;
        if (vhash(row, Math.floor(u * 900)) > 0.86) v *= 0.45;
        return [clamp(v) * safe, 1, 0];
      }
    }
    /* lake, with the peaks reflected in it */
    var shore = 0.835 + 0.03 * fbm(X * 4, 1.3);
    if (y > shore && Math.abs(u) < 0.48 + (y - shore) * 1.3) {
      var ym = shore - (y - shore) * 1.6, refl = vmountain(u, ym, hw);
      var shimmer = 0.2 * (0.5 + 0.5 * Math.sin(X * 26 + t * 0.8 + y * 70));
      var lines = Math.sin(y * 560) > -0.1 ? 1 : 0;
      return [clamp((Math.max(0, refl) * 0.75 + shimmer + 0.12) * lines * (0.7 + 0.5 * vhash(Math.floor(X * 300), Math.floor(y * 700)))) * safe, 0, 1];
    }
    var m = vmountain(u, y, hw);
    if (m >= 0) return [clamp(m) * safe, 0, 0];
    /* sky: a dotted sun and stacked bands of cloud */
    var sv = 0, dyn = 0;
    var sx = (u - 0.6) * hw, sy = y - 0.42, sr = Math.sqrt(sx * sx + sy * sy);
    if (sr < 0.082) sv = Math.abs(sr - 0.076) < 0.006 ? 0.5 : ((Math.floor(x * a * 110) + Math.floor(y * 110)) % 2 ? 0 : 0.24);
    for (var j = 0; j < VCLOUDS.length; j++) {
      var C = VCLOUDS[j];
      if (Math.abs(u - C[0]) > C[2] + 0.08 || y > C[1] + 0.012 || y < C[1] - C[2] * 0.7 - 0.02) continue;
      dyn = 1;
      var dx = (u - C[0] - 0.03 * Math.sin(t * 0.04 + j * 1.7)) / C[2];
      if (Math.abs(dx) >= 1) continue;
      var bump = 0.55 * Math.exp(-((dx + 0.3) * (dx + 0.3)) / 0.12) + 0.8 * Math.exp(-((dx - 0.15) * (dx - 0.15)) / 0.09) + 0.3 * (1 - dx * dx);
      var ctop = C[1] - C[2] * 0.42 * bump;
      if (y < ctop || y > C[1]) continue;
      if (Math.sin(y * 620) > 0.15) sv = Math.max(sv, 0.24 + 0.4 * (C[1] - y) / Math.max(1e-3, C[1] - ctop) * fbm(X * 40, y * 40));
    }
    return [sv * safe, 0, dyn];
  }

  var RAMP = ' .·:-=+*#%@';
  var ETCH = ' .·:ooO08@';
  var HEX = ' .:0123456789ABCDEF';
  function hash(c, r, k) { var h = Math.sin(c * 12.9898 + r * 78.233 + k * 3.17) * 43758.5453; return h - Math.floor(h); }
  FIELDS.valley.layered = true;
  var ACCENTS = ['spruce', 'terracotta', 'lake', 'oxblood'];
  var ALIAS = { cobalt: 'ink', mono: 'ink', ember: 'terracotta' };

  function DitherField(p) {
    var tone = p.tone || 'ink', glyphs = p.glyphs || 'ascii', motif = p.motif || 'drift';
    var cell = p.cell || 10, speed = p.speed == null ? 1 : p.speed, horizon = p.horizon || 0;
    var host = useRef(null), canvas = useRef(null);

    useEffect(function () {
      var el = host.current, cv = canvas.current;
      if (!el || !cv) return;
      var ctx = cv.getContext('2d');
      var raf = 0, alive = true, last = 0, start = performance.now();
      var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
      var cols = [], tintCol = null, curTint = 0, curDyn = 0, baseCv = null, dynCells = null, baseDirty = true, lightGround = true, img = null, imgData = null, imgW = 0, imgH = 0;
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      function readColors() {
        var cs = getComputedStyle(el);
        var T = ALIAS[tone] || tone;
        var g = parseColor(cs.getPropertyValue('--dither-ground'));
        lightGround = (0.2126 * g[0] + 0.7152 * g[1] + 0.0722 * g[2]) / 255 > 0.5;
        tintCol = parseColor(cs.getPropertyValue('--' + (p.tint || 'spruce')));
        baseDirty = true;
        if (ACCENTS.indexOf(T) < 0) {
          cols = [g, parseColor(cs.getPropertyValue('--dither-ink')), parseColor(cs.getPropertyValue('--dither-glow'))];
        } else {
          var a = parseColor(cs.getPropertyValue('--' + T));
          cols = [g, [g[0] + (a[0] - g[0]) * 0.3, g[1] + (a[1] - g[1]) * 0.3, g[2] + (a[2] - g[2]) * 0.3], a];
        }
      }
      function size() {
        var r = el.getBoundingClientRect();
        W = Math.max(1, r.width); H = Math.max(1, r.height);
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        baseDirty = true;
        if (img) sampleImage();
      }
      function sampleImage() {
        var gw = Math.ceil(W / cell), gh = Math.ceil(H / cell);
        var off = document.createElement('canvas'); off.width = gw; off.height = gh;
        var o = off.getContext('2d');
        var s = Math.max(gw / img.width, gh / img.height);
        var iw = img.width * s, ih = img.height * s;
        o.drawImage(img, (gw - iw) / 2, (gh - ih) / 2, iw, ih);
        try { imgData = o.getImageData(0, 0, gw, gh).data; imgW = gw; imgH = gh; } catch (e) { imgData = null; }
      }
      function value(c, r, gw, gh, t) {
        if (imgData) {
          var i = (r * imgW + c) * 4;
          var g0 = cols[0];
          /* ink density = how far the pixel sits from the ground colour, so a pale sky stays paper and colour and shadow print */
          var dr = imgData[i] - g0[0], dg = imgData[i + 1] - g0[1], db = imgData[i + 2] - g0[2];
          var iv = Math.sqrt((dr * dr + dg * dg + db * db) / 3) / 255;
          iv = Math.pow(clamp(iv * (p.contrast || 1.35) * (lightGround ? 1.6 : 1)), 0.85);
          return clamp(iv + 0.035 * Math.sin(t * 1.3 + c * 0.35 + r * 0.2));
        }
        var f = FIELDS[motif] || FIELDS.drift;
        var out = f((c + 0.5) / gw, (r + 0.5) / gh, W / H, t, horizon);
        if (typeof out === 'number') { curTint = 0; curDyn = 1; return out; }
        curTint = out[1]; curDyn = out[2] || 0; return out[0];
      }
      var visible = true;
      function draw(now) {
        if (!alive) return;
        raf = requestAnimationFrame(draw);
        if (!visible || now - last < 42) return; /* ~24fps, and nothing drawn while off screen */
        paint(now);
      }
      function setFont(g) {
        if (glyphs === 'ascii' || glyphs === 'hex' || glyphs === 'etch') {
          g.font = glyphs === 'etch' ? '400 ' + Math.max(6, Math.round(cell * 1.12)) + 'px "Geist Mono", monospace' : Math.round(cell * (glyphs === 'hex' ? 0.95 : 1.05)) + 'px "Geist Pixel", "Geist Mono", monospace';
          g.textAlign = 'center'; g.textBaseline = 'middle';
        }
      }
      function drawCell(g, c, r, v, t, cellBg) {
        var x = c * cell, y = r * cell;
        if (cellBg) { g.fillStyle = cellBg; g.fillRect(x + cell * 0.18, y + cell * 0.18, cell * 0.64, cell * 0.64); }
        if (v < 0.04) return;
        var col;
        if (imgData && p.colorize) {
          var k = (r * imgW + c) * 4, px = [imgData[k], imgData[k + 1], imgData[k + 2]];
          /* the photo's own colour, pulled toward the ink so it reads as printed, not pasted */
          var inked = [px[0] + (cols[2][0] - px[0]) * 0.2, px[1] + (cols[2][1] - px[1]) * 0.2, px[2] + (cols[2][2] - px[2]) * 0.2];
          col = mixRGB(cols[0], lightGround ? inked : px, Math.min(1, 0.5 + v));
        } else if (curTint > 0 && tintCol) {
          col = mixRGB(cols[0], tintCol, Math.min(1, 0.35 + v * 0.9));
        } else {
          col = v < 0.45 ? mixRGB(cols[0], cols[1], Math.min(1, v / 0.45 + 0.3)) : mixRGB(cols[1], cols[2], Math.min(1, (v - 0.45) / 0.45));
        }
        g.fillStyle = col;
        if (glyphs === 'ascii' || glyphs === 'etch') {
          var RM = glyphs === 'etch' ? ETCH : RAMP;
          var ch = RM.charAt(Math.min(RM.length - 1, Math.floor(v * RM.length)));
          if (ch !== ' ') g.fillText(ch, x + cell / 2, y + cell / 2 + 0.5);
        } else if (glyphs === 'hex') {
          var hi = Math.min(HEX.length - 1, Math.floor(v * HEX.length));
          if (hash(c, r, Math.floor(t * 4)) > 0.88) hi = Math.max(0, hi - 1 - Math.floor(hash(r, c, 1) * 3));
          var hc = HEX.charAt(hi);
          if (hc !== ' ') g.fillText(hc, x + cell / 2, y + cell / 2 + 0.5);
        } else if (glyphs === 'dots') {
          g.beginPath(); g.arc(x + cell / 2, y + cell / 2, Math.max(0.6, v * cell * 0.48), 0, 6.2832); g.fill();
        } else { /* scan */
          var th = Math.max(0.6, v * cell * 0.7);
          g.fillRect(x, y + (cell - th) / 2, cell + 0.5, th);
        }
      }
      function paint(now) {
        if (!alive || !cols.length) return;
        now = now || performance.now();
        last = now;
        var t = reduce ? 0 : ((now - start) / 1000) * speed;
        var gw = Math.ceil(W / cell), gh = Math.ceil(H / cell), r, c;
        var cellBg = glyphs === 'hex' ? mixRGB(cols[0], cols[1], 0.35) : null;
        var fld = FIELDS[motif];
        if (!imgData && fld && fld.layered) {
          /* still scenery is drawn once; only cells the field marks as moving are redrawn each frame */
          if (baseDirty || !baseCv) {
            baseCv = baseCv || document.createElement('canvas');
            baseCv.width = cv.width; baseCv.height = cv.height;
            var bg = baseCv.getContext('2d');
            bg.setTransform(dpr, 0, 0, dpr, 0, 0);
            bg.fillStyle = mixRGB(cols[0], cols[0], 0); bg.fillRect(0, 0, W, H);
            setFont(bg);
            dynCells = [];
            for (r = 0; r < gh; r++) for (c = 0; c < gw; c++) {
              var v0 = value(c, r, gw, gh, 0);
              if (curDyn) { dynCells.push(c, r); continue; }
              drawCell(bg, c, r, v0, 0, cellBg);
            }
            baseDirty = false;
          }
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.drawImage(baseCv, 0, 0);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          setFont(ctx);
          for (var q = 0; q < dynCells.length; q += 2) {
            c = dynCells[q]; r = dynCells[q + 1];
            drawCell(ctx, c, r, value(c, r, gw, gh, t), t, cellBg);
          }
          return;
        }
        ctx.fillStyle = mixRGB(cols[0], cols[0], 0);
        ctx.fillRect(0, 0, W, H);
        setFont(ctx);
        for (r = 0; r < gh; r++) for (c = 0; c < gw; c++) drawCell(ctx, c, r, value(c, r, gw, gh, t), t, cellBg);
      }

      var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
        visible = es[es.length - 1].isIntersecting;
      }) : null;
      if (io) io.observe(el);
      readColors(); size();
      var ro = new ResizeObserver(function () { size(); last = 0; paint(); });
      ro.observe(el);
      var mo = new MutationObserver(function () { readColors(); last = 0; paint(); });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
      if (p.src) {
        img = new Image(); img.crossOrigin = 'anonymous';
        img.onload = function () { sampleImage(); last = 0; paint(); };
        img.src = p.src;
      }
      var go = function () { readColors(); last = 0; paint(); if (!reduce) raf = requestAnimationFrame(draw); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
      return function () { alive = false; cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); if (io) io.disconnect(); };
    }, [tone, glyphs, motif, cell, speed, horizon, p.src, p.contrast, p.colorize, p.tint]);

    return h('div', {
      ref: host,
      className: cx('up-root up-dither', p.soften && 'up-dither-soft', p.className),
      style: p.style,
      role: p.label ? 'img' : undefined,
      'aria-label': p.label,
      'aria-hidden': p.label ? undefined : 'true'
    },
      h('canvas', { ref: canvas, className: 'up-dither-canvas' }),
      p.veil ? h('div', { className: 'up-dither-veil' }) : null,
      p.children ? h('div', { className: 'up-dither-content' }, p.children) : null
    );
  }

  /* ---------- SoftLight: slow, blurred fields of colour behind glass ---------- */
  var SOFT_DEFAULT = [
    { color: 'glow-sand', x: 0.28, y: 0.38, r: 0.62, drift: 0.07 },
    { color: 'glow-terracotta', x: 0.74, y: 0.52, r: 0.42, drift: 0.09 },
    { color: 'glow-lake', x: 0.46, y: 0.95, r: 0.5, drift: 0.06 }
  ];
  function SoftLight(p) {
    var host = useRef(null), canvas = useRef(null);
    var blobs = p.blobs || SOFT_DEFAULT, speed = p.speed == null ? 1 : p.speed;
    useEffect(function () {
      var el = host.current, cv = canvas.current;
      if (!el || !cv) return;
      var ctx = cv.getContext('2d'), raf = 0, alive = true, visible = true, last = 0, start = performance.now();
      var W = 0, H = 0, ground = [0, 0, 0], cols = [];
      var SCALE = 0.5; /* render at half size: cheaper, and softer when scaled up */
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function readColors() {
        var cs = getComputedStyle(el);
        ground = parseColor(cs.getPropertyValue('--canvas'));
        cols = blobs.map(function (b) { return parseColor(cs.getPropertyValue('--' + b.color)); });
      }
      function size() {
        var r = el.getBoundingClientRect();
        W = Math.max(1, r.width); H = Math.max(1, r.height);
        cv.width = Math.round(W * SCALE); cv.height = Math.round(H * SCALE);
      }
      function paint(now) {
        if (!alive || !cols.length) return;
        last = now = now || performance.now();
        var t = reduce ? 0 : ((now - start) / 1000) * speed * 0.18;
        var w = cv.width, hh = cv.height, m = Math.max(w, hh);
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgb(' + ground.join(',') + ')';
        ctx.fillRect(0, 0, w, hh);
        for (var i = 0; i < blobs.length; i++) {
          var b = blobs[i], c = cols[i], d = b.drift || 0.07;
          var cx = w * (b.x + d * Math.sin(t + i * 2.1)), cy = hh * (b.y + d * 1.3 * Math.cos(t * 0.8 + i * 1.3));
          var rad = m * b.r * (1 + 0.06 * Math.sin(t * 1.3 + i));
          var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
          g.addColorStop(0, 'rgba(' + c.join(',') + ',0.95)');
          g.addColorStop(0.55, 'rgba(' + c.join(',') + ',0.45)');
          g.addColorStop(1, 'rgba(' + c.join(',') + ',0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, hh);
        }
      }
      function loop(now) {
        if (!alive) return;
        raf = requestAnimationFrame(loop);
        if (!visible || now - last < 33) return;
        paint(now);
      }
      readColors(); size(); paint();
      var ro = new ResizeObserver(function () { size(); paint(); });
      ro.observe(el);
      var mo = new MutationObserver(function () { readColors(); paint(); });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
      var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; }) : null;
      if (io) io.observe(el);
      if (!reduce) raf = requestAnimationFrame(loop);
      return function () { alive = false; cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); if (io) io.disconnect(); };
    }, [speed, JSON.stringify(blobs)]);
    return h('div', { ref: host, className: cx('up-root up-soft', p.fade && 'up-soft-fade', p.className), style: p.style, 'aria-hidden': 'true' },
      h('canvas', { ref: canvas, className: 'up-soft-canvas' }),
      p.children ? h('div', { className: 'up-soft-content' }, p.children) : null);
  }

  /* ---------- Button ---------- */
  function Button(p) {
    var variant = p.variant || 'primary', size = p.size || 'md';
    var rest = {};
    for (var k in p) if (['variant', 'size', 'icon', 'children', 'className', 'href'].indexOf(k) < 0) rest[k] = p[k];
    rest.className = cx('up-btn', 'up-btn-' + variant, size !== 'md' && 'up-btn-' + size, p.className);
    var kids = [p.children, p.icon ? h(Icon, { key: 'i', name: p.icon }) : null];
    if (p.href) { rest.href = p.href; return h('a', rest, kids); }
    if (!rest.type) rest.type = 'button';
    return h('button', rest, kids);
  }

  /* ---------- Menu ---------- */
  function Menu(p) {
    var items = p.items || [];
    var st = useState(p.defaultActive == null ? -1 : p.defaultActive), active = st[0], setActive = st[1];
    var list = h('ul', { className: 'up-menu-list', role: 'menu' }, items.map(function (it, i) {
      if (it.separator) return h('li', { key: 's' + i, role: 'separator', className: 'up-menu-sep' });
      return h('li', { key: i, role: 'none' },
        h(it.href ? 'a' : 'button', {
          className: 'up-menu-item', role: 'menuitem', href: it.href, type: it.href ? undefined : 'button',
          'data-active': active === i ? 'true' : undefined,
          onMouseEnter: function () { setActive(i); }, onFocus: function () { setActive(i); },
          onClick: it.onSelect
        },
          it.icon ? h(Icon, { name: it.icon }) : null,
          h('span', null,
            h('span', { className: 'up-menu-item-title' }, it.label),
            it.description ? h('span', { className: 'up-menu-item-desc' }, it.description) : null)
        ));
    }));
    var feat = p.feature ? h('div', { className: 'up-menu-feature' }, typeof p.feature === 'function' ? p.feature(active) : p.feature) : null;
    return h('div', { className: cx('up-root up-menu up-glass-strong', p.className), style: p.style }, list, feat);
  }

  /* ---------- NavBar ---------- */
  function NavBar(p) {
    var st = useState(p.defaultOpen == null ? -1 : p.defaultOpen), open = st[0], setOpen = st[1];
    var bar = useRef(null);
    useEffect(function () {
      function off(e) { if (bar.current && !bar.current.contains(e.target)) setOpen(-1); }
      function esc(e) { if (e.key === 'Escape') setOpen(-1); }
      document.addEventListener('mousedown', off); document.addEventListener('keydown', esc);
      return function () { document.removeEventListener('mousedown', off); document.removeEventListener('keydown', esc); };
    }, []);
    var items = p.items || [];
    var pop = null, popLeft = 0;
    return h('nav', { ref: bar, className: cx('up-root up-nav up-glass', p.className), style: p.style, 'aria-label': 'Main' },
      h('a', { className: 'up-nav-brand', href: p.brandHref || '#' }, p.brand || 'Upstate'),
      h('div', { className: 'up-nav-items' }, items.map(function (it, i) {
        if (it.menu) {
          if (open === i) pop = h('div', { className: 'up-nav-pop', style: { left: it.menuOffset == null ? 0 : it.menuOffset } }, h(Menu, { items: it.menu, feature: it.feature, defaultActive: 0 }));
          return h('button', {
            key: i, type: 'button', className: 'up-nav-item', 'aria-haspopup': 'menu', 'aria-expanded': open === i ? 'true' : 'false',
            onClick: function () { setOpen(open === i ? -1 : i); }
          }, it.label, h(Icon, { name: 'chevron-down' }));
        }
        return h('a', { key: i, className: 'up-nav-item', href: it.href || '#', 'aria-current': it.current ? 'page' : undefined }, it.label);
      })),
      h('div', { className: 'up-nav-actions' },
        p.extra || null,
        p.secondary ? h(Button, { variant: 'ghost', size: 'sm', href: p.secondary.href }, p.secondary.label) : null,
        p.cta ? h(Button, { variant: 'primary', size: 'sm', href: p.cta.href, icon: p.cta.icon || 'arrow-up-right' }, p.cta.label) : null
      ),
      pop
    );
  }

  /* ---------- GlassCard ---------- */
  function GlassCard(p) {
    return h(p.as || 'article', { className: cx('up-root up-card up-glass', p.className), style: p.style },
      p.art ? h('div', { className: 'up-card-art' }, p.art) : null,
      h('div', null,
        p.title ? h('h3', { className: cx('up-card-title', p.serif && 'up-card-title-serif') }, p.title) : null,
        p.children ? h('p', { className: 'up-card-body' }, p.children) : null),
      p.footer ? h('div', { className: 'up-card-foot' }, p.footer) : null
    );
  }

  /* ---------- OfferCard ---------- */
  function OfferCard(p) {
    var st = p.accent ? Object.assign({ '--up-accent': 'var(--' + p.accent + ')' }, p.style) : p.style;
    return h('article', { className: cx('up-root up-offer up-glass', p.featured && 'up-offer-featured', p.accent && 'up-has-accent', p.className), style: st },
      h('div', null,
        h('h3', { className: 'up-offer-name' }, p.name),
        h('div', { className: 'up-offer-price' },
          h('span', { className: 'up-offer-amount' }, p.price),
          p.qualifier ? h('span', { className: 'up-offer-qual' }, p.qualifier) : null)),
      p.summary ? h('p', { className: 'up-offer-summary' }, p.summary) : null,
      p.cta ? h(Button, { variant: p.featured ? 'primary' : 'glass', href: p.cta.href, onClick: p.cta.onClick }, p.cta.label) : null,
      p.note ? h('p', { className: 'up-offer-note' }, p.note) : null,
      p.features && p.features.length ? h('ul', { className: 'up-checks' }, p.features.map(function (f, i) {
        return h('li', { key: i }, h(Icon, { name: 'check' }), h('span', null, f));
      })) : null
    );
  }

  /* ---------- SegmentedControl ---------- */
  function SegmentedControl(p) {
    var opts = p.options || [];
    var st = useState(p.defaultValue != null ? p.defaultValue : (opts[0] && (opts[0].value != null ? opts[0].value : opts[0]))), inner = st[0], setInner = st[1];
    var val = p.value != null ? p.value : inner;
    return h('div', { className: cx('up-root up-seg up-glass', p.className), role: 'radiogroup', 'aria-label': p.label, style: p.style },
      opts.map(function (o) {
        var v = o.value != null ? o.value : o, lab = o.label != null ? o.label : o;
        return h('button', {
          key: v, type: 'button', role: 'radio', className: 'up-seg-opt', 'aria-checked': v === val ? 'true' : 'false',
          onClick: function () { setInner(v); if (p.onChange) p.onChange(v); }
        }, lab);
      }));
  }

  /* ---------- TextField ---------- */
  var fid = 0;
  function TextField(p) {
    var idRef = useRef(p.id || ('up-f-' + (++fid)));
    var id = idRef.current;
    var props = { id: id, className: 'up-field-input', placeholder: p.placeholder, value: p.value, defaultValue: p.defaultValue, onChange: p.onChange, name: p.name, type: p.multiline ? undefined : (p.type || 'text'), rows: p.multiline ? (p.rows || 4) : undefined, 'aria-invalid': p.error ? 'true' : undefined, 'aria-describedby': (p.hint || p.error) ? id + '-h' : undefined, required: p.required };
    return h('div', { className: cx('up-root up-field', p.error && 'up-field-invalid', p.className), style: p.style },
      h('label', { className: 'up-field-label', htmlFor: id }, p.label),
      h(p.multiline ? 'textarea' : 'input', props),
      (p.error || p.hint) ? h('span', { id: id + '-h', className: 'up-field-hint' }, p.error || p.hint) : null
    );
  }

  /* ---------- ThemeToggle ---------- */
  function currentTheme() {
    var t = document.documentElement.getAttribute('data-theme');
    return t === 'dark' ? 'dark' : 'light';
  }
  function ThemeToggle(p) {
    var st = useState(p.value || p.defaultValue || currentTheme()), inner = st[0], setInner = st[1];
    var val = p.value || inner;
    useEffect(function () {
      if (p.value || p.defaultValue) return;
      try { var saved = localStorage.getItem('upstate-theme'); if (saved === 'light' || saved === 'dark') choose(saved); } catch (e) {}
    }, []);
    function choose(v) {
      setInner(v);
      if (p.onChange) p.onChange(v);
      if (!p.value) {
        document.documentElement.setAttribute('data-theme', v);
        try { localStorage.setItem('upstate-theme', v); } catch (e) {}
      }
    }
    var opts = [{ v: 'light', icon: 'sun', label: 'Light theme' }, { v: 'dark', icon: 'moon', label: 'Dark theme' }];
    return h('div', { className: cx('up-root up-seg up-theme', !p.bare && 'up-glass', p.className), role: 'radiogroup', 'aria-label': 'Colour theme', style: p.style },
      opts.map(function (o) {
        return h('button', {
          key: o.v, type: 'button', role: 'radio', className: 'up-seg-opt up-theme-opt', 'aria-checked': val === o.v ? 'true' : 'false', 'aria-label': o.label, title: o.label,
          onClick: function () { choose(o.v); }
        }, h(Icon, { name: o.icon }));
      }));
  }


  /* ---------- HoursBack: a free estimate that ends in a written plan ---------- */
  var HB_TASKS = [
    { id: 'quotes', label: 'Quotes and proposals', hours: 2.5 },
    { id: 'schedule', label: 'Scheduling', hours: 2 },
    { id: 'invoices', label: 'Invoices and payments', hours: 1.5 },
    { id: 'entry', label: 'Data entry', hours: 3 },
    { id: 'email', label: 'Customer email', hours: 3 },
    { id: 'reports', label: 'Reporting', hours: 1.5 }
  ];
  var HB_TEAMS = [{ value: '3', label: '1–5' }, { value: '10', label: '6–15' }, { value: '30', label: '16–50' }, { value: '75', label: '50+' }];
  function roundNice(n) { return n < 10 ? Math.round(n) : n < 100 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10; }
  function money(n) { return n >= 1e6 ? '$' + (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'm' : '$' + Math.round(n / 1000) + 'k'; }
  function HoursBack(p) {
    var tasks = p.tasks || HB_TASKS, rate = p.rate || 45, low = p.low || 0.3, high = p.high || 0.6;
    var s1 = useState(p.defaultTasks || ['quotes', 'invoices']), picked = s1[0], setPicked = s1[1];
    var s2 = useState(p.defaultTeam || '10'), team = s2[0], setTeam = s2[1];
    var s3 = useState(''), email = s3[0], setEmail = s3[1];
    var s4 = useState(false), sent = s4[0], setSent = s4[1];
    var s5 = useState(''), err = s5[0], setErr = s5[1];
    var base = tasks.reduce(function (a, t) { return picked.indexOf(t.id) > -1 ? a + t.hours : a; }, 0) * Number(team);
    var lo = roundNice(base * low), hi = roundNice(base * high);
    function toggle(id) { setPicked(picked.indexOf(id) > -1 ? picked.filter(function (x) { return x !== id; }) : picked.concat(id)); }
    function submit(e) {
      e.preventDefault();
      if (!/^\S+@\S+\.\S+$/.test(email)) { setErr('Enter a work email so we can send the plan.'); return; }
      setErr(''); setSent(true);
      if (p.onSubmit) p.onSubmit({ tasks: picked, team: team, email: email, hours: [lo, hi] });
    }
    var head = h('div', { className: 'up-hb-head' },
      h('h2', { className: 'up-hb-title' }, p.title || 'See how many hours you could get back'),
      h('p', { className: 'up-hb-intro' }, p.intro || 'Pick what eats your team’s week. You get an estimate now, and a written plan for your top workflows by email, free.'));
    if (sent) {
      return h('div', { className: cx('up-root up-hb up-glass-strong', p.className), style: p.style },
        head,
        h('div', { className: 'up-hb-done', role: 'status' },
          h(Icon, { name: 'check' }),
          h('div', null,
            h('p', { className: 'up-hb-done-title' }, 'Your plan is on its way'),
            h('p', { className: 'up-hb-note' }, 'Within two working days we’ll email ' + email + ' a one-page plan: which of these to automate first, what it would take and what it should return.'))));
    }
    return h('form', { className: cx('up-root up-hb up-glass-strong', p.className), style: p.style, onSubmit: submit, noValidate: true },
      head,
      h('fieldset', { className: 'up-hb-set' },
        h('legend', { className: 'up-field-label' }, 'What takes up the most time?'),
        h('div', { className: 'up-chips' }, tasks.map(function (t) {
          var on = picked.indexOf(t.id) > -1;
          return h('button', { key: t.id, type: 'button', className: 'up-chip', 'aria-pressed': on ? 'true' : 'false', onClick: function () { toggle(t.id); } },
            on ? h(Icon, { name: 'check' }) : null, t.label);
        }))),
      h('div', { className: 'up-hb-set' },
        h('span', { className: 'up-field-label', id: 'up-hb-team' }, 'People on your team'),
        h(SegmentedControl, { options: HB_TEAMS, value: team, onChange: setTeam, label: 'People on your team' })),
      h('div', { className: 'up-hb-result', 'aria-live': 'polite' },
        picked.length
          ? h(React.Fragment, null,
              h('p', { className: 'up-hb-figure' }, lo + '–' + hi, h('span', null, ' hours a week')),
              h('p', { className: 'up-hb-note' }, 'Worth about ' + money(lo * rate * 48) + '–' + money(hi * rate * 48) + ' a year at $' + rate + ' an hour. A rough estimate from typical automation rates; your plan replaces it with real numbers.'))
          : h('p', { className: 'up-hb-note' }, 'Pick at least one task to see an estimate.')),
      h(TextField, { label: 'Where should we send your plan?', type: 'email', placeholder: 'you@company.com', value: email, onChange: function (e) { setEmail(e.target.value); }, error: err || undefined }),
      h('div', { className: 'up-hb-actions' },
        h(Button, { type: 'submit', icon: 'arrow-right', disabled: !picked.length }, p.cta || 'Send my free plan'),
        h('p', { className: 'up-hb-note' }, 'One email with your plan. No newsletter.')));
  }

  /* ---------- Reveal: content that rises into place as it scrolls into view ---------- */
  function Reveal(p) {
    var ref = useRef(null), st = useState(false), shown = st[0], setShown = st[1];
    useEffect(function () {
      var el = ref.current;
      if (!el) return;
      if (!('IntersectionObserver' in window)) { setShown(true); return; }
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { setShown(true); io.disconnect(); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      io.observe(el);
      return function () { io.disconnect(); };
    }, []);
    var style = Object.assign({ '--up-i': p.delay || 0 }, p.style);
    return h(p.as || 'div', { ref: ref, id: p.id, className: cx('up-reveal', p.variant && 'up-reveal-' + p.variant, shown && 'is-in', p.className), style: style }, p.children);
  }

  /* ---------- Accordion: one answer open at a time ---------- */
  function Accordion(p) {
    var items = p.items || [];
    var st = useState(p.defaultOpen == null ? 0 : p.defaultOpen), open = st[0], setOpen = st[1];
    var base = useRef('up-acc-' + (++fid)).current;
    return h('div', { className: cx('up-root up-acc', p.className), style: p.style }, items.map(function (it, i) {
      var on = open === i;
      return h('div', { key: i, className: cx('up-acc-item', on && 'is-open') },
        h('h3', { className: 'up-acc-h' },
          h('button', { type: 'button', className: 'up-acc-q', 'aria-expanded': on ? 'true' : 'false', 'aria-controls': base + '-' + i, onClick: function () { setOpen(on ? -1 : i); } },
            h('span', null, it.q), h(Icon, { name: 'plus' }))),
        h('div', { id: base + '-' + i, className: 'up-acc-panel', role: 'region', 'aria-hidden': on ? undefined : 'true' },
          h('div', { className: 'up-acc-inner' }, h('p', null, it.a))));
    }));
  }

  var C = window;
  C.Upstate = C.Upstate || {};
  Object.assign(C.Upstate, { DitherField: DitherField, Button: Button, NavBar: NavBar, Menu: Menu, GlassCard: GlassCard, OfferCard: OfferCard, SegmentedControl: SegmentedControl, TextField: TextField, ThemeToggle: ThemeToggle, SoftLight: SoftLight, HoursBack: HoursBack, Reveal: Reveal, Accordion: Accordion, Icon: Icon });
})();
