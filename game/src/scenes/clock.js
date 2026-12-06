// Tock's clock loft, inside the tower: the great clock face lit from behind by the moon, gears
// as tall as a man, the borrowed ferry bell lashed to the chime hammer, and Tock's workbench.
import { contactShadow, glow, paintCourses, paintShape, rgba, shade, washBands, wobblyRect } from '../painter.js';
import { drawTock } from '../actors/tock.js';
import { FONT_SERIF } from '../config.js';

const FLOOR_Y = 462;
const FACE = { x: 640, y: 236, r: 190 };
const NUMERALS = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

function gear(ctx, x, y, r, teeth, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i += 1) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2;
    const a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r : r + r * 0.12;
    ctx.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr);
    ctx.lineTo(Math.cos(a1) * rr, Math.sin(a1) * rr);
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r * 1.1);
  g.addColorStop(0, shade(color, 0.35));
  g.addColorStop(1, shade(color, -0.35));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#10142a';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = shade(color, -0.5);
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.17, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#10142a';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export const clock = {
  id: 'clock',
  name: 'Tock\'s Clock Loft',
  seed: 41,
  outdoors: false,
  depth: { farY: FLOOR_Y, nearY: 592, far: 1.0, near: 1.14 },
  floor: [[150, FLOOR_Y + 10], [1220, FLOOR_Y + 10], [1279, 590], [0, 590], [0, 540]],
  entries: { default: [220, 530, 1], quay: [180, 530, 1] },
  paintKey: (state) => `clock-${state.solved.includes('chime') ? 1 : 0}`,

  paint(ctx, rng, state) {
    washBands(ctx, rng, 0, 0, 1280, FLOOR_Y, [[0, '#1a1628'], [0.5, '#2a2238'], [1, '#2e2430']], 200);
    // Brick of the tower's inner wall.
    paintCourses(ctx, rng, 0, 0, 1280, FLOOR_Y, '#3e2e32', { rowHeight: 24, cellWidth: 56 });
    ctx.fillStyle = 'rgba(14,12,26,0.45)';
    ctx.fillRect(0, 0, 1280, FLOOR_Y);
    // The great clock face, backlit by the moon: glass, with numerals seen from behind.
    const g = ctx.createRadialGradient(FACE.x - 40, FACE.y - 50, 10, FACE.x, FACE.y, FACE.r);
    g.addColorStop(0, '#f4f0dc');
    g.addColorStop(0.6, '#c8d4e8');
    g.addColorStop(1, '#7a8cb0');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(FACE.x, FACE.y, FACE.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(FACE.x, FACE.y, FACE.r, 0, Math.PI * 2);
    ctx.clip();
    for (let i = 0; i < 80; i += 1) {
      ctx.strokeStyle = rgba('#ffffff', rng.range(0.05, 0.15));
      ctx.lineWidth = rng.range(4, 14);
      const y = FACE.y - FACE.r + rng() * FACE.r * 2;
      ctx.beginPath();
      ctx.moveTo(FACE.x - FACE.r, y);
      ctx.lineTo(FACE.x + FACE.r, y + rng.range(-20, 20));
      ctx.stroke();
    }
    // The roofs of the town, dark against the lit glass.
    ctx.fillStyle = 'rgba(40,46,80,0.55)';
    ctx.beginPath();
    ctx.moveTo(FACE.x - FACE.r, FACE.y + 90);
    for (let x = -FACE.r; x <= FACE.r; x += 30) ctx.lineTo(FACE.x + x, FACE.y + 70 + Math.sin(x * 0.07) * 14 - (x % 60 === 0 ? 20 : 0));
    ctx.lineTo(FACE.x + FACE.r, FACE.y + FACE.r);
    ctx.lineTo(FACE.x - FACE.r, FACE.y + FACE.r);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#2a1e1c';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(FACE.x, FACE.y, FACE.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(FACE.x, FACE.y, FACE.r - 46, 0, Math.PI * 2);
    ctx.stroke();
    // Mirrored numerals, read from inside the tower.
    ctx.font = `bold 30px ${FONT_SERIF}`;
    ctx.fillStyle = 'rgba(30,24,30,0.85)';
    ctx.textAlign = 'center';
    NUMERALS.forEach((n, i) => {
      const a = -Math.PI / 2 - (i / 12) * Math.PI * 2;
      ctx.save();
      ctx.translate(FACE.x + Math.cos(a) * (FACE.r - 24), FACE.y + Math.sin(a) * (FACE.r - 24) + 10);
      ctx.scale(-1, 1);
      ctx.fillText(n, 0, 0);
      ctx.restore();
    });
    ctx.textAlign = 'left';
    // Spokes of the frame.
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      ctx.strokeStyle = '#2a1e1c';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(FACE.x + Math.cos(a) * 30, FACE.y + Math.sin(a) * 30);
      ctx.lineTo(FACE.x + Math.cos(a) * (FACE.r - 46), FACE.y + Math.sin(a) * (FACE.r - 46));
      ctx.stroke();
    }
    glow(ctx, FACE.x, FACE.y, 420, '#b8c8f0', 0.3);

    // Beams.
    paintShape(ctx, rng, wobblyRect(0, 0, 1280, 30, rng, 1), '#2a1a14', { strokes: 30, angle: 0 });
    for (const x of [90, 1150]) paintShape(ctx, rng, wobblyRect(x, 0, 40, FLOOR_Y, rng, 1), '#3a2618', { strokes: 30, angle: Math.PI / 2, light: { x: 640, y: 236 } });

    // The ladder down to the quay, left.
    for (const x of [40, 120]) paintShape(ctx, rng, wobblyRect(x, 180, 12, 400, rng, 0.5), '#6a4a30', { strokes: 8, angle: Math.PI / 2 });
    for (let y = 200; y < 580; y += 40) paintShape(ctx, rng, wobblyRect(44, y, 84, 9, rng, 0.5), '#7a5a3a', { strokes: 4, angle: 0 });
    paintShape(ctx, rng, [[20, 560], [160, 560], [160, 592], [20, 592]], '#0c0a14', { strokes: 4, edge: 0 });

    // The chime hammer and the bell lashed to it, right.
    paintShape(ctx, rng, wobblyRect(880, 60, 16, 200, rng, 0.5), '#4a3a30', { strokes: 8 });
    paintShape(ctx, rng, wobblyRect(830, 60, 140, 14, rng, 0.5), '#4a3a30', { strokes: 8, angle: 0 });
    if (!state.solved.includes('chime')) {
      paintShape(ctx, rng, [[856, 300], [864, 250], [888, 240], [912, 250], [920, 300]], '#d6a842', { strokes: 16, light: { x: 870, y: 230, lift: 0.3 } });
      ctx.strokeStyle = '#2a1a14';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(888, 240);
      ctx.lineTo(888, 258);
      ctx.stroke();
      glow(ctx, 888, 276, 60, '#ffd98f', 0.18);
    }

    // Workbench, right.
    paintShape(ctx, rng, wobblyRect(960, 360, 250, 22, rng, 1), '#7a5236', { strokes: 20, angle: 0, light: { x: 1080, y: 200 } });
    for (const x of [972, 1186]) paintShape(ctx, rng, wobblyRect(x, 380, 14, 86, rng, 0.5), '#5a3a26', { strokes: 6 });
    paintShape(ctx, rng, [[990, 360], [1030, 360], [1026, 336], [994, 336]], '#a07a3a', { strokes: 6 });
    paintShape(ctx, rng, [[1060, 358], [1110, 358], [1104, 344], [1066, 344]], '#e6c98a', { strokes: 4 });
    for (let i = 0; i < 8; i += 1) {
      ctx.fillStyle = '#c0c4cc';
      ctx.fillRect(1124 + (i % 4) * 14, 346 - Math.floor(i / 4) * 6, 8, 3);
    }
    glow(ctx, 1080, 300, 140, '#ffb860', 0.3);
    // A candle on the bench.
    paintShape(ctx, rng, wobblyRect(1160, 316, 12, 44, rng, 0.5), '#efe2c4', { strokes: 3 });

    // Floorboards.
    paintCourses(ctx, rng, 0, FLOOR_Y, 1280, 592 - FLOOR_Y, '#4a3226', { rowHeight: 26, cellWidth: 380, mortar: '#1a100c', wobble: 0.6 });
    const fg = ctx.createLinearGradient(0, FLOOR_Y, 0, 592);
    fg.addColorStop(0, 'rgba(150,170,220,0.12)');
    fg.addColorStop(1, 'rgba(10,8,20,0.4)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, FLOOR_Y, 1280, 592 - FLOOR_Y);
  },

  animate(ctx, t, state) {
    const running = state.flags.clockRunning;
    const spin = running ? t * 0.6 : 0.2;
    // The hands, shadows through the glass.
    ctx.strokeStyle = 'rgba(20,16,24,0.9)';
    ctx.lineCap = 'round';
    ctx.lineWidth = 9;
    const hour = running ? t * 0.01 : 4.17;
    const minute = running ? t * 0.12 : 2;
    ctx.beginPath();
    ctx.moveTo(FACE.x, FACE.y);
    ctx.lineTo(FACE.x - Math.cos(-Math.PI / 2 + (hour / 12) * Math.PI * 2) * 90, FACE.y + Math.sin(-Math.PI / 2 + (hour / 12) * Math.PI * 2) * 90);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(FACE.x, FACE.y);
    ctx.lineTo(FACE.x - Math.cos(-Math.PI / 2 + (minute / 12) * Math.PI * 2) * 130, FACE.y + Math.sin(-Math.PI / 2 + (minute / 12) * Math.PI * 2) * 130);
    ctx.stroke();
    // Gears, left, turning once oiled.
    gear(ctx, 300, 330, 110, 16, spin, '#a07a3a');
    gear(ctx, 438, 236, 62, 10, -spin * 1.75 + 0.15, '#8a7a5a');
    gear(ctx, 214, 182, 54, 9, -spin * 2 + 0.3, '#b08a40');
    if (!running) {
      ctx.fillStyle = 'rgba(120,80,60,0.35)';
      for (let i = 0; i < 18; i += 1) {
        ctx.beginPath();
        ctx.arc(300 + Math.cos(i) * 90, 330 + Math.sin(i * 1.3) * 90, 6 + (i % 3) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      glow(ctx, 300, 300, 110, '#ffd98f', 0.12);
    }
    const flame = 0.7 + Math.sin(t * 13) * 0.15;
    glow(ctx, 1166, 310, 50, '#ffcf70', 0.6 * flame);
  },

  hotspots(state) {
    const spots = [
      { id: 'clockFace', name: 'the great clock face', verb: 'look', box: [500, 60, 280, 200], stand: [640, 490], face: 1, marker: [640, 150] },
      { id: 'ladder', name: 'Wick Quay', verb: 'go', box: [30, 180, 110, 380], stand: [110, 530], face: -1, exit: { to: 'quay', entry: 'clock', dir: Math.PI / 2 } },
      { id: 'gears', name: 'the seized gears', verb: 'use', box: [170, 120, 340, 330], stand: [340, 500], face: -1 },
      { id: 'bench', name: 'Tock\'s workbench', verb: 'look', box: [960, 320, 250, 140], stand: [1060, 500], face: 1 },
    ];
    if (!state.solved.includes('chime')) spots.push({ id: 'bell', name: 'the ferry bell', verb: 'take', box: [840, 230, 100, 80], stand: [880, 496], face: 1, marker: [888, 200] });
    spots.push({ id: 'tock', name: 'Mister Tock', verb: 'talk', npc: true, box: [700, 330, 90, 140], stand: [640, 500], face: 1, marker: [750, 320] });
    return spots;
  },

  actors(state) {
    return [{ id: 'tock', draw: drawTock, x: 752, y: 472, face: -1, scale: 1.05, mood: state.flags.clockRunning ? 'glad' : 'worried' }];
  },

  shadows(ctx) {
    contactShadow(ctx, 752, 474, 40, 9, 0.4);
  },
};
