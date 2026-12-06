// The lamp room at the top of Hollowmere Light: windows all round on the night, the great ringed
// lens in the middle, its empty burner, the keeper's log on its lectern, and the hatch down.
// Once lit, the lens blazes and its beam turns out across the sea.
import { floorPool, glow, paintCobbles, paintShape, rgba, shade, washBands, wobblyRect } from '../painter.js';
import { stars } from './kit.js';
import { drawOsk } from '../actors/osk.js';

const FLOOR_Y = 470;
const LENS = { x: 640, top: 96, bottom: 430, w: 230 };

function lens(ctx, t, lit, clean) {
  const { x, top, bottom, w } = LENS;
  const h = bottom - top;
  ctx.save();
  // The beehive of prism rings.
  for (let i = 0; i < 9; i += 1) {
    const y0 = top + (i / 9) * h;
    const y1 = top + ((i + 1) / 9) * h;
    const k0 = Math.sin(((i + 0.2) / 9) * Math.PI) * 0.5 + 0.5;
    const k1 = Math.sin(((i + 1.2) / 9) * Math.PI) * 0.5 + 0.5;
    const ring = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    const base = lit ? '#fff2c0' : clean ? '#a8c8d8' : '#c8c8c0';
    ring.addColorStop(0, shade(base, -0.45));
    ring.addColorStop(0.35 + Math.sin(t + i) * 0.05, shade(base, lit ? 0.3 : 0.15));
    ring.addColorStop(0.6, shade(base, -0.1));
    ring.addColorStop(1, shade(base, -0.5));
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.moveTo(x - (w / 2) * k0, y0);
    ctx.lineTo(x + (w / 2) * k0, y0);
    ctx.lineTo(x + (w / 2) * k1, y1);
    ctx.lineTo(x - (w / 2) * k1, y1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6a5a2a';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  // Brass frame bars.
  ctx.strokeStyle = '#a07a3a';
  ctx.lineWidth = 5;
  for (const k of [-0.33, 0, 0.33]) {
    ctx.beginPath();
    ctx.moveTo(x + k * w * 0.5, top + 4);
    ctx.quadraticCurveTo(x + k * w * 1.2, top + h / 2, x + k * w * 0.6, bottom);
    ctx.stroke();
  }
  // Ten winters of salt.
  if (!clean) {
    ctx.lineCap = 'round';
    for (let i = 0; i < 160; i += 1) {
      const py = top + 12 + ((i * 37) % (h - 24));
      const k = Math.sin(((py - top) / h) * Math.PI) * 0.5 + 0.5;
      const px = x + Math.sin(i * 12.9) * w * 0.45 * k;
      ctx.strokeStyle = `rgba(236,236,226,${0.18 + (i % 5) * 0.05})`;
      ctx.lineWidth = 4 + (i % 4) * 3;
      ctx.beginPath();
      ctx.moveTo(px - 8, py - 3);
      ctx.lineTo(px + 10 + (i % 3) * 6, py + 4);
      ctx.stroke();
    }
  }
  ctx.restore();
  if (lit) {
    glow(ctx, x, top + h * 0.55, 360, '#fff0b0', 0.75 + Math.sin(t * 7) * 0.05);
    glow(ctx, x, top + h * 0.55, 120, '#ffffff', 0.7);
  }
}

export const lampRoom = {
  id: 'lampRoom',
  name: 'The Lamp Room',
  seed: 61,
  outdoors: false,
  depth: { farY: FLOOR_Y, nearY: 592, far: 1.0, near: 1.12 },
  floor: [[120, FLOOR_Y + 10], [1160, FLOOR_Y + 10], [1240, 590], [40, 590]],
  entries: { default: [1020, 530, -1], rock: [1030, 530, -1] },
  paintKey: (state) => `lamp-${state.flags.lightLit ? 1 : 0}`,

  paint(ctx, rng, state) {
    const lit = state.flags.lightLit;
    washBands(ctx, rng, 0, 0, 1280, FLOOR_Y, [[0, '#0c1028'], [0.7, '#1c2450'], [1, '#2a3260']], 140);
    stars(ctx, rng, 1280, 300, 140);
    // Distant Hollowmere, its windows lit, through the glass.
    paintShape(ctx, rng, [[0, 330], [120, 300], [300, 296], [420, 320], [440, 350], [0, 350]], '#141830', { strokes: 10, edge: 0 });
    for (let i = 0; i < 30; i += 1) {
      ctx.fillStyle = rgba('#ffcf7a', rng.range(0.5, 1));
      ctx.fillRect(rng.range(20, 420), 300 + rng.range(4, 40), 3, 3);
    }
    washBands(ctx, rng, 0, 340, 1280, 50, [[0, '#1a2244'], [1, '#101634']], 40);
    // Window mullions and the glazing frame all round.
    for (let x = -40; x < 1300; x += 170) paintShape(ctx, rng, wobblyRect(x, 0, 18, 392, rng, 0.5), '#3a2e2a', { strokes: 8, angle: Math.PI / 2 });
    for (const y of [130, 260]) paintShape(ctx, rng, wobblyRect(0, y, 1280, 8, rng, 0.5), '#3a2e2a', { strokes: 8, angle: 0 });
    paintShape(ctx, rng, wobblyRect(0, 384, 1280, 30, rng, 1), '#4a3a34', { strokes: 30, angle: 0 });
    // Brass gallery rail.
    ctx.strokeStyle = '#a07a3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 360);
    ctx.lineTo(1280, 360);
    ctx.stroke();
    // Iron floor plate and the pedestal.
    paintCobbles(ctx, rng, 412, 592, '#4a4a58', { top: 14, bottom: 40, ratio: 2.6 });
    floorPool(ctx, 640, 500, 380, 70, lit ? '#fff0b0' : '#8090c0', lit ? 0.45 : 0.15);
    paintShape(ctx, rng, [[560, 430], [720, 430], [740, 490], [540, 490]], '#2a2a34', { strokes: 20, light: { x: 640, y: 300 } });
    // The keeper's log on its lectern, left.
    paintShape(ctx, rng, wobblyRect(222, 380, 14, 110, rng, 0.5), '#5a3a26', { strokes: 6 });
    paintShape(ctx, rng, [[180, 384], [280, 372], [284, 388], [184, 400]], '#6b4430', { strokes: 8 });
    paintShape(ctx, rng, [[190, 378], [272, 368], [274, 380], [192, 390]], '#efe2c4', { strokes: 4 });
    // The hatch down, right.
    paintShape(ctx, rng, [[960, 530], [1110, 530], [1130, 576], [940, 576]], '#1a1410', { strokes: 8 });
    paintShape(ctx, rng, [[960, 530], [1110, 530], [1100, 500], [968, 500]], '#5a4030', { strokes: 10 });
    // Oil drums, long empty.
    for (const x of [380, 840]) {
      paintShape(ctx, rng, wobblyRect(x, 400, 60, 80, rng, 1), '#5a2e2a', { strokes: 14, light: { x: 640, y: 300 } });
      ctx.strokeStyle = '#2a1410';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, 422);
      ctx.lineTo(x + 60, 422);
      ctx.moveTo(x, 458);
      ctx.lineTo(x + 60, 458);
      ctx.stroke();
    }
    if (lit) {
      ctx.fillStyle = 'rgba(255,220,150,0.12)';
      ctx.fillRect(0, 0, 1280, 592);
    }
  },

  animate(ctx, t, state) {
    const lit = state.flags.lightLit;
    if (lit) {
      // The beam, turning out through the glass.
      const a = t * 0.8;
      const dir = Math.cos(a);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(640, 260, 640 + dir * 700, 240);
      g.addColorStop(0, 'rgba(255,240,190,0.5)');
      g.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(640, 260);
      ctx.lineTo(640 + dir * 760, 150);
      ctx.lineTo(640 + dir * 760, 380);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    lens(ctx, t, lit, state.solved.includes('lens'));
    // The burner inside the lens: a brass cup, with a wick standing up or a gull's nest in it.
    ctx.fillStyle = 'rgba(30,22,14,0.55)';
    ctx.beginPath();
    ctx.ellipse(640, 316, 30, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a07a3a';
    ctx.beginPath();
    ctx.moveTo(618, 300);
    ctx.lineTo(662, 300);
    ctx.lineTo(654, 316);
    ctx.lineTo(626, 316);
    ctx.closePath();
    ctx.fill();
    if (state.flags.wickIn) {
      ctx.fillStyle = '#c99a3c';
      ctx.fillRect(636, 282, 8, 20);
    } else {
      ctx.strokeStyle = 'rgba(200,190,170,0.9)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 7; i += 1) {
        ctx.beginPath();
        ctx.moveTo(622 + i * 6, 300);
        ctx.lineTo(628 + i * 5, 290 + (i % 3) * 2);
        ctx.stroke();
      }
    }
    if (lit) glow(ctx, 640, 276, 60, '#ffffff', 0.9);
  },

  hotspots(state) {
    const spots = [
      { id: 'window', name: 'the windows', verb: 'look', box: [20, 150, 420, 200], stand: [300, 500], face: -1, marker: [200, 230] },
      { id: 'logbook', name: 'the keeper\'s log', verb: 'look', box: [176, 360, 112, 50], stand: [260, 500], face: -1, marker: [230, 330] },
      { id: 'hatch', name: 'Hollowmere Rock', verb: 'go', box: [940, 496, 190, 82], stand: [1030, 520], face: 1, exit: { to: 'rock', entry: 'lampRoom', dir: Math.PI / 2 } },
      { id: 'lens', name: 'the great lens', verb: 'use', box: [520, 90, 240, 180], stand: [560, 500], face: 1, marker: [640, 120] },
      { id: 'burner', name: 'the burner', verb: 'use', box: [600, 270, 80, 80], stand: [700, 500], face: -1, marker: [640, 240] },
    ];
    if (state.flags.oskClimbed) spots.push({ id: 'osk', name: 'Osk, the Keeper', verb: 'talk', npc: true, box: [860, 220, 110, 270], stand: [800, 520], face: 1 });
    return spots;
  },

  actors(state) {
    if (!state.flags.oskClimbed) return [];
    return [{ id: 'osk', draw: drawOsk, x: 910, y: 496, face: -1, scale: 0.94, mood: 'proud' }];
  },
};
