/* ScrapTank — a small top-down tank game. Everything is drawn in code. */
'use strict';
(function () {
  var COLS = 20, ROWS = 12, TILE = 48;
  var W = COLS * TILE, H = ROWS * TILE;
  var SAVE_KEY = 'scraptank-save-v2';
  var COSTS = [6, 10, 15, 22, 30];
  var FLOWER = ['#ef6b8a', '#f2c14e', '#c084fc', '#fff6e8', '#ff8f4a', '#7ec8ff'];

  var KIND = {
    grunt:  { hp: 28, rad: 12, scrap: 1, armor: 0,    speed: 64 },
    buggy:  { hp: 46, rad: 16, scrap: 2, armor: 0.48, speed: 108 },
    tank:   { hp: 112, rad: 18, scrap: 3, armor: 0.7,  speed: 60 },
    turret: { hp: 80, rad: 16, scrap: 2, armor: 0.62, speed: 0 },
    mortar: { hp: 74, rad: 16, scrap: 2, armor: 0.55, speed: 0 },
    mgpost: { hp: 70, rad: 16, scrap: 2, armor: 0.5,  speed: 0 },
    kiln:   { hp: 420, rad: 32, scrap: 0, armor: 0.78, speed: 34 },
    ram:    { hp: 620, rad: 72, scrap: 0, armor: 0.82, speed: 46 },
    railgun:{ hp: 780, rad: 30, scrap: 4, armor: 0.8,  speed: 78 },
    vent:   { hp: 260, rad: 22, scrap: 2, armor: 0.62, speed: 0 },
    furnace:{ hp: 1500, rad: 46, scrap: 0, armor: 0.8, speed: 20 }
  };
  var SPEED0 = 94;
  var SPEED5 = 338.4;
  var BASE_HP = 80;
  var HP_PER_DUR = 18;
  var REPAIR_CHUNK = 25;
  var REPAIR_PER_CHUNK = 4;

  var MAPS = [
    {
      c: 0, r: 0, name: 'Rust Gate', spawn: [3, 6],
      open: { n: false, e: true, s: true, w: false },
      blocks: [
        [1, 1, 4, 2, '#'], [14, 1, 4, 2, '#'], [15, 8, 4, 3, '#'],
        [2, 9, 2, 1, 'W'], [6, 8, 1, 1, 'W'], [6, 2, 1, 1, 'T'], [13, 8, 1, 1, 'T'],
        [2, 2, 3, 2, '+'], [1, 7, 3, 1, '+'], [12, 4, 2, 1, '+']
      ],
      enemies: [
        { t: 'grunt', c: 13, r: 3 },
        { t: 'grunt', c: 15, r: 4 },
        { t: 'grunt', c: 7, r: 8 }
      ],
      scrap: [{ c: 4, r: 3, v: 6 }, { c: 11, r: 8, v: 8 }]
    },
    {
      c: 0, r: 1, name: 'Vine Street',
      open: { n: true, e: false, s: true, w: false },
      blocks: [
        [1, 2, 6, 3, '#'], [1, 7, 6, 3, '#'],
        [13, 2, 6, 3, '#'], [13, 7, 6, 3, '#'],
        [7, 4, 2, 1, '+'], [11, 4, 2, 1, '+'], [7, 8, 2, 1, '+'], [11, 8, 2, 1, '+'],
        [8, 6, 1, 1, 'T']
      ],
      enemies: [
        { t: 'grunt', c: 8, r: 3 },
        { t: 'grunt', c: 12, r: 4 },
        { t: 'grunt', c: 8, r: 8 },
        { t: 'grunt', c: 12, r: 7 },
        { t: 'buggy', c: 11, r: 5 }
      ],
      scrap: [{ c: 8, r: 5, v: 8 }, { c: 15, r: 5, v: 6 }]
    },
    {
      c: 0, r: 2, name: 'Moss Market',
      open: { n: true, e: true, s: false, w: false },
      blocks: [
        [1, 8, 4, 3, '~'], [14, 1, 4, 2, '#'],
        [2, 2, 5, 2, '+'], [12, 7, 4, 2, '+'], [6, 8, 3, 2, '+'],
        [7, 3, 1, 1, 'T'], [13, 4, 1, 1, 'T'], [2, 5, 2, 1, 'W'], [1, 6, 4, 1, ',']
      ],
      enemies: [
        { t: 'grunt', c: 4, r: 4 },
        { t: 'grunt', c: 13, r: 6 },
        { t: 'grunt', c: 6, r: 7 },
        { t: 'buggy', c: 15, r: 5 }
      ],
      scrap: [{ c: 3, r: 3, v: 8 }, { c: 16, r: 6, v: 8 }, { c: 5, r: 9, v: 10 }]
    },
    {
      c: 1, r: 0, name: 'Cracked Overpass',
      open: { n: false, e: true, s: true, w: true },
      blocks: [
        [1, 1, 5, 2, '#'], [14, 1, 5, 2, '#'], [15, 9, 4, 2, '#'],
        [2, 3, 3, 1, 'r'], [14, 8, 3, 1, 'r'], [4, 9, 2, 1, 'r'],
        [7, 2, 1, 1, 'T'], [13, 3, 1, 1, 'T'], [2, 8, 1, 1, 'T'],
        [16, 4, 1, 1, 'W'], [3, 8, 2, 1, '+'], [12, 2, 2, 1, '+']
      ],
      enemies: [
        { t: 'grunt', c: 4, r: 4 },
        { t: 'grunt', c: 14, r: 7 },
        { t: 'buggy', c: 6, r: 8 },
        { t: 'buggy', c: 13, r: 4 }
      ],
      scrap: [{ c: 3, r: 2, v: 6 }, { c: 8, r: 9, v: 8 }]
    },
    {
      c: 1, r: 1, name: 'Flower Works',
      open: { n: true, e: false, s: true, w: false },
      blocks: [
        [1, 2, 6, 2, '#'], [1, 8, 5, 2, '#'], [13, 2, 6, 2, '#'],
        [13, 6, 5, 4, '+'], [2, 5, 4, 2, '+'],
        [7, 3, 1, 1, 'T'], [8, 8, 1, 1, 'T'], [16, 5, 1, 1, 'T'], [4, 4, 1, 1, 'W']
      ],
      enemies: [
        { t: 'grunt', c: 14, r: 5 },
        { t: 'grunt', c: 6, r: 8 },
        { t: 'grunt', c: 16, r: 8 },
        { t: 'turret', c: 15, r: 7 },
        { t: 'mortar', c: 8, r: 4 },
        { t: 'tank', c: 4, r: 6 }
      ],
      scrap: [{ c: 16, r: 4, v: 8 }, { c: 3, r: 9, v: 6 }]
    },
    {
      c: 1, r: 2, name: 'Scrap Fields',
      open: { n: true, e: true, s: false, w: true },
      blocks: [
        [1, 1, 4, 2, '#'], [15, 1, 4, 2, '#'],
        [3, 8, 2, 2, 'W'], [14, 8, 2, 2, 'W'], [7, 3, 2, 1, 'W'], [13, 3, 1, 1, 'W'],
        [5, 9, 3, 1, 'r'], [11, 9, 2, 1, 'r'],
        [4, 3, 2, 1, '+'], [15, 4, 2, 1, '+'], [2, 4, 2, 1, '+'],
        [6, 2, 1, 1, 'T'], [1, 9, 2, 2, ',']
      ],
      enemies: [
        { t: 'grunt', c: 4, r: 4 },
        { t: 'grunt', c: 15, r: 5 },
        { t: 'buggy', c: 6, r: 8 },
        { t: 'buggy', c: 12, r: 4 },
        { t: 'tank', c: 15, r: 7 }
      ],
      scrap: [
        { c: 3, r: 9, v: 10 }, { c: 8, r: 3, v: 8 },
        { c: 16, r: 9, v: 10 }, { c: 11, r: 8, v: 8 }
      ]
    },
    {
      c: 2, r: 0, name: 'Watch Ridge',
      open: { n: false, e: false, s: true, w: true },
      blocks: [
        [1, 1, 3, 1, '#'], [14, 1, 4, 1, '#'],
        [2, 2, 1, 1, 'T'], [4, 2, 1, 1, 'T'], [6, 3, 1, 1, 'T'],
        [14, 2, 1, 1, 'T'], [16, 3, 1, 1, 'T'], [16, 4, 1, 1, 'T'],
        [3, 8, 1, 1, 'T'], [13, 8, 1, 1, 'T'], [16, 9, 1, 1, 'T'], [2, 9, 1, 1, 'T'],
        [5, 8, 2, 1, 'r'], [12, 4, 2, 1, 'r'],
        [7, 8, 2, 1, '+'], [3, 4, 2, 1, '+']
      ],
      enemies: [
        { t: 'turret', c: 5, r: 2 },
        { t: 'mortar', c: 15, r: 2 },
        { t: 'grunt', c: 7, r: 8 },
        { t: 'grunt', c: 14, r: 8 }
      ],
      scrap: [{ c: 16, r: 8, v: 8 }, { c: 4, r: 9, v: 6 }]
    },
    {
      c: 2, r: 1, name: 'Convoy Road',
      open: { n: true, e: false, s: true, w: false },
      blocks: [
        [1, 1, 3, 1, '#'], [16, 1, 3, 1, '#'],
        [2, 3, 2, 1, 'W'], [3, 5, 2, 1, 'W'], [2, 8, 2, 1, 'W'],
        [15, 2, 2, 1, 'W'], [14, 6, 2, 1, 'W'], [15, 9, 2, 1, 'W'],
        [6, 2, 1, 1, 'T'], [13, 4, 1, 1, 'T'], [5, 9, 1, 1, 'T'],
        [7, 7, 2, 1, 'r'], [4, 7, 1, 1, '+'], [12, 8, 2, 1, '+']
      ],
      enemies: [
        { t: 'tank', c: 5, r: 4 },
        { t: 'tank', c: 14, r: 8 },
        { t: 'buggy', c: 6, r: 7 },
        { t: 'grunt', c: 13, r: 3 }
      ],
      scrap: [{ c: 4, r: 9, v: 8 }, { c: 16, r: 4, v: 6 }]
    },
    {
      c: 2, r: 2, name: 'The Foundry',
      open: { n: true, e: false, s: false, w: true },
      blocks: [
        [12, 3, 7, 7, '*'], [15, 1, 4, 1, '#'],
        [4, 2, 2, 1, 'W'], [4, 9, 2, 1, 'W'], [7, 9, 2, 1, 'W'],
        [3, 3, 2, 1, '+'], [2, 9, 2, 1, '+'], [6, 2, 1, 1, 'T']
      ],
      enemies: [
        { t: 'grunt', c: 5, r: 4 },
        { t: 'grunt', c: 5, r: 8 },
        { t: 'kiln', c: 14, r: 5 }
      ],
      scrap: [{ c: 3, r: 6, v: 8 }]
    }
  ];

  var canvas = document.getElementById('c');
  var ctx = canvas.getContext('2d');
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DEV = new URLSearchParams(location.search).has('dev');
  var SFX = window.SFX;

  var G = {
    mode: 'title',
    time: 0,
    dt: 0,
    last: 0,
    level: 0,
    pendingLevel: 0,
    hard: false,
    section: { c: 0, r: 0 },
    x: 0, y: 0, vx: 0, vy: 0,
    body: 0, turret: 0, tread: 0,
    hp: 100, hpDisp: 100,
    iframes: 0, lastHurt: -10,
    recoil: 0, muzzle: 0, shake: 0,
    mgCd: 0, cannonCd: 0, cannonWas: 0,
    scrap: 0, pop: 0,
    up: { mob: 0, dur: 0, gun: 0 },
    entry: { x: 0, y: 0 },
    visited: {},
    sections: [],
    bullets: [],
    pickups: [],
    mortars: [],
    particles: [],
    floaters: [],
    banner: { text: '', t: 0 },
    toast: { text: '', t: 0 },
    hints: true,
    playTime: 0,
    latch: false,
    won: false,
    enraged: false,
    deadT: 0,
    ending: null,
    trans: null,
    mouse: { x: W / 2, y: H / 2, l: false, r: false, inside: false },
    mouseIdle: 0,
    padOn: false,
    padLX: 0, padLY: 0, padAim: false, padAx: 0, padAy: 0,
    padRT: 0, padLT: 0, padA: false, padRB: false,
    prevY: false, prevStart: false,
    saveAcc: 0,
    musicAcc: 0,
    degree: 3,
    kills: 0
  };

  var down = {};

  function hash(x, y, n) {
    var h = (x * 374761393 + y * 668265263 + (n || 0) * 1442695041) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function angDiff(a, b) {
    var d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }
  function turnToward(a, b, max) {
    var d = angDiff(a, b);
    if (Math.abs(d) <= max) return b;
    return a + Math.sign(d) * max;
  }
  function approach(cur, target, delta) {
    if (cur < target) return Math.min(target, cur + delta);
    return Math.max(target, cur - delta);
  }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function tileCenter(c, r) { return { x: c * TILE + TILE / 2, y: r * TILE + TILE / 2 }; }
  function keyOf(c, r) { return c + ',' + r; }

  function roadInfo(o) {
    return {
      h: (o.w || o.e) ? { r0: 5, r1: 6, c0: o.w ? 0 : 2, c1: o.e ? COLS - 1 : COLS - 3 } : null,
      v: (o.n || o.s) ? { c0: 9, c1: 10, r0: o.n ? 0 : 2, r1: o.s ? ROWS - 1 : ROWS - 3 } : null
    };
  }
  function isRoad(o, c, r) {
    var info = roadInfo(o);
    if (info.h && r >= info.h.r0 && r <= info.h.r1 && c >= info.h.c0 && c <= info.h.c1) return true;
    if (info.v && c >= info.v.c0 && c <= info.v.c1 && r >= info.v.r0 && r <= info.v.r1) return true;
    return false;
  }
  function isMouth(o, c, r) {
    if (o.e && c >= COLS - 3 && r >= 3 && r <= 8) return true;
    if (o.w && c <= 2 && r >= 3 && r <= 8) return true;
    if (o.n && r <= 2 && c >= 7 && c <= 12) return true;
    if (o.s && r >= ROWS - 3 && c >= 7 && c <= 12) return true;
    return false;
  }
  function inHMouth(y, rad) { return y > 3 * TILE + rad && y < 9 * TILE - rad; }
  function inVMouth(x, rad) { return x > 7 * TILE + rad && x < 13 * TILE - rad; }

  function buildRows(def) {
    var g = [];
    var r, c;
    for (r = 0; r < ROWS; r++) {
      g[r] = [];
      for (c = 0; c < COLS; c++) g[r][c] = '.';
    }
    var info = roadInfo(def.open);
    if (info.h) {
      for (r = info.h.r0; r <= info.h.r1; r++) {
        for (c = info.h.c0; c <= info.h.c1; c++) g[r][c] = '=';
      }
    }
    if (info.v) {
      for (r = info.v.r0; r <= info.v.r1; r++) {
        for (c = info.v.c0; c <= info.v.c1; c++) g[r][c] = '=';
      }
    }
    shoulders(g, info);
    (def.blocks || []).forEach(function (b) { paint(g, def.open, b[0], b[1], b[2], b[3], b[4]); });
    enforceBorder(g, def.open);
    enforceMouth(g, def.open);
    return g.map(function (row) { return row.join(''); });
  }

  function shoulders(g, info) {
    function dirt(c, r) {
      if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return;
      if (g[r][c] === '.') g[r][c] = ',';
    }
    var c, r;
    if (info.h) {
      for (c = info.h.c0; c <= info.h.c1; c++) {
        dirt(c, info.h.r0 - 1);
        dirt(c, info.h.r1 + 1);
      }
    }
    if (info.v) {
      for (r = info.v.r0; r <= info.v.r1; r++) {
        dirt(info.v.c0 - 1, r);
        dirt(info.v.c1 + 1, r);
      }
    }
  }

  function paint(g, open, c0, r0, w, h, ch) {
    var solid = '#T~W'.indexOf(ch) !== -1;
    for (var r = r0; r < r0 + h; r++) {
      for (var c = c0; c < c0 + w; c++) {
        if (r < 0 || c < 0 || r >= ROWS || c >= COLS) continue;
        if (isMouth(open, c, r)) continue;
        if (isRoad(open, c, r)) {
          if (ch === '*' || ch === 'A') g[r][c] = ch;
          continue;
        }
        if (solid && isRoad(open, c, r)) continue;
        g[r][c] = ch;
      }
    }
  }

  function enforceBorder(g, open) {
    var c, r;
    for (c = 0; c < COLS; c++) {
      if (!isMouth(open, c, 0)) g[0][c] = forceSolid(g[0][c]);
      if (!isMouth(open, c, ROWS - 1)) g[ROWS - 1][c] = forceSolid(g[ROWS - 1][c]);
    }
    for (r = 0; r < ROWS; r++) {
      if (!isMouth(open, 0, r)) g[r][0] = forceSolid(g[r][0]);
      if (!isMouth(open, COLS - 1, r)) g[r][COLS - 1] = forceSolid(g[r][COLS - 1]);
    }
  }
  function forceSolid(ch) {
if (ch === '#' || ch === 'T' || ch === 'W' || ch === '~' || ch === 'F' || ch === 'G' || ch === 'C' || ch === 'H' || ch === 'B') return ch;
  return '#';
  }
  function enforceMouth(g, open) {
    var r, c;
    for (r = 0; r < ROWS; r++) {
      for (c = 0; c < COLS; c++) {
        if (isMouth(open, c, r)) g[r][c] = '=';
      }
    }
  }

  function sectionAt(c, r) {
    for (var i = 0; i < G.sections.length; i++) {
      if (G.sections[i].c === c && G.sections[i].r === r) return G.sections[i];
    }
    return null;
  }
  function current() { return sectionAt(G.section.c, G.section.r); }

  function circleRect(cx, cy, rad, rx, ry, rw, rh) {
    var nx = Math.max(rx, Math.min(cx, rx + rw));
    var ny = Math.max(ry, Math.min(cy, ry + rh));
    var dx = cx - nx, dy = cy - ny;
    return dx * dx + dy * dy < rad * rad;
  }
  function hitsSolid(x, y, rad, sec) {
    var c0 = Math.floor((x - rad) / TILE), c1 = Math.floor((x + rad) / TILE);
    var r0 = Math.floor((y - rad) / TILE), r1 = Math.floor((y + rad) / TILE);
    for (var r = r0; r <= r1; r++) {
      for (var c = c0; c <= c1; c++) {
        if (r < 0 || c < 0 || r >= ROWS || c >= COLS) continue;
        var ch = sec.rows[r][c];
        if (ch === '#' || ch === 'T' || ch === 'W' || ch === '~' || ch === 'F' || ch === 'G' || ch === 'C' || ch === 'H' || ch === 'B') {
          if (circleRect(x, y, rad, c * TILE, r * TILE, TILE, TILE)) return true;
        }
      }
    }
    return false;
  }
  function canOccupy(x, y, rad, sec, isPlayer) {
    if (hitsSolid(x, y, rad, sec)) return false;
    if (isPlayer) {
      if (x < rad && !(sec.open.w && inHMouth(y, rad))) return false;
      if (x > W - rad && !(sec.open.e && inHMouth(y, rad))) return false;
      if (y < rad && !(sec.open.n && inVMouth(x, rad))) return false;
      if (y > H - rad && !(sec.open.s && inVMouth(x, rad))) return false;
      if (x < -8 || x > W + 8 || y < -8 || y > H + 8) return false;
      return true;
    }
    return x >= rad + 2 && y >= rad + 2 && x <= W - rad - 2 && y <= H - rad - 2;
  }
  function pointSolid(x, y, sec) {
    var c = Math.floor(x / TILE), r = Math.floor(y / TILE);
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return true;
    var ch = sec.rows[r][c];
    return ch === '#' || ch === 'T' || ch === 'W' || ch === 'C' || ch === 'H' || ch === 'B';
  }
  function tileAt(x, y, sec) {
    var c = Math.floor(x / TILE), r = Math.floor(y / TILE);
    if (!sec || c < 0 || r < 0 || c >= COLS || r >= ROWS) return '#';
    return sec.rows[r][c];
  }

  function settle(sec, x, y, rad, isPlayer) {
    if (canOccupy(x, y, rad, sec, isPlayer)) return { x: x, y: y };
    for (var ring = 16; ring <= 460; ring += 16) {
      for (var a = 0; a < 16; a++) {
        var ang = a / 16 * Math.PI * 2;
        var nx = x + Math.cos(ang) * ring;
        var ny = y + Math.sin(ang) * ring;
        if (canOccupy(nx, ny, rad, sec, isPlayer)) return { x: nx, y: ny };
      }
    }
    return { x: W / 2, y: H / 2 };
  }

  function levelList() {
    var extra = window.SCRAP_LEVELS || [];
    return [
      {
        name: 'The Green Valley',
        blurb: 'Rust, flowers, and the Kiln at the far end of the yard.',
        theme: {
          grass: '#3c8d46',
          grassHi: 'rgba(120, 190, 90, 0.35)',
          grassLo: 'rgba(30, 110, 48, 0.45)',
          tuft: 'rgba(18, 70, 28, 0.28)',
          road: '#4c525a',
          dash: 'rgba(214, 196, 120, 0.55)',
          dirt: '#9a7048',
          water: '#2b8c96',
          wall: '#6d675f',
          brick: '#7a4636',
          cap: '#d9cbb6',
          edge: '#4a4038',
          rails: false
        },
        maps: MAPS
      }
    ].concat(extra);
  }
  function levelDef(i) { return levelList()[i] || levelList()[0]; }
  function theme() { return levelDef(G.level || 0).theme; }

  function scaleScrap(n) {
    if (!G.hard || n <= 0) return n;
    if (n < 2) return Math.floor(n * 0.65);
    return Math.max(1, Math.round(n * 0.65));
  }
  function pileValue(v) {
    var n = Math.max(1, Math.round(v * 0.2));
    return scaleScrap(n);
  }

  function makeWorld() { loadLevel(0, { fresh: true }); }

  function loadLevel(index, opts) {
    opts = opts || {};
    G.level = index;
    G.pendingLevel = index;
    var pack = levelDef(index);
    var maps = pack.maps;
    G.pickups = [];
    G.bullets.length = 0;
    G.mortars.length = 0;
    G.particles = [];
    G.floaters = [];
    G.visited = {};
    G.enraged = false;
    if (opts.fresh) G.won = false;
    G.sections = maps.map(function (def) {
      var rows = buildRows(def);
      var sec = {
        c: def.c, r: def.r, name: def.name, open: def.open, rows: rows,
        enemies: [], addsSpawned: false, foundry: !!def.boss,
        fortress: !!def.fortress, boss: !!def.boss,
        interior: !!def.furnace
      };
      sec.decal = document.createElement('canvas');
      sec.decal.width = W;
      sec.decal.height = H;
      sec.bugs = [];
      if (!def.boss) {
        for (var i = 0; i < 2; i++) {
          sec.bugs.push({
            x: 120 + hash(def.c, def.r, i) * 700,
            y: 80 + hash(def.c, def.r, i + 3) * 400,
            s: hash(def.c, def.r, i + 6) * 6,
            tint: FLOWER[(hash(def.c, def.r, i + 9) * FLOWER.length) | 0]
          });
        }
      }
      if (def.fortress) {
        var plate = sec.rows.map(function (row) { return row.split(''); });
        for (var pr = 0; pr <= 2; pr++) {
          for (var pc = 0; pc < COLS; pc++) plate[pr][pc] = (pc >= 8 && pc <= 11) ? 'G' : 'F';
        }
        sec.rows = plate.map(function (row) { return row.join(''); });
      }
      (def.enemies || []).forEach(function (spec, i) {
        sec.enemies.push(makeEnemy(spec, i, def, sec));
      });
      (def.scrap || []).forEach(function (s, i) {
        var p = tileCenter(s.c, s.r);
        var spot = settle(sec, p.x, p.y, 8, false);
        G.pickups.push({
          id: keyOf(def.c, def.r) + ':p' + i,
          x: spot.x, y: spot.y, vx: 0, vy: 0, v: pileValue(s.v),
          spin: hash(s.c, s.r, 2) * 6, age: 10,
          sc: def.c, sr: def.r, map: true, gone: false
        });
      });
      return sec;
    });
    var startDef = maps[0];
    var start = startDef.spawn || [3, 6];
    var pos = tileCenter(start[0], start[1]);
    var sec0 = sectionAt(0, 0);
    pos = settle(sec0, pos.x, pos.y, 15, true);
    G.x = pos.x; G.y = pos.y;
    G.entry = { x: pos.x, y: pos.y };
    G.section = { c: 0, r: 0 };
    G.visited[keyOf(0, 0)] = true;
    if (!opts.keepVitals) {
      G.hp = stats().maxHp;
      G.hpDisp = G.hp;
    }
  }

  function makeEnemy(spec, i, def, sec) {
    var k = KIND[spec.t];
    var p = tileCenter(spec.c, spec.r);
    var mounted = sec.fortress && (spec.t === 'turret' || spec.t === 'mortar' || spec.t === 'mgpost' || spec.t === 'railgun');
    var spot = mounted ? { x: p.x, y: p.y } : settle(sec, p.x, p.y, Math.min(k.rad, 34), false);
    var bossy = spec.t === 'kiln' || spec.t === 'ram' || spec.t === 'furnace' || spec.t === 'vent' || spec.t === 'railgun';
    var mul = bossy ? 1 : (1 + 0.28 * (G.level || 0));
    var hp = Math.round(k.hp * mul);
    if (G.hard) hp = Math.round(hp * 1.35);
    return {
      id: 'L' + (G.level || 0) + ':' + keyOf(def.c, def.r) + ':' + i,
      type: spec.t,
      x: spot.x, y: spot.y, vx: 0, vy: 0,
      hp: hp, maxHp: hp, rad: k.rad, armor: k.armor, scrap: scaleScrap(k.scrap),
      sealed: spec.t === 'furnace', wallGun: spec.t === 'turret' || spec.t === 'mortar' || spec.t === 'mgpost' || spec.t === 'railgun',
      slideDir: 1, sweep: null, sweepCd: 2.2, opened: false,
      phase: 'cruise', wind: 0, chargeT: 0, chargeCd: 2.4, lock: 0,
      dead: false, cooldown: 0.6 + hash(spec.c, spec.r, i) * 1.2,
      tele: 0, lock: 0, turret: hash(spec.c, spec.r, i + 4) * 6.2,
      body: hash(spec.c, spec.r, i + 2) * 6.2,
      flash: 0, walk: hash(spec.c, spec.r, i) * 5,
      burst: 0, gap: 0, side: i % 2 ? 1 : -1, stuck: 0,
      mortarCd: 2.2, enraged: false,
      sc: def.c, sr: def.r,
      shirt: ['#c46a3a', '#d18a4a', '#b85a62', '#6a8f9a'][i % 4],
      homeX: spot.x, homeY: spot.y
    };
  }

  function spawnAdds(sec) {
    if (!sec || sec.addsSpawned) return;
    sec.addsSpawned = true;
    var spots = [{ t: 'grunt', c: 4, r: 4 }, { t: 'grunt', c: 4, r: 8 }, { t: 'grunt', c: 6, r: 3 }];
    spots.forEach(function (spec, i) {
      var e = makeEnemy(spec, i, { c: sec.c, r: sec.r }, sec);
      e.id = 'add:' + keyOf(sec.c, sec.r) + ':' + i;
      sec.enemies.push(e);
    });
  }

  function stats() {
    var m = G.up.mob, d = G.up.dur, w = G.up.gun;
    return {
      speed: SPEED0 + (SPEED5 - SPEED0) * (m / 5),
      accel: 260 + (1144 - 260) * (m / 5),
      turn: 3.25 + (14 - 3.25) * (m / 5),
      maxHp: BASE_HP + HP_PER_DUR * d,
      armor: 0.05 * d,
      cannonDmg: 56 * (1 + 0.2 * w),
      cannonReload: 2 * Math.max(0.5, 1.4 * (1 - 0.12 * w)),
      splash: 48 + 4 * w,
      splashDmg: 34 * (1 + 0.18 * w),
      mgRate: 12 * (1 + 0.16 * w) * 0.75,
      mgDmg: 6.5 * (1 + 0.1 * w)
    };
  }

  function readSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      var d = JSON.parse(raw);
      if (!d || d.v !== 2) return null;
      return d;
    } catch (e) { return null; }
  }
  function saveNow() {
    if (G.mode === 'title') return;
    try {
      var dead = [], piles = [];
      G.sections.forEach(function (sec) {
        sec.enemies.forEach(function (e) { if (e.dead) dead.push(e.id); });
      });
      G.pickups.forEach(function (p) { if (p.map && p.gone) piles.push(p.id); });
      var visited = [];
      Object.keys(G.visited).forEach(function (k) { if (G.visited[k]) visited.push(k); });
      var onCard = G.mode === 'levelcard';
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        v: 2, scrap: G.scrap, mob: G.up.mob, dur: G.up.dur, gun: G.up.gun,
        hp: G.hp, level: onCard ? G.pendingLevel : G.level, atStart: onCard,
        c: G.section.c, r: G.section.r, x: G.x, y: G.y,
        ex: G.entry.x, ey: G.entry.y,
        visited: visited, dead: onCard ? [] : dead, piles: onCard ? [] : piles,
        enraged: onCard ? false : G.enraged, won: G.won, hints: G.hints, kills: G.kills,
        hard: !!G.hard
      }));
    } catch (e) { /* private mode */ }
  }
  function applySave(d) {
    G.scrap = d.scrap || 0;
    G.up.mob = d.mob || 0;
    G.up.dur = d.dur || 0;
    G.up.gun = d.gun || 0;
    G.hints = d.hints === false ? false : !!d.hints;
    G.kills = d.kills || 0;
    G.won = !!d.won;
    G.hard = !!d.hard;
    setDifficulty(G.hard);
    loadLevel(d.level || 0, { keepVitals: true });
    G.hp = d.hp || stats().maxHp;
    G.hpDisp = G.hp;
    if (d.atStart) return;
    G.enraged = !!d.enraged;
    G.visited = {};
    (d.visited || []).forEach(function (k) { G.visited[k] = true; });
    var pileSet = {};
    (d.piles || []).forEach(function (id) { pileSet[id] = true; });
    G.pickups.forEach(function (p) { if (pileSet[p.id]) p.gone = true; });
    if (G.enraged) spawnAdds(sectionAt(2, 2));
    var deadSet = {};
    (d.dead || []).forEach(function (id) { deadSet[id] = true; });
    G.sections.forEach(function (sec) {
      sec.enemies.forEach(function (e) {
        if (deadSet[e.id] || ((e.type === 'kiln' || e.type === 'ram' || e.type === 'furnace') && G.won)) {
          e.dead = true; e.hp = 0;
          if (e.type === 'furnace') e.sealed = false;
        }
      });
      if (sec.fortress) openFortressGate(sec);
    });
    var sc = sectionAt(d.c, d.r) ? { c: d.c, r: d.r } : { c: 0, r: 0 };
    G.section = sc;
    var sec = current();
    var pos = settle(sec, d.x || W / 2, d.y || H / 2, 15, true);
    G.x = pos.x; G.y = pos.y;
    G.entry = settle(sec, d.ex || pos.x, d.ey || pos.y, 15, true);
    G.visited[keyOf(sc.c, sc.r)] = true;
  }

  function banner(text) { G.banner.text = text; G.banner.t = 3.4; }
  function toast(text) { G.toast.text = text; G.toast.t = 1.6; }

  function hurtPlayer(dmg) {
    if (G.mode !== 'play' || G.iframes > 0) return;
    if (G.hard) dmg *= 1.4;
    var taken = Math.max(1, dmg * (1 - stats().armor));
    G.hp -= taken;
    G.lastHurt = G.time;
    G.iframes = 0.48;
    G.shake = Math.min(14, G.shake + 5);
    SFX.hurt();
    if (G.hp <= 0) {
      G.hp = 0;
      G.mode = 'dead';
      G.deadT = 1.15;
      boom(G.x, G.y, true, G.section.c, G.section.r);
      SFX.die();
      SFX.engine(0);
      G.bullets.length = 0;
      G.mortars.length = 0;
    }
  }

  function hurtEnemy(e, dmg, ap, ang) {
    if (!e || e.dead) return;
    if (e.sealed) {
      if (G.time - (e.clank || 0) > 1.4) {
        e.clank = G.time;
        toast(e.type === 'furnace' ? 'The shield is still up' : 'The gate stays shut');
        SFX.deny();
      }
      return;
    }
    var eff = e.armor * (1 - ap);
    var dealt = dmg * (1 - eff);
    e.hp -= dealt;
    e.flash = 0.09;
    if (e.type === 'grunt' || e.type === 'buggy') {
      var push = e.type === 'grunt' ? 10 : 4;
      var nx = e.x + Math.cos(ang) * push;
      var ny = e.y + Math.sin(ang) * push;
      var sec = sectionAt(e.sc, e.sr);
      if (sec && canOccupy(nx, ny, e.rad, sec, false)) { e.x = nx; e.y = ny; }
    }
    if (e.hp <= 0) killEnemy(e);
    else SFX.hit();
  }

  function killEnemy(e) {
    if (e.dead) return;
    e.dead = true;
    e.hp = 0;
    G.kills++;
    var sec = sectionAt(e.sc, e.sr);
    if (e.type === 'grunt') {
      puff(e.x, e.y, e.shirt, e.sc, e.sr);
      SFX.pop();
    } else if (e.type !== 'kiln' && e.type !== 'ram' && e.type !== 'furnace' && e.type !== 'railgun') {
      boom(e.x, e.y, e.type === 'tank' || e.type === 'vent', e.sc, e.sr);
    }
    if (sec) stampScorch(sec, e.x, e.y, e.type === 'kiln' || e.type === 'ram' || e.type === 'furnace' ? 70 : e.type === 'grunt' ? 16 : 28);
    if (e.type === 'kiln' || e.type === 'ram' || e.type === 'furnace') {
      boom(e.x, e.y, true, e.sc, e.sr);
      beginEnding(e);
      return;
    }
    if (sec && sec.fortress) openFortressGate(sec);
    burstScrap(e.x, e.y, e.scrap, e.sc, e.sr);
    saveNow();
  }

  function openFortressGate(sec) {
    var guns = sec.enemies.filter(function (e) { return e.wallGun; });
    if (!guns.length || guns.some(function (e) { return !e.dead; })) return;
    if (sec.gateOpen) return;
    sec.gateOpen = true;
    sec.open.n = true;
    var rows = sec.rows.map(function (row) { return row.split(''); });
    for (var r = 0; r <= 2; r++) {
      for (var c = 7; c <= 12; c++) if (rows[r]) rows[r][c] = '=';
    }
    sec.rows = rows.map(function (row) { return row.join(''); });
    banner('The gate is open. The Furnace is ahead.');
    SFX.upgrade();
  }

  function beginEnding(e) {
    if (G.mode === 'ending' || G.mode === 'win' || G.mode === 'levelcard') return;
    G.mode = 'ending';
    G.won = G.level >= 2;
    G.ending = { t: 0, x: e.x, y: e.y, sc: e.sc, sr: e.sr, pops: 0, next: G.level < 2 };
    var bonus = scaleScrap(8);
    G.scrap += bonus;
    G.pop = 1;
    toast('+' + bonus + ' scrap');
    G.bullets.length = 0;
    G.mortars.length = 0;
    G.shake = 14;
    SFX.win();
    saveNow();
  }

  function boom(x, y, big, sc, sr) {
    var n = big ? 26 : 14;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var s = (big ? 90 : 40) + Math.random() * (big ? 220 : 140);
      G.particles.push({
        kind: 'spark', x: x, y: y,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 0.3 + Math.random() * 0.35, max: 0.65,
        size: (big ? 4 : 2) + Math.random() * 3,
        color: Math.random() < 0.45 ? '#ffb15a' : (Math.random() < 0.5 ? '#fff1c9' : '#e25b34'),
        sc: sc, sr: sr
      });
    }
    G.particles.push({ kind: 'ring', x: x, y: y, life: 0.35, max: 0.35, size: big ? 86 : 40, color: 'rgba(255,226,170,0.9)', sc: sc, sr: sr });
    G.particles.push({ kind: 'ring', x: x, y: y, life: 0.5, max: 0.5, size: big ? 120 : 64, color: 'rgba(255,110,50,0.55)', sc: sc, sr: sr });
    G.shake = Math.min(16, G.shake + (big ? 8 : 4));
    SFX.explosion(!!big);
    var sec = sectionAt(sc, sr);
    if (sec) stampScorch(sec, x, y, big ? 46 : 24);
  }

  function puff(x, y, color, sc, sr) {
    for (var i = 0; i < 8; i++) {
      var a = Math.random() * Math.PI * 2;
      var s = 30 + Math.random() * 70;
      G.particles.push({
        kind: 'spark', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20,
        life: 0.35, max: 0.35, size: 3, color: color, sc: sc, sr: sr
      });
    }
  }

  function burstScrap(x, y, total, sc, sr) {
    var n = Math.min(5, total);
    var left = total;
    for (var i = 0; i < n; i++) {
      var v = i === n - 1 ? left : Math.max(1, Math.round(total / n));
      if (i < n - 1) left -= v;
      if (v <= 0) continue;
      var a = Math.random() * Math.PI * 2;
      var s = 30 + Math.random() * 50;
      G.pickups.push({
        id: 'drop' + G.time + ':' + i + ':' + Math.random(),
        x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        v: v, spin: Math.random() * 6, age: 0,
        sc: sc, sr: sr, map: false, gone: false
      });
    }
  }

  function stampScorch(sec, x, y, rad) {
    var d = sec.decal.getContext('2d');
    var g = d.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, 'rgba(28,22,16,0.5)');
    g.addColorStop(1, 'rgba(28,22,16,0)');
    d.fillStyle = g;
    d.beginPath();
    d.arc(x, y, rad, 0, Math.PI * 2);
    d.fill();
  }

  function fadeDecal(sec) {
    var d = sec.decal.getContext('2d');
    d.globalCompositeOperation = 'destination-out';
    d.fillStyle = 'rgba(0,0,0,0.012)';
    d.fillRect(0, 0, W, H);
    d.globalCompositeOperation = 'source-over';
  }

  function stampTread() {
    var sp = Math.hypot(G.vx, G.vy);
    if (sp < 40 || G.mode !== 'play') return;
    var sec = current();
    var d = sec.decal.getContext('2d');
    var px = Math.cos(G.body + Math.PI / 2) * 10;
    var py = Math.sin(G.body + Math.PI / 2) * 10;
    d.fillStyle = 'rgba(30,28,20,0.28)';
    d.beginPath();
    d.ellipse(G.x + px, G.y + py, 5, 3, G.body, 0, Math.PI * 2);
    d.ellipse(G.x - px, G.y - py, 5, 3, G.body, 0, Math.PI * 2);
    d.fill();
  }

  function hasLOS(x1, y1, x2, y2, sec) {
    var dist = Math.hypot(x2 - x1, y2 - y1);
    var steps = Math.ceil(dist / 14);
    for (var i = 1; i < steps; i++) {
      var t = i / steps;
      if (pointSolid(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, sec)) return false;
    }
    return true;
  }

  function moveEntity(ent, dx, dy, rad, sec, isPlayer) {
    if (dx) {
      if (canOccupy(ent.x + dx, ent.y, rad, sec, isPlayer)) ent.x += dx;
      else if (isPlayer) ent.vx = 0;
    }
    if (dy) {
      if (canOccupy(ent.x, ent.y + dy, rad, sec, isPlayer)) ent.y += dy;
      else if (isPlayer) ent.vy = 0;
    }
  }

  function muzzlePoint() {
    var ang = G.turret;
    var x = G.x + Math.cos(ang) * 30;
    var y = G.y + Math.sin(ang) * 30;
    var sec = current();
    if (pointSolid(x, y, sec)) {
      x = G.x + Math.cos(ang) * 16;
      y = G.y + Math.sin(ang) * 16;
    }
    return { x: x, y: y, ang: ang };
  }

  function desiredAim() {
    if (G.padAim) return Math.atan2(G.padAy, G.padAx);
    if (G.mouse.inside) return Math.atan2(G.mouse.y - G.y, G.mouse.x - G.x);
    return G.body;
  }

  function updateAim(dt) {
    var maxTurn = 14 * dt;
    G.turret = turnToward(G.turret, desiredAim(), maxTurn);
  }

  function tryTransition() {
    if (G.mode !== 'play') return;
    var sec = current();
    var rad = 15;
    var dir = null;
    if (sec.open.e && G.x > W - 26 && inHMouth(G.y, rad)) dir = 'e';
    else if (sec.open.w && G.x < 26 && inHMouth(G.y, rad)) dir = 'w';
    else if (sec.open.s && G.y > H - 26 && inVMouth(G.x, rad)) dir = 's';
    else if (sec.open.n && G.y < 26 && inVMouth(G.x, rad)) dir = 'n';
    if (!dir) return;
    var dc = dir === 'e' ? 1 : dir === 'w' ? -1 : 0;
    var dr = dir === 's' ? 1 : dir === 'n' ? -1 : 0;
    var next = sectionAt(G.section.c + dc, G.section.r + dr);
    if (!next) return;
    G.pickups.forEach(function (p) {
      if (p.sc === sec.c && p.sr === sec.r) { p.vx = 0; p.vy = 0; }
    });
    G.bullets = G.bullets.filter(function (b) { return b.sc !== sec.c || b.sr !== sec.r; });
    G.mortars = G.mortars.filter(function (m) { return m.sc !== sec.c || m.sr !== sec.r; });
    G.mode = 'trans';
    G.trans = {
      fromC: sec.c, fromR: sec.r,
      toC: next.c, toR: next.r,
      dir: dir, t: 0, dur: 0.46,
      x: G.x, y: G.y
    };
    SFX.ui();
  }

  function finishTransition() {
    var tr = G.trans;
    var land = landingOf(tr);
    G.section.c = tr.toC;
    G.section.r = tr.toR;
    G.x = land.x;
    G.y = land.y;
    var sec = current();
    var spot = settle(sec, G.x, G.y, 15, true);
    G.x = spot.x; G.y = spot.y;
    G.entry = { x: G.x, y: G.y };
    G.visited[keyOf(sec.c, sec.r)] = true;
    G.iframes = Math.max(G.iframes, 0.7);
    G.mode = 'play';
    G.trans = null;
    banner(sec.name);
    saveNow();
  }

  function landingOf(tr) {
    if (tr.dir === 'e') return { x: 72, y: tr.y };
    if (tr.dir === 'w') return { x: W - 72, y: tr.y };
    if (tr.dir === 's') return { x: tr.x, y: 72 };
    return { x: tr.x, y: H - 72 };
  }
  function wrappedOf(tr) {
    if (tr.dir === 'e') return { x: tr.x - W, y: tr.y };
    if (tr.dir === 'w') return { x: tr.x + W, y: tr.y };
    if (tr.dir === 's') return { x: tr.x, y: tr.y - H };
    return { x: tr.x, y: tr.y + H };
  }
  function playerScreenPos() {
    if (G.mode !== 'trans' || !G.trans) return { x: G.x, y: G.y };
    var tr = G.trans;
    var e = smooth(clamp(tr.t / tr.dur, 0, 1));
    var sx = tr.x, sy = tr.y;
    if (tr.dir === 'e') sx = tr.x - e * W;
    if (tr.dir === 'w') sx = tr.x + e * W;
    if (tr.dir === 's') sy = tr.y - e * H;
    if (tr.dir === 'n') sy = tr.y + e * H;
    var land = landingOf(tr);
    var wrap = wrappedOf(tr);
    sx += (land.x - wrap.x) * e;
    sy += (land.y - wrap.y) * e;
    return { x: sx, y: sy };
  }

  function updatePlay(dt) {
    var sec = current();
    G.playTime += dt;
    G.iframes = Math.max(0, G.iframes - dt);
    G.recoil = Math.max(0, G.recoil - dt * 28);
    G.muzzle = Math.max(0, G.muzzle - dt * 10);
    G.pop *= Math.exp(-5 * dt);
    if (G.banner.t > 0) G.banner.t -= dt;
    if (G.toast.t > 0) G.toast.t -= dt;
    updateAim(dt);

    var ix = 0, iy = 0;
    if (down.KeyA || down.ArrowLeft) ix -= 1;
    if (down.KeyD || down.ArrowRight) ix += 1;
    if (down.KeyW || down.ArrowUp) iy -= 1;
    if (down.KeyS || down.ArrowDown) iy += 1;
    ix += G.padLX;
    iy += G.padLY;
    if (DEV && G.bot) {
      ix += G.bot.x || 0;
      iy += G.bot.y || 0;
    }
    var il = Math.hypot(ix, iy);
    if (il > 1) { ix /= il; iy /= il; }
    var st = stats();
    var slow = tileAt(G.x, G.y, sec) === 'r' ? 0.62 : 1;
    var tx = ix * st.speed * slow;
    var ty = iy * st.speed * slow;
    G.vx = approach(G.vx, tx, st.accel * dt);
    G.vy = approach(G.vy, ty, st.accel * dt);
    var steps = 4;
    for (var s = 0; s < steps; s++) moveEntity(G, G.vx * dt / steps, G.vy * dt / steps, 15, sec, true);
    var sp = Math.hypot(G.vx, G.vy);
    if (sp > 28) {
      G.body = turnToward(G.body, Math.atan2(G.vy, G.vx), st.turn * dt);
      G.tread += sp * dt * 0.11;
    }
    stampTread();
    if (sp > 50 && Math.random() < dt * 14) {
      G.particles.push({
        kind: 'dust', sc: sec.c, sr: sec.r,
        x: G.x - Math.cos(G.body) * 14, y: G.y - Math.sin(G.body) * 14,
        vx: (Math.random() - 0.5) * 20, vy: (Math.random() - 0.5) * 20,
        life: 0.35, max: 0.35, size: 4, color: 'rgba(80,70,50,0.35)'
      });
    }

    var wantMg = !G.latch && (down.KeyJ || G.mouse.l || G.padRT > 0.45 || (DEV && G.bot && G.bot.mg));
    var wantCannon = !G.latch && (down.KeyK || down.Space || G.mouse.r || G.padA || G.padRB || G.padLT > 0.45 || (DEV && G.bot && G.bot.cannon));
    G.mgCd = Math.max(0, G.mgCd - dt);
    var prevC = G.cannonCd;
    G.cannonCd = Math.max(0, G.cannonCd - dt);
    if (prevC > 0.05 && G.cannonCd === 0 && G.playTime > 0.4) SFX.ready();
    if (wantMg && G.mgCd <= 0) {
      var mz = muzzlePoint();
      var spread = (Math.random() - 0.5) * 0.07;
      var ang = mz.ang + spread;
      var spd = 640;
      G.bullets.push({
        x: mz.x, y: mz.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        r: 2.5, dmg: st.mgDmg, ap: 0.08, team: 'player', kind: 'mg',
        life: 1.45, sc: sec.c, sr: sec.r, color: '#fff3c4'
      });
      G.mgCd = 1 / st.mgRate;
      G.muzzle = Math.max(G.muzzle, 0.7);
      G.recoil = Math.max(G.recoil, 2.2);
      G.particles.push({
        kind: 'spark', x: mz.x, y: mz.y,
        vx: Math.cos(ang + 1.6) * 70, vy: Math.sin(ang + 1.6) * 70,
        life: 0.25, max: 0.25, size: 2, color: '#e6c15a', sc: sec.c, sr: sec.r
      });
      SFX.mg();
    }
    if (wantCannon && G.cannonCd <= 0) {
      var mz2 = muzzlePoint();
      var spd2 = 430;
      G.bullets.push({
        x: mz2.x, y: mz2.y,
        vx: Math.cos(mz2.ang) * spd2, vy: Math.sin(mz2.ang) * spd2,
        r: 5, dmg: st.cannonDmg, ap: 0.78, team: 'player', kind: 'cannon',
        life: 2.1, sc: sec.c, sr: sec.r, color: '#ffe08a',
        splash: st.splash, splashDmg: st.splashDmg
      });
      G.cannonCd = st.cannonReload;
      G.muzzle = 1;
      G.recoil = 8;
      G.shake = Math.min(14, G.shake + 5);
      G.vx -= Math.cos(mz2.ang) * 40;
      G.vy -= Math.sin(mz2.ang) * 40;
      SFX.cannon();
    }

    updateEnemies(dt, sec);
    updateBullets(dt, sec);
    updateMortars(dt, sec);
    updatePickups(dt, sec);
    updateBugs(dt, sec);
    if (sec.foundry && Math.random() < dt * 8) {
      G.particles.push({
        kind: 'spark', sc: sec.c, sr: sec.r,
        x: 600 + Math.random() * 280, y: 180 + Math.random() * 280,
        vx: (Math.random() - 0.5) * 12, vy: -20 - Math.random() * 30,
        life: 0.8, max: 0.8, size: 2, color: '#ff9a45'
      });
    }
    fadeDecal(sec);
    tryTransition();
  }

  function updateEnemies(dt, sec) {
    sec.enemies.forEach(function (e) {
      if (e.dead) return;
      e.flash = Math.max(0, e.flash - dt);
      e.walk += dt;
      var dx = G.x - e.x, dy = G.y - e.y;
      var dist = Math.hypot(dx, dy) || 1;
      var aim = Math.atan2(dy, dx);
      if (e.type === 'grunt') updateGrunt(e, dt, sec, dx, dy, dist, aim);
      else if (e.type === 'buggy') updateBuggy(e, dt, sec, dx, dy, dist, aim);
      else if (e.type === 'tank' || e.type === 'turret') updateArmored(e, dt, sec, dx, dy, dist, aim);
      else if (e.type === 'mortar') updateMortarTurret(e, dt, sec, dist, aim);
      else if (e.type === 'mgpost') updateMgPost(e, dt, sec, dist, aim);
      else if (e.type === 'ram') updateRam(e, dt, sec, dx, dy, dist, aim);
      else if (e.type === 'railgun') updateRailgun(e, dt, sec, dx, dy, dist, aim);
      else if (e.type === 'vent') updateVent(e, dt, sec, dist, aim);
      else if (e.type === 'furnace') updateFurnace(e, dt, sec, dx, dy, dist, aim);
      else if (e.type === 'kiln') updateKiln(e, dt, sec, dx, dy, dist, aim);
      separate(e, sec, dt);
    });
  }

  function separate(e, sec, dt) {
    sec.enemies.forEach(function (o) {
      if (o === e || o.dead) return;
      var dx = e.x - o.x, dy = e.y - o.y;
      var d = Math.hypot(dx, dy);
      var min = e.rad + o.rad + 6;
      if (d > 0 && d < min) {
        moveEntity(e, dx / d * (min - d) * 2 * dt, dy / d * (min - d) * 2 * dt, e.rad, sec, false);
      }
    });
    var pdx = e.x - G.x, pdy = e.y - G.y;
    var pd = Math.hypot(pdx, pdy);
    var minP = e.rad + 18;
    if (pd > 0 && pd < minP && e.type !== 'kiln') {
      moveEntity(e, pdx / pd * 30 * dt, pdy / pd * 30 * dt, e.rad, sec, false);
    }
  }

  function steer(e, tx, ty, dt, sec) {
    var dx = tx - e.x, dy = ty - e.y;
    var d = Math.hypot(dx, dy) || 1;
    var sp = KIND[e.type].speed;
    if (sp <= 0) return;
    e.vx = approach(e.vx, dx / d * sp, 380 * dt);
    e.vy = approach(e.vy, dy / d * sp, 380 * dt);
    var before = Math.hypot(e.vx, e.vy);
    moveEntity(e, e.vx * dt, e.vy * dt, e.rad, sec, false);
    if (before > 12) e.body = turnToward(e.body, Math.atan2(e.vy, e.vx), 5 * dt);
    if (Math.hypot(e.vx, e.vy) < 10) e.stuck += dt;
    else e.stuck = 0;
    if (e.stuck > 0.9) {
      e.stuck = 0;
      e.side *= -1;
      moveEntity(e, Math.cos(e.body + 1.4) * 18, Math.sin(e.body + 1.4) * 18, e.rad, sec, false);
    }
  }

  function updateGrunt(e, dt, sec, dx, dy, dist, aim) {
    e.turret = aim;
    var prefer = 145;
    var tx, ty;
    if (dist < prefer - 10) { tx = e.x - dx / dist * 48; ty = e.y - dy / dist * 48; }
    else if (dist > prefer + 80) { tx = G.x; ty = G.y; }
    else {
      tx = e.x + Math.cos(aim + e.side * 1.57) * 36;
      ty = e.y + Math.sin(aim + e.side * 1.57) * 36;
    }
    steer(e, tx, ty, dt, sec);
    e.cooldown -= dt;
    if (e.cooldown <= 0 && dist < 250 && hasLOS(e.x, e.y, G.x, G.y, sec)) {
      var spread = (Math.random() - 0.5) * 0.42;
      enemyShot(e, aim + spread, 190, 6, 3.2, 2.2, '#f0d2a4');
      e.cooldown = 2.0 + Math.random() * 0.8;
      SFX.enemyGun();
    }
  }

  function updateBuggy(e, dt, sec, dx, dy, dist, aim) {
    e.turret = aim;
    var tx, ty;
    if (dist < 160) { tx = e.x - dx / dist * 40; ty = e.y - dy / dist * 40; }
    else { tx = G.x - dx / dist * 150; ty = G.y - dy / dist * 150; }
    steer(e, tx, ty, dt, sec);
    if (e.burst > 0) {
      e.gap -= dt;
      if (e.gap <= 0) {
        enemyShot(e, aim + (Math.random() - 0.5) * 0.18, 250, 8, 3.4, 1.8, '#ffd7a8');
        e.burst--;
        e.gap = 0.12;
        SFX.enemyGun();
      }
    } else {
      e.cooldown -= dt;
      if (e.cooldown <= 0 && dist < 360 && hasLOS(e.x, e.y, G.x, G.y, sec)) {
        e.burst = 3;
        e.gap = 0;
        e.cooldown = 2.05;
      }
    }
  }

  function updateArmored(e, dt, sec, dx, dy, dist, aim) {
    if (e.type === 'tank') {
      var prefer = 210;
      var tx = dist < prefer ? e.x - dx / dist * 30 : G.x - dx / dist * prefer;
      var ty = dist < prefer ? e.y - dy / dist * 30 : G.y - dy / dist * prefer;
      steer(e, tx, ty, dt, sec);
    }
    armoredGun(e, dt, sec, dist, aim, e.type === 'turret' ? 0.32 : 0.48, e.type === 'turret' ? 1.75 : 2.7, e.type === 'turret' ? 240 : 200, e.type === 'turret' ? 14 : 16, e.type === 'turret' ? 470 : 390);
  }

  function armoredGun(e, dt, sec, dist, aim, teleTime, cooldown, speed, dmg, range) {
    if (e.tele > 0) {
      e.tele -= dt;
      e.turret = e.lock;
      if (e.tele <= 0) {
        enemyShot(e, e.lock, speed, dmg, e.type === 'kiln' ? 9 : 7, range / speed + 0.45, '#ffb15a', 'shell');
        e.cooldown = cooldown;
        SFX.shell();
      }
    } else {
      e.turret = turnToward(e.turret, aim, 2.4 * dt);
      e.cooldown -= dt;
      if (e.cooldown <= 0 && dist < range && hasLOS(e.x, e.y, G.x, G.y, sec)) {
        e.tele = teleTime;
        e.lock = aim;
        e.turret = aim;
      }
    }
  }

  function updateMgPost(e, dt, sec, dist, aim) {
    e.turret = turnToward(e.turret, aim, 3 * dt);
    e.cooldown -= dt;
    if (e.cooldown <= 0 && dist < 280 && hasLOS(e.x, e.y, G.x, G.y, sec)) {
      enemyShot(e, aim + (Math.random() - 0.5) * 0.12, 280, 5, 2.6, 1.1, '#ffe7b0');
      e.cooldown = 0.28;
      SFX.enemyGun();
    }
  }

  function updateRam(e, dt, sec, dx, dy, dist, aim) {
    if (e.phase === 'windup') {
      e.wind -= dt;
      e.body = e.lock;
      e.turret = e.lock;
      e.vx = 0;
      e.vy = 0;
      if (e.wind <= 0) {
        e.phase = 'charge';
        e.chargeT = 0.85;
        e.vx = Math.cos(e.lock) * 420;
        e.vy = Math.sin(e.lock) * 420;
      }
    } else if (e.phase === 'charge') {
      e.chargeT -= dt;
      var beforeX = e.x, beforeY = e.y;
      moveEntity(e, e.vx * dt, e.vy * dt, e.rad, sec, false);
      var moved = Math.hypot(e.x - beforeX, e.y - beforeY);
      if (e.x < 260) e.x = 260;
      if (e.chargeT <= 0 || moved < 40 * dt || e.x <= 260) {
        e.phase = 'cruise';
        e.chargeCd = 4.2;
        e.vx *= 0.15;
        e.vy *= 0.15;
      }
    } else {
      var tx = G.x, ty = G.y;
      if (dist < 300) { tx = e.x - dx / dist * 120; ty = e.y - dy / dist * 120; }
      tx = clamp(tx, 300, W - 160);
      ty = clamp(ty, 160, H - 130);
      steer(e, tx, ty, dt, sec);
      e.body = turnToward(e.body, Math.atan2(e.vy, e.vx) || aim, 1.1 * dt);
      e.turret = turnToward(e.turret, aim, 0.8 * dt);
      e.chargeCd -= dt;
      if (e.chargeCd <= 0 && dist < 560 && dist > 80) {
        e.phase = 'windup';
        e.wind = 1.2;
        e.lock = aim;
        e.body = aim;
        e.turret = aim;
      }
      armoredGun(e, dt, sec, dist, aim, 0.4, 2.4, 180, 14, 480);
    }
    if (dist < e.rad + 4 && G.mode === 'play') {
      hurtPlayer(e.phase === 'charge' ? 16 : 8);
      var push = e.phase === 'charge' ? 48 : 28;
      var nx = G.x + (dx / dist) * push;
      var ny = G.y + (dy / dist) * push;
      if (canOccupy(nx, ny, 15, sec, true)) { G.x = nx; G.y = ny; }
      G.iframes = Math.max(G.iframes, e.phase === 'charge' ? 0.85 : 0.55);
    }
  }

  function dropMortar(sec, x, y, fuse, hit, dmg) {
    G.mortars.push({
      x: clamp(x, 36, W - 36),
      y: clamp(y, 36, H - 36),
      t: fuse, max: fuse, hit: hit, dmg: dmg,
      sc: sec.c, sr: sec.r
    });
  }

  function updateMortarTurret(e, dt, sec, dist, aim) {
    e.turret = turnToward(e.turret, aim, 1.8 * dt);
    e.mortarCd -= dt;
    if (e.mortarCd <= 0 && dist < 420 && hasLOS(e.x, e.y, G.x, G.y, sec)) {
      dropMortar(sec, G.x, G.y, 1.15, 36, 12);
      e.mortarCd = 3.3;
      SFX.mortar();
    }
  }

  function updateRailgun(e, dt, sec, dx, dy, dist, aim) {
    e.x += e.slideDir * e.rad * 0 + KIND.railgun.speed * dt * e.slideDir;
    if (e.x > 760) { e.x = 760; e.slideDir = -1; }
    if (e.x < 200) { e.x = 200; e.slideDir = 1; }
    e.y = 78;
    e.turret = turnToward(e.turret, aim, 1.4 * dt);
    armoredGun(e, dt, sec, dist, aim, 0.45, 1.7, 210, 18, 620);
    e.mortarCd -= dt;
    if (e.mortarCd <= 0 && dist < 640) {
      var px = -dy / (dist || 1), py = dx / (dist || 1);
      dropMortar(sec, G.x, G.y, 1.0, 36, 16);
      dropMortar(sec, G.x + px * 120, G.y + py * 120, 1.0, 36, 16);
      dropMortar(sec, G.x - px * 120, G.y - py * 120, 1.0, 36, 16);
      e.mortarCd = 5.4;
      SFX.mortar();
    }
  }

  function updateVent(e, dt, sec, dist, aim) {
    e.turret = turnToward(e.turret, aim, 1.6 * dt);
    armoredGun(e, dt, sec, dist, aim, 0.35, 2.3, 200, 12, 460);
  }

  function furnaceVolley(sec, dx, dy, dist, count) {
    var px = -dy / (dist || 1), py = dx / (dist || 1);
    dropMortar(sec, G.x, G.y, 1.05, 34, 14);
    for (var i = 1; i < count; i++) {
      var side = (i % 2 === 1 ? 1 : -1) * Math.ceil(i / 2);
      dropMortar(sec, G.x + px * 120 * side, G.y + py * 120 * side, 1.05, 34, 14);
    }
    SFX.mortar();
  }

  function updateFurnace(e, dt, sec, dx, dy, dist, aim) {
    var ventsLeft = false;
    sec.enemies.forEach(function (v) { if (v.type === 'vent' && !v.dead) ventsLeft = true; });
    e.sealed = ventsLeft;
    if (!ventsLeft && !e.opened) {
      e.opened = true;
      banner('The vents are gone. The Furnace is open.');
    }
    if (!e.sealed && !e.enraged && e.hp <= e.maxHp * 0.45) {
      e.enraged = true;
      banner('The Furnace roars');
      G.shake = Math.min(16, G.shake + 10);
    }
    if (!e.sealed) {
      var tx = clamp(G.x, 220, W - 220);
      var ty = clamp(G.y, 160, 360);
      if (dist < 180) { tx = e.x - dx / dist * 40; ty = e.y - dy / dist * 40; }
      steer(e, tx, ty, dt, sec);
      armoredGun(e, dt, sec, dist, aim, 0.4, e.enraged ? 1.5 : 2.2, 190, e.enraged ? 16 : 13, 520);
    } else {
      e.turret = turnToward(e.turret, aim, 0.8 * dt);
    }
    e.mortarCd -= dt;
    if (e.mortarCd <= 0 && dist < 620) {
      furnaceVolley(sec, dx, dy, dist, e.sealed ? 2 : (e.enraged ? 4 : 3));
      e.mortarCd = e.enraged ? 3.2 : 4.3;
    }
    if (!e.sealed) {
      e.sweepCd -= dt;
      if (!e.sweep && e.sweepCd <= 0) {
        e.sweep = { ang: aim - 0.9, t: 0.9, firing: false, dir: 1 };
        e.sweepCd = e.enraged ? 3.3 : 5.0;
      }
      if (e.sweep) {
        e.sweep.ang += (e.enraged ? 1.7 : 1.15) * dt * e.sweep.dir;
        e.sweep.t -= dt;
        if (!e.sweep.firing && e.sweep.t <= 0) {
          e.sweep.firing = true;
          e.sweep.t = 0.42;
        } else if (e.sweep.firing) {
          var pang = Math.atan2(G.y - e.y, G.x - e.x);
          if (Math.abs(angDiff(e.sweep.ang, pang)) < 0.42 && dist < 460) hurtPlayer(e.enraged ? 11 : 8);
          if (e.sweep.t <= 0) e.sweep = null;
        }
      }
    }
  }

  function updateKiln(e, dt, sec, dx, dy, dist, aim) {
    if (!e.enraged && e.hp <= e.maxHp * 0.5) {
      e.enraged = true;
      G.enraged = true;
      spawnAdds(sec);
      banner('The Kiln burns hotter');
      G.shake = Math.min(16, G.shake + 8);
      saveNow();
    }
    var tx = G.x, ty = G.y;
    if (dist < 190) { tx = e.x - dx / dist * 50; ty = e.y - dy / dist * 50; }
    tx = clamp(tx, 480, 860);
    ty = clamp(ty, 170, 470);
    steer(e, tx, ty, dt, sec);
    var cd = e.enraged ? 1.35 : 1.85;
    armoredGun(e, dt, sec, dist, aim, 0.42, cd, 190, 13, 540);
    e.mortarCd -= dt;
    if (e.mortarCd <= 0 && dist < 560) {
      var count = e.enraged ? 3 : 2;
      var px = -dy / dist, py = dx / dist;
      var gap = 130;
      dropMortar(sec, G.x, G.y, 1.05, 34, 14);
      for (var i = 1; i < count; i++) {
        var side = (i % 2 === 1 ? 1 : -1) * Math.ceil(i / 2);
        dropMortar(sec, G.x + px * gap * side, G.y + py * gap * side, 1.05, 34, 14);
      }
      e.mortarCd = e.enraged ? 3.6 : 4.8;
      SFX.mortar();
    }
  }

  function enemyShot(e, ang, speed, dmg, rad, life, color, kind) {
    var x = e.x + Math.cos(ang) * (e.rad + 8);
    var y = e.y + Math.sin(ang) * (e.rad + 8);
    G.bullets.push({
      x: x, y: y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
      r: rad, dmg: dmg, team: 'enemy', kind: kind || 'gun',
      life: life, sc: e.sc, sr: e.sr, color: color, ap: 0
    });
  }

  function updateBullets(dt, sec) {
    for (var i = G.bullets.length - 1; i >= 0; i--) {
      if (G.mode !== 'play') break;
      var b = G.bullets[i];
      if (!b) break;
      if (b.sc !== sec.c || b.sr !== sec.r) continue;
      b.life -= dt;
      var dist = Math.hypot(b.vx, b.vy) * dt;
      var steps = Math.max(1, Math.ceil(dist / 8));
      var dead = b.life <= 0;
      var exploded = false;
      for (var s = 0; s < steps && !dead; s++) {
        b.x += b.vx * dt / steps;
        b.y += b.vy * dt / steps;
        if (b.x < -20 || b.y < -20 || b.x > W + 20 || b.y > H + 20) { dead = true; break; }
        if (pointSolid(b.x, b.y, sec)) {
          if (b.kind === 'cannon') { splashAt(b, sec); exploded = true; }
          else sparkAt(b.x, b.y, b.color, sec);
          dead = true;
          break;
        }
        if (b.team === 'player') {
          for (var ei = 0; ei < sec.enemies.length; ei++) {
            var e = sec.enemies[ei];
            if (e.dead) continue;
            if (Math.hypot(e.x - b.x, e.y - b.y) < e.rad + b.r) {
              if (b.kind === 'cannon') { splashAt(b, sec, e); exploded = true; }
              else {
                hurtEnemy(e, b.dmg, b.ap, Math.atan2(b.vy, b.vx));
                sparkAt(b.x, b.y, '#fff1c4', sec);
              }
              dead = true;
              break;
            }
          }
        } else if (Math.hypot(G.x - b.x, G.y - b.y) < 15 + b.r) {
          hurtPlayer(b.dmg);
          sparkAt(b.x, b.y, b.color, sec);
          dead = true;
        }
      }
      if (dead && b.kind === 'cannon' && !exploded && G.mode === 'play') splashAt(b, sec);
      if (b.kind === 'cannon' && !dead && Math.random() < 0.8) {
        G.particles.push({
          kind: 'spark', x: b.x, y: b.y, vx: 0, vy: 0,
          life: 0.15, max: 0.15, size: 3, color: 'rgba(255,200,120,0.8)',
          sc: sec.c, sr: sec.r
        });
      }
      if (dead && G.bullets[i] === b) G.bullets.splice(i, 1);
    }
    if (G.bullets.length > 90) G.bullets.splice(0, G.bullets.length - 90);
  }

  function splashAt(b, sec, direct) {
    var ang = Math.atan2(b.vy, b.vx);
    if (direct) hurtEnemy(direct, b.dmg, b.ap, ang);
    sec.enemies.forEach(function (e) {
      if (e.dead || e === direct) return;
      var d = Math.hypot(e.x - b.x, e.y - b.y);
      var rad = b.splash + e.rad * 0.25;
      if (d < rad) hurtEnemy(e, b.splashDmg * (1 - d / rad), b.ap, Math.atan2(e.y - b.y, e.x - b.x));
    });
    boom(b.x, b.y, false, sec.c, sec.r);
  }

  function sparkAt(x, y, color, sec) {
    for (var i = 0; i < 4; i++) {
      var a = Math.random() * Math.PI * 2;
      G.particles.push({
        kind: 'spark', x: x, y: y,
        vx: Math.cos(a) * 60, vy: Math.sin(a) * 60,
        life: 0.18, max: 0.18, size: 2, color: color, sc: sec.c, sr: sec.r
      });
    }
  }

  function updateMortars(dt, sec) {
    for (var i = G.mortars.length - 1; i >= 0; i--) {
      if (G.mode !== 'play') break;
      var m = G.mortars[i];
      if (!m || m.sc !== sec.c || m.sr !== sec.r) continue;
      m.t -= dt;
      if (m.t <= 0) {
        if (Math.hypot(G.x - m.x, G.y - m.y) < m.hit + 8) hurtPlayer(m.dmg);
        if (m) boom(m.x, m.y, false, m.sc, m.sr);
        if (G.mortars[i] === m) G.mortars.splice(i, 1);
        if (G.mode !== 'play') break;
      }
    }
  }

  function updatePickups(dt, sec) {
    for (var i = G.pickups.length - 1; i >= 0; i--) {
      var p = G.pickups[i];
      if (p.gone || p.sc !== sec.c || p.sr !== sec.r) continue;
      p.age += dt;
      p.spin += dt * 3;
      if (!p.map && p.age < 0.4) {
        var nx = p.x + p.vx * dt;
        var ny = p.y + p.vy * dt;
        if (!pointSolid(nx, ny, sec) && nx > 10 && ny > 10 && nx < W - 10 && ny < H - 10) {
          p.x = nx; p.y = ny;
          p.vx *= 1 - 2.2 * dt;
          p.vy *= 1 - 2.2 * dt;
        } else {
          p.vx = 0; p.vy = 0;
        }
      }
      var dx = G.x - p.x, dy = G.y - p.y;
      var d = Math.hypot(dx, dy);
      var reach = p.map ? 88 : 210;
      if ((p.map || p.age > 0.25) && d < reach && d > 0) {
        var pull = Math.min(d, (p.map ? 260 : 520) * dt);
        p.x += dx / d * pull;
        p.y += dy / d * pull;
      }
      if (d < 22) {
        G.scrap += p.v;
        G.pop = 1;
        G.floaters.push({ x: p.x, y: p.y, t: 0.8, max: 0.8, msg: '+' + p.v, sc: p.sc, sr: p.sr });
        SFX.pickup();
        if (p.map) p.gone = true;
        else G.pickups.splice(i, 1);
        saveNow();
      }
    }
  }

  function updateBugs(dt, sec) {
    sec.bugs.forEach(function (b) {
      b.x += Math.sin(G.time * 0.8 + b.s) * 22 * dt;
      b.y += Math.cos(G.time * 0.6 + b.s) * 16 * dt;
      if (b.x < 40) b.x = 40;
      if (b.y < 40) b.y = 40;
      if (b.x > W - 40) b.x = W - 40;
      if (b.y > H - 40) b.y = H - 40;
    });
  }

  function updateParticles(dt) {
    for (var i = G.particles.length - 1; i >= 0; i--) {
      var p = G.particles[i];
      p.life -= dt;
      if (p.life <= 0) { G.particles.splice(i, 1); continue; }
      p.x += (p.vx || 0) * dt;
      p.y += (p.vy || 0) * dt;
      if (p.kind === 'spark') {
        p.vx *= 1 - 1.5 * dt;
        p.vy *= 1 - 1.5 * dt;
      }
    }
    if (G.particles.length > 340) G.particles.splice(0, G.particles.length - 340);
    for (var f = G.floaters.length - 1; f >= 0; f--) {
      G.floaters[f].t -= dt;
      G.floaters[f].y -= 28 * dt;
      if (G.floaters[f].t <= 0) G.floaters.splice(f, 1);
    }
  }

  function updateTrans(dt) {
    G.trans.t += dt;
    if (G.trans.t >= G.trans.dur) finishTransition();
  }
  function updateDead(dt) {
    G.deadT -= dt;
    if (G.banner.t > 0) G.banner.t -= dt;
    if (G.deadT <= 0) {
      var sec = current();
      var spot = settle(sec, G.entry.x, G.entry.y, 15, true);
      G.x = spot.x; G.y = spot.y;
      G.vx = 0; G.vy = 0;
      var maxHp = stats().maxHp;
      G.hp = Math.max(32, Math.round(maxHp * 0.4));
      G.iframes = 2.3;
      G.mode = 'play';
      toast('Back on your treads. Hull is dented.');
    }
  }
  function updateEnding(dt) {
    var en = G.ending;
    if (!en) return;
    en.t += dt;
    if (en.t > 0.18 && en.pops < 1) { en.pops = 1; boom(en.x + 30, en.y - 10, true, en.sc, en.sr); }
    if (en.t > 0.45 && en.pops < 2) { en.pops = 2; boom(en.x - 24, en.y + 16, true, en.sc, en.sr); }
    if (en.t > 0.75 && en.pops < 3) { en.pops = 3; boom(en.x + 8, en.y + 8, true, en.sc, en.sr); }
    var doneAt = en.next ? 1.55 : 4.15;
    if (en.t > doneAt) {
      if (en.next) showLevelCard(G.level + 1);
      else {
        G.mode = 'win';
        G.won = true;
        document.getElementById('winStats').textContent =
          'You finished with ' + G.scrap + ' scrap. Mobility ' + G.up.mob +
          ' / 5, durability ' + G.up.dur + ' / 5, weapons ' + G.up.gun + ' / 5.';
        show('victory', true);
        saveNow();
      }
    }
  }

  function showLevelCard(index) {
    var pack = levelDef(index);
    G.mode = 'levelcard';
    G.pendingLevel = index;
    document.getElementById('levelEyebrow').textContent = 'Level ' + (index + 1);
    document.getElementById('levelTitle').textContent = pack.name;
    document.getElementById('levelBlurb').textContent = pack.blurb;
    show('levelcard', true);
    saveNow();
  }

  function advanceLevel() {
    if (G.mode !== 'levelcard') return;
    var keepHp = G.hp;
    show('levelcard', false);
    loadLevel(G.pendingLevel, { keepVitals: true });
    G.hp = keepHp;
    G.hpDisp = keepHp;
    G.mode = 'play';
    setLatch();
    banner(current().name);
    saveNow();
  }
  function updateAmbient(dt) {
    updateAim(dt);
    updateBugs(dt, current());
    if (G.banner.t > 0) G.banner.t -= dt;
  }

  function updateMusic(dt) {
    G.musicAcc += dt;
    if (G.musicAcc < 0.68) return;
    G.musicAcc = 0;
    G.degree += Math.random() < 0.5 ? -1 : 1;
    if (G.degree < 0) G.degree = 1;
    if (G.degree > 9) G.degree = 8;
    var steps = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
    var freq = 261.63 * Math.pow(2, steps[G.degree] / 12);
    SFX.note(freq);
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }
  function text(str, x, y, size, color, align) {
    ctx.font = '700 ' + size + 'px "Avenir Next", "Segoe UI", sans-serif';
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(14, 20, 16, 0.75)';
    ctx.strokeText(str, x, y);
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#16211a';
    ctx.fillRect(0, 0, W, H);
    var mag = G.shake * (reduceMotion ? 0.15 : 1);
    var sx = (Math.random() * 2 - 1) * mag;
    var sy = (Math.random() * 2 - 1) * mag;
    ctx.save();
    ctx.translate(sx, sy);
    if (G.mode === 'trans' && G.trans) {
      var e = smooth(clamp(G.trans.t / G.trans.dur, 0, 1));
      var from = sectionAt(G.trans.fromC, G.trans.fromR);
      var to = sectionAt(G.trans.toC, G.trans.toR);
      drawSection(from, offsetFor('from', G.trans.dir, e), false);
      drawSection(to, offsetFor('to', G.trans.dir, e), false);
      var pp = playerScreenPos();
      drawPlayer(pp.x, pp.y);
    } else {
      var pos = { x: G.x, y: G.y };
      drawSection(current(), { x: 0, y: 0 }, G.mode !== 'dead');
    }
    ctx.restore();
    drawVignette();
    if (G.mode !== 'title') drawHUD();
    if (G.mode === 'play' && G.mouse.inside) drawCrosshair(G.mouse.x, G.mouse.y);
    if (G.mode === 'ending') drawCalm();
    if (G.mode === 'dead') {
      text('Getting back up…', W / 2, H / 2, 28, '#f6f1e4', 'center');
    }
    canvas.style.cursor = (G.mode === 'play' && G.mouse.inside) ? 'none' : 'crosshair';
  }

  function offsetFor(which, dir, e) {
    var slideX = (dir === 'e' || dir === 'w') ? e * W : 0;
    var slideY = (dir === 'n' || dir === 's') ? e * H : 0;
    if (which === 'from') {
      return {
        x: dir === 'e' ? -slideX : dir === 'w' ? slideX : 0,
        y: dir === 's' ? -slideY : dir === 'n' ? slideY : 0
      };
    }
    return {
      x: dir === 'e' ? W - slideX : dir === 'w' ? -W + slideX : 0,
      y: dir === 's' ? H - slideY : dir === 'n' ? -H + slideY : 0
    };
  }

  function drawSection(sec, off, includePlayer) {
    if (!sec) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(off.x, off.y, W, H);
    ctx.clip();
    ctx.translate(off.x, off.y);
    drawTerrain(sec);
    if (sec.fortress) drawFortressRail(sec);
    ctx.drawImage(sec.decal, 0, 0);
    drawWarnings(sec);
    var sprites = collectSprites(sec);
    if (includePlayer) sprites.push({ y: G.y + 20, draw: function () { drawPlayer(G.x, G.y); } });
    sprites.sort(function (a, b) { return a.y - b.y; });
    for (var i = 0; i < sprites.length; i++) sprites[i].draw();
    drawBullets(sec);
    drawParticles(sec);
    drawFloaters(sec);
    if (G.mode === 'play') drawChevrons(sec);
    ctx.restore();
  }

  function drawCalm() {
    var en = G.ending;
    if (!en || en.next || en.t < 1.3) return;
    var k = clamp((en.t - 1.3) / 1.5, 0, 1);
    ctx.fillStyle = 'rgba(36, 92, 52, ' + (0.08 + k * 0.5) + ')';
    ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < 36; i++) {
      var grow = clamp((en.t - 1.45 - hash(i, 9, 1) * 1.3) / 0.55, 0, 1);
      if (grow <= 0) continue;
      var fx = 40 + hash(i, 9, 2) * (W - 80);
      var fy = 50 + hash(i, 9, 3) * (H - 90);
      var sway = Math.sin(G.time * 1.6 + i) * 2;
      ctx.fillStyle = FLOWER[i % FLOWER.length];
      ctx.beginPath();
      ctx.arc(fx + sway, fy, 2 + 5 * grow, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(fx + sway, fy, 1.2 * grow, 0, Math.PI * 2);
      ctx.fill();
    }
    for (var b = 0; b < 5; b++) {
      var wing = Math.abs(Math.sin(G.time * 8 + b)) * 3;
      var bx = (hash(b, 4, 1) * W + G.time * (18 + b * 6)) % W;
      var by = 70 + hash(b, 4, 2) * 360 + Math.sin(G.time + b) * 10;
      ctx.fillStyle = FLOWER[(b + 2) % FLOWER.length];
      ctx.beginPath();
      ctx.ellipse(bx - 4, by, 5, 2 + wing, -0.5, 0, Math.PI * 2);
      ctx.ellipse(bx + 4, by, 5, 2 + wing, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (k > 0.35) {
      text('The fire goes out.', W / 2, H / 2 - 8, 26, 'rgba(246,241,228,' + clamp((k - 0.35) / 0.4, 0, 1) + ')', 'center');
    }
  }

  function drawFortressRail(sec) {
    function span(x0, x1) {
      ctx.beginPath();
      ctx.moveTo(x0, 68); ctx.lineTo(x1, 68);
      ctx.moveTo(x0, 88); ctx.lineTo(x1, 88);
      ctx.stroke();
    }
    var gap0 = 7 * TILE, gap1 = 13 * TILE;
    ctx.strokeStyle = '#1c2126';
    ctx.lineWidth = 7;
    if (sec.gateOpen) { span(0, gap0); span(gap1, W); }
    else span(0, W);
    ctx.strokeStyle = '#c47a4a';
    ctx.lineWidth = 3;
    if (sec.gateOpen) { span(0, gap0); span(gap1, W); }
    else span(0, W);
  }

  function drawArch(x, y, c, r, sec) {
    var left = c > 0 && sec.rows[r][c - 1] === 'A';
    var right = c < COLS - 1 && sec.rows[r][c + 1] === 'A';
    var up = r > 0 && sec.rows[r - 1][c] === 'A';
    var down = r < ROWS - 1 && sec.rows[r + 1][c] === 'A';
    var across = left || right || !(up || down);
    ctx.fillStyle = '#8d4e34';
    if (across) {
      if (!left) ctx.fillRect(x + 2, y + 6, 9, TILE - 8);
      if (!right) ctx.fillRect(x + TILE - 11, y + 6, 9, TILE - 8);
    } else {
      if (!up) ctx.fillRect(x + 6, y + 2, TILE - 12, 9);
      if (!down) ctx.fillRect(x + 6, y + TILE - 11, TILE - 12, 9);
    }
    ctx.strokeStyle = '#5c3024';
    ctx.lineWidth = 5;
    ctx.beginPath();
    if (across) {
      ctx.moveTo(x, y + 10);
      ctx.quadraticCurveTo(x + TILE / 2, y - 8, x + TILE, y + 10);
    } else {
      ctx.moveTo(x + 10, y);
      ctx.quadraticCurveTo(x - 8, y + TILE / 2, x + 10, y + TILE);
    }
    ctx.stroke();
    ctx.fillStyle = '#3cba5c';
    ctx.beginPath();
    ctx.arc(x + (across ? 8 : TILE - 8), y + TILE - 8, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCrane(x, y) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(x + 18, y + 44, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5c4638';
    ctx.fillRect(x + 8, y + 30, 22, 14);
    ctx.strokeStyle = '#8d5a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 32); ctx.lineTo(x + 18, y - 18);
    ctx.moveTo(x + 26, y + 32); ctx.lineTo(x + 22, y - 18);
    ctx.moveTo(x + 16, y + 8); ctx.lineTo(x + 24, y + 8);
    ctx.moveTo(x + 20, y - 16); ctx.lineTo(x + 62, y - 4);
    ctx.stroke();
    ctx.strokeStyle = '#c9c3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 62, y - 4); ctx.lineTo(x + 62, y + 22);
    ctx.stroke();
    ctx.fillStyle = '#2a2422';
    ctx.fillRect(x + 56, y + 22, 12, 6);
    ctx.fillStyle = '#3cba5c';
    ctx.beginPath();
    ctx.arc(x + 12, y + 38, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawShed(x, y, c, r, sec) {
    var left = sec && c > 0 && sec.rows[r][c - 1] === 'H';
    var right = sec && c < COLS - 1 && sec.rows[r][c + 1] === 'H';
    ctx.fillStyle = '#6a4034';
    ctx.fillRect(x, y + 12, TILE, TILE - 12);
    ctx.strokeStyle = 'rgba(40, 22, 18, 0.55)';
    ctx.lineWidth = 1;
    for (var by = y + 18; by < y + TILE; by += 7) {
      ctx.beginPath();
      ctx.moveTo(x, by); ctx.lineTo(x + TILE, by);
      ctx.stroke();
    }
    ctx.fillStyle = '#3a342e';
    ctx.fillRect(x - (left ? 0 : 3), y + 6, TILE + (left ? 0 : 3) + (right ? 0 : 3), 8);
    if (!left && !right || (!left && (c % 3 === 1))) {
      ctx.fillStyle = '#1a1816';
      ctx.beginPath();
      ctx.arc(x + TILE / 2, y + 30, 11, Math.PI, 0);
      ctx.lineTo(x + TILE / 2 + 11, y + TILE - 2);
      ctx.lineTo(x + TILE / 2 - 11, y + TILE - 2);
      ctx.fill();
    }
    ctx.fillStyle = '#3cba5c';
    ctx.fillRect(x + 4, y + TILE - 8, 12, 7);
  }

  function drawBoxcar(x, y, c, r, sec) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x + 4, y + 30, TILE - 8, 8);
    ctx.fillStyle = '#7a4a38';
    roundRect(x + 4, y + 10, TILE - 8, 22, 3);
    ctx.fill();
    ctx.fillStyle = '#2a2422';
    ctx.fillRect(x + 8, y + 28, 8, 6);
    ctx.fillRect(x + TILE - 16, y + 28, 8, 6);
    ctx.fillStyle = '#d7c4a3';
    ctx.fillRect(x + 10, y + 14, 12, 8);
    ctx.strokeStyle = '#2f8f45';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 12);
    ctx.quadraticCurveTo(x + 20, y + 20, x + 36, y + 28);
    ctx.stroke();
  }

  function drawFortressPlate(x, y, c, r, gate) {
    ctx.fillStyle = gate ? '#6a3030' : (hash(c, r, 1) > 0.5 ? '#5a6168' : '#4e555c');
    ctx.fillRect(x, y, TILE, TILE);
    ctx.strokeStyle = '#1c2126';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
    ctx.fillStyle = gate ? '#e07070' : '#c8c2b8';
    ctx.beginPath();
    ctx.arc(x + 12, y + 12, 2.2, 0, Math.PI * 2);
    ctx.arc(x + TILE - 12, y + 12, 2.2, 0, Math.PI * 2);
    ctx.arc(x + 12, y + TILE - 12, 2.2, 0, Math.PI * 2);
    ctx.arc(x + TILE - 12, y + TILE - 12, 2.2, 0, Math.PI * 2);
    ctx.fill();
    if (gate) {
      ctx.fillStyle = '#3a1010';
      ctx.fillRect(x + TILE / 2 - 4, y + 6, 8, TILE - 12);
    } else if (hash(c, r, 3) > 0.72) {
      ctx.fillStyle = '#3cba5c';
      ctx.beginPath();
      ctx.arc(x + 24, y + TILE - 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawInteriorFloor(x, y, c, r, road, sec) {
    ctx.fillStyle = road ? '#3a414a' : (hash(c, r, 1) > 0.5 ? '#4c545e' : '#414850');
    ctx.fillRect(x, y, TILE, TILE);
    ctx.strokeStyle = 'rgba(18, 20, 24, 0.7)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1.5, y + 1.5, TILE - 3, TILE - 3);
    ctx.fillStyle = '#d5cbb8';
    ctx.beginPath();
    ctx.arc(x + 6, y + 6, 1.7, 0, Math.PI * 2);
    ctx.arc(x + TILE - 6, y + 6, 1.7, 0, Math.PI * 2);
    ctx.arc(x + 6, y + TILE - 6, 1.7, 0, Math.PI * 2);
    ctx.arc(x + TILE - 6, y + TILE - 6, 1.7, 0, Math.PI * 2);
    ctx.fill();
    if (!road && hash(c, r, 4) > 0.62) {
      ctx.fillStyle = '#1a1e24';
      ctx.fillRect(x + 12, y + 12, TILE - 24, TILE - 24);
      ctx.strokeStyle = '#6a737c';
      ctx.lineWidth = 1;
      for (var g = 16; g < TILE - 12; g += 5) {
        ctx.beginPath();
        ctx.moveTo(x + 12, y + g);
        ctx.lineTo(x + TILE - 12, y + g);
        ctx.stroke();
      }
    }
    if (hash(c, r, 7) > 0.48) {
      var pulse = 0.55 + 0.45 * Math.sin(G.time * 3 + c * 0.8 + r);
      ctx.strokeStyle = 'rgba(255,' + ((70 + pulse * 110) | 0) + ',24,' + (0.45 + pulse * 0.4) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + TILE - 8);
      ctx.lineTo(x + 16 + hash(c, r, 8) * 14, y + 24);
      ctx.lineTo(x + TILE - 8, y + 14);
      ctx.stroke();
    }
    if (road) {
      var left = c > 0 && sec.rows[r][c - 1] !== '=' && sec.rows[r][c - 1] !== 'A';
      var right = c < COLS - 1 && sec.rows[r][c + 1] !== '=' && sec.rows[r][c + 1] !== 'A';
      var up = r > 0 && sec.rows[r - 1][c] !== '=' && sec.rows[r - 1][c] !== 'A';
      var dn = r < ROWS - 1 && sec.rows[r + 1][c] !== '=' && sec.rows[r + 1][c] !== 'A';
      function bars(px, py, across) {
        for (var i = 0; i < 4; i++) {
          ctx.fillStyle = i % 2 ? '#16181c' : '#e0a045';
          if (across) ctx.fillRect(px + i * 12, py, 12, 8);
          else ctx.fillRect(px, py + i * 12, 8, 12);
        }
      }
      if (left) bars(x, y + 4, false);
      if (right) bars(x + TILE - 8, y + 4, false);
      if (up) bars(x + 4, y, true);
      if (dn) bars(x + 4, y + TILE - 8, true);
    }
  }

  function drawTerrain(sec) {
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var ch = sec.rows[r][c];
        var x = c * TILE, y = r * TILE;
        if (sec.interior) {
          drawInteriorFloor(x, y, c, r, ch === '=' || ch === 'A', sec);
          continue;
        }
        if (ch === '~') drawWater(x, y, c, r, sec);
        else if (ch === '=' || ch === 'A') {
          drawRoad(x, y, c, r, sec);
          if (ch === 'A') drawArch(x, y, c, r, sec);
        }
        else if (ch === '*') drawMetal(x, y, c, r);
        else if (ch === 'F' || ch === 'G') drawFortressPlate(x, y, c, r, ch === 'G');
        else if (ch === ',' || ch === 'r' || ch === 'W' || ch === 'B') drawDirt(x, y, c, r, ch === 'r');
        else drawGrass(x, y, c, r, ch === '+');
      }
    }
    for (var r2 = 0; r2 < ROWS; r2++) {
      for (var c2 = 0; c2 < COLS; c2++) {
        var prop = sec.rows[r2][c2];
        if (prop === '#') drawBuilding(c2 * TILE, r2 * TILE, c2, r2, sec);
        else if (prop === 'H') drawShed(c2 * TILE, r2 * TILE, c2, r2, sec);
      }
    }
  }

  function drawGrass(x, y, c, r, dense) {
    var th = theme();
    ctx.fillStyle = th.grass;
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = hash(c, r, 1) > 0.5 ? th.grassLo : th.grassHi;
    ctx.beginPath();
    ctx.ellipse(x + 8 + hash(c, r, 2) * 30, y + 10 + hash(c, r, 3) * 26, 18, 11, hash(c, r, 5) * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = th.tuft;
    for (var i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(
        x + 6 + hash(c, r, 10 + i) * 36,
        y + 8 + hash(c, r, 20 + i) * 30,
        6, 2.2, hash(c, r, 30 + i) * 3, 0, Math.PI * 2
      );
      ctx.fill();
    }
    var count = dense ? 5 : (hash(c, r, 4) > 0.8 ? 1 : 0);
    for (var f = 0; f < count; f++) {
      var fx = x + 8 + hash(c, r, 40 + f) * 32;
      var fy = y + 8 + hash(c, r, 50 + f) * 32;
      var sway = Math.sin(G.time * 1.5 + fx * 0.04) * 1.5;
      ctx.fillStyle = FLOWER[(hash(c, r, 60 + f) * (FLOWER.length - 0.001)) | 0];
      ctx.beginPath();
      ctx.arc(fx + sway, fy, dense ? 3.3 : 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(fx + sway, fy, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawDirt(x, y, c, r, rubble) {
    var gravel = rubble && theme().rails;
    ctx.fillStyle = gravel ? '#6a655c' : theme().dirt;
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = gravel
      ? (hash(c, r, 1) > 0.5 ? 'rgba(40, 36, 32, 0.45)' : 'rgba(180, 160, 130, 0.35)')
      : (hash(c, r, 1) > 0.5 ? 'rgba(120, 80, 40, 0.35)' : 'rgba(180, 140, 80, 0.3)');
    ctx.beginPath();
    ctx.ellipse(x + 12 + hash(c, r, 2) * 20, y + 14 + hash(c, r, 3) * 16, 14, 8, 0.4, 0, Math.PI * 2);
    ctx.fill();
    if (hash(c, r, 4) > 0.45) {
      ctx.fillStyle = 'rgba(50, 130, 60, 0.45)';
      ctx.beginPath();
      ctx.arc(x + 12 + hash(c, r, 5) * 20, y + 14 + hash(c, r, 6) * 18, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (gravel) {
      ctx.fillStyle = '#8a8174';
      for (var g = 0; g < 7; g++) {
        ctx.fillRect(x + 4 + hash(c, r, 20 + g) * 36, y + 6 + hash(c, r, 30 + g) * 32, 3, 2);
      }
      ctx.fillStyle = '#c47a4a';
      ctx.fillRect(x + 14, y + 20, 10, 3);
    } else if (rubble || hash(c, r, 7) > 0.72) {
      ctx.fillStyle = '#6e675f';
      ctx.beginPath();
      ctx.ellipse(x + 16 + hash(c, r, 8) * 16, y + 20, 7, 4, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a8178';
      ctx.fillRect(x + 28, y + 12, 8, 6);
    }
  }

  function drawRoad(x, y, c, r, sec) {
    ctx.fillStyle = theme().road;
    ctx.fillRect(x, y, TILE, TILE);
    ctx.strokeStyle = 'rgba(28, 30, 34, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    var x1 = x + hash(c, r, 1) * TILE;
    var y1 = y + hash(c, r, 2) * TILE;
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + (hash(c, r, 3) - 0.5) * 28, y1 + (hash(c, r, 4) - 0.5) * 18);
    ctx.stroke();
    if (hash(c, r, 5) > 0.42) {
      ctx.fillStyle = '#3c9a48';
      ctx.fillRect(x1 - 1, y1 - 1, 3, 2);
    }
    function track(cc, rr) {
      if (cc < 0 || rr < 0 || cc >= COLS || rr >= ROWS) return false;
      var t = sec.rows[rr][cc];
      return t === '=' || t === 'A';
    }
    var up = track(c, r - 1);
    var dn = track(c, r + 1);
    var lf = track(c - 1, r);
    var rt = track(c + 1, r);
    if (theme().rails && ((lf && rt) || (up && dn))) {
      ctx.strokeStyle = '#6a5344';
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (lf && rt) {
        ctx.moveTo(x, y + 16); ctx.lineTo(x + TILE, y + 16);
        ctx.moveTo(x, y + 32); ctx.lineTo(x + TILE, y + 32);
      } else {
        ctx.moveTo(x + 16, y); ctx.lineTo(x + 16, y + TILE);
        ctx.moveTo(x + 32, y); ctx.lineTo(x + 32, y + TILE);
      }
      ctx.stroke();
      ctx.strokeStyle = '#c47a4a';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#8a8178';
      if (lf && rt && c % 2 === 0) ctx.fillRect(x + 20, y + 12, 8, 24);
      if (up && dn && r % 2 === 0) ctx.fillRect(x + 12, y + 20, 24, 8);
    } else {
      ctx.fillStyle = theme().dash;
      if (lf && rt && !(up && dn) && c % 2 === 0) ctx.fillRect(x + 8, y + TILE / 2 - 2, 14, 3);
      if (up && dn && !(lf && rt) && r % 2 === 0) ctx.fillRect(x + TILE / 2 - 2, y + 8, 3, 14);
    }
    if (lf && rt && up && dn) {
      ctx.fillStyle = 'rgba(30, 30, 30, 0.35)';
      ctx.beginPath();
      ctx.arc(x + TILE / 2, y + TILE / 2, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawWater(x, y, c, r) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, TILE, TILE);
    ctx.clip();
    ctx.fillStyle = theme().water;
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = 'rgba(186, 240, 230, 0.28)';
    var shift = (G.time * 22 + hash(c, r, 1) * 30) % (TILE + 8) - 4;
    ctx.fillRect(x, y + shift, TILE, 4);
    if (hash(c, r, 2) > 0.5) {
      ctx.fillStyle = '#1e8a42';
      ctx.beginPath();
      ctx.ellipse(x + 24, y + 28, 9, 5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath();
      ctx.arc(x + 24, y + 26, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMetal(x, y, c, r) {
    ctx.fillStyle = hash(c, r, 1) > 0.5 ? '#3c3530' : '#332e2b';
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = '#5c554e';
    ctx.fillRect(x + 6, y + 6, 3, 3);
    ctx.fillRect(x + TILE - 9, y + TILE - 9, 3, 3);
    var pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(G.time * 3 + c + r));
    ctx.strokeStyle = 'rgba(255,' + ((120 + pulse * 90) | 0) + ',40,' + (0.25 + pulse * 0.55) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + TILE - 12);
    ctx.lineTo(x + 22, y + 20);
    ctx.lineTo(x + TILE - 8, y + 16);
    ctx.stroke();
  }

  function drawBuilding(x, y, c, r, sec) {
    var block = hash(c >> 1, r >> 1, 3);
    var edge = r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1;
    var thw = theme();
    ctx.fillStyle = edge ? thw.edge : (block > 0.55 ? thw.brick : thw.wall);
    ctx.fillRect(x, y, TILE, TILE);
    var south = !(r < ROWS - 1 && sec.rows[r + 1][c] === '#');
    var north = !(r > 0 && sec.rows[r - 1][c] === '#');
    var west = !(c > 0 && sec.rows[r][c - 1] === '#');
    var east = !(c < COLS - 1 && sec.rows[r][c + 1] === '#');
    ctx.fillStyle = '#241910';
    if (north) ctx.fillRect(x, y, TILE, 5);
    if (south) ctx.fillRect(x, y + TILE - 6, TILE, 6);
    if (west) ctx.fillRect(x, y, 5, TILE);
    if (east) ctx.fillRect(x + TILE - 5, y, 5, TILE);
    ctx.fillStyle = edge ? '#efe2c8' : thw.cap;
    if (north) ctx.fillRect(x + 5, y + 5, TILE - 10, 4);
    if (south) ctx.fillRect(x + 5, y + TILE - 10, TILE - 10, 4);
    if (west) ctx.fillRect(x + 5, y + 5, 4, TILE - 10);
    if (east) ctx.fillRect(x + TILE - 9, y + 5, 4, TILE - 10);
    if (south) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(x + 6, y + TILE - 16, TILE - 12, 6);
    }
    ctx.fillStyle = '#141a22';
    if (west) ctx.fillRect(x + 12, y + 16, 8, 10);
    if (east) ctx.fillRect(x + TILE - 20, y + 18, 8, 10);
    if (north && !edge) ctx.fillRect(x + 18, y + 14, 10, 7);
    if (edge) {
      ctx.fillStyle = '#8d4b32';
      if (r === 0) ctx.fillRect(x + 8, y + 18, TILE - 16, 5);
      if (r === ROWS - 1) ctx.fillRect(x + 8, y + TILE - 24, TILE - 16, 5);
      if (c === 0) ctx.fillRect(x + 16, y + 10, 5, TILE - 20);
      if (c === COLS - 1) ctx.fillRect(x + TILE - 22, y + 10, 5, TILE - 20);
    }
    if (!sec.interior && south && hash(c, r, 9) > 0.62) {
      ctx.strokeStyle = '#2f8f45';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 16, y + 10);
      ctx.quadraticCurveTo(x + 10, y + 26, x + 20, y + TILE - 8);
      ctx.stroke();
      ctx.fillStyle = '#3cba5c';
      ctx.beginPath();
      ctx.arc(x + 18, y + TILE - 12, 4, 0, Math.PI * 2);
      ctx.fill();
      if (hash(c, r, 11) > 0.7) {
        ctx.fillStyle = FLOWER[(hash(c, r, 12) * (FLOWER.length - 0.001)) | 0];
        ctx.beginPath();
        ctx.arc(x + 26, y + TILE - 10, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function collectSprites(sec) {
    var list = [];
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var ch = sec.rows[r][c];
        if (sec.interior && ch === 'T') continue;
        if (ch === 'T') {
          (function (x, y, cc, rr) {
            list.push({ y: y + TILE, draw: function () { drawTree(x, y, cc, rr); } });
          })(c * TILE, r * TILE, c, r);
        } else if (ch === 'C') {
          (function (x, y) {
            list.push({ y: y + TILE, draw: function () { drawCrane(x, y); } });
          })(c * TILE, r * TILE);
        } else if (ch === 'B') {
          (function (x, y) {
            list.push({ y: y + TILE, draw: function () { drawBoxcar(x, y); } });
          })(c * TILE, r * TILE);
        } else if (ch === 'W') {
          (function (x, y, cc, rr) {
            list.push({ y: y + TILE, draw: function () { drawWreck(x + TILE / 2, y + TILE / 2, cc, rr, 1, sec.interior); } });
          })(c * TILE, r * TILE, c, r);
        }
      }
    }
    sec.enemies.forEach(function (e) {
      list.push({ y: e.y + e.rad, draw: function () { drawEnemy(e); } });
    });
    G.pickups.forEach(function (p) {
      if (p.gone || p.sc !== sec.c || p.sr !== sec.r) return;
      list.push({ y: p.y, draw: function () { drawPickup(p); } });
    });
    sec.bugs.forEach(function (b) {
      list.push({ y: b.y, draw: function () { drawBug(b); } });
    });
    return list;
  }

  function drawTree(x, y, c, r) {
    var cx = x + TILE / 2, cy = y + TILE / 2 + 2;
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 12, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6d4e34';
    ctx.fillRect(cx - 3, cy, 6, 14);
    var greens = ['#1c7a38', '#2e9b46', '#57c062'];
    for (var i = 0; i < 3; i++) {
      ctx.fillStyle = greens[i];
      ctx.beginPath();
      ctx.arc(cx + Math.cos(i * 2.1) * 6, cy - 6 + Math.sin(i) * 3, 13 - i * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (hash(c, r, 4) > 0.45) {
      ctx.fillStyle = FLOWER[(hash(c, r, 5) * FLOWER.length) | 0];
      ctx.beginPath();
      ctx.arc(cx + 10, cy + 12, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawWreck(cx, cy, c, r, scale, bare) {
    var kind = (hash(c, r, 1) * 3) | 0;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((hash(c, r, 2) - 0.5) * 0.8);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 10, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    if (kind === 0) {
      ctx.fillStyle = '#7a4a38';
      roundRect(-16, -8, 32, 16, 4);
      ctx.fill();
      ctx.fillStyle = '#2c3138';
      ctx.fillRect(-12, -10, 6, 5);
      ctx.fillRect(-12, 5, 6, 5);
      ctx.fillRect(6, -10, 6, 5);
      ctx.fillRect(6, 5, 6, 5);
      ctx.fillStyle = '#9fd0d8';
      ctx.fillRect(-4, -5, 10, 8);
    } else if (kind === 1) {
      ctx.fillStyle = '#6e4638';
      roundRect(-18, -10, 36, 20, 4);
      ctx.fill();
      ctx.fillStyle = '#3a2a24';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(4, -2, 14, 4);
    } else {
      ctx.fillStyle = '#8a6a42';
      ctx.fillRect(-18, -9, 22, 18);
      ctx.fillStyle = '#d9c7a2';
      ctx.fillRect(2, -8, 16, 16);
      ctx.fillStyle = '#2c3138';
      ctx.fillRect(-16, -12, 5, 4);
      ctx.fillRect(-16, 8, 5, 4);
    }
    if (!bare) {
      ctx.strokeStyle = '#2f8f45';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -6);
      ctx.quadraticCurveTo(0, 0, 8, 6);
      ctx.stroke();
      ctx.fillStyle = '#3cba5c';
      ctx.beginPath();
      ctx.arc(6, 5, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTank(x, y, body, turret, o) {
    var sc = o.scale || 1;
    ctx.save();
    ctx.translate(x, y);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    ctx.rotate(body);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 8 * sc, 20 * sc, 11 * sc, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#232820';
    roundRect(-20 * sc, -16 * sc, 40 * sc, 8 * sc, 3);
    ctx.fill();
    roundRect(-20 * sc, 8 * sc, 40 * sc, 8 * sc, 3);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    roundRect(-20 * sc, -16 * sc, 40 * sc, 8 * sc, 3);
    roundRect(-20 * sc, 8 * sc, 40 * sc, 8 * sc, 3);
    ctx.clip();
    ctx.fillStyle = '#12160f';
    var ph = ((o.tread || 0) % 6);
    for (var i = -3; i <= 4; i++) {
      var rx = (-18 + ph + i * 6) * sc;
      ctx.fillRect(rx, -15 * sc, 2 * sc, 6 * sc);
      ctx.fillRect(rx, 9 * sc, 2 * sc, 6 * sc);
    }
    ctx.restore();
    ctx.fillStyle = o.hull;
    roundRect(-16 * sc, -12 * sc, 32 * sc, 24 * sc, 5);
    ctx.fill();
    ctx.fillStyle = o.trim;
    ctx.fillRect(-3 * sc, -12 * sc, 7 * sc, 24 * sc);
    if (o.boss) {
      ctx.fillStyle = '#5c4038';
      ctx.fillRect(-18 * sc, -8 * sc, 8 * sc, 16 * sc);
      ctx.fillRect(8 * sc, -14 * sc, 10 * sc, 6 * sc);
      ctx.fillRect(8 * sc, 8 * sc, 10 * sc, 6 * sc);
    }
    ctx.rotate(turret - body);
    ctx.fillStyle = o.turret;
    ctx.beginPath();
    ctx.arc(-1 * sc, 0, 9 * sc, 0, Math.PI * 2);
    ctx.fill();
    var rec = o.recoil || 0;
    ctx.fillStyle = o.barrel;
    roundRect(5 * sc - rec, -2.5 * sc, (o.boss ? 26 : 20) * sc, 5 * sc, 2);
    ctx.fill();
    if (o.flower) {
      ctx.fillStyle = '#ef6b8a';
      ctx.beginPath();
      ctx.arc(-5 * sc, -4 * sc, 2.5 * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath();
      ctx.arc(-5 * sc, -4 * sc, 1 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    if (o.furnace) {
      var glow = 0.45 + 0.55 * Math.sin(G.time * 6);
      ctx.fillStyle = 'rgba(255,' + ((90 + glow * 100) | 0) + ',30,' + (0.75 + glow * 0.25) + ')';
      roundRect(-8 * sc, -4 * sc, 10 * sc, 8 * sc, 2);
      ctx.fill();
    }
    if (o.muzzle > 0) {
      ctx.fillStyle = 'rgba(255, 236, 190,' + o.muzzle + ')';
      ctx.beginPath();
      ctx.arc((o.boss ? 32 : 26) * sc - rec, 0, (4 + 6 * o.muzzle) * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    if (o.tele) {
      ctx.fillStyle = 'rgba(255, 80, 50, 0.85)';
      ctx.beginPath();
      ctx.arc((o.boss ? 32 : 26) * sc, 0, 4 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPlayer(x, y) {
    var alpha = 1;
    if (G.iframes > 0) alpha = 0.55 + 0.45 * Math.abs(Math.sin(G.time * 18));
    drawTank(x, y, G.body, G.turret, {
      scale: 1,
      hull: '#dbe8a4',
      trim: '#e0a045',
      turret: '#c3d27a',
      barrel: '#3e4632',
      flower: true,
      recoil: G.recoil,
      muzzle: G.muzzle,
      tread: G.tread,
      alpha: alpha
    });
  }

  function drawEnemy(e) {
    if (e.dead) { drawCorpse(e); return; }
    if (e.type === 'grunt') drawGrunt(e);
    else if (e.type === 'buggy') drawBuggy(e);
    else if (e.type === 'turret') drawTurret(e);
    else if (e.type === 'mortar') drawMortarTurret(e);
    else if (e.type === 'mgpost') drawMgPost(e);
    else if (e.type === 'ram') drawRam(e);
    else if (e.type === 'core') drawCore(e);
    else if (e.type === 'railgun') drawRailgun(e);
    else if (e.type === 'vent') drawVent(e);
    else if (e.type === 'furnace') drawFurnace(e);
    else if (e.type === 'kiln') {
      drawTank(e.x, e.y, e.body, e.turret, {
        scale: 2.05, hull: '#6a4038', trim: '#e6b07a', turret: '#5a342e',
        barrel: '#241c1a', furnace: true, boss: true, tread: e.walk * 10,
        tele: e.tele > 0, muzzle: e.tele > 0 ? 0.4 : 0
      });
      var grd = ctx.createRadialGradient(e.x, e.y, 10, e.x, e.y, 90);
      grd.addColorStop(0, 'rgba(255,120,40,0.18)');
      grd.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(e.x, e.y, 90, 0, Math.PI * 2);
      ctx.fill();
    } else {
      var flash = e.flash > 0;
      drawTank(e.x, e.y, e.body, e.turret, {
        scale: 1.05,
        hull: flash ? '#fff4e4' : '#a24b38',
        trim: '#e6c8a0',
        turret: flash ? '#fff4e4' : '#8a3e30',
        barrel: '#2c2420',
        tread: e.walk * 12,
        tele: e.tele > 0
      });
    }
    if (e.flash > 0 && e.type !== 'tank') {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.rad, 0, Math.PI * 2);
      ctx.fill();
    }
    if (e.hp < e.maxHp) {
      var w = e.type === 'kiln' ? 54 : 26;
      var x = e.x - w / 2, y = e.y - e.rad - 12;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(x, y, w, 4);
      ctx.fillStyle = '#d45448';
      ctx.fillRect(x, y, w * clamp(e.hp / e.maxHp, 0, 1), 4);
    }
  }

  function drawGrunt(e) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(e.turret);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    var step = Math.sin(e.walk * 10) * 3;
    ctx.strokeStyle = '#3a2c24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3, 2); ctx.lineTo(-5, 8 + step);
    ctx.moveTo(3, 2); ctx.lineTo(5, 8 - step);
    ctx.stroke();
    ctx.fillStyle = e.flash > 0 ? '#fff6ea' : e.shirt;
    roundRect(-5, -6, 12, 12, 3);
    ctx.fill();
    ctx.fillStyle = '#e2b898';
    ctx.beginPath();
    ctx.arc(3, -2, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a63b32';
    ctx.fillRect(-1, -6, 8, 3);
    ctx.strokeStyle = '#2a3036';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(4, 1); ctx.lineTo(16, 1);
    ctx.stroke();
    ctx.restore();
  }

  function drawBuggy(e) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(e.body);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#20241f';
    ctx.fillRect(-12, -12, 6, 6);
    ctx.fillRect(-12, 6, 6, 6);
    ctx.fillRect(6, -12, 6, 6);
    ctx.fillRect(6, 6, 6, 6);
    ctx.fillStyle = e.flash > 0 ? '#fff6ea' : '#3aa3a8';
    roundRect(-14, -8, 28, 16, 4);
    ctx.fill();
    ctx.fillStyle = '#e7d3a4';
    ctx.fillRect(-4, -6, 12, 12);
    ctx.strokeStyle = '#2c3330';
    ctx.lineWidth = 2;
    ctx.strokeRect(-2, -7, 8, 14);
    ctx.fillStyle = '#2c3330';
    ctx.fillRect(8, -1.5, 10, 3);
    if (e.flash > 0) {
      ctx.fillStyle = 'rgba(255,220,140,0.8)';
      ctx.beginPath();
      ctx.arc(18, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTurret(e) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7d746c';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5e6758';
    ctx.beginPath();
    ctx.arc(-6, 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(e.turret);
    ctx.fillStyle = e.flash > 0 ? '#fff6ea' : '#8a4034';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a2422';
    ctx.fillRect(4, -2.5, 16, 5);
    if (e.tele > 0) {
      ctx.fillStyle = 'rgba(255,70,40,0.9)';
      ctx.beginPath();
      ctx.arc(20, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMortarTurret(e) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 10, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6a5a48';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241910';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#8d6a3a';
    ctx.beginPath();
    ctx.arc(-7, 6, 4, 0, Math.PI * 2);
    ctx.arc(8, 5, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(e.turret);
    ctx.fillStyle = e.flash > 0 ? '#fff6ea' : '#c45a28';
    roundRect(2, -5, 12, 10, 3);
    ctx.fill();
    ctx.fillStyle = '#2a211c';
    ctx.beginPath();
    ctx.arc(12, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#3cba5c';
    ctx.beginPath();
    ctx.arc(e.x - 8, e.y + 10, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMgPost(e) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5c6560';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1c1814';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.rotate(e.turret);
    ctx.fillStyle = e.flash > 0 ? '#fff6ea' : '#d7c07a';
    ctx.fillRect(2, -5, 8, 4);
    ctx.fillRect(2, 1, 8, 4);
    ctx.fillStyle = '#241c16';
    ctx.fillRect(8, -4, 12, 2);
    ctx.fillRect(8, 2, 12, 2);
    ctx.restore();
  }

  function drawRam(e) {
    if (e.phase === 'windup') {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.lock);
      ctx.fillStyle = 'rgba(255, 50, 30, 0.28)';
      ctx.fillRect(20, -22, 320, 44);
      ctx.strokeStyle = 'rgba(255, 230, 180, 0.9)';
      ctx.lineWidth = 3;
      ctx.strokeRect(20, -22, 320, 44);
      ctx.restore();
    }
    drawTank(e.x, e.y, e.body, e.turret, {
      scale: 5.4,
      hull: e.flash > 0 ? '#fff0dc' : '#7a4034',
      trim: '#e6b07a',
      turret: '#5c322c',
      barrel: '#241816',
      furnace: true,
      boss: true,
      tread: e.walk * 8,
      tele: e.phase === 'windup',
      muzzle: e.phase === 'charge' ? 0.8 : 0
    });
  }

  function drawCore(e) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 10, 28, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = e.sealed ? '#3a4048' : '#6a4030';
    roundRect(-26, -18, 52, 36, 4);
    ctx.fill();
    ctx.strokeStyle = '#efe2c8';
    ctx.lineWidth = 3;
    ctx.stroke();
    if (e.sealed) {
      ctx.fillStyle = '#241910';
      ctx.fillRect(-6, -18, 8, 36);
      ctx.fillStyle = '#8d4b32';
      ctx.fillRect(-16, -4, 32, 8);
    } else {
      var glow = 0.5 + 0.5 * Math.sin(G.time * 6);
      ctx.fillStyle = 'rgba(255,' + ((120 + glow * 80) | 0) + ',40,' + (0.75 + glow * 0.2) + ')';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawRailgun(e) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(-46, 16, 92, 12);
    ctx.fillStyle = '#3a424a';
    roundRect(-48, -22, 96, 44, 6);
    ctx.fill();
    ctx.strokeStyle = '#efe2c8';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#c8c2b8';
    ctx.beginPath();
    ctx.arc(-30, -10, 3, 0, Math.PI * 2);
    ctx.arc(30, -10, 3, 0, Math.PI * 2);
    ctx.arc(-30, 10, 3, 0, Math.PI * 2);
    ctx.arc(30, 10, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(e.turret);
    ctx.fillStyle = e.flash > 0 ? '#fff6ea' : '#1c1916';
    roundRect(10, -12, 46, 8, 2);
    ctx.fill();
    roundRect(10, 4, 46, 8, 2);
    ctx.fill();
    ctx.fillStyle = '#c45a28';
    ctx.fillRect(50, -13, 12, 10);
    ctx.fillRect(50, 3, 12, 10);
    ctx.restore();
  }

  function drawVent(e) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = '#3a3532';
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#efe2c8';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = e.flash > 0 ? '#fff6ea' : '#e07030';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(e.turret);
    ctx.fillStyle = '#241c18';
    ctx.fillRect(6, -3, 16, 6);
    ctx.restore();
  }

  function drawFurnace(e) {
    if (e.sweep) {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.sweep.ang);
      ctx.fillStyle = e.sweep.firing ? 'rgba(255, 60, 20, 0.45)' : 'rgba(255, 180, 60, 0.28)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 420, -0.42, 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 18, 54, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a2422';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-70, -18); ctx.lineTo(-34, -10);
    ctx.moveTo(70, -18); ctx.lineTo(34, -10);
    ctx.moveTo(-70, 18); ctx.lineTo(-34, 10);
    ctx.moveTo(70, 18); ctx.lineTo(34, 10);
    ctx.stroke();
    ctx.fillStyle = e.sealed ? '#3e444c' : (e.enraged ? '#6a241c' : '#5a342c');
    roundRect(-52, -36, 104, 72, 10);
    ctx.fill();
    ctx.strokeStyle = '#efe6d4';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#c8c2b8';
    [[-36, -22], [36, -22], [-36, 22], [36, 22]].forEach(function (p) {
      ctx.beginPath();
      ctx.arc(p[0], p[1], 3, 0, Math.PI * 2);
      ctx.fill();
    });
    var glow = 0.45 + 0.55 * Math.sin(G.time * (e.enraged ? 10 : 4));
    ctx.fillStyle = e.sealed
      ? 'rgba(120, 170, 210, 0.9)'
      : 'rgba(255,' + ((90 + glow * 100) | 0) + ',30,' + (0.85 + glow * 0.15) + ')';
    ctx.beginPath();
    ctx.arc(0, 0, e.sealed ? 18 : 16, 0, Math.PI * 2);
    ctx.fill();
    if (e.sealed) {
      ctx.strokeStyle = 'rgba(180, 220, 255, 0.95)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCorpse(e) {
    if (e.type === 'grunt') {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 2, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = e.shirt;
      roundRect(e.x - 6, e.y - 3, 12, 7, 2);
      ctx.fill();
      return;
    }
    if (e.type === 'kiln') {
      drawTank(e.x, e.y, e.body, e.turret, {
        scale: 2.05, hull: '#4a403c', trim: '#6a5a50', turret: '#3a3330',
        barrel: '#2a2422', boss: true, tread: 0, alpha: 1
      });
      for (var i = 0; i < 7; i++) {
        ctx.fillStyle = FLOWER[i % FLOWER.length];
        ctx.beginPath();
        ctx.arc(e.x - 20 + i * 8, e.y + 8 + (i % 2) * 6, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    drawWreck(e.x, e.y, (e.x / 10) | 0, (e.y / 10) | 0, e.type === 'tank' ? 1.15 : 1, current() && current().interior);
  }

  function drawGear(x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = '#e6b15a';
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = i / 8 * Math.PI * 2;
      var rr = i % 2 === 0 ? r : r * 0.68;
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6a4a28';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPickup(p) {
    var bob = p.map ? Math.sin(G.time * 2.4 + p.x) * 3 : 0;
    var rad = p.map ? 12 : 7;
    ctx.fillStyle = 'rgba(255, 200, 80, 0.28)';
    ctx.beginPath();
    ctx.arc(p.x, p.y + bob, rad + 5, 0, Math.PI * 2);
    ctx.fill();
    drawGear(p.x, p.y + bob, rad, p.spin);
  }

  function drawBug(b) {
    var flap = Math.sin(G.time * 12 + b.s) * 3;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.fillStyle = b.tint;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.ellipse(-3, flap, 4, 2.2, -0.6, 0, Math.PI * 2);
    ctx.ellipse(3, -flap, 4, 2.2, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3228';
    ctx.fillRect(-1, -1, 2, 3);
    ctx.restore();
  }

  function drawBullets(sec) {
    G.bullets.forEach(function (b) {
      if (b.sc !== sec.c || b.sr !== sec.r) return;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      if (b.kind === 'shell' || b.kind === 'cannon') {
        ctx.strokeStyle = 'rgba(255,220,160,0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 0.03, b.y - b.vy * 0.03);
        ctx.stroke();
      }
    });
  }

  function drawParticles(sec) {
    G.particles.forEach(function (p) {
      if (p.sc !== sec.c || p.sr !== sec.r) return;
      var a = clamp(p.life / p.max, 0, 1);
      ctx.globalAlpha = a;
      if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - a), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
  }

  function drawFloaters(sec) {
    G.floaters.forEach(function (f) {
      if (f.sc !== sec.c || f.sr !== sec.r) return;
      ctx.globalAlpha = clamp(f.t / f.max, 0, 1);
      text(f.msg, f.x, f.y, 14, '#ffe08a', 'center');
      ctx.globalAlpha = 1;
    });
  }

  function drawWarnings(sec) {
    G.mortars.forEach(function (m) {
      if (m.sc !== sec.c || m.sr !== sec.r) return;
      var u = clamp(m.t / m.max, 0, 1);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.hit, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 86, 24,' + (0.34 + 0.28 * (1 - u)) + ')';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#fff4dc';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(m.x, m.y, Math.max(6, m.hit * u), 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 48, 16, 0.95)';
      ctx.stroke();
      ctx.strokeStyle = '#fff8ea';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m.x - 9, m.y); ctx.lineTo(m.x + 9, m.y);
      ctx.moveTo(m.x, m.y - 9); ctx.lineTo(m.x, m.y + 9);
      ctx.stroke();
    });
  }

  function drawChevrons(sec) {
    var bob = Math.sin(G.time * 4) * 3;
    var a = 0.28 + 0.22 * (0.5 + 0.5 * Math.sin(G.time * 4));
    ctx.fillStyle = 'rgba(255, 236, 190,' + a + ')';
    function arrow(x, y, rot) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(-7, -7);
      ctx.lineTo(-7, 7);
      ctx.fill();
      ctx.restore();
    }
    if (sec.open.e) arrow(W - 20 + bob, H / 2, 0);
    if (sec.open.w) arrow(20 - bob, H / 2, Math.PI);
    if (sec.open.s) arrow(W / 2, H - 20 + bob, Math.PI / 2);
    if (sec.open.n) arrow(W / 2, 20 - bob, -Math.PI / 2);
  }

  function drawVignette() {
    var g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.78);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (G.mode !== 'title' && G.hp > 0 && G.hp / stats().maxHp < 0.3) {
      ctx.strokeStyle = 'rgba(180, 40, 30, 0.55)';
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, W - 12, H - 12);
    }
  }

  function drawHUD() {
    var st = stats();
    G.hpDisp += (G.hp - G.hpDisp) * Math.min(1, G.dt * 8);
    var ratio = clamp(G.hpDisp / st.maxHp, 0, 1);
    var hurt = G.time - G.lastHurt < 0.3;
    ctx.fillStyle = 'rgba(10,14,12,0.55)';
    roundRect(14, 14, 230, 18, 8);
    ctx.fill();
    ctx.fillStyle = hurt ? '#e15a48' : (ratio < 0.3 ? '#e0a045' : '#3f9a58');
    roundRect(16, 16, 226 * ratio, 14, 7);
    ctx.fill();
    text('Hull  ' + Math.ceil(G.hp) + ' / ' + st.maxHp, 22, 40, 13, '#f6f1e4', 'left');
    text('Speed ' + G.up.mob + '   Hull ' + G.up.dur + '   Gun ' + G.up.gun, 22, 58, 12, '#efe6c8', 'left');
    text('Level ' + (G.level + 1) + '  ·  ' + levelDef(G.level).name + (G.hard ? '  ·  Hard' : ''), 22, 76, 12, '#d5e6c4', 'left');

    ctx.save();
    ctx.translate(W - 168, 28);
    ctx.scale(1 + G.pop * 0.25, 1 + G.pop * 0.25);
    drawGear(0, 0, 11, G.time * 1.5);
    text(String(G.scrap), 20, 1, 20, '#ffe08a', 'left');
    ctx.restore();

    var reload = st.cannonReload <= 0 ? 1 : 1 - clamp(G.cannonCd / st.cannonReload, 0, 1);
    text(reload >= 1 ? 'Cannon ready' : 'Cannon', W - 168, 52, 12, '#f6f1e4', 'left');
    ctx.fillStyle = 'rgba(10,14,12,0.55)';
    roundRect(W - 168, 62, 120, 8, 4);
    ctx.fill();
    ctx.fillStyle = reload >= 1 ? '#e0a045' : '#8d6a32';
    roundRect(W - 168, 62, 120 * reload, 8, 4);
    ctx.fill();
    text(G.muzzle > 0.4 ? 'MG firing' : 'MG  hold to spray', W - 168, 84, 12, '#f6f1e4', 'left');

    if (G.padOn) text('Controller', W - 168, 104, 11, '#c9e2bf', 'left');

    var boss = null, bossName = '';
    var sec = current();
    var bossNames = { kiln: 'THE KILN', ram: 'THE RAM', furnace: 'THE FURNACE', railgun: 'RAIL GUN' };
    if (sec) {
      var order = ['furnace', 'railgun', 'kiln', 'ram'];
      for (var bi = 0; bi < order.length && !boss; bi++) {
        for (var i = 0; i < sec.enemies.length; i++) {
          if (sec.enemies[i].type === order[bi] && !sec.enemies[i].dead) {
            boss = sec.enemies[i];
            bossName = bossNames[order[bi]];
          }
        }
      }
    }
    if (boss) {
      text(boss.sealed ? bossName + '  SHIELDED' : bossName, W / 2, 18, 12, '#ffd0b0', 'center');
      ctx.fillStyle = 'rgba(10,14,12,0.55)';
      roundRect(W / 2 - 160, 28, 320, 12, 6);
      ctx.fill();
      ctx.fillStyle = boss.sealed ? '#7eb0d4' : '#e25b34';
      roundRect(W / 2 - 158, 30, 316 * clamp(boss.hp / boss.maxHp, 0, 1), 8, 4);
      ctx.fill();
    }

    if (G.banner.t > 0) {
      ctx.globalAlpha = clamp(G.banner.t, 0, 1);
      text(G.banner.text, W / 2, boss ? 168 : 28, 26, '#f6f1e4', 'center');
      ctx.globalAlpha = 1;
    }
    if (G.toast.t > 0) {
      ctx.globalAlpha = clamp(G.toast.t, 0, 1);
      text(G.toast.text, W / 2, boss ? 198 : 54, 16, '#ffe08a', 'center');
      ctx.globalAlpha = 1;
    }

    if (G.hints && G.mode === 'play') {
      var lines = [
        'W A S D to drive. Point the mouse to aim.',
        'Hold J or the left mouse button for the machine gun.',
        'Hold K, Space, or the right mouse button for the cannon.',
        'Drive over glowing scrap. Press E for the garage.'
      ];
      var idx = Math.min(lines.length - 1, (G.playTime / 4.2) | 0);
      if (G.playTime < 17) {
        ctx.globalAlpha = G.playTime > 15.5 ? clamp((17 - G.playTime) / 1.5, 0, 1) : 1;
        text(lines[idx], W / 2, H - 18, 14, '#f6f1e4', 'center');
        ctx.globalAlpha = 1;
      }
    }

    drawMinimap();
  }

  function drawMinimap() {
    var cell = 14, gap = 6;
    var c0 = 99, c1 = -99, r0 = 99, r1 = -99;
    G.sections.forEach(function (s) {
      c0 = Math.min(c0, s.c); c1 = Math.max(c1, s.c);
      r0 = Math.min(r0, s.r); r1 = Math.max(r1, s.r);
    });
    var cols = c1 - c0 + 1, rowsN = r1 - r0 + 1;
    var ox = W - 16 - (cols * cell + (cols - 1) * gap);
    var oy = H - 16 - (rowsN * cell + (rowsN - 1) * gap);
    ctx.fillStyle = 'rgba(8,12,10,0.45)';
    roundRect(ox - 8, oy - 8, cols * cell + (cols - 1) * gap + 16, rowsN * cell + (rowsN - 1) * gap + 16, 8);
    ctx.fill();
    for (var r = r0; r <= r1; r++) {
      for (var c = c0; c <= c1; c++) {
        var sec = sectionAt(c, r);
        if (!sec) continue;
        var x = ox + (c - c0) * (cell + gap);
        var y = oy + (r - r0) * (cell + gap);
        var here = G.section.c === c && G.section.r === r;
        var seen = !!G.visited[keyOf(c, r)];
        ctx.fillStyle = here ? '#e0a045' : seen ? '#3f8f55' : '#243028';
        ctx.fillRect(x, y, cell, cell);
        var east = sectionAt(c + 1, r);
        if (sec.open.e && east && east.open.w) {
          ctx.fillStyle = '#6a6248';
          ctx.fillRect(x + cell, y + 4, gap, 6);
        }
        var south = sectionAt(c, r + 1);
        if (sec.open.s && south && south.open.n) {
          ctx.fillStyle = '#6a6248';
          ctx.fillRect(x + 4, y + cell, 6, gap);
        }
        if (sec.boss || sec.fortress) {
          ctx.fillStyle = sec.fortress ? '#e07070' : '#ff8a4a';
          ctx.fillRect(x + cell - 5, y + 2, 3, 3);
        }
      }
    }
  }

  function drawCrosshair(x, y) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,248,230,0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.moveTo(x - 14, y); ctx.lineTo(x - 4, y);
    ctx.moveTo(x + 14, y); ctx.lineTo(x + 4, y);
    ctx.moveTo(x, y - 14); ctx.lineTo(x, y - 4);
    ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 4);
    ctx.stroke();
    ctx.restore();
  }

  function show(id, on) {
    document.getElementById(id).classList.toggle('hidden', !on);
  }

  function refreshGarage() {
    var st = stats();
    document.getElementById('scrapNum').textContent = String(G.scrap);
    [['mob', 'Top speed ' + Math.round(st.speed)],
      ['dur', 'Hull ' + st.maxHp + '  ·  armor ' + Math.round(st.armor * 100) + '%'],
      ['gun', 'Cannon ' + Math.round(st.cannonDmg) + '   ·   ' + st.cannonReload.toFixed(1) + 's reload   ·   MG ' + Math.round(st.mgRate) + '/s']
    ].forEach(function (pair) {
      var id = pair[0];
      var lv = G.up[id];
      var html = '';
      for (var i = 0; i < 5; i++) html += '<i class="' + (i < lv ? 'on' : '') + '"></i>';
      document.getElementById('pips-' + id).innerHTML = html;
      document.getElementById('stat-' + id).textContent = pair[1];
      var btn = document.getElementById('buy-' + id);
      var cost = lv >= 5 ? null : COSTS[lv];
      if (cost == null) { btn.textContent = 'Fully patched'; btn.disabled = true; }
      else if (G.scrap < cost) { btn.textContent = 'Need ' + cost + ' scrap'; btn.disabled = true; }
      else { btn.textContent = 'Improve — ' + cost + ' scrap'; btn.disabled = false; }
    });
    var st2 = stats();
    var missing = Math.max(0, Math.ceil(st2.maxHp - G.hp));
    var chunk = Math.min(REPAIR_CHUNK, missing);
    var chunkCost = repairCost(chunk);
    var fullCost = repairCost(missing);
    document.getElementById('repairStat').textContent = missing <= 0
      ? 'Hull is sound (' + st2.maxHp + ' / ' + st2.maxHp + ').'
      : 'Hull ' + Math.ceil(G.hp) + ' / ' + st2.maxHp + '. A patch restores ' + REPAIR_CHUNK + ' for ' + REPAIR_PER_CHUNK + ' scrap.';
    var patchBtn = document.getElementById('repair-chunk');
    var fullBtn = document.getElementById('repair-full');
    if (missing <= 0) {
      patchBtn.textContent = 'Hull is sound';
      patchBtn.disabled = true;
      fullBtn.textContent = 'Full repair';
      fullBtn.disabled = true;
    } else {
      patchBtn.textContent = 'Patch ' + chunk + ' hull — ' + chunkCost + ' scrap';
      patchBtn.disabled = G.scrap < chunkCost;
      fullBtn.textContent = 'Full repair — ' + fullCost + ' scrap';
      fullBtn.disabled = G.scrap < fullCost;
    }
  }

  function buy(track) {
    if (G.mode !== 'garage') return;
    var lv = G.up[track];
    if (lv >= 5) { SFX.deny(); return; }
    var cost = COSTS[lv];
    if (G.scrap < cost) { toast('Not enough scrap'); SFX.deny(); return; }
    G.scrap -= cost;
    G.up[track]++;
    if (track === 'dur') G.hp = Math.min(stats().maxHp, G.hp + HP_PER_DUR);
    var names = { mob: 'Mobility', dur: 'Durability', gun: 'Weapons' };
    toast(names[track] + ' improved');
    G.pop = 1;
    SFX.upgrade();
    refreshGarage();
    saveNow();
  }

  function repairCost(heal) {
    if (heal <= 0) return 0;
    return Math.max(2, Math.round(heal * REPAIR_PER_CHUNK / REPAIR_CHUNK));
  }

  function repair(full) {
    if (G.mode !== 'garage') return;
    var st = stats();
    var missing = Math.ceil(st.maxHp - G.hp);
    if (missing <= 0) { SFX.deny(); return; }
    var heal = full ? missing : Math.min(REPAIR_CHUNK, missing);
    var cost = repairCost(heal);
    if (G.scrap < cost) { toast('Not enough scrap'); SFX.deny(); return; }
    G.scrap -= cost;
    G.hp = Math.min(st.maxHp, G.hp + heal);
    toast(full ? 'Hull fully repaired' : 'Hull patched');
    G.pop = 1;
    SFX.ui();
    refreshGarage();
    saveNow();
  }

  function setLatch() { G.latch = true; }
  function releaseLatch() {
    var held = G.mouse.l || G.mouse.r || down.KeyJ || down.KeyK || down.Space || G.padA || G.padRB || G.padRT > 0.4 || G.padLT > 0.4;
    if (!held) G.latch = false;
  }

  function openGarage() {
    if (G.mode !== 'play') return;
    G.mode = 'garage';
    setLatch();
    refreshGarage();
    show('garage', true);
    SFX.ui();
  }
  function closeGarage() {
    if (G.mode !== 'garage') return;
    G.mode = 'play';
    setLatch();
    show('garage', false);
    SFX.ui();
  }
  function toggleGarage() {
    if (G.mode === 'garage') closeGarage();
    else openGarage();
  }
  function openPause() {
    if (G.mode !== 'play') return;
    G.mode = 'pause';
    setLatch();
    show('pause', true);
    SFX.engine(0);
  }
  function closePause() {
    if (G.mode !== 'pause') return;
    G.mode = 'play';
    setLatch();
    show('pause', false);
  }

  function setDifficulty(hard) {
    G.hard = !!hard;
    var n = document.getElementById('diff-normal');
    var h = document.getElementById('diff-hard');
    if (!n || !h) return;
    n.className = G.hard ? 'ghost' : '';
    h.className = G.hard ? '' : 'ghost';
  }

  function startNew() {
    if (G.mode !== 'title') return;
    SFX.unlock();
    show('title', false);
    show('story', true);
    G.mode = 'story';
  }

  function beginPlay() {
    if (G.mode !== 'story') return;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    show('story', false);
    loadLevel(0, { fresh: true });
    G.mode = 'play';
    G.hints = true;
    G.playTime = 0;
    setLatch();
    banner('Rust Gate');
    document.getElementById('continue').hidden = true;
  }

  function continueRun() {
    var d = readSave();
    if (!d || G.mode !== 'title') return;
    applySave(d);
    SFX.unlock();
    G.mode = 'play';
    G.hints = false;
    setLatch();
    show('title', false);
    banner(current().name);
    if (G.won) toast('The Rogue Foundry is quiet');
  }

  function keepDriving() {
    show('victory', false);
    G.mode = 'play';
    setLatch();
    banner('The valley is quiet');
  }
  function resetRun() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    location.reload();
  }

  function onPadY() {
    if (G.mode === 'play' || G.mode === 'garage') toggleGarage();
  }
  function onPadStart() {
    if (G.mode === 'title') startNew();
    else if (G.mode === 'story') beginPlay();
    else if (G.mode === 'play') openPause();
    else if (G.mode === 'pause') closePause();
    else if (G.mode === 'garage') closeGarage();
    else if (G.mode === 'win') keepDriving();
    else if (G.mode === 'levelcard') advanceLevel();
  }

  function pollPad() {
    G.padLX = G.padLY = G.padRT = G.padLT = 0;
    G.padAim = G.padA = G.padRB = false;
    G.padOn = false;
    if (!navigator.getGamepads) return;
    var pads;
    try { pads = navigator.getGamepads(); } catch (e) { return; }
    if (!pads) return;
    var pad = null;
    for (var i = 0; i < pads.length; i++) if (pads[i]) { pad = pads[i]; break; }
    if (!pad) return;
    G.padOn = true;
    function dz(v) { return Math.abs(v) < 0.18 ? 0 : v; }
    G.padLX = dz(pad.axes[0] || 0);
    G.padLY = dz(pad.axes[1] || 0);
    var rx = pad.axes.length > 2 ? pad.axes[2] : 0;
    var ry = pad.axes.length > 3 ? pad.axes[3] : 0;
    if (Math.hypot(dz(rx), dz(ry)) > 0.32) {
      G.padAim = true;
      G.padAx = rx;
      G.padAy = ry;
    }
    var b = pad.buttons || [];
    function pressed(i) { return !!(b[i] && b[i].pressed); }
    function value(i) { return b[i] ? (b[i].value || (b[i].pressed ? 1 : 0)) : 0; }
    G.padRT = value(7);
    G.padLT = value(6);
    G.padA = pressed(0);
    G.padRB = pressed(5);
    var y = pressed(3), start = pressed(9);
    if (y && !G.prevY) onPadY();
    if (start && !G.prevStart) onPadStart();
    G.prevY = y;
    G.prevStart = start;
  }

  function bindInput() {
    window.addEventListener('keydown', function (ev) {
      var block = { Space: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, Tab: 1 };
      if (block[ev.code]) ev.preventDefault();
      SFX.unlock();
      if (ev.repeat) return;
      down[ev.code] = true;
      if (ev.code === 'Enter' && G.mode === 'title') startNew();
      if (ev.code === 'Enter' && G.mode === 'story') beginPlay();
      if (ev.code === 'Enter' && G.mode === 'levelcard') advanceLevel();
      if ((ev.code === 'KeyE' || ev.code === 'Tab') && (G.mode === 'play' || G.mode === 'garage')) toggleGarage();
      if (ev.code === 'Escape') {
        if (G.mode === 'garage') closeGarage();
        else if (G.mode === 'pause') closePause();
        else if (G.mode === 'play') openPause();
      }
      if (ev.code === 'KeyP' && G.mode === 'play') openPause();
      if (G.mode === 'garage' && ev.code === 'Digit1') buy('mob');
      if (G.mode === 'garage' && ev.code === 'Digit2') buy('dur');
      if (G.mode === 'garage' && ev.code === 'Digit3') buy('gun');
      if (G.mode === 'garage' && ev.code === 'Digit4') repair(false);
      if (G.mode === 'garage' && ev.code === 'Digit5') repair(true);
      if (ev.code === 'KeyM' && !ev.repeat) {
        var on = SFX.toggleMusic();
        toast(on ? 'Music on' : 'Music off');
      }
    });
    window.addEventListener('keyup', function (ev) { down[ev.code] = false; });
    canvas.addEventListener('mousedown', function (ev) {
      ev.preventDefault();
      SFX.unlock();
      var p = pointer(ev);
      G.mouse.x = p.x; G.mouse.y = p.y; G.mouse.inside = true;
      if (ev.button === 0) G.mouse.l = true;
      if (ev.button === 2) G.mouse.r = true;
      if (G.mode === 'title') startNew();
    });
    canvas.addEventListener('mousemove', function (ev) {
      var p = pointer(ev);
      G.mouse.x = p.x; G.mouse.y = p.y;
      G.mouse.inside = true;
      G.mouseIdle = 4;
    });
    canvas.addEventListener('mouseleave', function () {
      G.mouse.inside = false;
      G.mouse.l = false;
      G.mouse.r = false;
    });
    canvas.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    window.addEventListener('mouseup', function (ev) {
      if (ev.button === 0) G.mouse.l = false;
      if (ev.button === 2) G.mouse.r = false;
    });
    document.getElementById('start').addEventListener('click', function () { SFX.unlock(); startNew(); });
    document.getElementById('continue').addEventListener('click', function () { SFX.unlock(); continueRun(); });
    document.getElementById('resume').addEventListener('click', closePause);
    document.getElementById('menu').addEventListener('click', function () { saveNow(); location.reload(); });
    document.getElementById('keep').addEventListener('click', keepDriving);
    document.getElementById('again').addEventListener('click', resetRun);
    document.getElementById('buy-mob').addEventListener('click', function () { buy('mob'); });
    document.getElementById('buy-dur').addEventListener('click', function () { buy('dur'); });
    document.getElementById('buy-gun').addEventListener('click', function () { buy('gun'); });
    document.getElementById('repair-chunk').addEventListener('click', function () { repair(false); });
    document.getElementById('repair-full').addEventListener('click', function () { repair(true); });
    document.getElementById('levelGo').addEventListener('click', advanceLevel);
    document.getElementById('storyGo').addEventListener('click', function () { SFX.unlock(); beginPlay(); });
    document.getElementById('storySkip').addEventListener('click', function () { SFX.unlock(); beginPlay(); });
    document.getElementById('diff-normal').addEventListener('click', function () { setDifficulty(false); });
    document.getElementById('diff-hard').addEventListener('click', function () { setDifficulty(true); });
  }

  function pointer(ev) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) / rect.width * W,
      y: (ev.clientY - rect.top) / rect.height * H
    };
  }

  function frame(ts) {
    try {
      if (!G.last) G.last = ts;
      var dt = Math.min(0.033, (ts - G.last) / 1000);
      G.last = ts;
      G.dt = dt;
      pollPad();
      releaseLatch();
      var freeze = G.mode === 'pause' || G.mode === 'garage';
      if (!freeze) {
        G.time += dt;
        G.shake *= Math.exp(-3.2 * dt);
        updateMusic(dt);
      } else {
        SFX.engine(0);
      }
      if (G.mode === 'play') updatePlay(dt);
      else if (G.mode === 'trans') updateTrans(dt);
      else if (G.mode === 'dead') updateDead(dt);
      else if (G.mode === 'ending') updateEnding(dt);
      else if (G.mode === 'title') updateAmbient(dt);
      else if (G.mode === 'win' || G.mode === 'levelcard') updateAmbient(dt);
      if (!freeze) updateParticles(dt);
      if (G.mode === 'play') {
        var sp = Math.hypot(G.vx, G.vy);
        SFX.engine(clamp(sp / stats().speed, 0, 1));
        G.saveAcc += dt;
        if (G.saveAcc > 2.5) { G.saveAcc = 0; saveNow(); }
      } else {
        SFX.engine(0);
      }
      render();
    } catch (err) {
      try { SFX.engine(0); } catch (ignore) {}
      if (window.console && console.error) console.error(err);
    }
    requestAnimationFrame(frame);
  }

  function init() {
    makeWorld();
    bindInput();
    var save = readSave();
    if (save) {
      var btn = document.getElementById('continue');
      btn.hidden = false;
      document.getElementById('start').textContent = 'New run';
    }
    if (DEV) {
      window.__G = G;
      window.__goto = function (c, r) {
        var sec = sectionAt(c, r);
        if (!sec) return;
        G.section = { c: c, r: r };
        var spot = settle(sec, W / 2, H / 2, 15, true);
        G.x = spot.x; G.y = spot.y;
        G.vx = G.vy = 0;
        G.entry = { x: G.x, y: G.y };
        G.mode = 'play';
        G.trans = null;
        G.visited[keyOf(c, r)] = true;
        show('title', false);
        show('garage', false);
        show('pause', false);
        show('victory', false);
      };
      window.__load = function (i) {
        var hp = G.hp, scrap = G.scrap;
        var up = { mob: G.up.mob, dur: G.up.dur, gun: G.up.gun };
        loadLevel(i, { keepVitals: true });
        G.hp = hp;
        G.scrap = scrap;
        G.up = up;
        G.mode = 'play';
        show('title', false);
        show('levelcard', false);
        show('victory', false);
      };
      window.__killBoss = function () {
        G.sections.forEach(function (sec) {
          sec.enemies.forEach(function (e) {
            if ((e.type === 'kiln' || e.type === 'ram' || e.type === 'furnace' || e.type === 'railgun') && !e.dead) {
              e.sealed = false;
              hurtEnemy(e, 99999, 1, 0);
            }
          });
        });
      };
      window.__hurt = function () {
        G.iframes = 0;
        G.mode = 'play';
        hurtPlayer(999);
      };
    }
    window.__SCRAP_READY = true;
    requestAnimationFrame(frame);
  }

  init();
})();
