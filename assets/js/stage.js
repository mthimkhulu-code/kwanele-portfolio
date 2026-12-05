/* The 22 blocks. Each formation is one chapter of the story.
   Units: one block = 1. x right, y down, z toward the viewer. Block 0 is the gold one. */
(function () {
  'use strict';
  var N = 22;
  function P(x, y, z, sx, sy, sz) { return [x, y, z || 0, sx || 1, sy || sx || 1, sz || sx || 1]; }
  function center(list) { // centre a formation on the origin
    [0, 1, 2].forEach(function (a) {
      var v = list.map(function (p) { return p[a]; });
      var mid = (Math.min.apply(null, v) + Math.max.apply(null, v)) / 2;
      list.forEach(function (p) { p[a] -= mid; });
    });
    return list;
  }

  /* 0 and 5: the initials */
  function initials() {
    var k = [[1,2],[0,0],[0,1],[0,2],[0,3],[0,4],[2,1],[3,0],[2,3],[3,4]];
    var h = [[0,0],[0,1],[0,2],[0,3],[0,4],[1,2],[2,2],[3,0],[3,1],[3,2],[3,3],[3,4]];
    return center(k.map(function (c) { return P(c[0], c[1]); })
      .concat(h.map(function (c) { return P(c[0] + 5, c[1]); })));
  }
  /* 1: a staircase, with the gold block on the top step */
  function stairs() {
    var out = [P(5, -6)];
    for (var col = 0; col < 6; col++) for (var r = 0; r <= col; r++) out.push(P(col, -r));
    return center(out);
  }
  /* 2: five skill layers (blocks 1-20, four per layer), gold on top, a plinth below */
  function stack() {
    var out = [P(0, -4.1, 0, .8)];
    for (var l = 0; l < 5; l++) for (var i = 0; i < 4; i++)
      out.push(P((i % 2 ? 1 : -1) * 1.04, -2.7 + l * 1.35, (i > 1 ? 1 : -1) * 1.04, 2, .5, 2));
    out.push(P(0, 3.8, 0, 4.4, .25, 4.4));
    return out;
  }
  /* 3: the request path. Six stations; gold block is the request */
  var STATIONS = [[-4.6, -2.6], [-2.2, -1.4], [-.2, -.2], [1.6, 1], [3.2, 2.2], [4.9, 3.4]];
  var GROUPS = [[1], [2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15], [16, 17, 18, 19, 20, 21]];
  function pipeline(step) {
    var out = [];
    GROUPS.forEach(function (ids, s) {
      var x = STATIONS[s][0], y = STATIONS[s][1];
      ids.forEach(function (id, i) {
        if (s === 0) out[id] = P(x, y, 0, 1.05);
        else if (s === 1) out[id] = P(x, y - .6 + i * 1.2, 0, .65, 1.1, 1.7);
        else if (s === 5) out[id] = P(x, y - .8 + Math.floor(i / 2) * .62, i % 2 ? .52 : -.52, 1.3, .48, 1);
        else out[id] = P(x + (i % 2 ? .45 : -.45), y, i > 1 ? .45 : -.45, .88);
      });
    });
    out[0] = P(STATIONS[step][0], STATIONS[step][1] - 1.75, 0, .62);
    return out;
  }
  /* 4: a class, with the instructor out front */
  function classroom() {
    var out = [P(0, -.5, 3.6, 1.3)];
    for (var r = 0; r < 3; r++) for (var i = 0; i < 7; i++) {
      var x = (i - 3) * 1.55;
      out.push(P(x, -r * .85, -r * 1.8 + Math.abs(i - 3) * .45, .8));
    }
    return out;
  }

  var CAM = [ // rotateX, rotateY, size
    [-12, -20, 1], [-22, -38, 1], [-24, 42, .98], [-18, -24, .96], [-30, 12, .88], [-8, 16, 1]
  ];
  var FLOOR = [3.1, 3.9, 4.2, 4.6, 1.2, 3.1];

  function formation(ch, step) {
    return [initials, stairs, stack, function () { return pipeline(step); }, classroom, initials][ch]();
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function Stage(el) {
    this.el = el;
    this.world = document.createElement('div'); this.world.className = 'world';
    this.floor = document.createElement('div'); this.floor.className = 'floor';
    this.world.appendChild(this.floor);
    this.cubes = [];
    for (var i = 0; i < N; i++) {
      var c = document.createElement('div');
      c.className = i === 0 ? 'cube key' : 'cube';
      c.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i>';
      this.world.appendChild(c); this.cubes.push(c);
    }
    el.appendChild(this.world);
    this.u = 40; this.lit = '';
    this.resize();
  }
  Stage.prototype.resize = function () {
    var w = this.el.clientWidth, h = this.el.clientHeight;
    if (!w || !h) return;
    this.u = Math.max(14, Math.min(w / 12.5, h / 11, 54));
    this.el.style.setProperty('--u', this.u.toFixed(2) + 'px');
  };
  /* value: 0..5, fractional values are mid-transition.
     opt: {step, layer, tx, ty, spin, intro} */
  Stage.prototype.render = function (value, opt) {
    opt = opt || {};
    var from = Math.max(0, Math.min(5, Math.floor(value))), to = Math.min(5, from + 1);
    var t = value - from, A = formation(from, opt.step || 0), B = formation(to, opt.step || 0);
    var u = this.u, intro = opt.intro == null ? 1 : opt.intro;
    var active = Math.round(value);
    this.el.setAttribute('data-ch', active);

    for (var i = 0; i < N; i++) {
      // blocks leave one after another, arcing toward the viewer
      var local = ease(Math.max(0, Math.min(1, (t - (i / N) * .3) / .7)));
      var arc = Math.sin(local * Math.PI);
      var p = [];
      for (var k = 0; k < 6; k++) p[k] = lerp(A[i][k], B[i][k], local);
      p[2] += arc * ((i % 5) - 1) * .9;
      p[1] -= arc * ((i % 3) * .5);
      var out = 1 - ease(Math.max(0, Math.min(1, intro * 1.6 - (i / N) * .6)));
      p[0] += out * ((i * 7) % 11 - 5) * 1.4;
      p[1] -= out * (5 + (i % 4) * 2);
      p[2] += out * ((i * 5) % 9 - 4) * 1.6;
      var lit = false;
      if (active === 2 && opt.layer != null && i >= 1 + opt.layer * 4 && i < 5 + opt.layer * 4) { lit = true; p[0] += .9; }
      if (active === 3 && GROUPS[opt.step || 0].indexOf(i) > -1) lit = true;
      if (i) this.cubes[i].classList.toggle('lit', lit);
      this.cubes[i].style.transform =
        'translate3d(' + (p[0] * u).toFixed(1) + 'px,' + (p[1] * u).toFixed(1) + 'px,' + (p[2] * u).toFixed(1) + 'px) ' +
        'rotateY(' + (arc * (i % 2 ? 90 : -90) + out * 180).toFixed(1) + 'deg) ' +
        'scale3d(' + p[3].toFixed(3) + ',' + p[4].toFixed(3) + ',' + p[5].toFixed(3) + ')';
    }
    var e = ease(t), ca = CAM[from], cb = CAM[to];
    this.world.style.transform =
      'scale(' + lerp(ca[2], cb[2], e).toFixed(3) + ') ' +
      'rotateX(' + (lerp(ca[0], cb[0], e) + (opt.tx || 0)).toFixed(2) + 'deg) ' +
      'rotateY(' + (lerp(ca[1], cb[1], e) + (opt.ty || 0) + (opt.spin || 0)).toFixed(2) + 'deg)';
    this.floor.style.transform = 'translateY(' + (lerp(FLOOR[from], FLOOR[to], e) * u).toFixed(1) + 'px) rotateX(90deg)';
  };
  window.Stage = Stage;
})();
