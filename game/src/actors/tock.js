// Mister Tock, keeper of the town clock: knee-high to everyone, spectacles like two moons, two
// white tufts of hair and a leather apron heavy with tools.
import { breath, inked, limb, mouth } from './body.js';

export function drawTock(ctx, pose, t) {
  const b = breath(t, 5);
  const hop = pose.mood === 'glad' ? Math.abs(Math.sin(t * 6)) * 6 : 0;
  ctx.save();
  ctx.translate(0, -hop);
  limb(ctx, -6, -40, -8, -4, 9, '#3b3348');
  limb(ctx, 6, -40, 8, -4, 9, '#3b3348');
  inked(ctx, '#2a1a12', (c) => c.ellipse(-4, -4, 9, 5, 0, 0, Math.PI * 2));
  inked(ctx, '#2a1a12', (c) => c.ellipse(12, -4, 9, 5, 0, 0, Math.PI * 2));
  ctx.translate(0, b * 0.6);
  inked(ctx, SHIRT, (c) => {
    c.moveTo(-18, -96);
    c.quadraticCurveTo(0, -104, 20, -96);
    c.lineTo(24, -38);
    c.lineTo(-22, -38);
    c.closePath();
  });
  inked(ctx, APRON, (c) => {
    c.moveTo(-14, -88);
    c.lineTo(18, -88);
    c.lineTo(24, -26);
    c.lineTo(-20, -26);
    c.closePath();
  });
  ctx.fillStyle = '#c0c4cc';
  ctx.fillRect(-10, -70, 4, 18);
  ctx.fillRect(-2, -72, 3, 20);
  ctx.fillStyle = '#d9a64a';
  ctx.fillRect(6, -68, 8, 12);
  // A big head with two white tufts and spectacles like moons.
  inked(ctx, SKIN, (c) => c.ellipse(2, -122, 24, 24, 0, 0, Math.PI * 2));
  inked(ctx, '#f2efe6', (c) => c.ellipse(-22, -132, 10, 8, -0.4, 0, Math.PI * 2), 2);
  inked(ctx, '#f2efe6', (c) => c.ellipse(24, -136, 8, 7, 0.4, 0, Math.PI * 2), 2);
  const glint = 0.5 + 0.5 * Math.sin(t * 2.1);
  for (const x of [2, 22]) {
    inked(ctx, `rgba(200,230,240,${0.55 + glint * 0.2})`, (c) => c.arc(x, -124, 10, 0, Math.PI * 2), 3);
    ctx.fillStyle = '#10142a';
    ctx.beginPath();
    ctx.arc(x + 2, -123, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.arc(x - 4, -129, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  mouth(ctx, 14, -106, 6, pose.talking, t);
  limb(ctx, 16, -90, 30, -66, 8, SHIRT);
  inked(ctx, SKIN, (c) => c.arc(31, -64, 5, 0, Math.PI * 2), 2);
  ctx.restore();
}

// Palette: read only while drawing, so it can sit below the figure it colours.
const APRON = '#7a5236';
const SHIRT = '#8aa0b8';
const SKIN = '#e6b596';
