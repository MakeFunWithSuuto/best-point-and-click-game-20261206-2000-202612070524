// Hollowmere Rock by night: the foot of the lighthouse tower and its iron door, the landing
// where Osk holds his ferry, gulls on the boulders, and the sea all round.
import { glow, paintShape, rgba, washBands, waterShimmer, wobblyRect } from '../painter.js';
import { stars } from './kit.js';
import { drawOsk } from '../actors/osk.js';
import { FONT_SERIF } from '../config.js';

const SEA = 360;
const TOWER = { x0: 700, x1: 1000 };

function gull(ctx, x, y, s, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.fillStyle = '#e8e8e4';
  ctx.strokeStyle = '#10142a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 10, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(14, -10, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#7a8090';
  ctx.beginPath();
  ctx.ellipse(-4, -3, 13, 6, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a040';
  ctx.beginPath();
  ctx.moveTo(20, -10);
  ctx.lineTo(28, -8);
  ctx.lineTo(20, -6);
  ctx.fill();
  ctx.fillStyle = '#10142a';
  ctx.beginPath();
  ctx.arc(16, -12, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export const rock = {
  id: 'rock',
  name: 'Hollowmere Rock',
  seed: 51,
  outdoors: true,
  depth: { farY: 470, nearY: 592, far: 0.92, near: 1.06 },
  floor: [[380, 476], [1120, 476], [1180, 590], [330, 590]],
  entries: { default: [470, 530, 1], quay: [450, 540, 1], lampRoom: [850, 500, 1] },
  paintKey: (state) => `rock-${state.flags.doorOpen ? 1 : 0}-${state.flags.lightLit ? 1 : 0}`,

  paint(ctx, rng, state) {
    washBands(ctx, rng, 0, 0, 1280, SEA, [[0, '#0b1026'], [0.6, '#18204a'], [1, '#2a3464']], 200);
    stars(ctx, rng, 1280, 300, 160);
    // The moon, low over the sea.
    glow(ctx, 260, 120, 200, '#d8e0ff', 0.35);
    ctx.fillStyle = '#f2f0e0';
    ctx.beginPath();
    ctx.arc(260, 120, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(180,180,170,0.35)';
    ctx.beginPath();
    ctx.arc(250, 112, 8, 0, Math.PI * 2);
    ctx.arc(272, 130, 5, 0, Math.PI * 2);
    ctx.fill();
    // The town far behind, a line of small lights.
    paintShape(ctx, rng, [[0, SEA], [60, SEA - 22], [240, SEA - 30], [420, SEA - 18], [520, SEA], [0, SEA + 4]], '#141830', { strokes: 10, edge: 0 });
    for (let i = 0; i < 26; i += 1) {
      ctx.fillStyle = rgba('#ffcf7a', rng.range(0.5, 1));
      ctx.fillRect(rng.range(30, 470), SEA - rng.range(4, 24), 3, 3);
    }
    washBands(ctx, rng, 0, SEA, 1280, 592 - SEA, [[0, '#26305c'], [0.5, '#182040'], [1, '#0e1430']], 160);
    // The moon's path on the water.
    for (let i = 0; i < 30; i += 1) {
      ctx.fillStyle = rgba('#dfe6ff', rng.range(0.08, 0.3));
      const y = SEA + 6 + i * 8;
      ctx.fillRect(260 - 20 - i * 3 + rng.range(-10, 10), y, 40 + i * 4, 2);
    }

    // The tower, rising out of frame.
    paintShape(ctx, rng, [[TOWER.x0, 480], [TOWER.x0 + 40, -10], [TOWER.x1 - 40, -10], [TOWER.x1, 480]], '#9a9aa8', { strokes: 160, angle: Math.PI / 2, length: 60, texture: 0.16, light: { x: 300, y: 120, lift: 0.12, drop: 0.6 } });
    paintShape(ctx, rng, [[TOWER.x0 + 14, 210], [TOWER.x0 + 30, 90], [TOWER.x1 - 30, 90], [TOWER.x1 - 14, 210]], '#8a3a2a', { strokes: 60, angle: Math.PI / 2, texture: 0.18, light: { x: 300, y: 120, lift: 0.05, drop: 0.55 } });
    // Its small window and the door.
    paintShape(ctx, rng, wobblyRect(830, 150, 40, 56, rng, 1), state.flags.lightLit ? '#ffe0a0' : '#1a1e34', { strokes: 6 });
    paintShape(ctx, rng, [[790, 480], [790, 350], [850, 318], [910, 350], [910, 480]], '#3a3a44', { strokes: 20 });
    if (state.flags.doorOpen) {
      paintShape(ctx, rng, [[804, 480], [804, 358], [850, 334], [896, 358], [896, 480]], '#e8b860', { strokes: 20, texture: 0.25 });
      for (let i = 0; i < 5; i += 1) paintShape(ctx, rng, wobblyRect(812 + i * 4, 452 - i * 22, 70 - i * 6, 8, rng, 0.5), '#8a6a44', { strokes: 3, angle: 0 });
    } else {
      paintShape(ctx, rng, [[804, 480], [804, 358], [850, 334], [896, 358], [896, 480]], '#4a3a36', { strokes: 30, angle: Math.PI / 2, texture: 0.25 });
      ctx.fillStyle = 'rgba(180,200,190,0.35)';
      for (let i = 0; i < 30; i += 1) {
        ctx.beginPath();
        ctx.arc(806 + rng() * 88, 360 + rng() * 118, rng.range(2, 7), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#10142a';
      ctx.beginPath();
      ctx.arc(880, 420, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(878, 420, 4, 12);
    }
    // The plaque.
    paintShape(ctx, rng, wobblyRect(930, 380, 54, 40, rng, 1), '#8a7a4a', { strokes: 6 });
    ctx.fillStyle = '#3a2a18';
    for (let i = 0; i < 3; i += 1) ctx.fillRect(938, 390 + i * 9, 38, 2);

    // Boulders and the landing.
    paintShape(ctx, rng, [[300, 600], [330, 470], [520, 450], [700, 470], [1000, 462], [1180, 480], [1280, 520], [1280, 600]], '#3a3c4e', { strokes: 160, angle: -0.1, length: 40, texture: 0.22, light: { x: 300, y: 120, lift: 0.12, drop: 0.45 } });
    for (const [bx, by, br] of [[1110, 470, 70], [1220, 440, 80], [1180, 400, 50], [560, 470, 40]]) {
      paintShape(ctx, rng, [[bx - br, by + br * 0.4], [bx - br * 0.6, by - br * 0.5], [bx + br * 0.3, by - br * 0.7], [bx + br, by + br * 0.4]], '#2e3044', { strokes: 30, light: { x: 300, y: 120 } });
    }
    // White streaks: gulls have owned the Rock ten years.
    ctx.fillStyle = 'rgba(230,230,220,0.35)';
    for (let i = 0; i < 40; i += 1) ctx.fillRect(1100 + rng() * 170, 370 + rng() * 110, rng.range(2, 6), rng.range(4, 14));
    // Landing steps and the moored ferry, left.
    for (let i = 0; i < 4; i += 1) paintShape(ctx, rng, wobblyRect(330 - i * 10, 500 + i * 22, 110 + i * 14, 14, rng, 1), '#5a5c70', { strokes: 6, angle: 0 });
    paintShape(ctx, rng, [[40, 470], [300, 466], [282, 506], [62, 510]], '#5a3a2a', { strokes: 40, angle: 0, light: { x: 260, y: 120 } });
    paintShape(ctx, rng, wobblyRect(46, 460, 250, 9, rng, 1), '#7a5236', { strokes: 8, angle: 0 });
    paintShape(ctx, rng, wobblyRect(262, 372, 8, 90, rng, 0.5), '#3a2a22', { strokes: 4 });
    paintShape(ctx, rng, [[250, 388], [264, 372], [278, 388], [276, 410], [252, 410]], '#d6a842', { strokes: 6 });
    ctx.font = `italic 16px ${FONT_SERIF}`;
    ctx.fillStyle = 'rgba(244,234,210,0.75)';
    ctx.fillText('Saltwife reef, 1 mile', 1040, 560);
  },

  animate(ctx, t, state) {
    waterShimmer(ctx, 0, SEA + 6, 1280, 120, t, '#c8d4ff', 70, 13);
    if (state.flags.lightLit) {
      const a = (t * 0.9) % (Math.PI * 2);
      const x = 850;
      const y = 40;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const dir = Math.cos(a);
      const g = ctx.createLinearGradient(x, y, x + dir * 900, y + 60);
      g.addColorStop(0, 'rgba(255,240,190,0.55)');
      g.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dir * 900, y - 70);
      ctx.lineTo(x + dir * 900, y + 130);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      glow(ctx, x, y, 160, '#fff0b8', 0.6);
    }
    gull(ctx, 1150, 404, 1.1, false);
    gull(ctx, 1222, 380 + Math.sin(t * 2) * 1.5, 1, true);
    // Ferry bobbing.
    ctx.fillStyle = rgba('#0b1026', 0.35);
    ctx.fillRect(50, 508 + Math.sin(t * 1.3) * 2, 240, 4);
  },

  hotspots(state) {
    return [
      { id: 'plaque', name: 'the plaque', verb: 'look', box: [924, 372, 66, 54], stand: [930, 500], face: 1 },
      { id: 'gulls', name: 'the gulls', verb: 'look', box: [1120, 360, 140, 70], stand: [1080, 500], face: 1 },
      { id: 'boat', name: 'Wick Quay', verb: 'go', box: [40, 440, 160, 80], stand: [400, 530], face: -1, exit: { to: 'quay', entry: 'rock', dir: Math.PI } },
      { id: 'door', name: state.flags.doorOpen ? 'the stairs up' : 'the lighthouse door', verb: state.flags.doorOpen ? 'go' : 'use', box: [790, 318, 120, 162], stand: [850, 494], face: 1, exit: state.flags.doorOpen ? { to: 'lampRoom', entry: 'rock', dir: -Math.PI / 2 } : null },
      { id: 'osk', name: 'Osk the Ferryman', verb: 'talk', npc: true, box: [180, 200, 110, 270], stand: [400, 524], face: -1 },
    ];
  },

  actors(state) {
    if (state.flags.oskClimbed) return [];
    return [{ id: 'osk', draw: drawOsk, x: 230, y: 476, face: 1, scale: 0.96 }];
  },

  shadows() {},
};
