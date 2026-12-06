// Smudge, the market cat: black with one white sock, curled on the crates, tail always moving.
import { inked } from './body.js';

export function drawSmudge(ctx, pose, t) {
  const tail = Math.sin(t * 2.2) * 10;
  ctx.strokeStyle = '#10142a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -10);
  ctx.quadraticCurveTo(-44, -14, -40 + tail * 0.4, -40 + tail);
  ctx.stroke();
  ctx.strokeStyle = '#262838';
  ctx.lineWidth = 4;
  ctx.stroke();
  inked(ctx, '#262838', (c) => c.ellipse(0, -14, 26, 14, 0, 0, Math.PI * 2));
  inked(ctx, '#262838', (c) => c.ellipse(22, -28, 13, 12, 0, 0, Math.PI * 2));
  inked(ctx, '#262838', (c) => {
    c.moveTo(14, -36);
    c.lineTo(16, -50);
    c.lineTo(22, -38);
    c.moveTo(26, -38);
    c.lineTo(32, -50);
    c.lineTo(34, -34);
  }, 2);
  inked(ctx, '#f0ead8', (c) => c.ellipse(18, -3, 6, 4, 0, 0, Math.PI * 2), 1.5);
  const sleepy = pose.mood === 'asleep';
  ctx.fillStyle = sleepy ? '#10142a' : '#e8d24a';
  for (const x of [20, 29]) {
    ctx.beginPath();
    if (sleepy) ctx.fillRect(x - 3, -30, 6, 1.6);
    else ctx.ellipse(x, -29, 2.4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
