// Lantern Row, the night market on the canal bank: paper lanterns strung overhead, Auntie
// Brine's pie stall, Smudge on the crates with the stolen oilcan, and the kite stall.
import { contactShadow, glow, paintCourses, paintShape, shade, washBands, waterShimmer, wobblyRect } from '../painter.js';
import { houseFront, paperLantern, stars, stilts } from './kit.js';
import { drawBrine } from '../actors/brine.js';
import { drawSmudge } from '../actors/smudge.js';
import { FONT_SERIF } from '../config.js';
import { seededRandom } from '../rng.js';

const BANK = 448;
const LANTERNS = [];
{
  const rng = seededRandom(5);
  for (let string = 0; string < 2; string += 1) {
    for (let i = 0; i < 11; i += 1) {
      const x = 90 + i * 112 + string * 40;
      const sag = Math.sin((i / 10) * Math.PI) * (50 + string * 30);
      LANTERNS.push({ x, y: 40 + string * 60 + sag, r: 15 + rng() * 6, color: rng.pick(['#f2a541', '#e8643c', '#f6d36a', '#d9534f', '#f2a541']) });
    }
  }
}

function stall(ctx, rng) {
  // Brine's stall: a counter with a striped awning and a pot of pies.
  paintShape(ctx, rng, wobblyRect(380, 370, 300, 92, rng, 1.5), '#6b4430', { strokes: 60, angle: 0, texture: 0.2, light: { x: 530, y: 200 } });
  paintShape(ctx, rng, wobblyRect(370, 356, 320, 18, rng, 1), '#8a5a3c', { strokes: 20, angle: 0 });
  ctx.font = `bold 22px ${FONT_SERIF}`;
  ctx.fillStyle = '#f6e3b0';
  ctx.textAlign = 'center';
  ctx.fillText('BRINE\'S EEL PIES', 530, 418);
  ctx.font = `italic 15px ${FONT_SERIF}`;
  ctx.fillText('paid for in news', 530, 442);
  ctx.textAlign = 'left';
  paintShape(ctx, rng, [[566, 356], [646, 356], [640, 320], [572, 320]], '#2a2a34', { strokes: 10, light: { x: 640, y: 300 } });
  for (let i = 0; i < 3; i += 1) paintShape(ctx, rng, [[578 + i * 20, 322], [596 + i * 20, 322], [594 + i * 20, 312], [580 + i * 20, 312]], '#d9a050', { strokes: 3, edge: 0.4 });
}

let stallCache = null;

function stallProp() {
  if (!stallCache) {
    stallCache = document.createElement('canvas');
    stallCache.width = 1280;
    stallCache.height = 592;
    stall(stallCache.getContext('2d'), seededRandom(88));
  }
  return stallCache;
}

