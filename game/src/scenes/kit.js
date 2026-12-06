// Set pieces several scenes share: a starry dusk sky, lit windows, hanging paper lanterns,
// stilted house fronts, quay stones and the dark lighthouse on its rock.
import { glow, mix, paintCourses, paintShape, rgba, shade, washBands, wobblyRect } from '../painter.js';

export function duskSky(ctx, rng, w, h, glowX) {
  washBands(ctx, rng, 0, 0, w, h, [
    [0, '#151b36'],
    [0.35, '#2b335e'],
    [0.62, '#6b4a6e'],
    [0.82, '#d27f5c'],
    [1, '#f4b56a'],
  ], 260);
  glow(ctx, glowX, h, 420, '#ffcc80', 0.5);
  // Long low clouds catching the last light.
  for (let i = 0; i < 9; i += 1) {
    const y = h * rng.range(0.25, 0.75);
    const x = rng.range(-100, w);
    const len = rng.range(180, 420);
    const tone = mix('#3a3560', '#f0a070', y / h);
    paintShape(ctx, rng, [[x, y], [x + len * 0.3, y - 10], [x + len, y - 4], [x + len * 0.8, y + 8], [x + 20, y + 10]], tone, { strokes: 30, angle: 0, length: 60, width: 5, texture: 0.2, edge: 0 });
  }
  stars(ctx, rng, w, h * 0.45, 70);
}

export function stars(ctx, rng, w, h, count) {
  for (let i = 0; i < count; i += 1) {
    const x = rng() * w;
    const y = rng() * h;
    const r = rng.range(0.6, 1.8);
    ctx.fillStyle = rgba('#fff4d6', rng.range(0.3, 0.9) * (1 - y / h));
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A window with warm light behind it, crossed by glazing bars, spilling glow outward. */
export function litWindow(ctx, rng, x, y, w, h, lit = true, warmth = '#ffcf7a') {
  paintShape(ctx, rng, wobblyRect(x - 5, y - 5, w + 10, h + 10, rng, 1.5), '#3b2a26', { strokes: 6, edge: 0.6 });
  if (lit) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, shade(warmth, 0.2));
    g.addColorStop(1, shade(warmth, -0.25));
    ctx.fillStyle = g;
  } else ctx.fillStyle = '#1d2440';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#2a1e1c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  if (lit) glow(ctx, x + w / 2, y + h / 2, Math.max(w, h) * 1.6, warmth, 0.35);
}

/** A paper lantern hanging at (x, y), its glow drawn separately each frame. */
export function paperLantern(ctx, x, y, r, color) {
  ctx.strokeStyle = '#1a1424';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 1.6);
  ctx.lineTo(x, y - r);
  ctx.stroke();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r * 1.1);
  g.addColorStop(0, '#fff3c8');
  g.addColorStop(0.5, color);
  g.addColorStop(1, shade(color, -0.4));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.9, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(shade(color, -0.5), 0.6);
  ctx.lineWidth = 1.2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(i) * r * 0.2 + 1, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#2a1e1c';
  ctx.fillRect(x - r * 0.45, y - r - 3, r * 0.9, 5);
  ctx.fillRect(x - r * 0.45, y + r - 2, r * 0.9, 5);
}

/** A tall, narrow stilted house front with a pitched roof. */
export function houseFront(ctx, rng, x, baseY, w, h, color, roof, windows = []) {
  paintShape(ctx, rng, wobblyRect(x, baseY - h, w, h, rng, 2), color, { strokes: 90, angle: Math.PI / 2, length: 40, width: 6, texture: 0.16, light: { x: x + w, y: baseY - h, lift: 0.12, drop: 0.35 } });
  // Weatherboards.
  ctx.strokeStyle = rgba(shade(color, -0.5), 0.35);
  ctx.lineWidth = 1.5;
  for (let y = baseY - h + 14; y < baseY; y += 16) {
    ctx.beginPath();
    ctx.moveTo(x + 2, y + rng.range(-1, 1));
    ctx.lineTo(x + w - 2, y + rng.range(-1, 1));
    ctx.stroke();
  }
  paintShape(ctx, rng, [[x - 14, baseY - h + 4], [x + w / 2, baseY - h - w * 0.55], [x + w + 14, baseY - h + 4]], roof, { strokes: 40, angle: 0.6, length: 30, width: 5, texture: 0.22 });
  for (const [wx, wy, ww, wh, lit] of windows) litWindow(ctx, rng, x + wx, baseY - h + wy, ww, wh, lit);
}

/** Wooden stilts under a building, standing in water. */
export function stilts(ctx, rng, x, y, w, depth) {
  for (let px = x + 8; px < x + w; px += 26) {
    paintShape(ctx, rng, wobblyRect(px, y, 9, depth, rng, 1), '#3a2a22', { strokes: 6, angle: Math.PI / 2, edge: 0.5 });
  }
}

/** Set stone of the quay: courses of granite, lit from above. */
export function quayStones(ctx, rng, x, y, w, h) {
  paintCourses(ctx, rng, x, y, w, h, '#5b6075', { rowHeight: 26, cellWidth: 74 });
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(255,200,140,0.10)');
  g.addColorStop(1, 'rgba(10,12,30,0.45)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** The dark lighthouse on its rock, drawn at (x, baseY) and `h` tall: the story's destination. */
export function farLighthouse(ctx, rng, x, baseY, h, lit = false) {
  paintShape(ctx, rng, [[x - h * 0.5, baseY + 6], [x - h * 0.3, baseY - h * 0.08], [x, baseY - h * 0.12], [x + h * 0.32, baseY - h * 0.05], [x + h * 0.55, baseY + 6]], '#1f2236', { strokes: 20, edge: 0.3 });
  const top = baseY - h;
  paintShape(ctx, rng, [[x - h * 0.1, baseY - h * 0.08], [x - h * 0.065, top + h * 0.2], [x + h * 0.065, top + h * 0.2], [x + h * 0.1, baseY - h * 0.08]], '#2c2c44', { strokes: 20, edge: 0.4, light: { x: x - h, y: top, lift: 0.15, drop: 0.2 } });
  ctx.fillStyle = 'rgba(180,70,60,0.5)';
  ctx.fillRect(x - h * 0.08, top + h * 0.45, h * 0.16, h * 0.08);
  ctx.fillStyle = '#222238';
  ctx.fillRect(x - h * 0.09, top + h * 0.17, h * 0.18, h * 0.04);
  ctx.fillStyle = lit ? '#ffe9a8' : '#2d3450';
  ctx.fillRect(x - h * 0.05, top + h * 0.07, h * 0.1, h * 0.1);
  ctx.fillStyle = '#1b1b2e';
  ctx.beginPath();
  ctx.moveTo(x - h * 0.07, top + h * 0.07);
  ctx.lineTo(x, top);
  ctx.lineTo(x + h * 0.07, top + h * 0.07);
  ctx.fill();
}
