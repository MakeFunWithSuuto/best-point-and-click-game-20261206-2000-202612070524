// Wick Quay at dusk: the post office on the left, Tock's clock tower on the right, the ferry tied
// up at the quay edge, and far out across the harbour, the dark lighthouse under the last light.
import { contactShadow, floorPool, glow, paintCobbles, paintShape, rgba, washBands, waterShimmer, wobblyRect } from '../painter.js';
import { duskSky, farLighthouse, houseFront, litWindow, stilts } from './kit.js';
import { drawOsk } from '../actors/osk.js';
import { FONT_SERIF } from '../config.js';

const HORIZON = 300;
const QUAY_TOP = 452;

function ferry(ctx, rng, x, y) {
  paintShape(ctx, rng, [[x, y], [x + 260, y - 6], [x + 240, y + 34], [x + 26, y + 36]], '#5a3a2a', { strokes: 50, angle: 0, length: 50, width: 4, texture: 0.25, light: { x: x + 130, y: y - 60 } });
  ctx.strokeStyle = '#2a1a14';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 12);
  ctx.lineTo(x + 250, y + 8);
  ctx.stroke();
  paintShape(ctx, rng, wobblyRect(x + 6, y - 6, 250, 8, rng, 1), '#7a5236', { strokes: 10, angle: 0 });
  // The bell post at the bow, its hook empty.
  paintShape(ctx, rng, wobblyRect(x + 222, y - 92, 8, 90, rng, 0.5), '#3a2a22', { strokes: 4 });
  paintShape(ctx, rng, wobblyRect(x + 200, y - 96, 36, 7, rng, 0.5), '#3a2a22', { strokes: 4 });
}

