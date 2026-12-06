// The Hollowmere post office: pigeonholes for every house, Wendle behind his counter, a window
// framing the dark Light, and a cold iron stove that warms the whole room once it is lit.
import { contactShadow, glow, paintCourses, paintShape, rgba, shade, washBands, wobblyRect } from '../painter.js';
import { duskSky, farLighthouse, litWindow } from './kit.js';
import { drawWendle } from '../actors/wendle.js';
import { FONT_SERIF } from '../config.js';
import { seededRandom } from '../rng.js';

const FLOOR_Y = 458;

function counter(ctx, rng) {
  paintShape(ctx, rng, wobblyRect(400, 336, 480, 124, rng, 1.5), '#6b4430', { strokes: 90, angle: 0, length: 70, width: 5, texture: 0.2, light: { x: 640, y: 100, lift: 0.18, drop: 0.35 } });
  paintShape(ctx, rng, wobblyRect(388, 322, 504, 20, rng, 1), '#8a5a3c', { strokes: 30, angle: 0, length: 80, width: 4, texture: 0.2, light: { x: 640, y: 200 } });
  for (const x of [430, 560, 690, 820]) {
    paintShape(ctx, rng, wobblyRect(x, 356, 100, 86, rng, 1), '#5a3826', { strokes: 14, angle: Math.PI / 2, texture: 0.2 });
  }
  ctx.font = `bold 20px ${FONT_SERIF}`;
  ctx.fillStyle = '#e8c870';
  ctx.textAlign = 'center';
  ctx.fillText('HOLLOWMERE POST, EST. 1781', 640, 410);
  ctx.textAlign = 'left';
}

let counterCache = null;

function counterProp() {
  if (!counterCache) {
    counterCache = document.createElement('canvas');
    counterCache.width = 1280;
    counterCache.height = 592;
    const c = counterCache.getContext('2d');
    const rng = seededRandom(77);
    counter(c, rng);
  }
  return counterCache;
}

