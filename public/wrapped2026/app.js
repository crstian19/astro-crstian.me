(function () {
  var W = window.WRAPPED, T = W.textos, root = document.documentElement;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches && !window.__video;
  var $ = function (id) { return document.getElementById(id); };
  var all = function (q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var nf = new Intl.NumberFormat(W.idioma, { useGrouping: 'always' });
  var B = 86; // altura de la línea cuando no dibuja nada

  var stage = $('stage'), track = $('track'), cv = $('linea'), g = cv.getContext('2d');
  var secs = all('.s'), months = secs.filter(function (s) { return s.querySelector('.month'); });
  var u, vw, max, L, A, Z, fg, bg, ink, dates = [], items = [], dpr, sitios = [], cords = [], graf = null;

  // ---- Modo claro y oscuro ----
  function tema(v) { root.dataset.tema = v; colors(); }
  if ($('modo')) $('modo').addEventListener('click', function () { tema(root.dataset.tema === 'oscuro' ? 'claro' : 'oscuro'); });
  function colors() { var c = getComputedStyle(root), v = function (n) { return c.getPropertyValue(n).trim(); }; fg = v('--tinta'); bg = v('--fondo'); ink = v('--trazo') || v('--acento'); dirty = true; }

  // ---- Medidas ----
  function left(el) { var x = 0; while (el && el !== track) { x += el.offsetLeft; el = el.offsetParent; } return x; }
  function zero(el) {
    var r = el.getBoundingClientRect(), t = stage.getBoundingClientRect(), d = parseFloat(getComputedStyle(el).fontSize), cap = r.height / d;
    return { x: (r.left + r.width / 2 - t.left + track.scrollLeft) / u, y: (r.top + r.height / 2 - t.top) / u, r: d * (cap / 2 - W.cero / 2 + .012) / u, w: d * W.cero / u };
  }
  function measure() {
    var keep = max ? track.scrollLeft / max : 0;
    vw = stage.clientWidth; u = stage.clientHeight / 100;
    // El cero mide lo que mide un 2 en la letra elegida
    var ys = getComputedStyle(document.querySelector('.year')); g.setTransform(1, 0, 0, 1, 0, 0); g.font = ys.fontWeight + ' 200px ' + ys.fontFamily;
    root.style.setProperty('--cap', (g.measureText('2').actualBoundingBoxAscent / 200).toFixed(3));
    dpr = Math.min(2, devicePixelRatio || 1); cv.width = vw * dpr; cv.height = 100 * u * dpr;

    // Cada dibujo va debajo de su columna y se encoge si no cabe
    var ds = all('[data-dibujo]').map(function (c) { return { el: c, d: Trazos.dame(c.dataset.dibujo, W.dibujos) }; });
    ds.forEach(function (o) { o.el.style.minWidth = ''; });
    sitios = ds.map(function (o) {
      var c = o.el, d = o.d, low = 0, top = stage.getBoundingClientRect().top;
      all('.i, .month', c).forEach(function (e) { low = Math.max(low, (c.offsetTop + e.offsetTop + e.offsetHeight) / u); });
      var ys = d.puntos.concat.apply(d.puntos, (d.extras || []).map(function (e) { return e.p; })), h = -Math.min.apply(null, ys.map(function (p) { return p[1]; }));
      var s = clamp((B - low - 3) / h, .45, d.ancho < 60 ? 1.15 : 1);
      c.style.minWidth = d.ancho * s * u + 'px';
      return { el: c, d: d, s: s, falta: (B - low - 3) / h < .45 };
    });
    // Un hito va pegado a la línea, por debajo de lo que haya en su columna
    all('.hito').forEach(function (h) { var c = h.closest('.col'), low = 0; all('.i:not(.hito)', c).forEach(function (e) { low = Math.max(low, (c.offsetTop + e.offsetTop + e.offsetHeight) / u); }); h.style.setProperty('--y', clamp(low + 3, 72, 77)); });
    sitios.forEach(function (q) { q.x = left(q.el) / u + (q.el.offsetWidth / u - q.d.ancho * q.s) / 2; });
    var con = document.querySelector('.contador'); graf = null;
    if (con) { var d = JSON.parse(con.dataset.datos), k = Trazos.curva(d); graf = { d: d, k: k, x: left(con) / u }; sitios.push({ el: con, d: k, s: 1, x: graf.x }); }
    sitios.sort(function (a, b) { return a.x - b.x; });

    max = track.scrollWidth - vw;
    if (keep) { track.scrollLeft = cur = goal = keep * max; }
    A = zero($('cero')); Z = zero($('cero2'));
    L = Trazos.linea(B, A, Z, sitios);
    cords = all('.s.cuerda').map(function (s) { return [s.offsetLeft / u + 4, (s.offsetLeft + s.offsetWidth) / u - 4, +s.dataset.dias]; });

    // Fechas: cada cosa con día marca su sitio; entre medias se reparte
    dates = months.map(function (s) { return [s.offsetLeft, +new Date(W.anio, s.dataset.mes - 1, 1, 12)]; });
    all('[data-d]').forEach(function (e) { dates.push([left(e), +new Date(e.dataset.d + 'T12:00:00')]); });
    dates.push([$('final').offsetLeft, +new Date(W.anio, 11, 31, 12)]);
    dates.sort(function (a, b) { return a[0] - b[0]; });
    var hi = 0; dates = dates.filter(function (d) { if (d[1] < hi) return false; hi = d[1]; return true; });

    items = all('.i[data-p]').map(function (e) { return { el: e, x: left(e) + e.offsetWidth / 2, p: +e.dataset.p }; });
    buildRail();
    flags.forEach(function (h) {
      var x = left(h.el), foot = L.pts.find(function (p) { return p[0] >= x / u; }) || [0, B], pc = clamp((x - vw * .5) / max, 0, 1);
      h.el.style.setProperty('--ly', foot[1].toFixed(2)); h.x = x / u; h.go = x; h.dot.style.left = pc * 100 + '%';
      h.dot.classList.toggle('izq', pc < .2); h.dot.classList.toggle('der', pc > .8);
    });
    all('.mark').forEach(drawMark); placeGrab(); dirty = true;
  }

  // ---- Avance: rueda, arrastre, dedo y teclado ----
  var cur = 0, goal = 0, driving = false, dirty = true;
  function to(x, now) { goal = clamp(x, 0, max); if (now || still) { cur = goal; track.scrollLeft = cur; driving = false; } else driving = true; dirty = true; }
  addEventListener('wheel', function (e) {
    if (e.ctrlKey) return;
    e.preventDefault();
    var k = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? vw * .8 : 1;
    if (!driving) goal = cur = track.scrollLeft;
    to(goal + (e.deltaX + e.deltaY) * k * 2.2);
  }, { passive: false });
  addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var btn = e.target.closest && e.target.closest('button, a'), k = e.key, base = driving ? goal : track.scrollLeft;
    var d = { ArrowRight: .45, ArrowDown: .45, ArrowLeft: -.45, ArrowUp: -.45, PageDown: .9, PageUp: -.9 }[k];
    if (k === ' ' && !btn) d = e.shiftKey ? -.9 : .9;
    if (d) { e.preventDefault(); if (!driving) cur = base; to(base + d * vw); }
    if (k === 'Home' || k === 'End') { e.preventDefault(); if (!driving) cur = base; to(k === 'Home' ? 0 : max); }
  });
  // Ratón: agarrar y tirar. Dedo: en horizontal desliza el navegador; en vertical, también avanza
  var drag = null, moved = 0;
  track.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    driving = false; cur = goal = track.scrollLeft; moved = 0;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', v: 0, t: performance.now(), lx: e.clientX, ly: e.clientY };
  });
  addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag.touch ? drag.ly - e.clientY : drag.lx - e.clientX, now = performance.now();
    if (drag.touch && innerHeight <= 560) return;
    moved = Math.max(moved, Math.abs(e.clientX - drag.x), Math.abs(e.clientY - drag.y));
    if (moved < 5) return;
    drag.v = drag.v * .7 + d / Math.max(1, now - drag.t) * .3; drag.t = now; drag.lx = e.clientX; drag.ly = e.clientY;
    to(track.scrollLeft + d * (drag.touch ? 1.4 : 1), true);
  });
  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var v = performance.now() - drag.t < 80 && e.type === 'pointerup' ? drag.v : 0;
    drag = null;
    if (Math.abs(v) > .15 && moved > 5) { cur = track.scrollLeft; to(cur + v * 420); }
  }
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  track.addEventListener('click', function (e) { if (moved > 5) { e.preventDefault(); e.stopPropagation(); } }, true);
  track.addEventListener('dragstart', function (e) { e.preventDefault(); });
  track.addEventListener('scroll', function () { dirty = true; }, { passive: true });

  // ---- Barra de meses e hitos ----
  var rail = $('rail'), dot = $('dot'), day = $('day'), btns = [];
  var dayFmt = new Intl.DateTimeFormat(W.idioma, { day: 'numeric', month: 'short' });
  function buildRail() {
    btns.forEach(function (b) { b.remove(); }); btns = [];
    months.forEach(function (s) {
      var name = s.getAttribute('aria-label'), b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', name);
      b.innerHTML = '<span class="lg">' + name.slice(0, 3) + '</span><span class="st">' + name[0] + '</span>';
      b.style.left = s.offsetLeft / max * 100 + '%';
      b.addEventListener('click', function () { cur = track.scrollLeft; to(s.offsetLeft); });
      rail.appendChild(b); btns.push(b);
    });
  }
  var flags = all('.hito').map(function (el) {
    var d = document.createElement('button'), t = el.querySelector('strong').textContent, s = document.createElement('span');
    d.type = 'button'; d.className = 'mk'; d.setAttribute('aria-label', T.hito + ': ' + t); s.textContent = t; d.appendChild(s);
    d.addEventListener('click', function () { var h = flags.find(function (f) { return f.el === el; }); cur = track.scrollLeft; to(h.go - vw * .28); });
    rail.appendChild(d);
    return { el: el, dot: d, up: false };
  });
  function dateAt(x) {
    if (x <= dates[0][0]) return dates[0][1];
    for (var i = 1; i < dates.length; i++) if (x < dates[i][0]) { var a = dates[i - 1], b = dates[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
    return dates[dates.length - 1][1];
  }

  // ---- Dibujo ----
  var plucks = [], nib = null, strokes = [], lean = 0, lastS = 0;
  function tipX(s) {
    if (window.__tip != null) return window.__tip; // el vídeo lleva la punta a mano
    var rest = vw < 720 ? .7 : .62, k = ease(s / (vw * .7)), f = (A.x * u / vw) * (1 - k) + rest * k, e = ease((s - (max - vw * .75)) / (vw * .75));
    return (s + vw * (f * (1 - e) + (Z.x * u - max) / vw * e)) / u;
  }
  function vivo(x, y, t, now) {
    if (still) return null;
    for (var c = 0; c < cords.length; c++) if (plucks.length && x > cords[c][0] && x < cords[c][1]) return [x, y + cord(x, now, cords[c])];
    for (var i = 0; i < sitios.length; i++) {
      var q = sitios[i], an = q.d.anima || q.el.dataset.anima, w = q.d.ancho * q.s;
      if (!an || x < q.x || x > q.x + w) continue;
      if (an === 'tiembla') { var m = Math.min(1, (x - q.x) / 8, (q.x + w - x) / 8); return [x + m * .28 * Math.sin(t * 47 + y * 3 + x), y + m * .42 * Math.sin(t * 53 + x * 1.9)]; }
      if (an === 'late' && y < B - 1) { var cx = q.x + w * .46, cy = B - 18 * q.s, b = 1 + .035 * Math.pow(Math.max(0, Math.sin(t * 5.2)), 6) + .02 * Math.pow(Math.max(0, Math.sin(t * 5.2 - .9)), 6); return [cx + (x - cx) * b, cy + (y - cy) * b]; }
      if (an.cola && x > q.x + an.cola[0] * q.s && x < q.x + an.cola[1] * q.s && y < B + an.cola[2] * q.s) { var h = (B + an.cola[2] * q.s - y) / (18 * q.s); return [x + Math.sin(t * 11) * 2.1 * q.s * h * h, y]; }
    }
    return null;
  }
  function paint(s, now) {
    g.setTransform(dpr * u, 0, 0, dpr * u, -s * dpr, 0); g.clearRect(s / u, 0, vw / u, 100);
    var x0 = s / u - 3, x1 = (s + vw) / u + 3, P = L.pts, tx = tipX(s), n = L.len(tx) * ease(s / (vw * .12)), t = still ? 0 : now / 1000;
    var z = ease((s - (max - vw * .42)) / (vw * .42));
    n += (P.length - 1 - n) * z;
    // Al despegar, el cero va por delante y la línea detrás
    var k = ease(s / (vw * .42)), lead = P[Math.floor(n)];
    if (k < 1) n = Math.min(n, L.len(A.x + (lead[0] - A.x) * k));
    var N = Math.floor(n), lw = Math.max(.46, 3 / u) * W.grosor, warp = function (p) { return vivo(p[0], p[1], t, now) || p; };
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = ink; g.lineWidth = lw; g.beginPath();
    var pen = false, a, i;
    for (i = 0; i <= N; i++) {
      if (P[i][0] < x0 || P[i][0] > x1) { pen = false; continue; }
      a = warp(P[i]); if (pen) g.lineTo(a[0], a[1]); else { g.moveTo(a[0], a[1]); pen = true; }
    }
    var tip = P[N];
    if (N < P.length - 1) { var f = n - N; tip = [P[N][0] + (P[N + 1][0] - P[N][0]) * f, P[N][1] + (P[N + 1][1] - P[N][1]) * f]; }
    if (pen) { a = warp(tip); g.lineTo(a[0], a[1]); }
    g.stroke();

    plucks.forEach(function (k) { // el día que has tocado
      var e = (now - k.t) / 900; if (e > 1 || still) return;
      g.globalAlpha = 1 - e; g.fillStyle = fg; g.textAlign = 'center'; g.font = '5px ' + getComputedStyle(document.body).fontFamily; g.fillText(k.day, k.x, 80 - 14 * ease(e)); g.globalAlpha = 1;
    });
    if (strokes.length) { var ox = $('final').offsetLeft / u; strokes.forEach(function (st) { drawStroke(g, st, ox, lw * 1.25, t); }); }
    L.extra.forEach(function (e) { // ojos, vapor, tildes
      if (e.pts[0][0] < x0 - 20 || e.pts[0][0] > x1 + 20) return;
      var m = Math.ceil(clamp((tx - e.at - 4) / 8, 0, 1) * e.pts.length); if (!m) return;
      g.lineWidth = lw * e.g; g.beginPath();
      for (var j = 0; j < m; j++) { var p = e.pts[j], w = e.ondula && !still ? Math.sin(t * 2.4 + p[1] * .5 + e.at) * .7 : 0; g[j ? 'lineTo' : 'moveTo'](p[0] + w, p[1]); }
      g.stroke();
    });

    // El cero
    var small = Math.max(1.5, 9 / u), r, w, c; a = warp(tip);
    if (z > 0) { c = [a[0] + (Z.x - a[0]) * z, a[1] + (Z.y - a[1]) * z]; r = small + (Z.r - small) * z; w = lw * 1.25 + (Z.w - lw * 1.25) * z; }
    else { if (k < 1) a = lead; c = [A.x + (a[0] - A.x) * k, A.y + (a[1] - A.y) * k]; r = A.r + (small - A.r) * k; w = A.w + (lw * 1.25 - A.w) * k; }
    if (nib) { c = [nib.x + $('final').offsetLeft / u, nib.y]; r = small * 1.5 + (Z.r - small * 1.5) * nib.k; w = lw * 1.25 + (Z.w - lw * 1.25) * nib.k; }
    else if (z === 1 && !still) r *= 1 + .02 * Math.sin(t * 2.6);
    g.beginPath(); g.arc(c[0], c[1], r, 0, Math.PI * 2); g.fillStyle = bg; g.fill(); g.lineWidth = w; g.stroke();
    return tx;
  }
  var lastN = -1;
  function counter(tx) {
    if (!graf) return;
    var x = tx - graf.x, X = graf.k.xs, d = graf.d, n = x > X[0] ? d[0][1] : 0, last = 0;
    for (var i = 1; i < d.length; i++) { if (x >= X[i]) { n = d[i][1]; last = i; } else { if (x > X[i - 1]) n = d[i - 1][1] + (d[i][1] - d[i - 1][1]) * (x - X[i - 1]) / (X[i] - X[i - 1]); break; } }
    n = Math.round(n); if (n === lastN) return; lastN = n;
    document.querySelector('.count b').textContent = nf.format(n);
    document.querySelector('.count .cuando').textContent = x > X[0] ? dayFmt.format(new Date(d[last][0] + 'T12:00:00')) : '';
  }
  var month = -1;
  function frame(now) {
    if (driving) { cur += (goal - cur) * .13; if (Math.abs(goal - cur) < .4) { cur = goal; driving = false; } track.scrollLeft = cur; }
    var s = track.scrollLeft, su = s / u, vu = vw / u;
    if (nib) moveNib();
    plucks = plucks.filter(function (k) { return now - k.t < 1800; });
    // Lo que cuelga se inclina con el movimiento, como papeles con una chincheta
    var speed = clamp((s - lastS) * .055, -5, 5); lastS = s; lean += (speed - lean) * .12; if (Math.abs(lean) < .02) lean = 0;
    var live = window.__video || nib || plucks.length || lean || !still && (s > max - 4 || sitios.some(function (q) { return q.x < su + vu && q.x + q.d.ancho > su; }));
    if (dirty || live || driving) {
      dirty = false;
      var tx = paint(s, now); counter(tx);
      if (!still) items.forEach(function (i) { var d = i.x - s - vw / 2; if (Math.abs(d) < vw * .9 + 400) { i.el.style.translate = (d * i.p).toFixed(1) + 'px 0'; i.el.style.rotate = (-lean).toFixed(2) + 'deg'; } });
      flags.forEach(function (h) { var up = tx >= h.x; if (up !== h.up) { h.up = up; h.el.classList.toggle('up', up); h.dot.classList.toggle('up', up); } });
      var p = s / max, m = -1, rw = rail.clientWidth;
      dot.style.transform = 'translateX(' + p * rw + 'px)';
      day.textContent = dayFmt.format(dateAt(tx * u)).replace('.', '');
      day.style.opacity = s > vw * .3 && s < max - vw * .4 ? 1 : 0;
      day.style.transform = 'translateX(' + clamp(p * rw - day.offsetWidth / 2, 0, rw - day.offsetWidth) + 'px)';
      months.forEach(function (e, i) { if (e.offsetLeft < s + vw * .5) m = i; });
      if (m !== month) { month = m; btns.forEach(function (b, i) { b.setAttribute('aria-current', i === m ? 'true' : 'false'); }); }
    }
    requestAnimationFrame(frame);
  }

  // ---- Trazos a mano: [circulo|palabra] y [subraya|palabra] ----
  function drawMark(m) {
    var old = m.querySelector('svg'); if (old) old.remove();
    var em = parseFloat(getComputedStyle(m).fontSize), w = m.offsetWidth, h = m.offsetHeight, d = '', NS = 'http://www.w3.org/2000/svg';
    if (m.dataset.mark === 'circulo') {
      var a0 = w / 2 / .9 + .12 * em, b0 = .66 * em, pw = function (v) { return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), 2 / 3); };
      for (var k = 0; k <= 96; k++) { var f = k / 96, a = Math.PI * 1.06 + (Math.PI * 2 + .5) * f, r = 1 + .015 * Math.sin(3 * a + 1) + .07 * Math.max(0, (f - .84) / .16), x = a0 * r * pw(Math.cos(a)), y = b0 * r * pw(Math.sin(a)); d += (k ? ' L ' : 'M ') + (w / 2 + x + y * .026).toFixed(1) + ' ' + (h / 2 - x * .026 + y).toFixed(1); }
    } else d = 'M ' + -.06 * em + ' ' + h * 1.02 + ' C ' + w * .25 + ' ' + h * .94 + ', ' + w * .52 + ' ' + h * 1.12 + ', ' + (w + .06 * em) + ' ' + h * .98;
    var svg = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.setAttribute('aria-hidden', 'true'); svg.style.width = w + 'px'; svg.style.height = h + 'px';
    p.setAttribute('d', d); svg.appendChild(p); m.appendChild(svg); p.style.setProperty('--len', p.getTotalLength());
  }

  // ---- Meses sin nada que contar: la línea es una cuerda ----
  function cord(x, now, c) {
    var d = 0;
    plucks.forEach(function (k) { if (k.c !== c[0]) return; var t = (now - k.t) / 1000, f = x < k.x ? (x - c[0]) / (k.x - c[0]) : (c[1] - x) / (c[1] - k.x); d += k.a * f * Math.exp(-3 * t) * Math.cos(t * 58); });
    return d;
  }
  var AC = null, lastDay = 0, py0 = null;
  function pluck(c, x, a, loud) {
    var n = clamp(Math.floor((x - c[0]) / (c[1] - c[0]) * c[2]) + 1, 1, c[2]), now = performance.now();
    if (n === lastDay && plucks.length && now - plucks[plucks.length - 1].t < 90) return;
    lastDay = n; plucks.push({ x: x, a: a, t: now, day: n, c: c[0] }); if (plucks.length > 7) plucks.shift();
    if (loud && !AC) { var K = window.AudioContext || window.webkitAudioContext; if (K) AC = new K(); } // solo suena si la tocas a propósito
    if (!AC) return; if (AC.state === 'suspended') AC.resume();
    var o = AC.createOscillator(), v = AC.createGain(), t = AC.currentTime;
    o.type = 'triangle'; o.frequency.value = 98 * Math.pow(2, (Math.floor((n - 1) / 7) * 12 + [0, 2, 4, 5, 7, 9, 11][(n - 1) % 7]) / 12);
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(.16, t + .008); v.gain.exponentialRampToValueAtTime(.0001, t + 1.1);
    o.connect(v); v.connect(AC.destination); o.start(t); o.stop(t + 1.2);
  }
  function at(e) { var b = stage.getBoundingClientRect(); return [(e.clientX - b.left + track.scrollLeft) / u, (e.clientY - b.top) / u]; }
  function which(x) { return cords.find(function (c) { return x > c[0] && x < c[1]; }); }
  stage.addEventListener('pointermove', function (e) {
    var p = at(e), was = py0, c = which(p[0]); py0 = p[1];
    if (e.pointerType === 'mouse' && c && was !== null && ((was - B) * (p[1] - B) < 0 || Math.abs(p[1] - B) < 1.5 && Math.abs(e.movementX) > 3)) pluck(c, p[0], clamp((p[1] - was) * 1.6 || 3, -6, 6), false);
  });
  stage.addEventListener('pointerdown', function (e) { var p = at(e), c = which(p[0]); if (c && Math.abs(p[1] - B) < 11) pluck(c, p[0], 6, true); });
  window.__cuerda = function (f) { var c = which(tipX(track.scrollLeft) - 4); if (c) pluck(c, c[0] + (c[1] - c[0]) * f, 6, false); };

  // ---- Likes: cuentan hasta su número y sueltan corazones ----
  function countUp(b) {
    var n = +b.dataset.n, t0 = performance.now(), D = 500 + Math.min(1100, n / 2); if (still) return;
    (function tick() { var k = clamp((performance.now() - t0) / D, 0, 1); k = 1 - Math.pow(1 - k, 3); b.textContent = nf.format(Math.round(n * k)); if (k < 1) requestAnimationFrame(tick); })();
  }
  function burst(src) {
    var h = src.querySelector('.hrt'); if (!h || still) return;
    var n = Math.round(5 + Math.log10(Math.max(1, +src.querySelector('[data-n]').dataset.n)) * 4), size = h.getBoundingClientRect().width;
    for (var i = 0; i < n; i++) (function (i) {
      var c = h.cloneNode(true), a = -Math.PI / 2 + (i / (n - 1) - .5) * 2.6 + (Math.random() - .5) * .3, d = size * (1.6 + Math.random() * 2.2);
      c.classList.add('fly'); src.appendChild(c);
      c.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px) scale(' + (.3 + Math.random() * .4) + ')', opacity: 0 }], { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.15,.7,.3,1)' }).finished.then(function () { c.remove(); });
    })(i);
  }
  all('.src').forEach(function (e) { e.closest('.i').addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') burst(e); }); });

  // ---- Al pasar por encima: la imagen del tuit, o a dónde lleva ----
  var sig = $('sigue'), sImg = sig.querySelector('img'), sTxt = sig.querySelector('span'), mx = 0, my = 0, qx = 0, qy = 0, tilt = 0, sOn = false, tocado = null;
  var hover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; });
  function follow() {
    if (!sOn) return;
    qx += (mx - qx) * .16; qy += (my - qy) * .16; tilt += (clamp((mx - qx) * .05, -7, 7) - tilt) * .12;
    var w = sig.offsetWidth, h = sig.offsetHeight, x = qx + 24 + w > innerWidth - 12 ? qx - 24 - w : qx + 24;
    sig.style.transform = 'translate(' + x + 'px,' + clamp(qy - h / 2, 12, innerHeight - h - 12) + 'px) rotate(' + tilt.toFixed(2) + 'deg)';
    requestAnimationFrame(follow);
  }
  all('[data-go]').forEach(function (e) {
    var pic = e.dataset.peek;
    e.addEventListener('mouseenter', function (ev) {
      if (!hover || drag) return;
      sImg.hidden = !pic; sTxt.hidden = !!pic; if (pic) sImg.src = pic; else sTxt.textContent = e.dataset.go;
      mx = qx = ev.clientX; my = qy = ev.clientY; sig.classList.add('on'); if (!sOn) { sOn = true; follow(); }
    });
    e.addEventListener('mouseleave', function () { sig.classList.remove('on'); sOn = false; });
    // Con el dedo, el primer toque enseña la imagen y el segundo abre el enlace. Los likes abren siempre
    if (pic) e.addEventListener('click', function (ev) {
      if (hover || !ev.detail || ev.target.closest('.src') || tocado === e) return;
      ev.preventDefault(); quita(); tocado = e;
      var im = document.createElement('img'); im.src = pic; im.alt = ''; im.className = 'pop'; im.style.setProperty('--r', (Math.random() * 6 - 3).toFixed(1) + 'deg'); e.appendChild(im);
    });
  });
  function quita() { if (tocado) { var i = tocado.querySelector('.pop'); if (i) i.remove(); tocado = null; } }
  document.addEventListener('pointerdown', function (e) { if (tocado && !tocado.contains(e.target)) quita(); });
  if (hover && !still) all('.f').forEach(function (e) { // las fotos se inclinan hacia el ratón
    var inn = e.querySelector('.in');
    e.addEventListener('pointermove', function (ev) { var b = e.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width - .5, y = (ev.clientY - b.top) / b.height - .5; inn.style.transform = 'perspective(900px) rotateX(' + (-y * 12).toFixed(2) + 'deg) rotateY(' + (x * 16).toFixed(2) + 'deg) scale(1.04)'; });
    e.addEventListener('pointerleave', function () { inn.style.transform = ''; });
  });

  // ---- Entradas ----
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('on'); io.unobserve(e.target);
      all('[data-n]', e.target).forEach(countUp);
      var ty = e.target.querySelector('.typed'); if (ty) typing(ty);
      var pk = e.target.querySelector('.pack'); if (pk && window.__video) setTimeout(function () { pk.click(); }, 500);
    });
  }, { rootMargin: '0px -9% 0px 0px' });
  all('.i').forEach(function (e) { io.observe(e); });
  function typing(box) { // escrito y borrado varias veces
    var full = box.querySelector('.ghost').textContent, live = box.querySelector('.live'), F = full.length, stops = [F, F * .5, F * .75, F * .3, F].map(Math.round), n = 0, len = 0, back = false;
    if (still) { live.textContent = full; box.classList.add('done'); return; }
    if (window.__video) stops = [stops[1], F]; // en el vídeo, una sola duda
    (function tick() {
      len = Math.max(0, len + (back ? -3 : 1)); live.textContent = full.slice(0, len);
      var wait = window.__video ? 15 : back ? 18 : 24 + Math.random() * 26;
      if (!back && len >= stops[n]) { if (n === stops.length - 1) { box.classList.add('done'); return; } back = true; wait = window.__video ? 260 : 420; }
      else if (back && !len) { back = false; n++; wait = 240; }
      setTimeout(tick, wait);
    })();
  }

  // ---- Sobre de cromos ----
  all('.album').forEach(function (album) {
    var POOL = JSON.parse(album.dataset.cromos), pack = album.querySelector('.pack'), first = true, busy = false;
    pack.addEventListener('click', function () {
      if (busy) return; busy = true; pack.classList.add('shake');
      all('.card', album).forEach(function (c) { c.style.transform = 'rotateY(180deg) scale(.9)'; setTimeout(function () { c.remove(); }, still ? 0 : 420); });
      var rest = POOL.slice(first ? 1 : 0).sort(function () { return Math.random() - .5; }).slice(0, first ? 4 : 5);
      if (first) rest.push(POOL[0]); // en el primer sobre siempre sale el primer cromo de la lista
      first = false;
      setTimeout(function () {
        pack.classList.remove('shake'); pack.querySelector('.lb').textContent = T.otro;
        rest.forEach(function (c, i) {
          var el = document.createElement('div'); el.className = 'card'; el.style.zIndex = i + 1; el.style.transform = 'rotateY(180deg) scale(.9)';
          el.innerHTML = '<div class="face"><div class="pic" role="img"></div><div class="nm"></div><div class="rr"></div></div><div class="face back"></div>';
          var pic = el.querySelector('.pic'); pic.style.backgroundImage = 'url("' + c.img + '")'; pic.setAttribute('aria-label', c.nombre);
          el.querySelector('.nm').textContent = c.nombre; el.querySelector('.rr').textContent = c.rareza || ''; album.appendChild(el);
          var x = [29, 53.5, 78, 41, 66][i], y = [-6, -4, -6, 28.5, 29][i], r = [-3, 1.5, 4, 2, -2.5][i];
          var pose = function (rx, ry, sc) { return 'translate(calc(' + x + ' * var(--u)), calc(' + y + ' * var(--u))) rotate(' + r + 'deg) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) scale(' + sc + ')'; };
          setTimeout(function () { el.style.transform = pose(0, 180, .92); }, 40 + i * 110);
          setTimeout(function () { el.style.transform = pose(0, 0, .92); }, (still ? 60 : 620) + i * 190);
          el.addEventListener('pointermove', function (e) { if (still || busy) return; var b = el.getBoundingClientRect(); el.style.zIndex = 9; el.style.transitionDuration = '.15s'; el.style.transform = pose(-((e.clientY - b.top) / b.height - .5) * 22, ((e.clientX - b.left) / b.width - .5) * 26, 1.04); });
          el.addEventListener('pointerleave', function () { if (busy) return; el.style.transitionDuration = ''; el.style.zIndex = i + 1; el.style.transform = pose(0, 0, .92); });
        });
        setTimeout(function () { busy = false; }, still ? 100 : 2300);
      }, still ? 0 : 430);
    });
  });

  // ---- El año que viene: coges el cero y dibujas ----
  var grab = $('coge'), tools = $('utiles'), pen = null, auto = 0, turn = 0, g0 = null;
  function homeX() { return Z.x - $('final').offsetLeft / u; }
  function placeGrab() { var d = Z.r * 2.3 * u; grab.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (homeX() * u - d / 2) + 'px;top:' + (Z.y * u - d / 2) + 'px'; }
  function drawStroke(c, P, ox, w, t) {
    var wob = function (i, k) { return still ? 0 : .16 * Math.sin(Math.floor(t * 7) * 2.1 + i * 1.3 + k); };
    c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(P[0][0] + ox, P[0][1]);
    for (var i = 1; i < P.length - 1; i++) { var x = P[i][0] + ox + wob(i, 0), y = P[i][1] + wob(i, 2), x2 = P[i + 1][0] + ox + wob(i + 1, 0), y2 = P[i + 1][1] + wob(i + 1, 2); c.quadraticCurveTo(x, y, (x + x2) / 2, (y + y2) / 2); }
    c.lineTo(P[P.length - 1][0] + ox, P[P.length - 1][1]); c.stroke();
  }
  function moveNib() {
    if (pen) { nib.k += (0 - nib.k) * .25; return; }
    var dx = homeX() - nib.x, dy = Z.y - nib.y;
    nib.vx = (nib.vx + dx * .05) * .8; nib.vy = (nib.vy + dy * .05) * .8; nib.x += nib.vx; nib.y += nib.vy; nib.k += (1 - nib.k) * .1; // vuelve con muelle
    if (still || Math.abs(dx) + Math.abs(dy) < .06 && nib.k > .995) { nib = null; dirty = true; }
  }
  function add(x, y) { var l = pen[pen.length - 1]; if (Math.hypot(x - l[0], y - l[1]) > .7) pen.push([x, y]); nib.x = x; nib.y = y; dirty = true; }
  function start(x, y) { pen = [[x, y]]; strokes.push(pen); nib = { x: x, y: y, k: 1, vx: 0, vy: 0 }; dirty = true; }
  function stop() { if (pen && pen.length < 3) strokes.pop(); pen = null; tools.hidden = !strokes.length; dirty = true; }
  function doodle() { // sin arrastrar, dibuja solo
    var name = W.garabatos[turn++ % W.garabatos.length], d = Trazos.dame(name, W.dibujos), D = Trazos.suave(d.puntos, .5), vu = vw / u, fin = (document.querySelector('#final .year .n:last-child').getBoundingClientRect().right - stage.getBoundingClientRect().left) / u, hueco = vu - fin - 8, narrow = hueco < 24; // a la derecha del año si cabe; si no, encima
    var s = Math.min(.8, (narrow ? Math.min(vu - 6, 34) : Math.min(hueco, 44)) / d.ancho), ox = narrow ? (vw < 720 ? (vu - d.ancho * s) / 2 : vu - d.ancho * s - 5) : fin + 4 + (hueco - d.ancho * s) / 2, oy = narrow ? Z.y - Z.r - 4 : 62, i = 0, id = ++auto, t0 = performance.now();
    start(D[0][0] * s + ox, D[0][1] * s + oy);
    (function step() {
      if (id !== auto || !pen) return;
      for (var tope = still ? D.length : (performance.now() - t0) * .2 + 3; i < tope && i < D.length; i++) add(D[i][0] * s + ox, D[i][1] * s + oy);
      if (i < D.length) requestAnimationFrame(step); else stop();
    })();
  }
  window.__garabato = doodle;
  function rel(e) { var b = stage.getBoundingClientRect(); return [clamp((e.clientX - b.left) / u, 0, vw / u), clamp((e.clientY - b.top) / u, 1, 99)]; }
  grab.addEventListener('pointerdown', function (e) {
    if (e.button) return; e.stopPropagation(); auto++; if (pen) stop();
    driving = false; track.scrollLeft = cur = goal = max; grab.setPointerCapture(e.pointerId); g0 = [e.clientX, e.clientY, false];
  });
  grab.addEventListener('pointermove', function (e) {
    if (!g0) return;
    if (!g0[2]) { if (Math.hypot(e.clientX - g0[0], e.clientY - g0[1]) < 6) return; g0[2] = true; var p = rel(e); start(p[0], p[1]); grab.classList.add('held'); }
    var c = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (c.length ? c : [e]).forEach(function (c) { var q = rel(c); add(q[0], q[1]); });
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { grab.addEventListener(n, function (e) { if (!g0) return; var drew = g0[2]; g0 = null; grab.classList.remove('held'); if (drew) stop(); else if (e.type === 'pointerup') doodle(); }); });
  grab.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (!e.repeat && !pen) doodle(); } });
  $('borrar').addEventListener('click', function () { auto++; pen = null; strokes = []; tools.hidden = true; dirty = true; grab.focus({ preventScroll: true }); });
  $('guardar').addEventListener('click', function () { // el dibujo y el año, en un PNG
    var k = Math.max(2, 1600 / vw), c = document.createElement('canvas'), x = c.getContext('2d'), y = document.querySelector('#final .year'), cs = getComputedStyle(y), em = parseFloat(cs.fontSize) / u, sr = stage.getBoundingClientRect(), base = Z.y + parseFloat(root.style.getPropertyValue('--cap')) * em / 2;
    c.width = vw * k; c.height = 100 * u * k; x.scale(k * u, k * u); x.fillStyle = bg; x.fillRect(0, 0, vw / u, 100);
    x.fillStyle = fg; x.font = cs.fontWeight + ' ' + em + 'px ' + cs.fontFamily; if ('letterSpacing' in x) x.letterSpacing = parseFloat(cs.letterSpacing) / u + 'px';
    all('.n', y).forEach(function (e) { x.fillText(e.textContent, (e.getBoundingClientRect().left - sr.left) / u, base); });
    x.strokeStyle = ink; strokes.forEach(function (st) { drawStroke(x, st, 0, Math.max(.46, 3 / u) * W.grosor * 1.25, 0); });
    x.beginPath(); x.arc(homeX(), Z.y, Z.r, 0, Math.PI * 2); x.fillStyle = bg; x.fill(); x.lineWidth = Z.w; x.stroke();
    c.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mi-' + (W.anio + 1) + '.png'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); });
  });
  $('again').addEventListener('click', function () { cur = track.scrollLeft; to(0); });

  colors(); measure();
  var h = location.hash && $(location.hash.slice(1)); // index.html#mes-5 entra directamente en mayo
  if (h && h.classList.contains('s')) to(h.offsetLeft, true);
  addEventListener('resize', measure); document.fonts.ready.then(measure); document.fonts.addEventListener('loadingdone', measure);
  addEventListener('load', measure);
  requestAnimationFrame(frame);

  // ---- Para revisar.mjs y grabar.mjs ----
  window.__wrapped = {
    medidas: function () { return { u: u, vw: vw, max: max, vu: vw / u, final: $('final').offsetLeft / u, A: A, Z: Z }; },
    columnas: function () {
      return all('.col').map(function (c) {
        var q = sitios.find(function (s) { return s.el === c || c.contains(s.el); }), txt = all('p, .hito strong, .ti, .cap, li', c).map(function (e) { var f = e.querySelector('.ghost'); return (f || e).textContent; }).join(' ').trim(), low = 0;
        all('.i:not(.hito), .month', c).forEach(function (e) { low = Math.max(low, (c.offsetTop + e.offsetTop + e.offsetHeight) / u); });
        return { x: left(c) / u, w: c.offsetWidth / u, palabras: txt ? txt.split(/\s+/).length : 0, foto: !!c.querySelector('img'), mes: c.closest('.s').id, titulo: !!c.querySelector('.month'), hito: !!c.querySelector('.hito'), tipo: c.dataset.tipo, bajo: low, dibujo: q ? [q.x, q.x + q.d.ancho * q.s, q.falta ? 1 : 0] : null, texto: txt.slice(0, 60) };
      });
    }
  };
})();
