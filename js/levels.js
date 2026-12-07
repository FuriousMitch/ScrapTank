/* Extra regions for ScrapTank. Level 1, the valley, lives in game.js. */
'use strict';
(function () {
  function S(c, r, name, open, blocks, enemies, scrap, extra) {
    var sec = { c: c, r: r, name: name, open: open, blocks: blocks, enemies: enemies, scrap: scrap };
    if (extra) {
      Object.keys(extra).forEach(function (k) { sec[k] = extra[k]; });
    }
    return sec;
  }
  var E = { n: false, e: true, s: true, w: false };
  var NS = { n: true, e: false, s: true, w: false };
  var NE = { n: true, e: true, s: false, w: false };
  var WES = { n: false, e: true, s: true, w: true };
  var mid = { n: true, e: false, s: true, w: false };
  var NWE = { n: true, e: true, s: false, w: true };
  var WS = { n: false, e: false, s: true, w: true };
  var bossIn = { n: true, e: false, s: false, w: true };
  var wallIn = { n: false, e: false, s: false, w: true };

  window.SCRAP_LEVELS = [
    {
      name: 'The Drowned Yard',
      blurb: 'The old rail yard\'s sorting machine never shut down. Years of rust scrambled its orders, and now it rams anything that moves.',
      theme: {
        grass: '#667848',
        grassHi: 'rgba(170, 170, 80, 0.38)',
        grassLo: 'rgba(40, 70, 36, 0.42)',
        tuft: 'rgba(30, 60, 28, 0.3)',
        road: '#3a4650',
        dash: 'rgba(196, 122, 74, 0.7)',
        dirt: '#6e5336',
        water: '#1c6a74',
        wall: '#5a534c',
        brick: '#8d4e34',
        cap: '#d7c3a4',
        edge: '#3a332c',
        rails: true
      },
      maps: [
        S(0, 0, 'Wet Siding', E, [
          [1, 1, 4, 2, '~'], [14, 1, 3, 2, 'H'], [15, 8, 3, 2, 'B'],
          [2, 8, 2, 1, 'B'], [6, 2, 1, 1, 'C'], [12, 3, 2, 1, '+'], [2, 3, 2, 1, 'r'],
          [3, 5, 4, 2, 'A'], [12, 5, 3, 2, 'A']
        ], [
          { t: 'grunt', c: 13, r: 3 }, { t: 'grunt', c: 15, r: 4 },
          { t: 'grunt', c: 7, r: 8 }, { t: 'grunt', c: 4, r: 3 },
          { t: 'buggy', c: 14, r: 7 }
        ], [{ c: 4, r: 4, v: 6 }, { c: 16, r: 9, v: 8 }], { spawn: [3, 6] }),
        S(0, 1, 'Basin Walk', NS, [
          [1, 2, 4, 2, 'H'], [1, 8, 5, 2, '~'], [14, 2, 3, 2, 'C'], [14, 8, 4, 2, '~'],
          [7, 4, 2, 1, '+'], [11, 8, 2, 1, 'B'], [4, 4, 2, 1, 'r'], [5, 1, 3, 1, 'r'],
          [9, 4, 2, 1, 'A'], [9, 7, 2, 1, 'A'], [3, 6, 2, 1, 'B']
        ], [
          { t: 'grunt', c: 8, r: 3 }, { t: 'grunt', c: 12, r: 4 },
          { t: 'grunt', c: 8, r: 7 }, { t: 'grunt', c: 15, r: 5 },
          { t: 'buggy', c: 12, r: 8 }, { t: 'mortar', c: 4, r: 5 }
        ], [{ c: 15, r: 6, v: 8 }]),
        S(0, 2, 'Roundhouse', NE, [
          [1, 1, 5, 2, 'H'], [2, 8, 4, 2, '~'], [14, 1, 4, 2, 'B'],
          [13, 8, 3, 2, 'W'], [6, 3, 2, 1, 'C'], [8, 8, 1, 1, 'T'],
          [2, 5, 4, 2, 'A'], [4, 4, 2, 1, 'r']
        ], [
          { t: 'grunt', c: 8, r: 4 }, { t: 'grunt', c: 12, r: 8 },
          { t: 'grunt', c: 4, r: 5 }, { t: 'tank', c: 15, r: 5 },
          { t: 'turret', c: 16, r: 8 }
        ], [{ c: 3, r: 3, v: 6 }]),
        S(1, 0, 'The Gantry', WES, [
          [1, 1, 4, 2, 'H'], [15, 1, 4, 2, 'C'], [2, 8, 3, 2, '~'],
          [15, 8, 3, 2, 'B'], [7, 2, 1, 1, 'T'], [12, 8, 2, 1, '+'],
          [3, 5, 4, 2, 'A'], [13, 5, 3, 2, 'A'], [5, 3, 2, 1, 'r']
        ], [
          { t: 'grunt', c: 4, r: 3 }, { t: 'grunt', c: 14, r: 8 },
          { t: 'buggy', c: 6, r: 8 }, { t: 'buggy', c: 13, r: 3 },
          { t: 'mortar', c: 16, r: 4 }
        ], [{ c: 8, r: 2, v: 6 }]),
        S(1, 1, 'Lily Cut', mid, [
          [1, 2, 5, 2, '~'], [14, 2, 4, 2, 'H'], [1, 8, 4, 2, 'B'],
          [13, 7, 4, 2, '+'], [8, 3, 1, 1, 'C'], [6, 8, 2, 1, 'W'],
          [9, 4, 2, 1, 'A'], [9, 8, 2, 1, 'A'], [7, 2, 2, 1, 'r']
        ], [
          { t: 'grunt', c: 8, r: 4 }, { t: 'grunt', c: 12, r: 8 },
          { t: 'grunt', c: 15, r: 5 }, { t: 'grunt', c: 4, r: 6 },
          { t: 'tank', c: 16, r: 8 }, { t: 'buggy', c: 7, r: 4 }
        ], [{ c: 12, r: 3, v: 8 }]),
        S(1, 2, 'Rust Pool', NWE, [
          [1, 1, 4, 2, 'H'], [15, 1, 3, 2, 'C'], [2, 8, 4, 2, '~'],
          [14, 8, 3, 2, 'B'], [7, 3, 2, 1, 'r'], [12, 4, 2, 1, '+'],
          [3, 5, 4, 2, 'A'], [12, 5, 3, 2, 'A']
        ], [
          { t: 'grunt', c: 5, r: 4 }, { t: 'grunt', c: 8, r: 8 },
          { t: 'buggy', c: 13, r: 4 }, { t: 'tank', c: 16, r: 8 },
          { t: 'tank', c: 4, r: 10 }, { t: 'mortar', c: 16, r: 3 }
        ], [{ c: 8, r: 3, v: 6 }, { c: 3, r: 4, v: 8 }]),
        S(2, 0, 'Crane Walk', WS, [
          [1, 1, 4, 1, 'H'], [14, 1, 4, 1, 'B'],
          [2, 2, 1, 1, 'C'], [5, 3, 1, 1, 'C'], [15, 3, 1, 1, 'C'], [16, 8, 1, 1, 'T'],
          [3, 8, 2, 1, '~'], [13, 8, 2, 1, 'B'], [7, 8, 2, 1, 'r'],
          [2, 5, 4, 2, 'A']
        ], [
          { t: 'turret', c: 4, r: 2 }, { t: 'turret', c: 14, r: 3 },
          { t: 'mortar', c: 8, r: 8 }, { t: 'grunt', c: 6, r: 4 },
          { t: 'grunt', c: 16, r: 6 }, { t: 'buggy', c: 11, r: 8 }
        ], [{ c: 16, r: 9, v: 8 }]),
        S(2, 1, 'Transfer Cut', NS, [
          [1, 1, 3, 1, 'B'], [16, 1, 3, 1, 'C'],
          [2, 3, 2, 1, 'H'], [2, 8, 2, 1, 'B'], [15, 3, 2, 1, 'B'], [15, 8, 2, 1, 'W'],
          [6, 3, 1, 1, 'C'], [13, 8, 1, 1, '+'], [4, 7, 2, 1, '~'],
          [9, 4, 2, 1, 'A'], [9, 8, 2, 1, 'A'], [4, 5, 2, 1, 'r']
        ], [
          { t: 'tank', c: 5, r: 4 }, { t: 'tank', c: 14, r: 8 },
          { t: 'buggy', c: 7, r: 8 }, { t: 'buggy', c: 12, r: 3 },
          { t: 'grunt', c: 16, r: 5 }, { t: 'grunt', c: 4, r: 9 }
        ], [{ c: 8, r: 3, v: 6 }]),
        S(2, 2, 'The Turntable', bossIn, [
          [2, 1, 4, 2, '~'], [15, 1, 3, 1, 'H'],
          [3, 8, 2, 1, 'B'], [15, 8, 2, 1, 'B'], [7, 9, 2, 1, '+'],
          [2, 5, 4, 2, 'A'], [4, 3, 2, 1, 'r']
        ], [
          { t: 'grunt', c: 5, r: 8 }, { t: 'grunt', c: 12, r: 8 },
          { t: 'ram', c: 13, r: 5 }
        ], [{ c: 4, r: 4, v: 6 }], { boss: true })
      ]
    },
    {
      name: 'The Rogue Foundry',
      blurb: 'The factory city grew back over the machines. The Steel Fortress still bars the way. Past its gate, the Furnace is the heart of the Rogue Foundry.',
      theme: {
        grass: '#2f7a48',
        grassHi: 'rgba(80, 170, 110, 0.4)',
        grassLo: 'rgba(16, 50, 36, 0.45)',
        tuft: 'rgba(10, 40, 24, 0.32)',
        road: '#343a42',
        dash: 'rgba(210, 196, 140, 0.4)',
        dirt: '#5e5348',
        water: '#2a4552',
        wall: '#5c656e',
        brick: '#6a5848',
        cap: '#e4d8c4',
        edge: '#2a3036',
        rails: false
      },
      maps: [
        S(0, 0, 'Ivy Gate', E, [
          [1, 1, 5, 2, '#'], [14, 1, 4, 2, '#'], [15, 8, 3, 2, '#'],
          [2, 8, 2, 1, '+'], [6, 2, 1, 1, 'T'], [8, 8, 1, 1, 'T'], [12, 4, 2, 1, '+']
        ], [
          { t: 'grunt', c: 13, r: 3 }, { t: 'grunt', c: 16, r: 4 },
          { t: 'grunt', c: 7, r: 8 }, { t: 'grunt', c: 4, r: 4 },
          { t: 'grunt', c: 14, r: 7 }, { t: 'buggy', c: 11, r: 8 }
        ], [{ c: 3, r: 3, v: 6 }], { spawn: [3, 6] }),
        S(0, 1, 'Warehouse Row', NS, [
          [1, 2, 6, 3, '#'], [1, 8, 6, 2, '#'], [13, 2, 6, 3, '#'], [13, 8, 5, 2, '#'],
          [8, 4, 1, 1, 'T'], [11, 7, 1, 1, '+']
        ], [
          { t: 'grunt', c: 8, r: 3 }, { t: 'grunt', c: 12, r: 4 },
          { t: 'grunt', c: 8, r: 7 }, { t: 'grunt', c: 12, r: 9 },
          { t: 'buggy', c: 11, r: 5 }, { t: 'mgpost', c: 4, r: 6 },
          { t: 'mortar', c: 16, r: 5 }
        ], [{ c: 8, r: 5, v: 6 }]),
        S(0, 2, 'Glass Court', NE, [
          [1, 1, 4, 2, '#'], [14, 1, 4, 2, '#'], [2, 8, 3, 2, '+'],
          [13, 8, 4, 2, '#'], [7, 3, 1, 1, 'T'], [9, 8, 1, 1, 'T'], [4, 4, 2, 1, 'W']
        ], [
          { t: 'grunt', c: 8, r: 4 }, { t: 'grunt', c: 12, r: 7 },
          { t: 'grunt', c: 5, r: 7 }, { t: 'tank', c: 15, r: 5 },
          { t: 'turret', c: 16, r: 8 }, { t: 'buggy', c: 6, r: 9 }
        ], [{ c: 11, r: 3, v: 8 }]),
        S(1, 0, 'The Viaduct', { n: false, e: false, s: true, w: true }, [
          [1, 1, 5, 2, '#'], [14, 1, 5, 2, '#'], [15, 8, 3, 2, '#'],
          [2, 8, 3, 1, 'r'], [8, 2, 1, 1, 'T'], [12, 8, 2, 1, '+'], [4, 9, 2, 1, 'W']
        ], [
          { t: 'grunt', c: 5, r: 3 }, { t: 'grunt', c: 14, r: 8 },
          { t: 'buggy', c: 7, r: 8 }, { t: 'buggy', c: 13, r: 3 },
          { t: 'mortar', c: 16, r: 4 }, { t: 'tank', c: 4, r: 8 }
        ], [{ c: 8, r: 9, v: 6 }]),
        S(1, 1, 'Stack Alley', mid, [
          [1, 2, 6, 2, '#'], [1, 8, 5, 2, '#'], [13, 2, 6, 2, '#'],
          [14, 7, 4, 3, '+'], [7, 3, 1, 1, 'T'], [8, 8, 1, 1, 'T'], [5, 5, 1, 1, 'W']
        ], [
          { t: 'grunt', c: 8, r: 4 }, { t: 'grunt', c: 12, r: 5 },
          { t: 'grunt', c: 16, r: 8 }, { t: 'grunt', c: 4, r: 6 },
          { t: 'turret', c: 15, r: 4 }, { t: 'mortar', c: 8, r: 7 },
          { t: 'tank', c: 5, r: 9 }
        ], [{ c: 12, r: 8, v: 6 }]),
        S(1, 2, 'Mill Flats', NWE, [
          [1, 1, 5, 2, '#'], [14, 1, 4, 2, '#'], [2, 8, 3, 2, 'W'],
          [14, 8, 3, 2, '#'], [7, 3, 2, 1, '+'], [11, 9, 2, 1, 'r']
        ], [
          { t: 'grunt', c: 6, r: 4 }, { t: 'grunt', c: 12, r: 4 },
          { t: 'grunt', c: 8, r: 8 }, { t: 'buggy', c: 15, r: 5 },
          { t: 'tank', c: 4, r: 9 }, { t: 'mgpost', c: 16, r: 8 },
          { t: 'mortar', c: 8, r: 3 }
        ], [{ c: 3, r: 4, v: 8 }]),
        S(2, 0, 'The Steel Fortress', { n: false, e: false, s: true, w: false }, [
          [3, 8, 2, 1, 'W'], [15, 8, 2, 1, 'W'], [6, 9, 3, 1, '+']
        ], [
          { t: 'turret', c: 2, r: 2 }, { t: 'mgpost', c: 5, r: 2 },
          { t: 'mortar', c: 7, r: 2 }, { t: 'turret', c: 13, r: 2 },
          { t: 'mgpost', c: 16, r: 2 }, { t: 'railgun', c: 10, r: 1 },
          { t: 'grunt', c: 6, r: 8 }, { t: 'grunt', c: 14, r: 8 }
        ], [{ c: 8, r: 9, v: 6 }], { boss: true, fortress: true }),
        S(2, 1, 'Cannon Mile', { n: true, e: false, s: true, w: false }, [
          [1, 1, 3, 1, '#'], [16, 1, 3, 1, '#'],
          [2, 3, 2, 1, 'W'], [2, 8, 2, 1, '#'], [15, 3, 2, 1, 'W'], [14, 8, 3, 2, '#'],
          [6, 2, 1, 1, 'T'], [8, 8, 2, 1, '+'], [12, 4, 1, 1, 'T']
        ], [
          { t: 'tank', c: 5, r: 4 }, { t: 'tank', c: 14, r: 6 },
          { t: 'buggy', c: 8, r: 8 }, { t: 'grunt', c: 16, r: 4 },
          { t: 'grunt', c: 4, r: 8 }, { t: 'turret', c: 16, r: 8 },
          { t: 'mortar', c: 7, r: 3 }
        ], [{ c: 11, r: 9, v: 6 }]),
        S(2, 2, 'South Cut', { n: true, e: false, s: false, w: true }, [
          [1, 1, 4, 2, '#'], [15, 1, 3, 2, '#'], [2, 8, 2, 1, 'W'], [15, 8, 2, 1, '+']
        ], [
          { t: 'grunt', c: 5, r: 4 }, { t: 'grunt', c: 14, r: 5 },
          { t: 'buggy', c: 8, r: 8 }, { t: 'tank', c: 15, r: 8 }
        ], [{ c: 4, r: 9, v: 6 }]),
        S(2, -1, 'The Furnace', { n: false, e: false, s: true, w: false }, [
          [1, 1, 3, 2, '#'], [16, 1, 3, 2, '#'], [2, 8, 2, 1, 'W'], [16, 8, 2, 1, 'W'],
          [6, 9, 2, 1, '+'], [12, 9, 2, 1, '+']
        ], [
          { t: 'vent', c: 4, r: 3 }, { t: 'vent', c: 15, r: 3 },
          { t: 'vent', c: 4, r: 7 }, { t: 'vent', c: 15, r: 7 },
          { t: 'furnace', c: 10, r: 4 }
        ], [{ c: 8, r: 8, v: 6 }], { boss: true, furnace: true })
      ]
    }
  ];
})();
