// Shared pieces every character is drawn from: an inked outline, limbs as tapered strokes,
// blinking eyes and a mouth that moves while its owner talks. Characters are drawn around their
// feet at (0, 0), facing right, one unit a pixel at full scale; the caller places and flips them.
import { shade } from '../painter.js';

export const OUTLINE = '#10142a';

/** Fill and ink a closed path built by `build`. */
export function inked(ctx, color, build, lineWidth = 2.6) {
  ctx.beginPath();
  build(ctx);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/** A limb from (x1, y1) to (x2, y2): an inked thick stroke with a lighter core. */
export function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = width + 5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.strokeStyle = shade(color, 0.18);
  ctx.lineWidth = width * 0.35;
  ctx.beginPath();
  ctx.moveTo(x1 - 1, y1 - 1);
  ctx.lineTo(x2 - 1, y2 - 1);
  ctx.stroke();
}

/** Whether a character with this seed is mid-blink at time `t`. */
export function blinking(t, seed) {
  const cycle = 3.2 + (seed % 5) * 0.4;
  return (t + seed * 0.77) % cycle < 0.12;
}

export function eye(ctx, x, y, r, closed) {
  if (closed) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.lineTo(x + r, y);
    ctx.stroke();
    return;
  }
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.75, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.beginPath();
  ctx.arc(x + r * 0.25, y - r * 0.35, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

/** A mouth that opens and closes in a talking rhythm while `talking` is true. */
export function mouth(ctx, x, y, width, talking, t) {
  const open = talking ? Math.max(0, Math.sin(t * 17)) * 0.7 + Math.max(0, Math.sin(t * 7.3)) * 0.3 : 0;
  ctx.fillStyle = '#4a1d22';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(x, y, width / 2, 1.2 + open * width * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/** Leg swing for a walk cycle: the two feet's forward offsets and lifts at phase `p`. */
export function stride(p, moving, length = 14) {
  if (!moving) return { a: 0, b: 0, liftA: 0, liftB: 0, bob: 0 };
  const s = Math.sin(p);
  return {
    a: s * length,
    b: -s * length,
    liftA: Math.max(0, Math.cos(p)) * 6,
    liftB: Math.max(0, -Math.cos(p)) * 6,
    bob: Math.abs(Math.cos(p)) * 3,
  };
}

/** A gentle idle breath, so a standing character is never a statue. */
export function breath(t, seed) {
  return Math.sin(t * 1.9 + seed) * 1.4;
}
