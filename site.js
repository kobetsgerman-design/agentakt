/* АгентАкт — сценарии сайта: первый экран, пульт, лаборатория модуля, «Как устроен агент» */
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
  var MARK = '<svg aria-hidden="true"><use href="#mark"/></svg>';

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
    var link = 110, mark = $('.hero__mark'), seedW = 0, seedH = 0, prev = 0;
    function spawn(s, fresh) {
      var side = Math.floor(Math.random() * 4);
      s.x0 = side === 0 ? -20 : side === 1 ? W + 20 : Math.random() * W;
      s.y0 = side === 2 ? -20 : side === 3 ? H + 20 : Math.random() * H;
      s.u = fresh ? Math.random() : 0; s.v = .0028 + Math.random() * .0035; s.b = (Math.random() - .5) * .5;
    }
    function resize() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      center();
      /* на телефоне resize приходит, когда прячется адресная строка: частицы оставляем на местах */
      if (W === seedW && Math.abs(H - seedH) < 160) return;
      seedW = W; seedH = H;
      var low = root.classList.contains('lowfx');
      var n = Math.round(Math.min(80, W * H / 15000) * (low ? .5 : 1)); link = W < 600 ? 80 : 115;
      pts = []; for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, r: Math.random() * 1.3 + .5 });
      streams = []; var sn = (W < 600 ? 14 : 28) * (low ? .5 : 1); for (var j = 0; j < sn; j++) { var s = {}; spawn(s, true); streams.push(s); }
    }
    function center() { var r = cv.getBoundingClientRect(), m = mark.getBoundingClientRect(); cx = m.left + m.width / 2 - r.left; cy = m.top + m.height / 2 - r.top; }
    function pos(s, u) { var e = u * u, dx = cx - s.x0, dy = cy - s.y0, k = Math.sin(Math.PI * e) * s.b; return [s.x0 + dx * e - dy * k, s.y0 + dy * e + dx * k]; }
    function draw(now) {
      if (!running) return;
      var dt = prev ? Math.min(3, (now - prev) / 16.67) : 1; prev = now;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14000) { var f = (1 - d2 / 14000) * .05; p.vx += dx / Math.sqrt(d2 + 1) * f; p.vy += dy / Math.sqrt(d2 + 1) * f; }
        var damp = Math.pow(.99, dt); p.vx *= damp; p.vy *= damp; p.x += p.vx * dt; p.y += p.vy * dt;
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
          var s = streams[k]; s.u += s.v * dt;
          if (s.u >= 1) { spawn(s); continue; }
          var a = pos(s, Math.max(0, s.u - .05)), b = pos(s, s.u), near = s.u > .82;
          ctx.strokeStyle = near ? 'rgba(232,176,74,' + (1 - s.u) * 4 + ')' : 'rgba(143,179,196,' + (.15 + s.u * .7).toFixed(3) + ')';
          ctx.lineWidth = 1.2 + s.u * 1.6; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    }
    function start() { if (!running && visible && !document.hidden) { running = true; prev = 0; requestAnimationFrame(draw); } }
    function stop() { running = false; }
    resize(); window.addEventListener('resize', resize); setTimeout(center, 1700);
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
    var chat = $('#ph-chat'), moved = null;
    if (chat && els.some(function (o) { return o.e.parentNode === chat && o.e.classList.contains('on') !== (t >= (o.s || 0) && t < o.end); })) {
      moved = [].map.call(chat.children, function (c) { return [c, c.offsetParent ? c.getBoundingClientRect().top : null]; });
    }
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
    if (moved) {
      if (playing && !reduce) moved.forEach(function (p) {
        if (p[1] === null || !p[0].offsetParent) return;
        var d = p[1] - p[0].getBoundingClientRect().top;
        if (Math.abs(d) > 2) p[0].animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' });
      });
      chat.scrollTo({ top: chat.scrollHeight, behavior: playing && !reduce ? 'smooth' : 'auto' });
    }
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
  function restart() { userScrolled = false; build(); body.scrollTop = 0; if (!reduce) body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }); t = 0; stageNow = -1; if (reduce) seek(END, false); else seek(0, true); }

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
    } else if (!reduce) {
      closing = true; setPlaying(false);
      dlg.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(4%)' }], { duration: 280, easing: 'ease-in', fill: 'forwards' }).onfinish = function () { var a = this; closing = false; dlg.close(); a.cancel(); closed(); };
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
    var svg = $('#how-svg'), viz = $('#how-viz');
    var SRC = ['Касса', 'Банк', 'Учёт', 'Склад', 'Камеры', 'Звонки', 'Фотоотчёты', 'Датчики', 'Отзывы'];
    /* пример: чеки против банка, расходится третья смена */
    var ROWS = [['смена 1', '48 300', '48 300'], ['смена 2', '36 900', '36 900'], ['смена 3', '51 700', '47 500'], ['смена 4', '29 400', '29 400']];
    /* две раскладки: на телефоне схема своя, а не уменьшенная копия */
    var WIDE = { w: 600, h: 460, cx: 300, cy: 230, rx: 238, ry: 182, up: -168, f: 13, cw: 7.6, x1: 50, x2: 370, cell: 180, y0: 134, step: 68, ch: 54 };
    var TALL = { w: 360, h: 420, cx: 180, cy: 210, rx: 122, ry: 176, up: -168, f: 14, cw: 8.2, x1: 4, x2: 206, cell: 150, y0: 124, step: 64, ch: 54 };
    function scene() {
      var g = innerWidth < 900 ? TALL : WIDE, s = '', mid = (g.x1 + g.cell + g.x2) / 2, right = g.x2 + g.cell;
      SRC.forEach(function (n, i) {
        var a = (-90 + i * 40) * Math.PI / 180, x = g.cx + Math.cos(a) * g.rx, y = g.cy + Math.sin(a) * g.ry, w = n.length * g.cw + 26;
        var dx = g.cx - x, dy = g.cy - y, d = Math.sqrt(dx * dx + dy * dy), ex = g.cx - dx / d * 74, ey = g.cy - dy / d * 74;
        s += '<path class="hv-ln" style="animation-delay:' + (-i * .13) + 's" d="M' + x + ' ' + y + 'Q' + ((x + ex) / 2 + dy * .12) + ' ' + ((y + ey) / 2 - dx * .12) + ' ' + ex + ' ' + ey + '"/>';
        /* --fx/--fy: куда источник улетает, когда агент начинает сверку */
        s += '<g class="hv-src" style="--fx:' + (dx * .72).toFixed(0) + 'px;--fy:' + (dy * .72 + g.up * .6).toFixed(0) + 'px;--i:' + i + '"><rect x="' + (x - w / 2) + '" y="' + (y - 16) + '" width="' + w + '" height="32" rx="16"/><text style="font-size:' + g.f + 'px" x="' + x + '" y="' + (y + 5) + '" text-anchor="middle">' + n + '</text></g>';
      });
      var rows = '<g class="hv-rows"><text class="h" x="' + (g.x1 + g.cell / 2) + '" y="' + (g.y0 - 12) + '" text-anchor="middle">По чекам</text><text class="h" x="' + (g.x2 + g.cell / 2) + '" y="' + (g.y0 - 12) + '" text-anchor="middle">В банке</text>';
      ROWS.forEach(function (r, k) {
        var y = g.y0 + k * g.step, my = y + g.ch / 2, bad = r[1] !== r[2];
        function cell(x, cap, v, c) { return '<rect class="cell" x="' + x + '" y="' + y + '" width="' + g.cell + '" height="' + g.ch + '" rx="12"/><text class="c" x="' + (x + 16) + '" y="' + (y + 21) + '">' + cap + '</text><text class="v ' + c + '" x="' + (x + 16) + '" y="' + (y + 42) + '">' + v + ' ₽</text>'; }
        rows += '<g class="row' + (bad ? ' bad' : '') + '" style="--k:' + k + '">' + cell(g.x1, r[0], r[1], '') + cell(g.x2, 'поступило', r[2], 'r') +
          '<path class="st" pathLength="1" d="M' + (g.x1 + g.cell) + ' ' + my + 'H' + g.x2 + '"/><g class="nd"><circle cx="' + mid + '" cy="' + my + '" r="14"/>' +
          (bad ? '<path d="M' + (mid - 4.5) + ' ' + (my - 4.5) + 'l9 9m0 -9l-9 9"/>' : '<path d="M' + (mid - 5.5) + ' ' + (my + .5) + 'l4 4 7-8"/>') + '</g></g>';
      });
      var end = g.y0 + 3 * g.step + g.ch;
      rows += '<path class="beam" style="--to:' + (end - g.y0) + 'px" d="M' + g.x1 + ' ' + g.y0 + 'H' + right + '"/>';
      rows += '<text class="sum" x="' + g.cx + '" y="' + (end + 26) + '" text-anchor="middle">смена 3: не хватает 4 200 ₽ · пример</text></g>';
      var c = g.cx + ' ' + g.cy;
      var markG = '<g class="hv-mark"><circle cx="' + g.cx + '" cy="' + g.cy + '" r="110" fill="url(#glow)"/><g transform="translate(' + c + ') scale(.3) translate(-540 -465)"><circle class="sr2" cx="540" cy="465" r="262" fill="none" stroke="#E8B04A" stroke-width="10" stroke-dasharray="90 60"/><use href="#mark" x="328" y="253" width="424" height="424"/></g></g>';
      svg.setAttribute('viewBox', '0 0 ' + g.w + ' ' + g.h);
      svg.style.setProperty('--org', g.cx + 'px ' + g.cy + 'px');
      svg.style.setProperty('--up', g.up + 'px');
      viz.style.aspectRatio = g.w + ' / ' + g.h;
      svg.innerHTML = s + rows + markG;
    }
    scene();
    window.matchMedia('(min-width: 900px)').addEventListener('change', scene);
    var steps = $$('#how-steps li'), desc = $('#how-desc'), phase = -1;
    function setPhase(ph) {
      if (ph === phase) return; phase = ph; how.dataset.phase = ph;
      steps.forEach(function (li, k) { li.classList.toggle('on', reduce ? true : k === ph); });
      desc.textContent = $('span', steps[ph]).textContent;
      if (!reduce) desc.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' });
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


  /* ================= v4: заголовки, линия агента, свет, вопросы ================= */
  if (!reduce) $$('.sec h2, .pult h2, .how h2').forEach(function (h) {
    var words = h.textContent.trim().split(/ +/);
    h.textContent = '';
    words.forEach(function (w, i) {
      var sp = document.createElement('span'); sp.className = 'hw'; sp.style.setProperty('--i', i); sp.textContent = w;
      h.appendChild(sp); if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
    });
    h.classList.add('split-h');
    new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { h.classList.add('in'); ob.disconnect(); } }, { threshold: .3 }).observe(h);
  });
  $$('.promo').forEach(function (e) { io.observe(e); });

  (function () {
    var main = $('#top'), spine = $('#spine');
    if (!spine) return;
    var fill = $('.spine__fill', spine), dot = $('.spine__dot', spine);
    var secs = ['#pult', '#how', '#when', '#quiz', '#principles', '#start', '#faq', '#request'].map(function (q) { return $(q); });
    var nodes = secs.map(function () { var n = document.createElement('i'); n.className = 'spine__node'; spine.appendChild(n); return n; });
    var top = 0, h = 1, marks = [], tick = false, cur = null;
    function pageY(el) { return el.getBoundingClientRect().top + scrollY; }
    function measure() {
      var base = pageY(main);
      top = pageY(secs[0]) - base;
      h = Math.max(1, main.offsetHeight - top - 60);
      spine.style.top = top + 'px'; spine.style.height = h + 'px';
      marks = secs.map(function (s, i) { var y = pageY(s) - base - top + (i ? 100 : 40); nodes[i].style.top = y + 'px'; return y; });
      update();
    }
    function update() {
      tick = false;
      var b = $('#start').getBoundingClientRect();
      $('.top').classList.toggle('solid', b.top < 90 && b.bottom > 0);
      var goal = clamp(scrollY + innerHeight * .55 - pageY(spine), 0, h);
      cur = cur === null || reduce || Math.abs(goal - cur) < .5 ? goal : cur + (goal - cur) * .12;
      var y = cur;
      fill.style.transform = 'scaleY(' + (y / h).toFixed(4) + ')';
      dot.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
      dot.style.opacity = y > 0 ? 1 : 0;
      marks.forEach(function (m, i) { var on = y >= m; nodes[i].classList.toggle('on', on); secs[i].classList.toggle('lit', on); });
      if (cur !== goal) req();
    }
    function req() { if (!tick) { tick = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', measure);
    if (window.ResizeObserver) new ResizeObserver(measure).observe(main);
    measure();
  })();

  if (window.matchMedia('(hover: hover)').matches) $$('.pr, .proof, .map__bars, .promo__chat').forEach(function (c) {
    c.classList.add('glowy');
    c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });

  if (!reduce) $$('.faq details').forEach(function (d) {
    var sum = $('summary', d), anim = null, closingNow = false;
    sum.addEventListener('click', function (e) {
      e.preventDefault();
      if (anim) anim.cancel();
      var from = d.offsetHeight, closing = d.open && !closingNow;
      closingNow = closing;
      if (!closing) d.open = true;
      var to = closing ? sum.offsetHeight + 1 : d.scrollHeight + 1;
      anim = d.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
      anim.onfinish = function () { if (closing) d.open = false; closingNow = false; anim = null; };
    });
  });


  /* ================= v5: крючки ================= */
  /* переход к заявке с подсказкой в поле «Задача» */
  var autoNote = '';
  function toRequest(note) {
    var ta = $('#lead textarea');
    if (note && (!ta.value || ta.value === autoNote)) { ta.value = note; autoNote = note; }
    window.AA_scrollTo ? window.AA_scrollTo($('#request')) : $('#request').scrollIntoView({ block: 'start' });
  }
  $$('[data-req]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); toRequest(a.dataset.req); }); });


  (function () {
    var t = $('#toast');
    $('button', t).addEventListener('click', function () { t.hidden = true; });
  })();

  (function () {
    var Q = [
      ['Сверяем кассу с банком и учётом', 'finansy'], ['Считаем остатки и заказываем товар', 'sklad'],
      ['Включаем и выключаем свет и климат', 'klimat'], ['Проверяем фотоотчёты по чек-листу', 'foto'],
      ['Смотрим камеры: очереди и порядок', 'video'], ['Слушаем звонки сотрудников', 'rech'],
      ['Следим за ценами и отзывами конкурентов', 'marketing'], ['Пишем посты и возвращаем клиентов', 'smm'],
      ['Напоминаем сотрудникам про задачи', 'zadachi'], ['Собираем отчёт по всем точкам', 'kpi']
    ];
    var list = $('#quiz-list'), on = {};
    function byId(id) { return M.filter(function (m) { return m.id === id; })[0]; }
    function draw() {
      var picked = Q.filter(function (q) { return on[q[1]]; });
      var mods = picked.map(function (q) { return byId(q[1]); });
      var n = mods.length;
      $('#quiz-num').textContent = n;
      $('#quiz-word').textContent = n % 10 === 1 && n !== 11 ? 'модуль' : (n % 10 >= 2 && n % 10 <= 4 ? 'модуля' : 'модулей');
      var box = $('#quiz-mods');
      $$('a', box).forEach(function (el) { if (!on[el.dataset.id]) box.removeChild(el); });
      mods.forEach(function (m) {
        if ($('[data-id="' + m.id + '"]', box)) return;
        var el = document.createElement('a'); el.href = '#modul/' + m.id; el.dataset.id = m.id; el.textContent = m.name; box.appendChild(el);
      });
      if (!reduce) $('#quiz-num').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.16,1,.3,1)' });
      $('#quiz-hint').hidden = n > 0;
      $('#quiz-go').hidden = !n;
      $('#quiz-res').classList.toggle('on', n > 0);
    }
    var btns = {};
    var nbox = $('#quiz-niches'), nActive = null;
    N.forEach(function (n) {
      var c = document.createElement('button'); c.type = 'button'; c.textContent = n.s; c.setAttribute('aria-pressed', 'false');
      c.addEventListener('click', function () {
        var same = nActive === c;
        $$('button', nbox).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        nActive = same ? null : c;
        Q.forEach(function (q) {
          var k = COLS.indexOf(q[1]);
          on[q[1]] = !same && k >= 0 && n.w[k] === 2;
          btns[q[1]].setAttribute('aria-pressed', String(!!on[q[1]]));
        });
        if (!same) c.setAttribute('aria-pressed', 'true');
        draw();
      });
      nbox.appendChild(c);
    });
    Q.forEach(function (q) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<i aria-hidden="true"></i><span>' + q[0] + '</span>';
      btns[q[1]] = b;
      b.addEventListener('click', function () { on[q[1]] = !on[q[1]]; b.setAttribute('aria-pressed', String(!!on[q[1]])); draw(); });
      list.appendChild(b);
    });
    $('#quiz-go').addEventListener('click', function (e) {
      e.preventDefault();
      toRequest((nActive ? 'Ниша: ' + nActive.textContent + '. ' : '') + 'Делаем вручную: ' + Q.filter(function (q) { return on[q[1]]; }).map(function (q) { return q[0].toLowerCase(); }).join('; '));
    });
  })();



  /* ================= v9: график «когда вы об этом узнаёте» ================= */
  (function () {
    var sec = $('#when'); if (!sec) return;
    var E = [[2, 'finansy', 'В банк пришло меньше, чем по чекам'], [8, 'klimat', 'Климат работает после закрытия'], [12, 'video', 'Очередь вышла за норму'], [17, 'zadachi', 'Заявка на ремонт просрочена'], [23, 'sklad', 'Позиция давно не продаётся']];
    var plot = $('#when-plot'), range = $('#when-day'), period = 30, day = 1, raf = 0, played = false;
    function x(d) { return (d - 1) / 29 * 100; }
    /* проверка раз в period дней, последняя — в конце месяца */
    function found(d) { return Math.min(30, Math.ceil(d / period) * period); }
    function word(n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'день' : (a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'дня' : 'дней'); }
    var rows = E.map(function (e) {
      var row = document.createElement('div'); row.className = 'when__row';
      var m = M.filter(function (k) { return k.id === e[1]; })[0];
      row.innerHTML = '<a class="when__name" href="#modul/' + e[1] + '"><small>день ' + e[0] + ' · ' + m.name + '</small>' + e[2] + '</a><span class="when__val"></span><div class="when__track"><i></i><u></u><b></b><s class="cur"></s></div>';
      plot.appendChild(row);
      var tr = $('.when__track', row), r = { d: e[0], tr: tr, bar: $('i', tr), end: $('u', tr), dot: $('b', tr), cur: $('.cur', tr), val: $('.when__val', row) };
      r.bar.style.left = r.dot.style.left = x(r.d) + '%';
      return r;
    });
    function checks() {
      rows.forEach(function (r) {
        $$('s:not(.cur)', r.tr).forEach(function (s) { r.tr.removeChild(s); });
        for (var p = period; p <= 30; p += period) { var s = document.createElement('s'); s.style.left = x(p) + '%'; r.tr.insertBefore(s, r.bar); }
      });
    }
    function draw() {
      var sum = 0;
      rows.forEach(function (r) {
        var f = found(r.d), lag = Math.max(0, Math.min(day, f) - r.d), n = Math.round(lag);
        sum += n;
        r.bar.style.width = (lag / 29 * 100) + '%';
        r.end.style.left = x(f) + '%';
        r.end.classList.toggle('on', day >= f);
        r.dot.classList.toggle('on', day >= r.d);
        r.cur.style.left = x(day) + '%';
        r.val.textContent = day >= r.d ? n + ' дн.' : '—';
      });
      $('#when-lag').textContent = sum;
      $('#when-word').textContent = word(sum);
      $('#when-daynum').textContent = Math.round(day);
      range.value = day;
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; sec.classList.remove('playing'); }
    function play() {
      stop(); played = true;
      if (reduce) { day = 30; draw(); return; }
      var t0 = null;
      sec.classList.add('playing');
      raf = requestAnimationFrame(function f(now) {
        if (t0 === null) t0 = now;
        var k = Math.min(1, (now - t0) / 5500);
        day = 1 + 29 * k; draw();
        if (k < 1) raf = requestAnimationFrame(f); else stop();
      });
    }
    $$('#when-freq button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#when-freq button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        period = +b.dataset.p; checks();
        if (!raf) { day = 30; draw(); }
      });
    });
    range.addEventListener('input', function () { stop(); played = true; sec.classList.add('drag'); day = +range.value; draw(); });
    range.addEventListener('change', function () { sec.classList.remove('drag'); });
    rows.forEach(function (r) {
      function at(e) { var b = r.tr.getBoundingClientRect(); day = clamp(1 + (e.clientX - b.left) / b.width * 29, 1, 30); draw(); }
      r.tr.addEventListener('pointerdown', function (e) { stop(); played = true; sec.classList.add('drag'); r.tr.setPointerCapture(e.pointerId); at(e); });
      r.tr.addEventListener('pointermove', function (e) { if (r.tr.hasPointerCapture(e.pointerId)) at(e); });
      ['pointerup', 'pointercancel'].forEach(function (n) { r.tr.addEventListener(n, function () { sec.classList.remove('drag'); }); });
    });
    $('#when-replay').addEventListener('click', play);
    $('#when-go').addEventListener('click', function (e) {
      e.preventDefault();
      var f = $('#when-freq [aria-pressed="true"]').textContent.toLowerCase();
      toRequest('Хочу узнавать об отклонениях в тот же день. Сейчас проверяем ' + f + '.');
    });
    checks(); draw();
    new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { ob.disconnect(); if (!played) play(); } }, { threshold: .25 }).observe(plot);
  })();

  /* точки под каруселью принципов на телефоне */
  (function () {
    var box = $('#principles .cards'), dots = $('#cards-dots'); if (!box || !dots) return;
    var cards = $$('.pr', box);
    var d = cards.map(function () { var i = document.createElement('i'); dots.appendChild(i); return i; });
    function mark() {
      var left = box.scrollLeft, end = left >= box.scrollWidth - box.clientWidth - 4;
      var k = end ? cards.length - 1 : Math.round(left / (cards[0].offsetWidth + 12));
      d.forEach(function (i, n) { i.classList.toggle('on', n === k); });
    }
    box.addEventListener('scroll', mark, { passive: true });
    if (window.matchMedia('(max-width: 699px)').matches) new IntersectionObserver(function (en, ob) {
      if (en[0].isIntersecting) { cards.forEach(function (c) { c.classList.add('in'); }); ob.disconnect(); }
    }, { threshold: .15 }).observe(box);
    mark();
  })();


  /* ================= v13: сутки к «до 35%» ================= */
  (function () {
    var box = $('#day'); if (!box) return;
    var svg = $('#day-svg'), txt = $('#day-txt'), s = '', turn = 0, touched = false, mode = 'all';
    function pt(r, deg) { var a = (deg - 90) * Math.PI / 180; return (150 + Math.cos(a) * r).toFixed(1) + ' ' + (150 + Math.sin(a) * r).toFixed(1); }
    for (var i = 0; i < 24; i++) s += '<path class="hr' + (i < 10 || i > 22 ? ' night' : '') + '" style="--h:' + i + '" d="M' + pt(124, i * 15 + 1.5) + 'A124 124 0 0 1 ' + pt(124, i * 15 + 13.5) + '"/>';
    [0, 6, 12, 18].forEach(function (n) { var p = pt(95, n * 15).split(' '); s += '<text x="' + p[0] + '" y="' + (+p[1] + 4) + '" text-anchor="middle">' + pad(n) + '</text>'; });
    s += '<g class="hand"><path d="M150 40V12"/><circle cx="150" cy="12" r="4.5"/></g>';
    svg.innerHTML = s;
    var hand = $('.hand', svg);
    function set(m) {
      if (m === mode) return; mode = m;
      turn += 360; hand.style.transform = 'rotate(' + turn + 'deg)';
      box.classList.toggle('plan', m === 'plan');
      txt.textContent = m === 'plan' ? 'по графику' : 'круглые сутки';
      if (!reduce) txt.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' });
      $$('button', box).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.d === m)); });
    }
    $$('button', box).forEach(function (b) { b.addEventListener('click', function () { touched = true; set(b.dataset.d); }); });
    new IntersectionObserver(function (en, ob) {
      if (!en[0].isIntersecting) return; ob.disconnect();
      setTimeout(function () { if (!touched) set('plan'); }, reduce ? 0 : 1300);
    }, { threshold: .6 }).observe($('.day__dial', box));
  })();


  /* ================= v7: плавность прокрутки и экономия ================= */
  /* 1. Всё, что вне экрана, не анимируется: телефон не тратит силы на невидимое */
  (function () {
    var list = $$('#hero, #pult, #how, #when, #quiz, #principles, #start, #faq, #request, .nudge');
    list.forEach(function (e) { e.classList.add('off'); });
    var ob = new IntersectionObserver(function (en) {
      en.forEach(function (x) { x.target.classList.toggle('off', !x.isIntersecting); });
    }, { rootMargin: '120px 0px' });
    list.forEach(function (e) { ob.observe(e); });
  })();

  /* 2. Первый экран мягко уходит при прокрутке */
  (function () {
    var inn = $('.hero__in'), hero = $('#hero'), cue = $('.cue'), toast = $('#toast'), tk = false;
    if (reduce || !inn) return;
    function f() {
      tk = false;
      var y = scrollY, h = hero.offsetHeight;
      if (y > h) return;
      var k = y / h;
      inn.style.opacity = (1 - k * 1.15).toFixed(3);
      if (cue) cue.style.opacity = Math.max(0, 1 - k * 4).toFixed(3);
      if (toast) toast.style.opacity = Math.max(0, 1 - k * 1.6).toFixed(3);
    }
    window.addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(f); } }, { passive: true });
  })();

  /* 3. Плавная прокрутка колесом мыши на компьютере (на телефоне — родная) */
  (function () {
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var cur = scrollY, target = scrollY, running = false, ease = .1, raf = 0, prev = 0, lastWheel = -1e4, touchpad = false;
    function max() { return document.documentElement.scrollHeight - innerHeight; }
    function loop(now) {
      var dt = prev ? Math.min(3, (now - prev) / 16.67) : 1; prev = now;
      cur += (target - cur) * (1 - Math.pow(1 - ease, dt));
      if (Math.abs(target - cur) < .5) { cur = target; running = false; }
      window.scrollTo(0, cur);
      if (running) raf = requestAnimationFrame(loop);
    }
    function halt() { cancelAnimationFrame(raf); running = false; }
    function go(y, k) {
      target = clamp(y, 0, max()); ease = k || .1;
      if (!running) { cur = scrollY; prev = 0; running = true; raf = requestAnimationFrame(loop); }
    }
    function scrollable(el, dy) {
      if (!(el instanceof Element)) return false;
      for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
        var cs = getComputedStyle(el);
        if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) {
          if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
        }
      }
      return false;
    }
    var header = function () { return ($('.top') || {}).offsetHeight || 0; };
    window.AA_scrollTo = function (el) {
      var y = el.getBoundingClientRect().top + scrollY - (el.id === 'pult' || el.id === 'how' ? 0 : header() - 4);
      if (reduce) window.scrollTo(0, y); else if (fine) go(y, .075); else window.scrollTo({ top: y, behavior: 'smooth' });
    };
    if (reduce) return;
    root.style.scrollBehavior = 'auto';
    /* ссылки-якоря внутри страницы */
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      var h = a.getAttribute('href');
      if (h.length < 2 || h.indexOf('#modul/') === 0) return;
      var el = document.getElementById(h.slice(1)); if (!el) return;
      e.preventDefault();
      window.AA_scrollTo(el);
    });
    if (!fine) return;
    window.addEventListener('wheel', function (e) {
      if (e.defaultPrevented || e.ctrlKey || root.classList.contains('locked')) return;
      var dy = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
      /* тачпад шлёт мелкие шаги и сам плавный: решаем по первому событию жеста */
      if (e.timeStamp - lastWheel > 200) touchpad = e.deltaMode === 0 && Math.abs(dy) < 50;
      lastWheel = e.timeStamp;
      if (touchpad) { if (running) halt(); return; }
      if (Math.abs(e.deltaX) > Math.abs(dy)) return;
      if (scrollable(e.target, dy)) return;
      e.preventDefault();
      if (!running) { cur = target = scrollY; }
      go(target + dy, .1);
    }, { passive: false });
    /* клавиши, полоса прокрутки и прочее — подхватываем позицию */
    window.addEventListener('scroll', function () { if (!running) { cur = target = scrollY; } }, { passive: true });
  })();

  route();
  // отладка: ?m=finansy&t=12&k=ok
  if (qs.has('m')) { kind = qs.get('k') === 'ok' ? 'ok' : 'bad'; open(qs.get('m')); if (qs.has('t')) { userScrolled = true; seek(parseFloat(qs.get('t')), false); } }
})();
