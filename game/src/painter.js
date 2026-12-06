// The brush kit every backdrop is painted with: shapes are filled, then worked over with short
// translucent strokes in nearby tones, lit from a named light, and the finished canvas gets paper
// grain and a vignette. All of it is seeded, so a scene paints the same way every time.

/** '#rrggbb' to [r, g, b]. */
export function rgbOf(hex) {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgba(hex, alpha) {
  const [r, g, b] = rgbOf(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

/** The colour `t` of the way from `a` to `b`, as '#rrggbb'. */
export function mix(a, b, t) {
  const ca = rgbOf(a);
  const cb = rgbOf(b);
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** Lighter for a positive amount, darker for a negative one. */
export function shade(hex, amount) {
  return amount >= 0 ? mix(hex, '#fff4dc', amount) : mix(hex, '#0b0f1e', -amount);
}

export function tracePath(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
}

/** A rectangle whose corners wander a little, the way a brush draws one. */
export function wobblyRect(x, y, w, h, rng, amount = 3) {
  const j = () => rng.range(-amount, amount);
  return [
    [x + j(), y + j()],
    [x + w * 0.5 + j(), y + j() * 0.5],
    [x + w + j(), y + j()],
    [x + w + j(), y + h * 0.5 + j() * 0.5],
    [x + w + j(), y + h + j()],
    [x + w * 0.5 + j(), y + h + j() * 0.5],
    [x + j(), y + h + j()],
    [x + j() * 0.5, y + h * 0.5 + j()],
  ];
}

/** An ellipse with a hand-drawn wobble. */
export function blob(cx, cy, rx, ry, rng, wobble = 0.08, count = 18) {
  const points = [];
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2;
    const k = 1 + rng.range(-wobble, wobble);
    points.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return points;
}

function bounds(points) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of points) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return { x0, y0, x1, y1 };
}

/**
 * Fill a shape the painted way: a base wash lit from `light` (a point the light comes from), then
 * `strokes` short dabs of nearby tones at `angle`, all clipped to the shape, then a soft dark edge.
 */
export function paintShape(ctx, rng, points, color, options = {}) {
  const { strokes = 60, angle = -0.2, light = null, texture = 0.12, edge = 0.35, length = 26, width = 7 } = options;
  const b = bounds(points);
  ctx.save();
  tracePath(ctx, points);
  if (light) {
    const g = ctx.createLinearGradient(light.x, light.y, (b.x0 + b.x1) / 2 + (b.x0 + b.x1) / 2 - light.x, (b.y0 + b.y1) / 2 * 2 - light.y);
    g.addColorStop(0, shade(color, light.lift ?? 0.22));
    g.addColorStop(1, shade(color, -(light.drop ?? 0.3)));
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = color;
  }
  ctx.fill();
  ctx.clip();
  ctx.lineCap = 'round';
  for (let i = 0; i < strokes; i += 1) {
    const x = rng.range(b.x0 - 10, b.x1 + 10);
    const y = rng.range(b.y0 - 10, b.y1 + 10);
    const a = angle + rng.range(-0.35, 0.35);
    const len = length * rng.range(0.5, 1.4);
    ctx.strokeStyle = rgba(shade(color, rng.range(-0.35, 0.3)), texture * rng.range(0.5, 1.4));
    ctx.lineWidth = width * rng.range(0.5, 1.3);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5 + rng.range(-3, 3), x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }
  if (edge > 0) {
    tracePath(ctx, points);
    ctx.strokeStyle = rgba(shade(color, -0.6), edge);
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

/** Light that adds: a lamp's halo, a window's spill. */
export function glow(ctx, x, y, radius, color, strength = 0.6) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, rgba(color, strength));
  g.addColorStop(0.35, rgba(color, strength * 0.35));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

/** A sky or wall wash in vertical bands, worked over with long horizontal strokes. */
export function washBands(ctx, rng, x, y, w, h, stops, strokes = 220) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.lineCap = 'round';
  for (let i = 0; i < strokes; i += 1) {
    const sy = y + rng() * h;
    const t = (sy - y) / h;
    let base = stops[0][1];
    for (const [at, color] of stops) if (at <= t) base = color;
    const sx = x + rng() * w;
    ctx.strokeStyle = rgba(shade(base, rng.range(-0.25, 0.25)), rng.range(0.05, 0.16));
    ctx.lineWidth = rng.range(3, 12);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + rng.range(40, 160), sy + rng.range(-4, 4));
    ctx.stroke();
  }
  ctx.restore();
}

/** Planks, stones or bricks: a grid of painted cells with mortar between. */
export function paintCourses(ctx, rng, x, y, w, h, color, options = {}) {
  const { rowHeight = 22, cellWidth = 60, mortar = shade(color, -0.45), stagger = true, wobble = 1.5 } = options;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = mortar;
  ctx.fillRect(x, y, w, h);
  let row = 0;
  for (let cy = y; cy < y + h; cy += rowHeight) {
    const offset = stagger && row % 2 ? cellWidth / 2 : 0;
    for (let cx = x - offset; cx < x + w; cx += cellWidth) {
      const cw = cellWidth * rng.range(0.85, 1.1);
      paintShape(ctx, rng, wobblyRect(cx + 2, cy + 2, cw - 4, rowHeight - 4, rng, wobble), shade(color, rng.range(-0.12, 0.1)), { strokes: 4, length: 14, width: 4, edge: 0.15, texture: 0.14 });
    }
    row += 1;
  }
  ctx.restore();
}

/** Paper grain over the whole canvas, so flat areas read as pigment on a page. */
export function grain(ctx, width, height, rng, strength = 14) {
  const image = ctx.getImageData(0, 0, width, height);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (rng() - 0.5) * strength;
    data[i] += n;
    data[i + 1] += n;
    data[i + 2] += n * 0.9;
  }
  ctx.putImageData(image, 0, 0);
}