export const market = {
  id: 'market',
  name: 'Lantern Row',
  seed: 31,
  outdoors: true,
  depth: { farY: BANK + 10, nearY: 592, far: 0.92, near: 1.08 },
  floor: [[150, BANK + 16], [1240, BANK + 16], [1279, 590], [0, 590], [0, 520]],
  entries: { default: [220, 520, 1], quay: [150, 530, 1] },
  paintKey: (state) => `market-${state.flags.catFed ? 1 : 0}`,

  paint(ctx, rng, state) {
    washBands(ctx, rng, 0, 0, 1280, 300, [[0, '#0f1430'], [0.6, '#1f2850'], [1, '#3a3260']], 160);
    stars(ctx, rng, 1280, 160, 80);
    // Houses across the canal, windows lit.
    let x = -20;
    while (x < 1300) {
      const w = rng.range(110, 170);
      const h = rng.range(150, 230);
      houseFront(ctx, rng, x, 320, w, h, shade(rng.pick(['#3a4a6a', '#4a3a5a', '#3a5a5a', '#5a4a4a']), -0.2), '#1a1a30', [[w * 0.2, 30, 30, 40, rng() > 0.3], [w * 0.6, 30, 30, 40, rng() > 0.5], [w * 0.4, 100, 30, 40, rng() > 0.4]]);
      x += w + rng.range(4, 20);
    }
    stilts(ctx, rng, 0, 318, 1280, 30);
    // The canal, reflecting the lanterns.
    washBands(ctx, rng, 0, 340, 1280, BANK - 340, [[0, '#2a3058'], [1, '#141a36']], 120);
    for (const l of LANTERNS) glow(ctx, l.x, 360 + (l.y % 40), 40, l.color, 0.18);
    // Moored boats.
    for (const bx of [250, 760]) {
      paintShape(ctx, rng, [[bx, 400], [bx + 170, 398], [bx + 150, 426], [bx + 20, 428]], '#4a3226', { strokes: 20, angle: 0, light: { x: bx + 80, y: 300 } });
    }
    // The bank: wet cobbles.
    paintCourses(ctx, rng, 0, BANK, 1280, 592 - BANK, '#4a4c62', { rowHeight: 20, cellWidth: 36 });
    paintShape(ctx, rng, wobblyRect(-4, BANK - 6, 1288, 12, rng, 1), '#6a6e84', { strokes: 20, angle: 0 });
    const g = ctx.createLinearGradient(0, BANK, 0, 592);
    g.addColorStop(0, 'rgba(255,170,90,0.14)');
    g.addColorStop(1, 'rgba(10,12,30,0.35)');
    ctx.fillStyle = g;
    ctx.fillRect(0, BANK, 1280, 592 - BANK);

    // Steps up to the quay, left.
    paintShape(ctx, rng, [[0, 250], [130, 250], [150, 560], [0, 560]], '#2e3046', { strokes: 20 });
    for (let i = 0; i < 9; i += 1) paintShape(ctx, rng, wobblyRect(0, 270 + i * 32, 126 + i * 3, 12, rng, 1), '#5a5e74', { strokes: 6, angle: 0 });
    ctx.font = `italic 18px ${FONT_SERIF}`;
    ctx.fillStyle = 'rgba(246,227,176,0.8)';
    ctx.fillText('up to Wick Quay', 14, 240);

    // Awning over Brine's stall.
    for (let i = 0; i < 8; i += 1) {
      paintShape(ctx, rng, [[370 + i * 40, 220], [410 + i * 40, 220], [410 + i * 40, 262], [370 + i * 40, 252]], i % 2 ? '#e8dcc0' : '#b3402f', { strokes: 8, angle: Math.PI / 2 });
    }
    paintShape(ctx, rng, wobblyRect(376, 218, 8, 150, rng, 0.5), '#3a2a22', { strokes: 4 });
    paintShape(ctx, rng, wobblyRect(676, 218, 8, 150, rng, 0.5), '#3a2a22', { strokes: 4 });

    // The crates where Smudge keeps watch.
    paintShape(ctx, rng, wobblyRect(820, 380, 130, 80, rng, 1.5), '#7a5a3a', { strokes: 30, angle: 0, light: { x: 900, y: 300 } });
    paintShape(ctx, rng, wobblyRect(840, 320, 96, 62, rng, 1.5), '#8a6a44', { strokes: 24, angle: 0, light: { x: 900, y: 260 } });
    ctx.strokeStyle = 'rgba(40,24,16,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(822, 382);
    ctx.lineTo(948, 458);
    ctx.moveTo(842, 322);
    ctx.lineTo(934, 380);
    ctx.stroke();
    if (!state.flags.catFed) {
      ctx.save();
      ctx.translate(948, 320);
      ctx.scale(1.4, 1.4);
      ctx.fillStyle = '#8b97a6';
      ctx.strokeStyle = '#10142a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(10, 0);
      ctx.lineTo(8, -18);
      ctx.lineTo(-10, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, -14);
      ctx.lineTo(22, -30);
      ctx.stroke();
      ctx.restore();
    }

    // The kite stall: diamond kites hung from a frame.
    paintShape(ctx, rng, wobblyRect(1010, 140, 10, 320, rng, 0.5), '#3a2a22', { strokes: 4 });
    paintShape(ctx, rng, wobblyRect(1230, 140, 10, 320, rng, 0.5), '#3a2a22', { strokes: 4 });
    paintShape(ctx, rng, wobblyRect(1000, 136, 250, 10, rng, 0.5), '#3a2a22', { strokes: 4 });
    const kiteColors = ['#e8643c', '#2f7a80', '#f6d36a', '#6a4a8a', '#d9534f'];
    for (let i = 0; i < 5; i += 1) {
      const kx = 1040 + i * 44;
      const ky = 200 + (i % 2) * 50;
      paintShape(ctx, rng, [[kx, ky - 36], [kx + 22, ky], [kx, ky + 46], [kx - 22, ky]], kiteColors[i], { strokes: 10, edge: 0.6 });
      ctx.strokeStyle = '#efe2c4';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(kx, ky + 46);
      ctx.quadraticCurveTo(kx + 10, ky + 80, kx - 4, ky + 110);
      ctx.stroke();
    }
    paintShape(ctx, rng, wobblyRect(1010, 380, 230, 80, rng, 1), '#5a3c2c', { strokes: 30, angle: 0 });
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = '#e7d7a8';
      ctx.strokeStyle = '#10142a';
      ctx.beginPath();
      ctx.arc(1050 + i * 50, 366, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Lantern strings overhead.
    ctx.strokeStyle = '#1a1424';
    ctx.lineWidth = 2;
    for (let s = 0; s < 2; s += 1) {
      ctx.beginPath();
      LANTERNS.filter((_, i) => Math.floor(i / 11) === s).forEach((l, i) => (i ? ctx.lineTo(l.x, l.y - l.r * 1.6) : ctx.moveTo(l.x - 90, l.y - l.r * 1.6 - 40)));
      ctx.stroke();
    }
    for (const l of LANTERNS) paperLantern(ctx, l.x, l.y, l.r, l.color);
  },

  animate(ctx, t) {
    for (const l of LANTERNS) glow(ctx, l.x, l.y, 70, l.color, 0.26 + Math.sin(t * 3 + l.x) * 0.04);
    glow(ctx, 530, 300, 240, '#ffb060', 0.22);
    waterShimmer(ctx, 0, 350, 1280, BANK - 356, t, '#ffc070', 60, 9);
    // Steam off the pies.
    for (let i = 0; i < 3; i += 1) {
      const p = ((t * 0.5 + i / 3) % 1);
      ctx.fillStyle = `rgba(240,236,230,${0.3 * (1 - p)})`;
      ctx.beginPath();
      ctx.arc(606 + Math.sin(t * 2 + i) * 8, 310 - p * 70, 8 + p * 16, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  hotspots(state) {
    return [
      { id: 'canal', name: 'the canal', verb: 'look', box: [700, 330, 120, 110], stand: [760, 480], face: 1 },
      { id: 'lanterns', name: 'the paper lanterns', verb: 'look', box: [60, 20, 940, 110], stand: [700, 480], face: 1, marker: [760, 90] },
      { id: 'steps', name: 'Wick Quay', verb: 'go', box: [0, 230, 140, 300], stand: [100, 520], face: -1, exit: { to: 'quay', entry: 'market', dir: -Math.PI / 2 } },
      { id: 'kites', name: 'the kite stall', verb: 'take', box: [1000, 140, 250, 300], stand: [1080, 490], face: 1 },
      { id: 'piePot', name: 'the pie pot', verb: 'look', box: [560, 300, 90, 60], stand: [640, 490], face: -1 },
      state.flags.catFed
        ? { id: 'smudge', name: 'Smudge the cat', verb: 'talk', npc: true, box: [560, 420, 100, 60], stand: [680, 500], face: -1 }
        : { id: 'smudge', name: 'Smudge the cat', verb: 'take', npc: true, box: [830, 260, 120, 70], stand: [880, 490], face: 1, marker: [890, 240] },
      { id: 'brine', name: 'Auntie Brine', verb: 'talk', npc: true, box: [430, 220, 120, 150], stand: [520, 490], face: -1, marker: [470, 200] },
    ];
  },

  actors(state) {
    return [
      { id: 'brine', draw: drawBrine, x: 470, y: 440, face: 1, scale: 1.18 },
      { id: 'stall', fixed: true, y: 462, draw: (ctx) => ctx.drawImage(stallProp(), 0, 0) },
      { id: 'smudge', draw: drawSmudge, x: state.flags.catFed ? 610 : 880, y: state.flags.catFed ? 470 : 322, face: state.flags.catFed ? -1 : 1, scale: state.flags.catFed ? 1.1 : 1.25, mood: state.flags.catFed ? 'glad' : 'guard' },
    ];
  },

  shadows(ctx) {
    contactShadow(ctx, 530, 466, 180, 12, 0.4);
  },
};
