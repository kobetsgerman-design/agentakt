/* АгентАкт — сценарии сайта: первый экран, пульт, лаборатория модуля, «Как устроен агент», карта применения */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.remove('nojs');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var qs = new URLSearchParams(location.search);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var M = window.AA_MODULES, N = window.AA_NICHES, COLS = window.AA_COLS;
  var NS = 'http://www.w3.org/2000/svg';
  var LOCK = '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="5.5" width="8" height="5" rx="1.2"/><path d="M4 5.5V4a2 2 0 0 1 4 0v1.5"/></svg>';
  var MARK = '<svg viewBox="328 253 424 424" aria-hidden="true"><use href="#mark"/></svg>';

  /* ---------- автокачество: на медленных устройствах отключаем тяжёлое ---------- */
  (function () {
    var n = 0, t0 = 0;
    function f(t) { if (!t0) t0 = t; n++; if (n < 90) requestAnimationFrame(f); else if ((t - t0) / n > 24) root.classList.add('lowfx'); }
    if (!reduce) requestAnimationFrame(f);
  })();

  /* ================= первый экран ================= */
  var TICK = ['06:00:04 · касса и банк · точка 2 · сошлось', '06:00:09 · склад · точка 1 · отклонений нет', '06:00:15 · фотоотчёты · номера 3 этажа · проверено',
    '06:00:21 · касса и банк · точка 3 · расхождение → сообщение владельцу', '06:00:26 · климат · зал после закрытия · выключено'];
  var tick = $('#tick');
  if (tick) {
    if (reduce) tick.textContent = TICK[0];
    else (function () {
      var li = 0, k = 0;
      function step() {
        if (document.hidden) return setTimeout(step, 600);
        var s = TICK[li];
        if (k <= s.length) { tick.textContent = s.slice(0, k); k += 1; setTimeout(step, 26); }
        else { setTimeout(function () { li = (li + 1) % TICK.length; k = 0; step(); }, 2300); }
      }
      setTimeout(step, 2300);
    })();
  }

  var cv = $('#fx');
  if (cv && !reduce) (function () {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pts = [], streams = [], cx = 0, cy = 0, mouse = { x: -999, y: -999 }, running = false, visible = true, born = performance.now();
    var link = 110, mark = $('.hero__mark');
    function spawn(s, fresh) {
      var side = Math.floor(Math.random() * 4);
      s.x0 = side === 0 ? -20 : side === 1 ? W + 20 : Math.random() * W;
      s.y0 = side === 2 ? -20 : side === 3 ? H + 20 : Math.random() * H;
      s.u = fresh ? Math.random() : 0; s.v = .0028 + Math.random() * .0035; s.b = (Math.random() - .5) * .5;
    }
    function resize() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var m = mark.getBoundingClientRect(); cx = m.left + m.width / 2 - r.left; cy = m.top + m.height / 2 - r.top;
      var low = root.classList.contains('lowfx');
      var n = Math.round(Math.min(80, W * H / 15000) * (low ? .5 : 1)); link = W < 600 ? 80 : 115;
      pts = []; for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, r: Math.random() * 1.3 + .5 });
      streams = []; var sn = (W < 600 ? 14 : 28) * (low ? .5 : 1); for (var j = 0; j < sn; j++) { var s = {}; spawn(s, true); streams.push(s); }
    }
    function pos(s, u) { var e = u * u, dx = cx - s.x0, dy = cy - s.y0, k = Math.sin(Math.PI * e) * s.b; return [s.x0 + dx * e - dy * k, s.y0 + dy * e + dx * k]; }
    function draw(now) {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14000) { var f = (1 - d2 / 14000) * .05; p.vx += dx / Math.sqrt(d2 + 1) * f; p.vy += dy / Math.sqrt(d2 + 1) * f; }
        p.vx *= .99; p.vy *= .99; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.fillStyle = 'rgba(232,176,74,.55)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], ax = p.x - q.x, ay = p.y - q.y, dd = ax * ax + ay * ay;
          if (dd < link * link) { ctx.strokeStyle = 'rgba(217,119,63,' + (.22 * (1 - Math.sqrt(dd) / link)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
      }
      if (now - born > 1500) {
        ctx.lineCap = 'round';
        for (var k = 0; k < streams.length; k++) {
          var s = streams[k]; s.u += s.v;
          if (s.u >= 1) { spawn(s); continue; }
          var a = pos(s, Math.max(0, s.u - .05)), b = pos(s, s.u), near = s.u > .82;
          ctx.strokeStyle = near ? 'rgba(232,176,74,' + (1 - s.u) * 4 + ')' : 'rgba(143,179,196,' + (.15 + s.u * .7).toFixed(3) + ')';
          ctx.lineWidth = 1.2 + s.u * 1.6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    }
    function start() { if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(draw); } }
    function stop() { running = false; }
    resize(); window.addEventListener('resize', resize); setTimeout(resize, 1700);
    var hero = $('#hero');
    hero.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; visible ? start() : stop(); }).observe(hero);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    start();
  })();

  /* ================= пульт ================= */
  var pult = $('#pult'), board = $('#board'), wires = $('#wires'), core = $('#core'), coreLabel = $('#core-label'), feed = $('#feed');
  var DEV = { finansy: 1, zadachi: 1 };
  var ring = false, geo = [], lines = [];
  var tiles = M.map(function (m, i) {
    var a = document.createElement('a');
    a.className = 'tile'; a.href = '#modul/' + m.id; a.dataset.id = m.id; a.style.setProperty('--i', i);
    a.innerHTML = '<span class="tile__ic">' + m.icon + '</span><span class="tile__num">' + pad(i + 1) + '</span><strong>' + m.name + '</strong><span class="tile__line">' + m.line + '</span><span class="tile__st"><i></i><b>тишина</b></span>';
    board.appendChild(a);
    a.addEventListener('pointermove', function (e) { var r = a.getBoundingClientRect(); a.style.setProperty('--mx', (e.clientX - r.left) + 'px'); a.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    a.addEventListener('pointerenter', function () { hover(i, true); });
    a.addEventListener('pointerleave', function () { hover(i, false); });
    a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); origin = a; location.hash = '#modul/' + m.id; });
    return a;
  });

  function layout() {
    ring = window.innerWidth >= 1100;
    if (ring) {
      var bh = clamp(window.innerHeight - 96, 560, 780);
      board.style.setProperty('--bh', bh + 'px');
      board.classList.toggle('compact', bh < 700);
      var W = board.clientWidth, tw = tiles[0].offsetWidth, th = Math.max.apply(null, tiles.map(function (t) { return t.offsetHeight; }));
      var ry = (bh - th) / 2 - 4, rx = Math.min((W - tw) / 2 - 4, ry * 1.9);
      geo = tiles.map(function (t, i) {
        var a = (-90 + i * 36) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
        var x = W / 2 + c * rx - tw / 2, y = bh / 2 + s * ry - th / 2;
        t.style.setProperty('--x', x + 'px'); t.style.setProperty('--y', y + 'px');
        t.style.setProperty('--ox', (x + c * 26) + 'px'); t.style.setProperty('--oy', (y + s * 18) + 'px');
        return { x: x + tw / 2, y: y + th / 2, W: W, H: bh };
      });
    }
    drawWires();
  }
  function drawWires() {
    wires.innerHTML = ''; lines = [];
    if (!ring || !geo.length) return;
    var W = geo[0].W, H = geo[0].H, cx = W / 2, cy = H / 2;
    wires.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    lines = geo.map(function (g) {
      var dx = cx - g.x, dy = cy - g.y, d = Math.sqrt(dx * dx + dy * dy), ex = cx - dx / d * 86, ey = cy - dy / d * 86;
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', 'M' + g.x + ' ' + g.y + 'Q' + ((g.x + ex) / 2 + dy * .1) + ' ' + ((g.y + ey) / 2 - dx * .1) + ' ' + ex + ' ' + ey);
      wires.appendChild(p); return p;
    });
    tiles.forEach(function (t, i) { if (t.classList.contains('off')) lines[i].classList.add('dim'); });
  }
  function packet(i, alert) {
    if (!lines[i]) return;
    var p = lines[i].cloneNode(); p.setAttribute('class', 'pk' + (alert ? ' al' : '')); wires.appendChild(p);
    setTimeout(function () { p.remove(); }, 1300);
  }
  function ping(cls) { core.classList.remove('ping', 'ping-al'); void core.offsetWidth; core.classList.add(cls); }
  function hover(i, on) {
    lines.forEach(function (l, k) { l.classList.toggle('hot', on && k === i); });
    coreLabel.textContent = on ? M[i].name : ''; coreLabel.classList.toggle('on', on);
  }
  function setStatus(t, s) { t.dataset.st = s; $('.tile__st b', t).textContent = s === 'scan' ? 'проверяет' : s === 'bad' ? 'отклонение' : 'тишина'; }
  Object.keys(DEV).forEach(function (id) { tiles.forEach(function (t) { if (t.dataset.id === id) setStatus(t, 'bad'); }); });

  var cur = 0, sec = 3, patrolTimer = 0, onScreen = false;
  function clock() { sec += 3; return '06:' + pad(Math.floor(sec / 60) % 60) + ':' + pad(sec % 60); }
  function patrol() {
    var i = cur % tiles.length, t = tiles[i], m = M[i], bad = !!DEV[m.id];
    cur++;
    if (t.classList.contains('off')) return;
    setStatus(t, 'scan'); packet(i, false);
    feed.textContent = clock() + ' · ' + pad(i + 1) + ' ' + m.name.toLowerCase() + ' · проверяю';
    setTimeout(function () { if (ring) ping('ping'); }, 650);
    setTimeout(function () {
      setStatus(t, bad ? 'bad' : 'ok');
      feed.textContent = clock() + ' · ' + pad(i + 1) + ' ' + m.name.toLowerCase() + (bad ? ' · отклонение → сообщение' : ' · отклонений нет');
      if (bad) { packet(i, true); if (ring) ping('ping-al'); }
    }, 1200);
  }
  function patrolRun() {
    var want = onScreen && !document.hidden && !dlg.open && !reduce;
    if (want && !patrolTimer) { patrol(); patrolTimer = setInterval(patrol, 1700); }
    if (!want && patrolTimer) { clearInterval(patrolTimer); patrolTimer = 0; }
  }

  var chips = $('#niches'), info = $('#niche-info');
  ['Все модули'].concat(N.map(function (n) { return n.n; })).forEach(function (name, i) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', i === 0);
    b.addEventListener('click', function () { pickNiche(i - 1); });
    chips.appendChild(b);
  });
  function pickNiche(k) {
    var n = N[k];
    $$('button', chips).forEach(function (x, j) { x.setAttribute('aria-pressed', j === k + 1); });
    tiles.forEach(function (t, j) {
      var c = COLS.indexOf(t.dataset.id), w = n && c >= 0 ? n.w[c] : 2;
      t.classList.toggle('off', w <= 0); t.classList.toggle('mid', w === 1);
      if (lines[j]) lines[j].classList.toggle('dim', w <= 0);
    });
    info.hidden = !n;
    if (n) {
      var key = n.w.filter(function (w) { return w === 2; }).length;
      info.innerHTML = '<div><span class="label">Где теряются деньги</span><ul>' + n.p.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></div><div><span class="label">Первый результат · ключевых модулей: ' + key + '</span><p>' + n.r.charAt(0).toUpperCase() + n.r.slice(1) + '.</p></div>';
    }
    requestAnimationFrame(layout);
  }
  pult.addEventListener('pointermove', function (e) {
    if (!ring || reduce) return;
    pult.style.setProperty('--px', ((e.clientX / innerWidth - .5) * -10).toFixed(1) + 'px');
    pult.style.setProperty('--py', ((e.clientY / innerHeight - .5) * -10).toFixed(1) + 'px');
  });

  /* ================= лаборатория модуля ================= */
  var END = 15, STAGES = [['Источники', 0], ['Сбор', 2.5], ['Анализ', 5], ['Решение', 9.5], ['Результат', 11]];
  var STATE = ['ждёт данные', 'собирает', 'анализирует', 'решает', 'готово'];
  var dlg = $('#lab'), body = $('#lab-body'), idx = -1, kind = 'bad', t = 0, playing = false, last = 0, raf = 0, stageNow = -1;
  var lastFocus = null, userScrolled = false, origin = null, closing = false, els = [];
  var stamp = function (s) { var v = Math.round(s * 4); return '06:00:' + pad(v); };

  function build() {
    var m = M[idx];
    $('#lab-num').textContent = 'модуль ' + pad(idx + 1) + ' / ' + pad(M.length);
    $('#lab-title').textContent = m.name;
    $('#lab-ic').innerHTML = m.icon;
    var n = m.sources.length;
    var src = m.sources.map(function (s, i) { return '<span class="src el" data-s="' + (.2 + i * .45) + '">' + s + '</span>'; }).join('');
    var pipes = m.sources.map(function (s, i) { var x = (i + .5) / n * 400; return '<path class="pipe el" data-g="' + (2.5 + i * .2) + '" data-e2="9.5" d="M' + x + ' 0C' + x + ' 22 200 12 200 34"/>'; }).join('');
    var res = m[kind];
    var logs = m.log.concat(res).map(function (l, i) {
      var al = kind === 'bad' && i === m.log.length;
      return '<li class="el logline' + (al ? ' al' : '') + '" data-s="' + l[0] + '" data-full="' + l[1] + '"><time>' + stamp(l[0]) + '</time><span></span></li>';
    }).join('');
    var chat = kind === 'bad'
      ? '<div class="typing-b el" data-s="9.6" data-e="11"><i></i><i></i><i></i></div>' +
        '<div class="bub el rise" data-s="11"><div class="bub__head">нужно решение</div>' +
        '<p class="el" data-s="11.3"><b>Факт</b>' + m.msg[0] + '</p><p class="el" data-s="12.1"><b>Доказательство</b>' + m.msg[1] + '</p><p class="el" data-s="12.9"><b>Шаг</b>' + m.msg[2] + '</p><small>06:01</small></div>' +
        '<div class="kbd el rise" data-s="13.6"><button type="button" data-act="Поручено. Дальше за исполнителем.">Поручить</button><button type="button" data-act="Отложено. Агент напомнит.">Позже</button></div>'
      : '<div class="quiet el rise" data-s="11"><span class="q" aria-hidden="true"><i></i><i></i><i></i></span><strong>Тишина</strong><p>Агент всё проверил, отклонений нет. Сообщение не отправлено.</p></div>';

    body.innerHTML =
      '<div class="lab__scene">' +
        '<div class="srcs">' + src + '</div>' +
        '<svg class="pipes" viewBox="0 0 400 34" preserveAspectRatio="none" aria-hidden="true">' + pipes + '</svg>' +
        '<div class="agentrow"><span class="pillm">' + LOCK + 'только чтение</span><span class="minicore" id="lab-core">' + MARK + '</span><span class="pillm state" id="lab-state">ждёт данные</span></div>' +
        '<svg class="viz" viewBox="0 0 400 260" role="img" aria-label="Схема работы модуля «' + m.name + '»">' + m.viz() + '</svg>' +
        '<div class="rule el rise" data-s="5.4" data-g="9.5"><div><span>правило</span>Если ' + m.rule + ' — сообщить</div><em>' + (kind === 'bad' ? 'сработало' : 'не сработало') + '</em></div>' +
      '</div>' +
      '<div class="phone" data-anchor><div class="phone__bar"><span class="phone__ava">' + MARK + '</span><div><b>АгентАкт</b><small id="ph-st">в сети</small></div></div>' +
        '<div class="phone__chat" id="ph-chat"><span class="phone__day">сегодня</span>' + chat + '</div><div class="phone__note">пример переписки</div></div>' +
      '<div class="log"><span class="label">Журнал агента · пример</span><ol aria-live="polite">' + logs + '</ol></div>' +
      '<div class="lab__more"><div><span class="label">Что проверяет</span><ul>' + m.checks.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul></div>' +
        '<div><span class="label">Чего не делает</span><ul class="no">' + m.nots.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul></div></div>';

    $$('[data-k]', body).forEach(function (e) { if (e.dataset.k !== kind) e.remove(); });
    els = $$('[data-s],[data-e],[data-g],[data-b]', body).map(function (e) {
      var d = e.dataset;
      return { e: e, s: d.s != null ? +d.s : null, end: d.e != null ? +d.e : 99, g: d.g != null ? +d.g : null, g2: d.e2 != null ? +d.e2 : 99, b: d.b != null ? +d.b : null, log: e.classList.contains('logline') };
    });
    $$('.kbd button', body).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.parentNode.dataset.done) return; b.parentNode.dataset.done = 1;
        b.classList.add('sel');
        var o = document.createElement('div'); o.className = 'out'; o.textContent = b.dataset.act; $('#ph-chat').appendChild(o); $('#ph-chat').scrollTop = 1e5;
      });
    });
    $$('#lab-kind button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === kind); });
    dlg.dataset.kind = kind;
  }

  function typeLine(o) {
    var li = o.e, sp = li.lastChild, full = li.dataset.full;
    if (!playing) { sp.textContent = full; o.typed = 2; return; }
    o.typed = 1; var k = 0;
    (function step() { if (!li.isConnected || o.typed !== 1) return; k += 2; sp.textContent = full.slice(0, k); if (k < full.length) o.tm = setTimeout(step, 22); else o.typed = 2; })();
  }
  function render() {
    for (var i = 0; i < els.length; i++) {
      var o = els[i], c = o.e.classList;
      if (o.s != null || o.end < 99) c.toggle('on', t >= (o.s || 0) && t < o.end);
      if (o.g != null) c.toggle('go', t >= o.g && t < o.g2);
      if (o.b != null) c.toggle('bad', kind === 'bad' && t >= o.b);
      if (o.log) {
        var on = t >= o.s;
        if (on && !o.typed) typeLine(o);
        else if (!on && o.typed) { clearTimeout(o.tm); o.typed = 0; o.e.lastChild.textContent = ''; }
        else if (on && o.typed === 1 && !playing) { clearTimeout(o.tm); o.typed = 2; o.e.lastChild.textContent = o.e.dataset.full; }
      }
    }
    var chat = $('#ph-chat'); if (chat && t >= 9.5) chat.scrollTop = chat.scrollHeight;
    var st = 0; STAGES.forEach(function (s, k) { if (t >= s[1]) st = k; });
    var f = Math.min(1, t / END);
    $('#lab-bar').style.transform = 'scaleX(' + f + ')';
    $('#lab-knob').style.left = (f * 100) + '%';
    $('#lab-scrub').setAttribute('aria-valuenow', t.toFixed(1));
    if (st !== stageNow) {
      var prev = stageNow; stageNow = st; dlg.dataset.stage = st;
      $$('#lab-stages button').forEach(function (b, k) { b.classList.toggle('done', k < st); if (k === st) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      var tab = $$('#lab-stages button')[st], bar = $('#lab-stages');
      bar.scrollLeft = tab.offsetLeft - bar.clientWidth / 2 + tab.clientWidth / 2;
      var state = $('#lab-state'), ph = $('#ph-st');
      state.textContent = st === 4 ? (kind === 'bad' ? 'сообщение отправлено' : 'тишина') : st === 3 ? (kind === 'bad' ? 'нашёл отклонение' : 'отклонений нет') : STATE[st];
      ph.classList.toggle('typing', st === 3 && kind === 'bad');
      ph.textContent = st === 0 ? 'в сети' : st < 3 ? 'проверяет данные' : st === 3 ? (kind === 'bad' ? 'печатает' : 'проверено') : (kind === 'bad' ? 'в сети' : 'проверено · сообщений нет');
      if (st === 4 && prev === 3 && playing && kind === 'bad') fly();
      if (st === 4 && playing && !userScrolled && window.innerWidth < 900) {
        var a = $('[data-anchor]', body); if (a) setTimeout(function () { a.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 500);
      }
    }
  }
  function fly() {
    if (reduce) return;
    var a = $('#lab-core').getBoundingClientRect(), b = $('#ph-chat').getBoundingClientRect();
    if (b.top > innerHeight || b.bottom < 0) return;
    var d = document.createElement('i'); d.className = 'fly'; dlg.appendChild(d);
    var x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + 40, y1 = b.bottom - 40;
    d.style.left = x0 + 'px'; d.style.top = y0 + 'px';
    var mx = (x1 - x0) / 2, my = Math.min(y0, y1) - y0 - 60;
    d.animate([{ transform: 'translate(0,0) scale(.6)' }, { transform: 'translate(' + mx + 'px,' + my + 'px) scale(1.2)', offset: .45 }, { transform: 'translate(' + (x1 - x0) + 'px,' + (y1 - y0) + 'px) scale(.3)', opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)' }).onfinish = function () { d.remove(); };
  }

  function setPlaying(v) {
    playing = v;
    dlg.classList.toggle('playing', v);
    var b = $('#lab-play');
    b.setAttribute('aria-label', v ? 'Пауза' : t >= END ? 'Повторить' : 'Пуск');
    b.dataset.ic = v ? 'pause' : t >= END ? 'again' : 'play';
    cancelAnimationFrame(raf);
    if (v) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  function loop(now) {
    t += Math.min(.1, (now - last) / 1000); last = now;
    if (t >= END) { t = END; render(); setPlaying(false); return; }
    render(); raf = requestAnimationFrame(loop);
  }
  function seek(v, play) { t = clamp(v, 0, END); render(); setPlaying(play && t < END && !reduce); }
  function restart() { userScrolled = false; build(); body.scrollTop = 0; t = 0; stageNow = -1; if (reduce) seek(END, false); else seek(0, true); }

  function rectOk(el) { var r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; }
  function flipAnim(el, out) {
    var a = el.getBoundingClientRect(), b = dlg.getBoundingClientRect();
    var from = { transformOrigin: '0 0', transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + (a.width / b.width) + ',' + (a.height / b.height) + ')', opacity: .35 };
    var to = { transformOrigin: '0 0', transform: 'none', opacity: 1 };
    return dlg.animate(out ? [to, from] : [from, to], { duration: out ? 380 : 560, easing: out ? 'cubic-bezier(.65,0,.35,1)' : 'cubic-bezier(.16,1,.3,1)' });
  }
  function open(id) {
    var i = M.map(function (m) { return m.id; }).indexOf(id);
    if (i < 0) return;
    idx = i;
    if (!dlg.open) {
      lastFocus = document.activeElement;
      var from = origin && rectOk(origin) && !reduce ? origin : null;
      dlg.classList.toggle('flip', !!from);
      dlg.showModal(); root.classList.add('locked');
      restart();
      if (from) {
        flipAnim(from, false);
        $$('.lab > *').forEach(function (c) { c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 200, fill: 'backwards' }); });
      }
    } else restart();
    patrolRun();
  }
  function shut() {
    if (!dlg.open || closing) return;
    var to = origin && origin.classList.contains('tile') ? tiles[idx] : origin;
    if (to && rectOk(to) && !reduce) {
      closing = true; setPlaying(false);
      flipAnim(to, true).onfinish = function () { closing = false; dlg.close(); closed(); };
    } else { dlg.close(); closed(); }
  }
  function closed() {
    if (dlg.open) return;
    setPlaying(false); root.classList.remove('locked');
    if (location.hash.indexOf('#modul/') === 0) history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    origin = null; patrolRun();
  }
  dlg.addEventListener('close', closed);
  $('#lab-close').addEventListener('click', shut);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) shut(); });

  function go(d) { location.replace('#modul/' + M[(idx + d + M.length) % M.length].id); }
  function step(d) {
    var st = 0; STAGES.forEach(function (s, k) { if (t >= s[1] + .01) st = k; });
    var n = clamp(st + d, 0, 4);
    seek(n === 4 ? END : STAGES[n + 1][1] - .05, false);
  }
  $('#lab-play').addEventListener('click', function () { if (playing) setPlaying(false); else if (t >= END) restart(); else setPlaying(true); });
  $('#lab-back').addEventListener('click', function () { step(-1); });
  $('#lab-fwd').addEventListener('click', function () { step(1); });
  $('#lab-prev').addEventListener('click', function () { go(-1); });
  $('#lab-next').addEventListener('click', function () { go(1); });
  STAGES.forEach(function (s, i) {
    var b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<span>' + pad(i + 1) + '</span>' + s[0];
    b.addEventListener('click', function () { userScrolled = true; seek(s[1], true); });
    $('#lab-stages').appendChild(b);
    if (i) { var m = document.createElement('em'); m.style.left = (s[1] / END * 100) + '%'; $('#lab-scrub').appendChild(m); }
  });
  $$('#lab-kind button').forEach(function (b) { b.addEventListener('click', function () { kind = b.dataset.k; restart(); }); });

  var scrub = $('#lab-scrub'), dragging = false, wasPlaying = false;
  function scrubTo(e) { var r = scrub.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * END, false); }
  scrub.addEventListener('pointerdown', function (e) { dragging = true; wasPlaying = playing; userScrolled = true; scrub.setPointerCapture(e.pointerId); scrubTo(e); });
  scrub.addEventListener('pointermove', function (e) { if (dragging) scrubTo(e); });
  scrub.addEventListener('pointerup', function () { dragging = false; if (wasPlaying && t < END) setPlaying(true); });

  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });
  ['wheel', 'touchmove'].forEach(function (ev) { body.addEventListener(ev, function () { userScrolled = true; }, { passive: true }); });
  var sw = null;
  body.addEventListener('touchstart', function (e) { sw = e.target.closest('.kbd, .stages') ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
  body.addEventListener('touchend', function (e) {
    if (!sw) return; var dx = e.changedTouches[0].clientX - sw.x, dy = e.changedTouches[0].clientY - sw.y; sw = null;
    if (Math.abs(dx) > 80 && Math.abs(dy) < 50) go(dx < 0 ? 1 : -1);
  }, { passive: true });
  var y0 = null, head = $('#lab-head');
  head.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
  head.addEventListener('touchend', function (e) { if (y0 !== null && e.changedTouches[0].clientY - y0 > 70) shut(); y0 = null; }, { passive: true });

  function route() {
    var h = location.hash;
    if (h.indexOf('#modul/') === 0) open(h.slice(7)); else if (dlg.open) shut();
  }
  window.addEventListener('hashchange', route);

  /* ================= как устроен агент ================= */
  var how = $('#how');
  (function () {
    var svg = $('#how-svg'), cx = 300, cy = 230, s = '';
    var SRC = ['Касса', 'Банк', 'Учёт', 'Склад', 'Камеры', 'Звонки', 'Фотоотчёты', 'Датчики', 'Отзывы'];
    SRC.forEach(function (n, i) {
      var a = (-90 + i * 40) * Math.PI / 180, x = cx + Math.cos(a) * 238, y = cy + Math.sin(a) * 182, w = n.length * 7.4 + 26;
      var dx = cx - x, dy = cy - y, d = Math.sqrt(dx * dx + dy * dy), ex = cx - dx / d * 74, ey = cy - dy / d * 74;
      s += '<path class="hv-ln" style="animation-delay:' + (-i * .13) + 's" d="M' + x + ' ' + y + 'Q' + ((x + ex) / 2 + dy * .12) + ' ' + ((y + ey) / 2 - dx * .12) + ' ' + ex + ' ' + ey + '"/>';
      s += '<g class="hv-src"><rect x="' + (x - w / 2) + '" y="' + (y - 15) + '" width="' + w + '" height="30" rx="15"/><text x="' + x + '" y="' + (y + 4.5) + '" text-anchor="middle">' + n + '</text></g>';
    });
    var rows = '<g class="hv-rows"><text class="h" x="150" y="150" text-anchor="middle">по чекам</text><text class="h" x="450" y="150" text-anchor="middle">в банке</text>';
    for (var r = 0; r < 4; r++) {
      var y = 168 + r * 54, bad = r === 2;
      rows += '<g class="' + (bad ? 'bad' : '') + '"><rect class="cell" x="60" y="' + y + '" width="180" height="38" rx="9"/><text x="78" y="' + (y + 24) + '">смена ' + (r + 1) + '</text>' +
        '<rect class="cell" x="360" y="' + y + '" width="180" height="38" rx="9"/><text class="v" x="378" y="' + (y + 24) + '">' + (bad ? 'на 4 200 ₽ меньше' : 'смена ' + (r + 1)) + '</text>' +
        '<path class="st" pathLength="1" style="transition-delay:' + (r * .15) + 's" d="M240 ' + (y + 19) + 'H360"/>' +
        (bad ? '<path class="badm" d="M560 ' + (y + 13) + 'l12 12M572 ' + (y + 13) + 'l-12 12"/>' : '<path class="okm" d="M558 ' + (y + 19) + 'l5 5 10-11"/>') + '</g>';
    }
    rows += '</g>';
    var markG = '<g class="hv-mark"><circle cx="300" cy="230" r="110" fill="url(#glow)"/><g transform="translate(300 230) scale(.3) translate(-540 -465)"><circle class="sr2" cx="540" cy="465" r="262" fill="none" stroke="#E8B04A" stroke-width="10" stroke-dasharray="90 60"/><use href="#mark" x="328" y="253" width="424" height="424"/></g></g>';
    svg.innerHTML = s + rows + markG;
    var steps = $$('#how-steps li'), desc = $('#how-desc'), phase = -1;
    function setPhase(ph) {
      if (ph === phase) return; phase = ph; how.dataset.phase = ph;
      steps.forEach(function (li, k) { li.classList.toggle('on', reduce ? true : k === ph); });
      desc.textContent = $('span', steps[ph]).textContent;
    }
    function onScroll() {
      var r = how.getBoundingClientRect(), total = how.offsetHeight - innerHeight;
      var p = clamp(-r.top / total, 0, 1);
      how.style.setProperty('--p', p.toFixed(3));
      setPhase(p < .34 ? 0 : p < .67 ? 1 : 2);
    }
    if (reduce) setPhase(2);
    else if (qs.has('how')) setPhase(+qs.get('how'));
    else { window.addEventListener('scroll', onScroll, { passive: true }); onScroll(); }
  })();

  /* ================= карта применения ================= */
  (function () {
    var NAMES = ['Финансы', 'Склад', 'Климат', 'Фото', 'Видео', 'Речь', 'Маркетинг', 'СММ', 'Операции'];
    var WORD = { '2': 'ключевой', '1': 'полезен', '0': 'по ситуации', '-1': 'не нужен' };
    var mt = $('#mt'), h = '<thead><tr><th></th>';
    NAMES.forEach(function (n, c) { h += '<th data-c="' + c + '"><button type="button" data-id="' + COLS[c] + '">' + n + '</button></th>'; });
    h += '</tr></thead><tbody>';
    N.forEach(function (n, r) {
      h += '<tr><th scope="row">' + n.s + '</th>';
      n.w.forEach(function (w, c) {
        var cls = w < 0 ? 'kx' : 'k' + w;
        h += '<td data-c="' + c + '">' + (w < 0 ? '<span class="cell kx"><i></i></span>' : '<button type="button" class="cell ' + cls + '" style="--d:' + (r + c) + '" data-id="' + COLS[c] + '" aria-label="' + n.s + ', ' + NAMES[c] + ': ' + WORD[w] + '"><i></i></button>') + '</td>';
      });
      h += '</tr>';
    });
    mt.innerHTML = h + '</tbody>';
    mt.addEventListener('click', function (e) { var b = e.target.closest('[data-id]'); if (b) { origin = b; location.hash = '#modul/' + b.dataset.id; } });
    $$('tbody tr', mt).forEach(function (tr) {
      tr.addEventListener('pointerenter', function () { mt.classList.add('hl-r'); tr.classList.add('hl'); });
      tr.addEventListener('pointerleave', function () { mt.classList.remove('hl-r'); tr.classList.remove('hl'); });
    });
    $$('thead th[data-c]', mt).forEach(function (th) {
      var c = th.dataset.c, cells = $$('td[data-c="' + c + '"]', mt);
      th.addEventListener('pointerenter', function () { mt.classList.add('hl-c'); th.classList.add('hl'); cells.forEach(function (x) { x.classList.add('hl'); }); });
      th.addEventListener('pointerleave', function () { mt.classList.remove('hl-c'); th.classList.remove('hl'); cells.forEach(function (x) { x.classList.remove('hl'); }); });
    });
    $('#map-bars').innerHTML = N.map(function (n) { return [n.s, n.w.filter(function (w) { return w === 2; }).length]; })
      .sort(function (a, b) { return b[1] - a[1]; })
      .map(function (x) { return '<li>' + x[0] + '<b><i style="--v:' + (x[1] / 9).toFixed(3) + '"></i></b><span>' + x[1] + '</span></li>'; }).join('');
  })();

  /* ================= проявление разделов ================= */
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (x) {
      if (!x.isIntersecting) return;
      x.target.classList.add('in'); io.unobserve(x.target);
      var n = $('[data-count]', x.target);
      if (n && !reduce) { var to = +n.dataset.count, t0 = performance.now(); (function f(now) { var k = Math.min(1, (now - t0) / 1300); n.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0); }
    });
  }, { threshold: .15 });
  $$('.reveal, .steps').forEach(function (e) { io.observe(e); });

  new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; if (onScreen) pult.classList.add('in'); patrolRun(); }, { threshold: .12 }).observe(pult);
  window.addEventListener('resize', layout);
  document.addEventListener('visibilitychange', function () { if (document.hidden && playing) setPlaying(false); patrolRun(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout(); setTimeout(layout, 800);

  $('#lead').addEventListener('submit', function (e) {
    e.preventDefault();
    $('#lead-note').textContent = 'Это прототип: заявка никуда не отправляется. Подключим Телеграм или почту, когда будете готовы.';
  });

  route();
  // отладка: ?m=finansy&t=12&k=ok
  if (qs.has('m')) { kind = qs.get('k') === 'ok' ? 'ok' : 'bad'; open(qs.get('m')); if (qs.has('t')) { userScrolled = true; seek(parseFloat(qs.get('t')), false); } }
})();