export function vignette(ctx, width, height, strength = 0.55, color = '#070a14') {
  const g = ctx.createRadialGradient(width / 2, height * 0.48, height * 0.35, width / 2, height * 0.5, width * 0.72);
  g.addColorStop(0, rgba(color, 0));
  g.addColorStop(1, rgba(color, strength));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
}

/** A soft ground shadow under a figure or object. */
export function contactShadow(ctx, x, y, rx, ry, alpha = 0.35) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
  g.addColorStop(0, `rgba(5,8,18,${alpha})`);
  g.addColorStop(1, 'rgba(5,8,18,0)');
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  ctx.translate(-x, -y);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Rain-streaked or rippling water: a wash plus moving reflected highlights drawn per frame. */
export function waterShimmer(ctx, x, y, w, h, time, color, density = 40, seed = 7) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < density; i += 1) {
    const fx = ((i * 97.13 + seed * 31) % w);
    const fy = ((i * 53.71 + seed * 17) % h);
    const depth = fy / h;
    const sway = Math.sin(time * (0.6 + (i % 5) * 0.13) + i) * 14;
    const len = 10 + depth * 46;
    const alpha = 0.05 + 0.13 * (0.5 + 0.5 * Math.sin(time * 1.3 + i * 1.7));
    ctx.strokeStyle = rgba(color, alpha);
    ctx.lineWidth = 1.5 + depth * 2.5;
    ctx.beginPath();
    ctx.moveTo(x + fx + sway, y + fy);
    ctx.lineTo(x + fx + sway + len, y + fy);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Floorboards running away from the viewer: board edges converge on a vanishing point above the
 * floor, each board a slightly different tone with grain along it and the odd butt joint.
 */
export function paintPlanks(ctx, rng, y0, y1, color, options = {}) {
  const { vanishX = 640, vanishY = y0 - 520, spacing = 96, width = 1280 } = options;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, y0, width, y1 - y0);
  ctx.clip();
  const toward = (x, y) => x + ((vanishX - x) * (y1 - y)) / (y1 - vanishY);
  for (let x = -spacing * 6; x < width + spacing * 6; x += spacing) {
    const tone = shade(color, rng.range(-0.14, 0.1));
    const quad = [[toward(x, y0), y0], [toward(x + spacing, y0), y0], [x + spacing, y1], [x, y1]];
    tracePath(ctx, quad);
    ctx.fillStyle = tone;
    ctx.fill();
    ctx.strokeStyle = rgba(shade(color, -0.6), 0.9);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(quad[0][0], y0);
    ctx.lineTo(x, y1);
    ctx.stroke();
    for (let i = 0; i < 7; i += 1) {
      const t = rng();
      const yy = y0 + (y1 - y0) * rng();
      const xa = toward(x + spacing * t, yy);
      ctx.strokeStyle = rgba(shade(tone, rng.range(-0.3, 0.2)), 0.22);
      ctx.lineWidth = rng.range(1, 3);
      ctx.beginPath();
      ctx.moveTo(xa, yy);
      ctx.lineTo(toward(x + spacing * t, yy + 40), yy + 40);
      ctx.stroke();
    }
    const jy = y0 + (y1 - y0) * rng.range(0.2, 0.9);
    ctx.strokeStyle = rgba(shade(color, -0.6), 0.7);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(toward(x, jy), jy);
    ctx.lineTo(toward(x + spacing, jy), jy);
    ctx.stroke();
  }
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, 'rgba(8,6,14,0.45)');
  g.addColorStop(0.5, 'rgba(8,6,14,0.1)');
  g.addColorStop(1, 'rgba(8,6,14,0.3)');
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, width, y1 - y0);
  ctx.restore();
}

