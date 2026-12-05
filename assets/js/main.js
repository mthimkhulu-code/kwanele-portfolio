(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('js');
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var sections = $$('.ch'), top = $('.top');
  var reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
  var wideQuery = matchMedia('(min-width: 1000px) and (min-height: 560px)');
  var state = { step: 0, layer: 1 };
  var redraw = function () {};

  /* ---------- navigation ---------- */
  var menu = $('.menu'), nav = $('#nav');
  menu.hidden = false;
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Close' : 'Menu';
  }
  menu.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  var current = -1, ticking = false;
  function onScroll() {
    ticking = false;
    var max = root.scrollHeight - innerHeight;
    $('.progress').style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
    var idx = 0, barIdx = 0;
    sections.forEach(function (s, i) {
      var t = s.getBoundingClientRect().top;
      if (t < innerHeight * .45) idx = i;
      if (t <= top.offsetHeight) barIdx = i;
    });
    var cs = getComputedStyle(sections[barIdx]);
    top.style.setProperty('--bar', cs.backgroundColor);
    top.style.setProperty('--bar-ink', cs.color);
    if (idx !== current) {
      current = idx;
      $$('a', nav).forEach(function (a) {
        if (a.hash === '#' + sections[idx].id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- skills ---------- */
  var layerButtons = $$('[data-layer]');
  function setLayer(n) {
    state.layer = n;
    layerButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.layer === n)); });
    redraw();
  }
  layerButtons.forEach(function (b) {
    var pick = function () { setLayer(+b.dataset.layer); };
    b.addEventListener('click', pick);
    b.addEventListener('focus', pick);
    b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pick(); });
  });

  /* ---------- request flow ---------- */
  var STEPS = [
    'The client sends an HTTP request, such as GET /api/students, with its token.',
    'A security filter reads the JSON Web Token before the request goes any further. Sessions are stateless.',
    'The controller matches the route, validates any input and hands the work on.',
    'The service holds the application logic and turns entities into response objects.',
    'A Spring Data JPA repository does the reading and writing, so queries stay out of the logic.',
    'PostgreSQL stores the records, and the result travels back up as a response.'
  ];
  var stepButtons = $$('[data-step]'), timer;
  function setStep(n) {
    if (n === state.step) return;
    state.step = n;
    stepButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.step === n)); });
    $('.flow-text').textContent = STEPS[n];
    redraw();
  }
  stepButtons.forEach(function (b) {
    b.addEventListener('click', function () { clearInterval(timer); setStep(+b.dataset.step); });
  });
  $('.send').addEventListener('click', function () {
    clearInterval(timer);
    var n = 0; setStep(0);
    timer = setInterval(function () { if (++n > 5) clearInterval(timer); else setStep(n); }, 900);
  });

  /* ---------- API explorer ---------- */
  var CRUD = ['POST ', 'GET ', 'GET /{id}', 'PUT /{id}', 'DELETE /{id}'];
  var API = {
    students: CRUD, lecturers: CRUD, courses: CRUD, programs: CRUD, departments: CRUD,
    enrollments: ['POST ', 'GET ', 'GET /student/{studentId}', 'DELETE /{id}'],
    grades: ['POST ', 'GET /{id}', 'PUT /{id}', 'DELETE /{id}'],
    auth: ['POST /login']
  };
  $$('[data-res]').forEach(function (b) {
    b.addEventListener('click', function () {
      var res = b.dataset.res;
      $$('[data-res]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      $('.routes').innerHTML = API[res].map(function (r) {
        var p = r.split(' ');
        return '<li><b>' + p[0] + '</b><code>/api/' + res + p[1] + '</code></li>';
      }).join('');
    });
  });

  /* ---------- copy email ---------- */
  var copy = $('.copy');
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText('kwanelekwa3222@gmail.com').then(
        function () { copy.textContent = 'Email address copied'; },
        function () { copy.textContent = 'Copy failed, select the address above'; });
    });
  }

  /* ---------- 3D story ---------- */
  if (!window.Stage) return; // content is complete without it
  root.classList.add('has3d');
  var motion = !!(window.gsap && window.ScrollTrigger);
  if (motion) gsap.registerPlugin(ScrollTrigger);

  var teardown = null;
  function build() {
    if (teardown) teardown();
    var animate = motion && !reduceQuery.matches;
    var cinema = animate && wideQuery.matches;
    root.classList.toggle('cinema', cinema);
    var cleanups = [], triggers = [];
    var ctx = animate ? gsap.context(function () {}) : null;

    if (cinema) cinemaMode(cleanups, triggers);
    else inlineMode(animate, cleanups, triggers);

    if (animate) ctx.add(function () {
      sections.forEach(function (sec, i) {
        var lines = $$('.line>span', sec);
        var from = { yPercent: 115, rotateX: -50, transformOrigin: '0 100%', duration: 1, stagger: .09, ease: 'power4.out' };
        if (i === 0) { from.delay = .15; gsap.from(lines, from); gsap.from('.hero .col>*:not(h1)', { y: 24, opacity: 0, duration: .8, stagger: .08, delay: .45 }); }
        else {
          from.scrollTrigger = { trigger: lines[0].parentNode, start: 'top 92%', once: true };
          gsap.from(lines, from);
          // slanted leading edge flattens as the next chapter arrives
          gsap.fromTo(sec, { '--edge': '9vw' }, { '--edge': '0vw', ease: 'none',
            scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 15%', scrub: true } });
        }
      });
    });

    // scrolling past the request flow walks the request through the layers
    if (animate) {
      var last = -1;
      triggers.push(ScrollTrigger.create({ trigger: '.flow', start: 'top 75%', end: 'top 20%',
        onUpdate: function (s) {
          var n = Math.min(5, Math.floor(s.progress * 6));
          if (n !== last) { last = n; clearInterval(timer); setStep(n); }
        } }));
    }

    teardown = function () {
      triggers.forEach(function (t) { t.kill(); });
      cleanups.forEach(function (f) { f(); });
      if (ctx) ctx.revert();
      redraw = function () {};
    };
    if (animate) ScrollTrigger.refresh();
    onScroll();
  }

  function cinemaMode(cleanups, triggers) {
    var el = $('.stage-fixed'), stage = new Stage(el);
    var parts = [0, 0, 0, 0, 0], shown = 0, intro = { v: scrollY < 50 ? 0 : 1 };
    var mouse = { x: 0, y: 0 }, eased = { x: 0, y: 0 }, spin = 0, drag = null, dirty = true;

    sections.slice(1).forEach(function (sec, i) {
      triggers.push(ScrollTrigger.create({ trigger: sec, start: 'top 85%', end: 'top 15%',
        onUpdate: function (s) { parts[i] = s.progress; },
        onRefresh: function (s) { parts[i] = s.progress; dirty = true; } }));
    });
    var tween = gsap.to(intro, { v: 1, duration: 1.8, ease: 'power2.out' });

    function frame() {
      var target = parts.reduce(function (a, b) { return a + b; }, 0);
      var d = target - shown, mx = mouse.x - eased.x, my = mouse.y - eased.y;
      shown += Math.abs(d) < .001 ? d : d * .12;
      eased.x += mx * .07; eased.y += my * .07;
      if (!drag) spin *= .95;
      var moving = Math.abs(d) > .0005 || Math.abs(mx) + Math.abs(my) > .001 || Math.abs(spin) > .05 || intro.v < 1 || drag;
      if (!moving && !dirty) return; // idle when nothing changes
      dirty = false;
      stage.render(shown, { step: state.step, layer: state.layer, tx: -eased.y * 7, ty: eased.x * 12, spin: spin, intro: intro.v });
    }
    redraw = function () { dirty = true; };
    gsap.ticker.add(frame);

    function move(e) {
      if (e.pointerType !== 'mouse') return;
      mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5;
      if (drag !== null) { spin += (e.clientX - drag) * .35; drag = e.clientX; }
    }
    // drag the empty space beside the text to turn the blocks
    function down(e) {
      var r = el.getBoundingClientRect();
      if (e.pointerType === 'mouse' && e.button === 0 && e.clientX > r.left && e.clientY > r.top &&
          !e.target.closest('a,button,.col')) { drag = e.clientX; e.preventDefault(); }
    }
    function up() { drag = null; }
    function resize() { stage.resize(); dirty = true; }
    addEventListener('pointermove', move); addEventListener('pointerdown', down);
    addEventListener('pointerup', up); addEventListener('resize', resize);
    cleanups.push(function () {
      gsap.ticker.remove(frame); tween.kill();
      removeEventListener('pointermove', move); removeEventListener('pointerdown', down);
      removeEventListener('pointerup', up); removeEventListener('resize', resize);
      el.textContent = '';
    });
  }

  /* phones, tablets, reduced motion: each chapter carries its own stage in the page flow */
  function inlineMode(animate, cleanups, triggers) {
    var items = $$('.slot').map(function (slot) {
      var el = doc.createElement('div'); el.className = 'stage'; slot.appendChild(el);
      var ch = +slot.dataset.slot;
      var item = { ch: ch, stage: new Stage(el), p: animate && ch ? 0 : 1, el: el };
      item.draw = function () {
        // each stage starts as the previous chapter's shape and rebuilds into its own
        var v = item.ch ? item.ch - 1 + item.p : 0;
        item.stage.render(v, { step: state.step, layer: state.layer, intro: item.ch ? 1 : item.p });
      };
      if (animate && ch) {
        triggers.push(ScrollTrigger.create({ trigger: slot, start: 'top 95%', end: 'center 55%',
          onUpdate: function (s) { item.p = s.progress; item.draw(); },
          onRefresh: function (s) { item.p = s.progress; item.draw(); } }));
      }
      if (animate && !ch) {
        item.p = 0;
        var o = { v: 0 };
        var tw = gsap.to(o, { v: 1, duration: 1.8, onUpdate: function () { item.p = o.v; item.draw(); } });
        cleanups.push(function () { tw.kill(); });
      }
      item.draw();
      return item;
    });
    redraw = function () { items.forEach(function (i) { i.draw(); }); };
    var width = innerWidth;
    function resize() {
      if (innerWidth === width) return; // ignore mobile toolbar height changes
      width = innerWidth;
      items.forEach(function (i) { i.stage.resize(); i.draw(); });
    }
    addEventListener('resize', resize);
    cleanups.push(function () {
      removeEventListener('resize', resize);
      items.forEach(function (i) { i.el.remove(); });
    });
  }

  build();
  [reduceQuery, wideQuery].forEach(function (q) {
    if (q.addEventListener) q.addEventListener('change', build);
  });
  if (doc.fonts && motion) doc.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