export const postOffice = {
  id: 'postOffice',
  name: 'Hollowmere Post Office',
  seed: 21,
  outdoors: false,
  depth: { farY: FLOOR_Y, nearY: 592, far: 1.0, near: 1.14 },
  floor: [[30, FLOOR_Y + 10], [1250, FLOOR_Y + 10], [1279, 590], [0, 590]],
  entries: {
    default: [880, 530, -1],
    quay: [1150, 520, -1],
  },
  paintKey: (state) => `postOffice-${state.flags.stoveLit ? 1 : 0}-${state.flags.photoTaken ? 1 : 0}`,

  paint(ctx, rng, state) {
    const warm = state.flags.stoveLit;
    // Back wall: plaster above dark panelling.
    washBands(ctx, rng, 0, 0, 1280, FLOOR_Y, [[0, warm ? '#5a3a34' : '#3c3646'], [0.6, warm ? '#7a5240' : '#4e4658'], [1, warm ? '#5e3c30' : '#3a3444']], 240);
    paintCourses(ctx, rng, 0, 300, 1280, FLOOR_Y - 300, '#4a2e24', { rowHeight: 158, cellWidth: 128, stagger: false });
    paintShape(ctx, rng, wobblyRect(0, 292, 1280, 12, rng, 1), '#6a4432', { strokes: 20, angle: 0 });
    // Ceiling beam.
    paintShape(ctx, rng, wobblyRect(0, 0, 1280, 36, rng, 1), '#2e1e1a', { strokes: 40, angle: 0, length: 80 });

    // The window behind the counter, the dark Light out in the harbour.
    ctx.save();
    ctx.beginPath();
    ctx.rect(540, 92, 200, 168);
    ctx.clip();
    duskSky(ctx, rng, 1280, 260, 640);
    washBands(ctx, rng, 540, 210, 200, 60, [[0, '#a8607a'], [1, '#2a3050']], 30);
    farLighthouse(ctx, rng, 660, 212, 90, state.flags.lightLit);
    ctx.restore();
    paintShape(ctx, rng, wobblyRect(530, 82, 220, 12, rng, 1), '#5a3a2a', { strokes: 10, angle: 0 });
    paintShape(ctx, rng, wobblyRect(524, 258, 232, 14, rng, 1), '#6a4432', { strokes: 10, angle: 0 });
    ctx.strokeStyle = '#3a2620';
    ctx.lineWidth = 7;
    ctx.strokeRect(540, 92, 200, 168);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(640, 92);
    ctx.lineTo(640, 260);
    ctx.moveTo(540, 176);
    ctx.lineTo(740, 176);
    ctx.stroke();
    // Frost creeping in at the corners while the stove is cold.
    if (!warm) {
      for (const [cx, cy] of [[540, 92], [740, 92], [540, 260], [740, 260]]) {
        const frost = ctx.createRadialGradient(cx, cy, 0, cx, cy, 70);
        frost.addColorStop(0, 'rgba(225,235,255,0.55)');
        frost.addColorStop(1, 'rgba(225,235,255,0)');
        ctx.fillStyle = frost;
        ctx.fillRect(540, 92, 200, 168);
      }
    }
    // Pigeonholes, one for every house; the LIGHT one empty.
    paintShape(ctx, rng, wobblyRect(36, 96, 300, 330, rng, 2), '#5a3a2a', { strokes: 60, angle: Math.PI / 2, light: { x: 300, y: 60 } });
    const labels = ['QUAY', 'MOOR', 'LOCK', 'MILL', 'FEN', 'WEIR', 'TOCK', 'BRINE', 'OSK', 'LIGHT', 'REED', 'KILN', 'SALT', 'GULL', 'TARN', 'HOLT'];
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        const x = 52 + c * 70;
        const y = 112 + r * 76;
        ctx.fillStyle = '#24160f';
        ctx.fillRect(x, y, 60, 56);
        const label = labels[r * 4 + c];
        if (label !== 'LIGHT') {
          const n = 1 + Math.floor(rng() * 3);
          for (let k = 0; k < n; k += 1) {
            ctx.fillStyle = shade('#efe2c4', rng.range(-0.2, 0.05));
            ctx.save();
            ctx.translate(x + 30, y + 44 - k * 6);
            ctx.rotate(rng.range(-0.15, 0.15));
            ctx.fillRect(-24, -10, 48, 14);
            ctx.restore();
          }
        }
        ctx.fillStyle = label === 'LIGHT' ? '#e8a050' : '#d8c8a0';
        ctx.font = `bold 11px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.fillText(label, x + 30, y + 70);
        ctx.textAlign = 'left';
      }
    }

    // The stove: black iron, its pipe up into the ceiling.
    paintShape(ctx, rng, wobblyRect(978, 0, 26, 300, rng, 1), '#22222c', { strokes: 20, angle: Math.PI / 2, light: { x: 1100, y: 100 } });
    paintShape(ctx, rng, [[930, 300], [1050, 300], [1060, 450], [920, 450]], '#2a2a34', { strokes: 50, light: { x: 1050, y: 260, lift: 0.25 } });
    paintShape(ctx, rng, wobblyRect(916, 288, 148, 18, rng, 1), '#3a3a46', { strokes: 10, angle: 0 });
    paintShape(ctx, rng, wobblyRect(955, 350, 70, 54, rng, 1), warm ? '#e8742a' : '#15151c', { strokes: warm ? 30 : 6, texture: 0.3 });
    ctx.strokeStyle = '#111118';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(962 + i * 17, 350);
      ctx.lineTo(962 + i * 17, 404);
      ctx.stroke();
    }
    paintShape(ctx, rng, [[1080, 420], [1140, 420], [1150, 460], [1070, 460]], '#3a3040', { strokes: 10 });
    for (let i = 0; i < 10; i += 1) {
      ctx.fillStyle = '#15151c';
      ctx.beginPath();
      ctx.arc(1086 + rng() * 56, 418 + rng() * 8, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // The photograph of the lighthouse crew above the stove.
    if (!state.flags.photoTaken) {
      paintShape(ctx, rng, wobblyRect(948, 150, 92, 78, rng, 1), '#7a5230', { strokes: 10 });
      ctx.fillStyle = '#c8bb98';
      ctx.fillRect(958, 160, 72, 58);
      ctx.fillStyle = '#5e5548';
      ctx.fillRect(962, 186, 64, 28);
      ctx.fillStyle = '#2d2a24';
      ctx.fillRect(972, 178, 9, 34);
      ctx.fillRect(989, 170, 10, 42);
      ctx.fillRect(983, 168, 22, 4);
      ctx.fillRect(1006, 180, 9, 32);
    } else {
      ctx.fillStyle = 'rgba(200,180,150,0.22)';
      ctx.fillRect(948, 150, 92, 78);
    }

    // The door out to the quay, ajar on the dusk.
    paintShape(ctx, rng, wobblyRect(1150, 210, 118, 250, rng, 1), '#2b3a4e', { strokes: 20 });
    ctx.save();
    ctx.beginPath();
    ctx.rect(1160, 220, 60, 240);
    ctx.clip();
    washBands(ctx, rng, 1160, 220, 60, 240, [[0, '#2b335e'], [0.7, '#d27f5c'], [1, '#5b6075']], 20);
    ctx.restore();
    paintShape(ctx, rng, [[1220, 218], [1266, 206], [1266, 466], [1220, 460]], '#2b4a3c', { strokes: 20, angle: Math.PI / 2, light: { x: 1200, y: 300 } });
    litWindow(ctx, rng, 1232, 250, 22, 40, true);

    // Floorboards.
    paintCourses(ctx, rng, 0, FLOOR_Y, 1280, 592 - FLOOR_Y, '#5a3c2c', { rowHeight: 27, cellWidth: 420, mortar: '#2a1810', wobble: 0.6 });
    const g = ctx.createLinearGradient(0, FLOOR_Y, 0, 592);
    g.addColorStop(0, 'rgba(20,10,10,0.35)');
    g.addColorStop(1, 'rgba(20,10,10,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, FLOOR_Y, 1280, 592 - FLOOR_Y);
    // A rug before the counter.
    paintShape(ctx, rng, [[420, 488], [860, 488], [900, 566], [380, 566]], '#7a3a38', { strokes: 70, angle: 0, texture: 0.25 });
    ctx.strokeStyle = 'rgba(230,190,110,0.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(430, 500, 420, 52);

    // The hanging lamp over the counter.
    ctx.strokeStyle = '#1a1214';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(440, 36);
    ctx.lineTo(440, 118);
    ctx.stroke();
    paintShape(ctx, rng, [[412, 118], [468, 118], [478, 140], [402, 140]], '#3a2e2a', { strokes: 6 });
    glow(ctx, 440, 150, 300, '#ffcf80', warm ? 0.45 : 0.3);
    glow(ctx, 640, 330, 260, '#ffcf80', 0.18);
    if (warm) glow(ctx, 990, 380, 420, '#ff8a3a', 0.35);
    else {
      ctx.fillStyle = 'rgba(80,110,170,0.16)';
      ctx.fillRect(0, 0, 1280, 592);
    }
  },

  animate(ctx, t, state) {
    if (state.flags.stoveLit) {
      const f = 0.7 + Math.sin(t * 11) * 0.12 + Math.sin(t * 27) * 0.08;
      glow(ctx, 990, 378, 90, '#ffb040', 0.6 * f);
    } else {
      // Wendle's breath clouds in the cold.
      const phase = (t % 3) / 3;
      ctx.fillStyle = `rgba(230,236,250,${0.35 * (1 - phase)})`;
      ctx.beginPath();
      ctx.arc(680 + phase * 40, 210 - phase * 18, 6 + phase * 14, 0, Math.PI * 2);
      ctx.fill();
    }
    // The stamp on the counter: frosted, or bright.
    ctx.fillStyle = '#3a2418';
    ctx.fillRect(546, 300, 14, 22);
    ctx.fillStyle = state.flags.stoveLit ? '#c9a24a' : '#b8d0e8';
    ctx.beginPath();
    ctx.ellipse(553, 298, 13, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2f4f8a';
    ctx.fillRect(536, 318, 34, 6);
  },

  hotspots(state) {
    return [
      { id: 'window', name: 'the window', verb: 'look', box: [540, 92, 200, 140], stand: [640, 490], face: 1 },
      { id: 'pigeonholes', name: 'the pigeonholes', verb: state.flags.tideTaken ? 'look' : 'take', box: [36, 96, 300, 330], stand: [260, 500], face: -1 },
      { id: 'stove', name: 'the stove', verb: 'use', box: [916, 286, 150, 170], stand: [900, 500], face: 1 },
      { id: 'photograph', name: 'the old photograph', verb: state.flags.photoTaken ? 'look' : 'take', box: [944, 146, 100, 86], stand: [940, 496], face: 1, marker: [994, 120] },
      { id: 'door', name: 'Wick Quay', verb: 'go', box: [1150, 206, 118, 254], stand: [1180, 510], face: 1, exit: { to: 'quay', entry: 'postOffice', dir: 0 } },
      { id: 'stamp', name: 'the postmark stamp', verb: 'use', box: [520, 280, 70, 52], stand: [560, 490], face: 1, marker: [470, 300] },
      { id: 'wendle', name: 'Postmaster Wendle', verb: 'talk', npc: true, box: [596, 180, 104, 142], stand: [700, 490], face: -1, marker: [730, 196] },
    ];
  },

  actors(state) {
    return [
      { id: 'wendle', draw: drawWendle, x: 646, y: 424, face: -1, scale: 1.16 },
      { id: 'counter', fixed: true, y: 462, draw: (ctx) => ctx.drawImage(counterProp(), 0, 0) },
    ];
  },

  shadows(ctx) {
    contactShadow(ctx, 640, 470, 260, 14, 0.4);
  },
};