/**
 * Cobbles or flagstones in rows that grow toward the viewer, each stone lit on its top edge and
 * set in dark gaps; `sheen` paints a wet reflection of the sky colour across them.
 */
export function paintCobbles(ctx, rng, y0, y1, color, options = {}) {
  const { top = 9, bottom = 30, ratio = 1.7, sheen = null, width = 1280 } = options;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, y0, width, y1 - y0);
  ctx.clip();
  ctx.fillStyle = shade(color, -0.6);
  ctx.fillRect(0, y0, width, y1 - y0);
  let y = y0;
  let row = 0;
  while (y < y1) {
    const t = (y - y0) / (y1 - y0);
    const h = top + (bottom - top) * t;
    const w = h * ratio;
    let x = row % 2 ? -w / 2 : 0;
    while (x < width) {
      const cw = w * rng.range(0.8, 1.15);
      const tone = shade(color, rng.range(-0.16, 0.12) + (1 - t) * -0.1);
      const stone = blob(x + cw / 2, y + h / 2, cw / 2 - 1.5, h / 2 - 1.5, rng, 0.08, 12);
      tracePath(ctx, stone);
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, shade(tone, 0.22));
      g.addColorStop(0.45, tone);
      g.addColorStop(1, shade(tone, -0.3));
      ctx.fillStyle = g;
      ctx.fill();
      x += cw;
    }
    y += h;
    row += 1;
  }
  if (sheen) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, rgba(sheen, 0.22));
    g.addColorStop(0.4, rgba(sheen, 0.06));
    g.addColorStop(1, rgba(sheen, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, y0, width, y1 - y0);
  }
  const shadow = ctx.createLinearGradient(0, y0, 0, y1);
  shadow.addColorStop(0, 'rgba(8,10,24,0.25)');
  shadow.addColorStop(1, 'rgba(8,10,24,0.4)');
  ctx.fillStyle = shadow;
  ctx.fillRect(0, y0, width, y1 - y0);
  ctx.restore();
}

/** A pool of light thrown on the floor by a lamp: a flattened additive ellipse. */
export function floorPool(ctx, x, y, rx, ry, color, strength = 0.35) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  glow(ctx, 0, 0, rx, color, strength);
  ctx.restore();
}