export const quay = {
  id: 'quay',
  name: 'Wick Quay',
  seed: 11,
  depth: { farY: QUAY_TOP, nearY: 592, far: 0.78, near: 1.0 },
  floor: [[40, QUAY_TOP + 6], [1240, QUAY_TOP + 6], [1279, 590], [0, 590]],
  entries: {
    default: [420, 520, 1],
    postOffice: [250, 500, 1],
    market: [90, 560, 1],
    clock: [1080, 500, -1],
    rock: [760, 490, -1],
  },
  paintKey: (state) => `quay-${state.flags.bellHung ? 1 : 0}`,

  paint(ctx, rng, state) {
    duskSky(ctx, rng, 1280, HORIZON, 720);
    // The far shore, low and blue.
    paintShape(ctx, rng, [[0, HORIZON], [180, HORIZON - 26], [360, HORIZON - 14], [520, HORIZON - 30], [620, HORIZON - 8], [640, HORIZON + 4], [0, HORIZON + 4]], '#2a2d4c', { strokes: 30, edge: 0 });
    farLighthouse(ctx, rng, 720, HORIZON + 2, 150, false);
    // Harbour water.
    washBands(ctx, rng, 0, HORIZON, 1280, QUAY_TOP - HORIZON + 10, [[0, '#d88a62'], [0.2, '#5e4a6e'], [0.6, '#283a5a'], [1, '#18223e']], 200);
    glow(ctx, 720, HORIZON + 30, 260, '#ffb070', 0.25);

    // The post office on its stilts, left.
    stilts(ctx, rng, 0, 380, 380, 80);
    houseFront(ctx, rng, -20, 452, 200, 300, '#6f4b4b', '#3a2a3a', [[40, 60, 46, 58, true], [120, 60, 46, 58, false]]);
    houseFront(ctx, rng, 180, 452, 210, 250, '#3f5b6b', '#2a2a40', [[20, 34, 50, 44, true]]);
    // The post office door and its sign.
    paintShape(ctx, rng, wobblyRect(244, 330, 86, 122, rng, 1.5), '#2b4a3c', { strokes: 30, angle: Math.PI / 2, light: { x: 330, y: 330 } });
    ctx.fillStyle = 'rgba(255,214,140,0.85)';
    ctx.fillRect(258, 344, 58, 34);
    ctx.strokeStyle = '#1b2a22';
    ctx.lineWidth = 3;
    ctx.strokeRect(258, 344, 58, 34);
    paintShape(ctx, rng, wobblyRect(222, 292, 132, 30, rng, 1), '#a4462f', { strokes: 14, angle: 0 });
    ctx.font = `bold 22px ${FONT_SERIF}`;
    ctx.fillStyle = '#f6e3b0';
    ctx.textAlign = 'center';
    ctx.fillText('POST', 288, 315);
    ctx.textAlign = 'left';
    glow(ctx, 287, 370, 120, '#ffc870', 0.3);

    // Tock's clock tower, right, its face stopped at ten past four.
    stilts(ctx, rng, 1010, 400, 270, 60);
    houseFront(ctx, rng, 1180, 452, 120, 220, '#4d4060', '#2a2440', [[30, 40, 40, 50, true]]);
    paintShape(ctx, rng, wobblyRect(1030, 40, 150, 412, rng, 2), '#6a5a52', { strokes: 140, angle: Math.PI / 2, length: 50, texture: 0.18, light: { x: 1180, y: 40, lift: 0.15, drop: 0.4 } });
    paintShape(ctx, rng, [[1016, 46], [1105, -30], [1194, 46]], '#3b2e3e', { strokes: 30, angle: 0.5 });
    paintShape(ctx, rng, wobblyRect(1018, 40, 174, 16, rng, 1), '#4a3a3a', { strokes: 10, angle: 0 });
    ctx.fillStyle = '#efe0b8';
    ctx.beginPath();
    ctx.arc(1105, 120, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a1e1c';
    ctx.lineWidth = 5;
    ctx.stroke();
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(1105 + Math.cos(a) * 36, 120 + Math.sin(a) * 36);
      ctx.lineTo(1105 + Math.cos(a) * 42, 120 + Math.sin(a) * 42);
      ctx.stroke();
    }
    glow(ctx, 1105, 120, 90, '#ffe0a0', 0.15);
    // The archway down to Tock's stair.
    paintShape(ctx, rng, [[1060, 452], [1060, 350], [1105, 316], [1150, 350], [1150, 452]], '#1a1626', { strokes: 10, edge: 0.6 });
    glow(ctx, 1105, 420, 70, '#ffb860', 0.25);
    litWindow(ctx, rng, 1088, 220, 34, 50, true);

    // The quay, its edge and the steps down to Lantern Row.
    paintCobbles(ctx, rng, QUAY_TOP, 592, '#565a72', { top: 10, bottom: 30, sheen: '#f0a070' });
    floorPool(ctx, 462, 500, 230, 60, '#ffc870', 0.35);
    floorPool(ctx, 287, 470, 120, 26, '#ffc870', 0.25);
    floorPool(ctx, 1105, 470, 110, 24, '#ffb860', 0.22);
    paintShape(ctx, rng, wobblyRect(-4, QUAY_TOP - 6, 1288, 14, rng, 1), '#8a8fa0', { strokes: 30, angle: 0, edge: 0.5 });
    paintShape(ctx, rng, [[0, 500], [70, 500], [96, 592], [0, 592]], '#2a2c40', { strokes: 12, edge: 0.4 });
    for (let i = 0; i < 4; i += 1) {
      paintShape(ctx, rng, wobblyRect(0, 506 + i * 22, 74 + i * 7, 10, rng, 1), '#6a6f84', { strokes: 6, angle: 0 });
    }
    glow(ctx, 30, 560, 90, '#ff9a5a', 0.3);

    // The coin telescope on its post, aimed at the Rock.
    paintShape(ctx, rng, wobblyRect(556, 400, 12, 70, rng, 0.5), '#3d4258', { strokes: 6 });
    paintShape(ctx, rng, [[536, 398], [600, 372], [608, 386], [544, 412]], '#9a7a3e', { strokes: 12, light: { x: 600, y: 360 } });
    paintShape(ctx, rng, wobblyRect(548, 430, 28, 22, rng, 0.5), '#5a5f78', { strokes: 6 });
    // Lamppost, lit.
    paintShape(ctx, rng, wobblyRect(458, 300, 8, 168, rng, 0.5), '#232638', { strokes: 4 });
    paintShape(ctx, rng, [[446, 300], [478, 300], [472, 268], [452, 268]], '#ffdf98', { strokes: 6, edge: 0.8 });
    // Mooring bollards.
    for (const bx of [700, 980]) {
      paintShape(ctx, rng, [[bx, 468], [bx + 26, 468], [bx + 22, 438], [bx + 4, 438]], '#2d2f40', { strokes: 6, light: { x: bx + 20, y: 400 } });
    }
    ferry(ctx, rng, 760, 420);
  },

  animate(ctx, t, state) {
    waterShimmer(ctx, 380, HORIZON + 6, 650, QUAY_TOP - HORIZON - 14, t, '#ffd0a0', 46, 3);
    const flicker = 0.75 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05;
    glow(ctx, 462, 284, 170, '#ffcf7a', 0.42 * flicker);
    if (state.flags.lightLit) glow(ctx, 720, HORIZON - 140, 120, '#fff0b8', 0.8);
    if (state.flags.bellHung) {
      ctx.fillStyle = '#d6a842';
      ctx.strokeStyle = '#10142a';
      ctx.lineWidth = 2;
      const sway = Math.sin(t * 1.6) * 0.15;
      ctx.save();
      ctx.translate(976, 330);
      ctx.rotate(sway);
      ctx.beginPath();
      ctx.moveTo(-12, 22);
      ctx.quadraticCurveTo(-10, 0, 0, 0);
      ctx.quadraticCurveTo(10, 0, 12, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // The ferry rides the swell.
    ctx.fillStyle = rgba('#10142a', 0.25);
    ctx.fillRect(760, 452 + Math.sin(t * 1.2) * 1.5, 260, 3);
  },

  hotspots(state) {
    return [
      { id: 'postDoor', name: 'the Post Office', verb: 'go', box: [240, 300, 96, 152], stand: [290, 478], face: -1, marker: [288, 404], exit: { to: 'postOffice', entry: 'quay', dir: -Math.PI / 2 } },
      { id: 'telescope', name: 'the penny telescope', verb: 'use', box: [530, 364, 86, 108], stand: [520, 486], face: 1 },
      { id: 'lighthouse', name: 'Hollowmere Light', verb: 'look', box: [660, 140, 120, 166], stand: [700, 486], face: 1, marker: [790, 236] },
      { id: 'ferry', name: 'the ferry', verb: state.flags.ferryReady ? 'go' : 'look', box: [740, 360, 140, 96], stand: [800, 488], face: 1, exit: state.flags.ferryReady ? { to: 'rock', entry: 'quay', dir: -Math.PI / 2 } : null },
      { id: 'osk', name: 'Osk the Ferryman', verb: 'talk', npc: true, box: [880, 236, 110, 270], stand: [840, 512], face: 1, marker: [1010, 300] },
      { id: 'clockArch', name: 'Tock\'s clock tower', verb: 'go', box: [1050, 312, 110, 140], stand: [1100, 480], face: 1, exit: { to: 'clock', entry: 'quay', dir: -Math.PI / 2 } },
      { id: 'marketSteps', name: 'the steps to Lantern Row', verb: 'go', box: [0, 490, 100, 102], stand: [60, 560], face: -1, exit: { to: 'market', entry: 'quay', dir: Math.PI * 0.75 } },
    ];
  },

  actors(state) {
    if (state.flags.oskAtRock) return [];
    return [{ id: 'osk', draw: drawOsk, x: 930, y: 506, face: -1 }];
  },

  shadows(ctx) {
    contactShadow(ctx, 930, 506, 50, 12, 0.35);
  },
};
