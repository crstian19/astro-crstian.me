(function () {
  var $ = function (q) { return document.querySelector(q); }, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var on = function (el, f) { new IntersectionObserver(function (es) { f(es[es.length - 1].isIntersecting); }).observe(el); };

  // The recorder only drives setTimeout, so intervals run on top of it while recording
  var video = !!window.__video, ivs = {}, ivn = 0;
  // Hidden columns would still count for the dates, so they go before app.js measures
  if (video) [].forEach.call(document.querySelectorAll('[data-novideo]'), function (e) { e.remove(); });
  function setInterval(f, ms) { if (!video) return window.setInterval(f, ms); var id = ++ivn; ivs[id] = 1; (function next() { setTimeout(function () { if (ivs[id]) { f(); next(); } }, ms); })(); return id; }
  function clearInterval(id) { if (!video) return window.clearInterval(id); delete ivs[id]; }

  // Theme: follows the browser until the visitor picks one with the button, and then that choice is kept
  (function () {
    var K = 'wrapped2026-tema', bt = document.getElementById('modo'), mq = matchMedia('(prefers-color-scheme: dark)'), auto = false; if (!bt) return;
    bt.addEventListener('click', function () { if (!auto) setTimeout(function () { try { localStorage.setItem(K, document.documentElement.dataset.tema); } catch (e) {} }); });
    mq.addEventListener('change', function () {
      try { if (localStorage.getItem(K)) return; } catch (e) {}
      if (document.documentElement.dataset.tema !== (mq.matches ? 'oscuro' : 'claro')) { auto = true; bt.click(); auto = false; } // app.js owns the colours
    });
  })();

  // Llamit: reads a diff, types the commit message
  (function () {
    var r = $('.llam'); if (!r) return;
    var D = [['deploy/api.yaml', '  replicas: 2', '  replicas: 3', 'chore(api): scale replicas from 2 to 3'], ['ingress.yaml', '  host: old.example.com', '  host: app.example.com', 'fix(ingress): point host to the new domain'], ['values.yaml', '  memory: 512Mi', '  memory: 1Gi', 'perf(helm): raise memory limit to 1Gi']], k = 0, busy = false, m = r.querySelector('.msg'), bt = r.querySelector('.bt');
    function show() { r.querySelector('.fich').textContent = D[k][0]; r.querySelector('.menos').textContent = '-' + D[k][1]; r.querySelector('.mas').textContent = '+' + D[k][2]; }
    bt.addEventListener('click', function () {
      if (busy) return; if (m.dataset.fin) { k = (k + 1) % D.length; show(); delete m.dataset.fin; }
      busy = true; m.textContent = ''; m.classList.add('wr'); var s = D[k][3], i = 0;
      function fin() { m.classList.remove('wr'); m.textContent = s; m.dataset.fin = 1; busy = false; bt.textContent = 'Otro commit'; }
      if (still) return fin();
      setTimeout(function tick() { m.textContent = s.slice(0, ++i); if (i < s.length) setTimeout(tick, 28); else fin(); }, 500);
    });
    show();
  })();

  // Storage Box exporter: a small live dashboard, starting from the figures in the README screenshot
  (function () {
    var r = $('.sbx'); if (!r) return;
    var TOT = 5120, START = 266, s = r.querySelector('.gra svg'), ln = s.querySelector('.ln'), ar = s.querySelector('.ar'), cx = s.querySelector('.cx'), pt = s.querySelector('.pt'), rd = r.querySelector('.rd'), v = r.querySelector('.gau .v'), bt = r.querySelector('.bt'), W = 300, H = 90, N = 30, d = [], hov = -1, tm = 0;
    var LEN = v.getTotalLength(); v.style.strokeDasharray = LEN;
    for (var i = 0; i < N; i++) d.push(START - (N - 1 - i) * 1.1 + Math.sin(i * 1.7) * 2.5); d[N - 1] = START;
    function gib(n) { return n >= 1024 ? (n / 1024).toFixed(2).replace('.', ',') + ' TiB' : Math.round(n) + ' GiB'; }
    function draw() {
      var now = d[N - 1], p = now / TOT, top = Math.max(400, Math.max.apply(null, d) * 1.15), y = function (n) { return H - n / top * H; }, x = function (i) { return i / (N - 1) * W; };
      var path = d.map(function (n, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(n).toFixed(1); }).join('');
      ln.setAttribute('d', path); ar.setAttribute('d', path + 'L' + W + ' ' + H + 'L0 ' + H + 'Z');
      v.style.strokeDashoffset = LEN * (1 - p); v.style.stroke = p > .9 ? '#f2495c' : p > .7 ? '#ff9830' : '#73bf69';
      r.querySelector('.gau b').textContent = (p * 100).toFixed(1).replace('.', ',') + ' %'; r.querySelector('.us').textContent = gib(now); r.querySelector('.li').textContent = gib(TOT - now);
      var k = hov < 0 ? N - 1 : hov; cx.setAttribute('d', hov < 0 ? '' : 'M' + x(k) + ' 0V' + H); pt.setAttribute('cx', x(k)); pt.setAttribute('cy', y(d[k]));
      rd.textContent = (k === N - 1 ? 'hoy' : 'hace ' + (N - 1 - k) + (k === N - 2 ? ' día' : ' días')) + ' · ' + gib(d[k]);
    }
    function at(e) { var b = s.getBoundingClientRect(); hov = Math.max(0, Math.min(N - 1, Math.round((e.clientX - b.left) / b.width * (N - 1)))); draw(); }
    s.addEventListener('pointermove', at); s.addEventListener('pointerdown', at); s.addEventListener('pointerleave', function () { hov = -1; draw(); });
    bt.addEventListener('click', function () {
      if (tm) return; var full = d[N - 1] >= TOT, to = full ? START : Math.min(TOT, d[N - 1] + 700 + Math.random() * 500), from = d[N - 1], n = 0, S = still ? 1 : 6;
      tm = setInterval(function () { n++; d.shift(); d.push(from + (to - from) * n / S); draw(); if (n >= S) { clearInterval(tm); tm = 0; bt.textContent = to >= TOT ? 'Borrar backups' : 'Subir un backup'; } }, 110);
    });
    [].forEach.call(r.querySelectorAll('.prt button'), function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); }); });
    draw();
  })();

  // aceplay: the same lines the real program prints
  (function () {
    var r = $('.ace'); if (!r) return;
    var o = r.querySelector('.sal'), bt = r.querySelector('.bt'), busy = false, tm, vis = false, SPN = '⣾⣽⣻⢿⡿⣟⣯⣷';
    var P = ['Parsing Ace Stream URL', 'Connecting to acestream-engine', 'Waiting for stream to be ready...'];
    function line(c, t) { var d = document.createElement('div'); d.className = c; d.textContent = t; o.appendChild(d); return d; }
    on(r, function (v) { vis = v; });
    bt.addEventListener('click', function () {
      if (busy) return; busy = true; clearInterval(tm); o.textContent = ''; var i = 0;
      (function step() {
        if (i === P.length) {
          line('ok', '✓ Stream ready! Playing...'); var s = line('mu', ''), n = 12;
          function st() { if (!vis && tm) return; n = Math.min(96, n + (Math.random() * 6 | 0)); s.textContent = 'down: ' + (3 + Math.random() * 3).toFixed(1) + ' MB/s  peers: ' + n; }
          st(); if (!still) tm = setInterval(st, 900); busy = false; bt.textContent = 'Abrir otro enlace'; return;
        }
        var d = line('p', ''), f = 0, t = P[i++]; if (still) { d.textContent = '• ' + t; return step(); }
        var q = setInterval(function () { d.textContent = SPN[f++ % 8] + ' ' + t; if (f > 9) { clearInterval(q); d.textContent = '• ' + t; d.className = 'mu'; step(); } }, 80);
      })();
    });
  })();

  // Tesdecrypt: noise blocks that clear under the pointer, or all at once
  (function () {
    var r = $('.tesde'); if (!r) return;
    var cv = r.querySelector('canvas'), g = cv.getContext('2d'), out = r.querySelector('[aria-live]'), bt = r.querySelector('.bt'), rec = r.querySelector('.rec');
    var C = 32, F = 24, S = 25, im = new Image(), ok = new Uint8Array(C * F), noise = [], vis = false, run = false, last = 0;
    cv.width = C * S; cv.height = F * S;
    for (var n = 0; n < 12; n++) { var c = document.createElement('canvas'); c.width = c.height = 5; var q = c.getContext('2d'); for (var i = 0; i < 25; i++) { var v = Math.random() * 190 | 0; q.fillStyle = 'rgb(' + [v * .8 | 0, v * .75 | 0, v] + ')'; q.fillRect(i % 5, i / 5 | 0, 1, 1); } noise.push(c); }
    function draw() {
      if (!im.complete || !im.naturalWidth) return;
      g.imageSmoothingEnabled = true; g.drawImage(im, 0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false;
      for (var i = 0; i < ok.length; i++) if (!ok[i]) g.drawImage(noise[Math.random() * 12 | 0], i % C * S, (i / C | 0) * S, S, S);
    }
    function pct() { var s = 0; ok.forEach(function (v) { s += v; }); var p = Math.floor(s / ok.length * 100); rec.textContent = p === 100 ? 'descifrado' : 'cifrado · ' + p + ' %'; if (p === 100) { out.textContent = 'Descifrado aquí mismo, sin subir el vídeo.'; bt.textContent = 'Volver a cifrar'; run = false; } return p; }
    function loop(t) { if (!vis) return; if (t - last > 90) { last = t; if (run) { var left = []; ok.forEach(function (v, i) { if (!v) left.push(i); }); for (var k = 0; k < 28 && left.length; k++) ok[left.splice(Math.random() * left.length | 0, 1)[0]] = 1; } pct(); draw(); } if (!still || run) requestAnimationFrame(loop); }
    function go() { if (bt.textContent === 'Volver a cifrar') { ok.fill(0); bt.textContent = 'Descifrar'; out.textContent = ''; pct(); draw(); if (still) return; } else if (still) { ok.fill(1); pct(); draw(); } else run = true; }
    im.onload = draw; im.src = cv.dataset.src;
    r.querySelector('.vid').addEventListener('click', go); bt.addEventListener('click', go);
    cv.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * C, y = (e.clientY - b.top) / b.height * F; for (var i = 0; i < ok.length; i++) if (Math.hypot(i % C + .5 - x, (i / C | 0) + .5 - y) < 2.6) ok[i] = 1; pct(); draw(); });
    on(cv, function (v) { if (v && !vis) { vis = true; requestAnimationFrame(loop); } vis = v; });
  })();

  // Nanoleaf: each panel is an equal share of the session, lit from the bottom up
  (function () {
    var r = $('.nano'); if (!r) return;
    var ps = [].slice.call(r.querySelectorAll('polygon')), out = r.querySelector('[aria-live]'), bt = r.querySelector('.bt'), n = 0, N = ps.length;
    function set(v) { n = Math.min(N, v); ps.forEach(function (p, i) { p.classList.toggle('on', i < n); }); }
    function say() { out.textContent = n === N ? 'Ya no me queda sesión.' : n ? n + ' de ' + N + ' paneles, ' + Math.round(n / N * 100) + ' % de la sesión' : 'Sesión nueva'; bt.textContent = n === N ? 'Esperar 5 horas' : 'Pedirle algo a Claude'; }
    bt.addEventListener('click', function () {
      if (r.classList.contains('piensa')) return;
      if (n === N) { set(0); say(); return; }
      r.classList.add('piensa'); out.textContent = 'Claude está trabajando…';
      setTimeout(function () { r.classList.remove('piensa'); set(n + 2 + (Math.random() * 3 | 0)); say(); }, still ? 0 : 1300);
    });
    set(4); say();
  })();

  // radcheck: find the contradiction
  (function () {
    var r = $('.rad'); if (!r) return;
    var out = r.querySelector('[aria-live]'), bt = r.querySelector('.bt'), fs = [].slice.call(r.querySelectorAll('.fr')), miss = 0, done = false;
    function win(solo) { done = true; fs.forEach(function (f) { f.classList.remove('no'); if (f.dataset.k) f.classList.add(f.dataset.k); }); out.textContent = (solo ? 'Eso es. ' : '') + 'Arriba pone izq y abajo dcho.'; bt.hidden = true; }
    fs.forEach(function (f) { f.addEventListener('click', function () { if (done) return; if (f.dataset.k) return win(true); f.classList.add('no'); out.textContent = ++miss > 1 ? 'Tampoco. Compara los hallazgos con la conclusión.' : 'Ahí no.'; }); });
    bt.addEventListener('click', function () { win(false); });
  })();

  // sealbox: opens once per browser, then it is gone
  (function () {
    var r = $('.seal'); if (!r) return;
    var box = r.querySelector('.caja'), out = r.querySelector('[aria-live]'), K = 'wrapped2026-sealbox-2', used = false;
    try { used = localStorage.getItem(K) === '1'; } catch (e) {}
    function burnt() { box.textContent = 'Quemado'; out.textContent = 'Ya lo has abierto, recargar no sirve.'; }
    if (used) return burnt();
    box.querySelector('.sello').addEventListener('click', function () {
      try { localStorage.setItem(K, '1'); } catch (e) {}
      box.innerHTML = '<code></code><span class="mecha"></span>';
      var c = box.querySelector('code'); atob('V2lGaTogbm90ZWxhdm95YWRlY2ly').split('').forEach(function (l) { var i = document.createElement('i'); i.textContent = l; c.appendChild(i); });
      out.textContent = 'Léelo rápido, que se quema.';
      if (!still) box.querySelector('.mecha').animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 7000, fill: 'forwards' });
      setTimeout(function () {
        if (!still) [].forEach.call(c.children, function (i) { i.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + (Math.random() * 50 - 25) + 'px,-' + (30 + Math.random() * 60) + 'px) rotate(' + (Math.random() * 160 - 80) + 'deg)', opacity: 0 }], { duration: 700 + Math.random() * 500, fill: 'forwards' }); });
        setTimeout(burnt, still ? 0 : 1250);
      }, 7000);
    });
  })();

  // Blog: hovering a post shows its cover. On touch the first tap shows it and the second opens it
  (function () {
    var r = $('.blog'); if (!r) return;
    var as = [].slice.call(r.querySelectorAll('a')), im = r.querySelectorAll('.vis img'), touch = false;
    function sel(i) { as.forEach(function (a, j) { a.classList.toggle('on', i === j); im[j].classList.toggle('on', i === j); }); }
    as.forEach(function (a, i) {
      a.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; });
      a.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') sel(i); });
      a.addEventListener('focus', function () { if (!touch) sel(i); });
      a.addEventListener('click', function (e) { if (touch && !a.classList.contains('on')) { e.preventDefault(); sel(i); } touch = false; });
    });
  })();

  // Herakleo: rebuild times measured in the post, in real time
  (function () {
    var r = $('.hera'); if (!r) return;
    var bt = r.querySelector('.bt'), out = r.querySelector('[aria-live]'), T = [['.w', .6], ['.t', 57]], id = 0;
    bt.addEventListener('click', function () {
      if (id) return; var t0 = performance.now(), said = false; bt.disabled = true; out.textContent = '';
      id = setInterval(function () {
        var s = (performance.now() - t0) / 1000;
        T.forEach(function (x) { var e = r.querySelector(x[0]), v = Math.min(s, x[1]); e.querySelector('i').style.setProperty('--v', v / x[1]); e.querySelector('b').textContent = v.toFixed(1).replace('.', ',') + ' s'; });
        if (s > .6 && !said) { said = true; out.textContent = 'Wails ya está. Tauri va en tiempo real, 57 segundos.'; }
        if (s >= 57) { clearInterval(id); id = 0; bt.disabled = false; bt.textContent = 'Cambiar otra línea'; out.textContent = 'Con Wails te habría dado tiempo a 95 cambios.'; }
      }, 50);
    });
  })();

  // Handheld: every repo is a Pokémon. Drawn at 160x144 like the real one, then blown up 4x so no row of pixels gets lost
  (function () {
    var r = $('.gb'); if (!r) return;
    var D = JSON.parse(r.querySelector('script').textContent), cv = r.querySelector('canvas'), out = cv.getContext('2d'), scr = document.createElement('canvas'), g, say = r.querySelector('.oculto'), A = r.querySelector('.a'), G = 'https://github.com/crstian19/';
    var N = D.length, k = 0, top = 0, mode = 'list', t = 0, dmg = false, ready = false, sp = new Image(), memo = {}, INK = '#1b1530', PAPER = '#f7f3e3';
    scr.width = 160; scr.height = 144; g = scr.getContext('2d', { willReadFrequently: true }); out.imageSmoothingEnabled = false;
    function text(s, x, y, c) { // hard-edged glyphs: canvas text is antialiased, so threshold it once and keep it
      var key = s + (c || INK), m = memo[key];
      if (!m) {
        m = document.createElement('canvas'); m.width = Math.max(1, s.length * 8); m.height = 10; var q = m.getContext('2d'); q.font = '8px PS2P'; q.textBaseline = 'alphabetic'; q.fillStyle = c || INK; q.fillText(s, 0, 9);
        var d = q.getImageData(0, 0, m.width, 10), p = d.data; for (var i = 3; i < p.length; i += 4) p[i] = p[i] > 110 ? 255 : 0; q.putImageData(d, 0, 0);
        if (Object.keys(memo).length > 400) memo = {}; memo[key] = m;
      }
      g.drawImage(m, x, y - 1);
    }
    function rect(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
    function box(x, y, w, h) { rect(x + 1, y, w - 2, h, INK); rect(x, y + 1, w, h - 2, INK); rect(x + 2, y + 2, w - 4, h - 4, '#fff'); rect(x + 3, y + 3, w - 6, h - 6, '#8a6bf0'); rect(x + 4, y + 4, w - 8, h - 8, '#fff'); }
    function arrow(x, y) { for (var i = 0; i < 4; i++) rect(x + i, y + i, 1, 7 - 2 * i, INK); }
    function mon(i, x, y) { g.drawImage(sp, i * 56, 0, 56, 56, x, y, 56, 56); }
    function num(i) { return 'N.' + ('00' + (i + 1)).slice(-3); }
    function wrap(s) { var o = [], l = ''; s.split(' ').forEach(function (w) { if ((l + ' ' + w).trim().length > 18) { o.push(l); l = w; } else l = (l + ' ' + w).trim(); }); o.push(l); return o; }
    function draw() {
      var bob = still ? 0 : (t >> 4) % 2;
      if (mode === 'list') {
        rect(0, 0, 160, 144, PAPER); rect(0, 0, 160, 15, '#5b34d6'); text('REPOS', 4, 4, '#ffffff'); text(k + 1 + '/' + N, 156 - (k + 1 + '/' + N).length * 8, 4, '#ffffff');
        rect(2, 22, 60, 62, INK); rect(3, 23, 58, 60, '#d9ecff'); rect(3, 70, 58, 13, '#a6dc8c'); mon(k, 4, 25 + bob);
        text(num(k), 12, 92); wrapType(D[k][2]);
        for (var i = 0; i < 8; i++) { var j = top + i; if (j < N) { if (j === k) rect(65, 18 + i * 15.5 | 0, 95, 14, '#e2d8ff'); text(D[j][0], 76, 21 + i * 15.5 | 0); } }
        arrow(68, 21 + (k - top) * 15.5 | 0);
      } else {
        var into = still ? 99 : t - 14, slide = Math.max(0, 70 - into * 5);
        if (t < 14 && !still) { rect(0, 0, 160, 144, (t >> 1) % 2 ? '#fff' : INK); green(); return show(); }
        rect(0, 0, 160, 82, '#e6f3ff'); rect(0, 58, 160, 24, '#bfe6a4'); g.fillStyle = '#8fcb74'; for (var y = 0; y < 5; y++) g.fillRect(92 + [6, 2, 0, 2, 6][y], 61 + y, 62 - 2 * [6, 2, 0, 2, 6][y], 1);
        mon(k, 95 + slide, 8 + (slide ? 0 : bob)); box(3, 8, 90, 34); text(D[k][0], 9, 14); text(D[k][4], 9, 26, '#6a3fe0');
        box(0, 80, 160, 64); var full = into > 48, ls = full ? wrap(D[k][3]) : ['Un ' + D[k][4], 'salvaje!'], left = (full ? into - 48 : into - 14) * 2;
        ls.forEach(function (l, n) { if (left > 0) text(l.slice(0, still ? 99 : left), 8, 87 + n * 11); left -= l.length; });
        if (left > 0) { text('A', 8, 132, '#e0245e'); text('REPO', 20, 132); text('B', 76, 132, '#e0245e'); text('VOLVER', 88, 132); }
      }
      green(); show();
    }
    function show() { out.drawImage(scr, 0, 0, 640, 576); }
    function wrapType(s) { if (s.length > 7) { s = { TYPESCRIPT: 'TS', JAVASCRIPT: 'JS' }[s] || s; } text(s, 32 - s.length * 4, 106, '#6a3fe0'); }
    function green() { // SELECT: the four greens of the first model
      if (!dmg) return; var d = g.getImageData(0, 0, 160, 144), p = d.data, C = [[15, 56, 15], [48, 98, 48], [139, 172, 15], [155, 188, 15]];
      for (var i = 0; i < p.length; i += 4) { var l = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11, c = C[l < 60 ? 0 : l < 130 ? 1 : l < 215 ? 2 : 3]; p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2]; } g.putImageData(d, 0, 0);
    }
    function tell() { say.textContent = D[k][1] + ', ' + D[k][4] + '. ' + D[k][3] + (mode === 'list' ? '' : '. Pulsa A para abrir el repo'); A.href = G + D[k][1]; A.setAttribute('aria-label', mode === 'list' ? 'A, ver ' + D[k][0] : 'A, abrir el repo ' + D[k][1]); }
    function sel(i) { k = (i + N) % N; top = Math.max(0, Math.min(N - 8, k < top ? k : k > top + 7 ? k - 7 : top)); if (mode === 'mon') t = 14; tell(); if (ready) draw(); }
    function enter() { mode = 'mon'; t = 0; tell(); draw(); }
    function press(b, e) {
      if (!ready) { if (b === 'a') e.preventDefault(); return; }
      if (b === 'a') { if (mode === 'list') { e.preventDefault(); enter(); } return; } // on a creature the link opens by itself
      if (b === 'b') { mode = 'list'; tell(); } else if (b === 'up' || b === 'left') return sel(k - 1); else if (b === 'down' || b === 'right') return sel(k + 1);
      else if (b === 'select') dmg = !dmg; else if (b === 'start') { sel(k + 1 + Math.random() * (N - 1) | 0); return enter(); }
      draw();
    }
    [].forEach.call(r.querySelectorAll('[data-b]'), function (b) { b.addEventListener('click', function (e) { press(b.dataset.b, e); }); });
    cv.addEventListener('click', function (e) {
      if (!ready) return; if (mode === 'mon') return press('b'); var b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 160, y = (e.clientY - b.top) / b.height * 144, i = top + Math.floor((y - 18) / 15.5);
      if (x < 64 || i === k) enter(); else if (y > 18 && i < N) sel(i);
    });
    r.addEventListener('keydown', function (e) { var b = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Escape: 'b', b: 'b' }[e.key]; if (b) { e.preventDefault(); e.stopPropagation(); press(b, e); } });
    var id = 0; sp.src = 'img/pkm.png';
    Promise.all([sp.decode(), document.fonts.load('8px PS2P', 'Aé')]).then(function () {
      ready = true; tell(); draw(); if (still) return;
      on(cv, function (v) { clearInterval(id); if (v) id = setInterval(function () { t++; draw(); }, 33); });
    });
  })();

  // In the video nobody clicks, so every piece plays itself once it is fully on screen: [selector, ms, repeat every ms]
  if (video) Object.entries({
    llam: [['.bt', 500]], sbx: [['.bt', 500], ['.bt', 1700], ['.prt button:last-child', 2700]], ace: [['.bt', 700]], tesde: [['.bt', 500]], nano: [['.bt', 400], ['.bt', 2300]],
    rad: [['.fr[data-k=si]', 3000]], hera: [['.bt', 900]], seal: [['.sello', 1100]],
    gb: [['[data-b=down]', 700], ['[data-b=down]', 1000], ['.a', 1700], ['[data-b=right]', 4300], ['[data-b=right]', 5500]]
  }).forEach(function (x) {
    var r = $('.' + x[0]), seen = false; if (!r) return;
    new IntersectionObserver(function (es) { if (seen || !es[es.length - 1].isIntersecting) return; seen = true; x[1].forEach(function (s) { setTimeout(function () { var e = r.querySelector(s[0]); if (e) e.click(); }, s[1]); }); }, { threshold: .97 }).observe(r);
  });
  if (video && $('.blog')) (function () {
    var seen = false; new IntersectionObserver(function (es) { if (seen || !es[es.length - 1].isIntersecting) return; seen = true; [].forEach.call(document.querySelectorAll('.blog li a'), function (a, i) { setTimeout(function () { a.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' })); }, 600 + i * 750); }); }, { threshold: .97 }).observe($('.blog'));
  })();
})();
