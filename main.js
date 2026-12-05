(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['#b3202a', '#e2b04a', '#f7dc8c', '#ffffff', '#3f7fc4', '#1f5a36', '#e0464f'];

  var scene = document.getElementById('scene');
  var card = document.getElementById('card');
  var hint = document.getElementById('hint');
  var wrap = document.getElementById('letterWrap');
  var letter = document.getElementById('letter');
  var body = document.getElementById('letterBody');
  var closeBtn = document.getElementById('close');
  var insideRight = card.querySelector('.inside-right');

  /* ---------------- snow ---------------- */
  var snow = document.getElementById('snow');
  var sctx = snow.getContext('2d');
  var flakes = [];
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  function sizeCanvas(c) {
    c.width = window.innerWidth * dpr;
    c.height = window.innerHeight * dpr;
  }

  function makeFlake(top) {
    return {
      x: Math.random() * window.innerWidth,
      y: top ? -10 : Math.random() * window.innerHeight,
      r: Math.random() * 2.6 + 0.8,
      vy: Math.random() * 0.6 + 0.35,
      drift: Math.random() * Math.PI * 2,
      o: Math.random() * 0.5 + 0.45
    };
  }

  function initSnow() {
    sizeCanvas(snow);
    var count = Math.round(Math.min(160, window.innerWidth * window.innerHeight / 9000));
    flakes = [];
    for (var i = 0; i < count; i++) flakes.push(makeFlake(false));
  }

  function drawSnow() {
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.drift += 0.01;
      f.y += f.vy;
      f.x += Math.sin(f.drift) * 0.4;
      if (f.y > window.innerHeight + 10) flakes[i] = makeFlake(true);
      sctx.beginPath();
      sctx.fillStyle = 'rgba(255,255,255,' + f.o + ')';
      sctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      sctx.fill();
    }
    if (!reduceMotion) requestAnimationFrame(drawSnow);
  }

  /* ---------------- confetti ---------------- */
  var conf = document.getElementById('confetti');
  var cctx = conf.getContext('2d');
  var pieces = [];
  var confRunning = false;

  function burst(x, y, count, spread, angle, power) {
    for (var i = 0; i < count; i++) {
      var a = angle + (Math.random() - 0.5) * spread;
      var v = power * (0.55 + Math.random() * 0.6);
      pieces.push({
        x: x, y: y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        w: Math.random() * 8 + 6,
        h: Math.random() * 5 + 4,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        tilt: Math.random() * Math.PI,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        star: Math.random() < 0.18,
        life: 0,
        ttl: 220 + Math.random() * 120
      });
    }
    if (!confRunning) {
      confRunning = true;
      requestAnimationFrame(drawConfetti);
    }
  }

  function drawStar(ctx, r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rr = i % 2 ? r * 0.45 : r;
      var a = (Math.PI / 5) * i - Math.PI / 2;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawConfetti() {
    sizeIfNeeded(conf);
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (var i = pieces.length - 1; i >= 0; i--) {
      var p = pieces[i];
      p.life++;
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + 0.22;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.tilt += 0.1;
      var fade = Math.max(0, Math.min(1, (p.ttl - p.life) / 40));
      if (fade <= 0 || p.y > window.innerHeight + 40) { pieces.splice(i, 1); continue; }
      cctx.save();
      cctx.globalAlpha = fade;
      cctx.translate(p.x, p.y);
      cctx.rotate(p.rot);
      cctx.fillStyle = p.color;
      if (p.star) {
        drawStar(cctx, p.w * 0.8);
      } else {
        cctx.scale(1, Math.cos(p.tilt));
        cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      cctx.restore();
    }
    if (pieces.length) requestAnimationFrame(drawConfetti);
    else { confRunning = false; cctx.clearRect(0, 0, conf.width, conf.height); }
  }

  function sizeIfNeeded(c) {
    if (c.width !== window.innerWidth * dpr || c.height !== window.innerHeight * dpr) sizeCanvas(c);
  }

  function celebrate() {
    var r = scene.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    var W = window.innerWidth, H = window.innerHeight;
    burst(cx, cy, 140, Math.PI * 2, 0, 14);
    setTimeout(function () {
      burst(0, H * 0.8, 80, 0.7, -Math.PI / 3, 22);
      burst(W, H * 0.8, 80, 0.7, -Math.PI * 2 / 3, 22);
    }, 350);
  }

  /* ---------------- letter text ---------------- */
  var chars = [];

  function buildLetter() {
    var text = document.getElementById('letterText').innerHTML.trim();
    var paragraphs = text.split(/\n\s*\n/);
    body.innerHTML = '';
    chars = [];
    paragraphs.forEach(function (para, pi) {
      var p = document.createElement('p');
      if (pi === paragraphs.length - 1) p.className = 'sign';
      para.split('\n').forEach(function (line, li) {
        if (li > 0) p.appendChild(document.createElement('br'));
        line.split(/(\s+)/).forEach(function (token) {
          if (!token) return;
          if (/^\s+$/.test(token)) { p.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span');
          w.className = 'w';
          // iterate by code point so the emoji stays whole
          Array.from(token).forEach(function (ch) {
            var c = document.createElement('span');
            c.className = 'c';
            c.textContent = ch;
            w.appendChild(c);
            chars.push(c);
          });
          p.appendChild(w);
        });
      });
      body.appendChild(p);
    });
  }

  var writeTimer = null;

  function writeLetter() {
    var i = 0;
    var perTick = reduceMotion ? chars.length : 2;
    function step() {
      for (var k = 0; k < perTick && i < chars.length; k++, i++) {
        chars[i].classList.add('on');
        // a small pause after punctuation feels like handwriting
        if (/[.!?,:]/.test(chars[i].textContent)) { i++; break; }
      }
      var last = chars[Math.min(i, chars.length) - 1];
      if (last) keepInView(last);
      if (i < chars.length) writeTimer = setTimeout(step, /[.!?]/.test(last && last.textContent) ? 260 : 38);
      else finishWriting();
    }
    step();
  }

  function keepInView(el) {
    var lr = letter.getBoundingClientRect();
    var er = el.getBoundingClientRect();
    if (er.bottom > lr.bottom - 30) letter.scrollTop += er.bottom - lr.bottom + 60;
  }

  function finishWriting() {
    clearTimeout(writeTimer);
    writeTimer = null;
    chars.forEach(function (c) { c.classList.add('on'); });
    wrap.classList.add('done');
  }

  /* ---------------- open / close ---------------- */
  var state = 'closed'; // closed | opening | letter | closing

  function fitOpenSpread() {
    var r = card.getBoundingClientRect();
    var w = card.offsetWidth, h = card.offsetHeight;
    var s = Math.min(1, (window.innerWidth * 0.94) / (w * 2), (window.innerHeight * 0.86) / h);
    document.documentElement.style.setProperty('--open-scale', s.toFixed(3));
    return r;
  }

  function openCard() {
    if (state !== 'closed') return;
    state = 'opening';
    hint.classList.add('hidden');
    fitOpenSpread();
    celebrate();
    card.classList.add('open');
    // cover takes 1.4s to open, then ~3s to read the left page before the letter comes out
    setTimeout(showLetter, reduceMotion ? 2500 : 4500);
  }

  function showLetter() {
    buildLetter();
    letter.scrollTop = 0;
    wrap.classList.add('show');
    wrap.setAttribute('aria-hidden', 'false');

    // FLIP: start the letter exactly over the little letter inside the card, then grow it
    var from = insideRight.querySelector('.mini-letter').getBoundingClientRect();
    var to = letter.getBoundingClientRect();
    var sx = from.width / to.width;
    var sy = from.height / to.height;
    letter.classList.add('animating');
    letter.style.transition = 'none';
    letter.style.transform =
      'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px) scale(' + sx + ',' + sy + ') rotate(-3deg)';
    letter.style.opacity = '0.6';
    letter.getBoundingClientRect(); // commit start state
    letter.style.transition = 'transform .9s cubic-bezier(.2,.8,.2,1), opacity .4s';
    letter.style.transform = 'none';
    letter.style.opacity = '1';

    setTimeout(function () {
      letter.classList.remove('animating');
      state = 'letter';
      writeLetter();
    }, reduceMotion ? 50 : 950);
  }

  function closeAll() {
    if (state !== 'letter') return;
    state = 'closing';
    finishWriting();
    wrap.classList.remove('show', 'done');
    wrap.setAttribute('aria-hidden', 'true');
    letter.style.transition = 'transform .5s ease-in, opacity .5s';
    letter.style.transform = 'scale(.6) translateY(20vh)';
    letter.style.opacity = '0';
    setTimeout(function () {
      card.classList.remove('open');
      setTimeout(function () {
        hint.classList.remove('hidden');
        state = 'closed';
      }, 1400);
    }, 400);
  }

  scene.addEventListener('click', openCard);
  scene.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCard(); }
  });
  closeBtn.addEventListener('click', function (e) { e.stopPropagation(); closeAll(); });
  // tap on the letter while it is being written shows the whole text at once
  letter.addEventListener('click', function () { if (writeTimer) finishWriting(); });
  // a little extra confetti for tapping the background around the letter
  wrap.addEventListener('click', function (e) {
    if (e.target === wrap && state === 'letter') burst(e.clientX, e.clientY, 60, Math.PI * 2, 0, 10);
  });

  window.addEventListener('resize', function () {
    initSnow();
    if (state !== 'closed') fitOpenSpread();
    if (reduceMotion) drawSnow();
  });

  initSnow();
  drawSnow();
})();
