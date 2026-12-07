// Postmaster Wendle Quill: tall and thin as a letter knife, a green eyeshade, a mustache that
// overhangs his chin, sleeve garters and a waistcoat with one button always undone.
import { blinking, breath, eye, inked, limb, mouth } from './body.js';

export function drawWendle(ctx, pose, t) {
  const b = breath(t, 2);
  limb(ctx, -8, -80, -10, -4, 11, '#33304a');
  limb(ctx, 8, -80, 10, -4, 11, '#33304a');
  inked(ctx, '#1e1a1a', (c) => c.ellipse(-6, -4, 12, 6, 0, 0, Math.PI * 2));
  inked(ctx, '#1e1a1a', (c) => c.ellipse(16, -4, 12, 6, 0, 0, Math.PI * 2));
  ctx.save();
  ctx.translate(0, b);
  inked(ctx, SHIRT, (c) => {
    c.moveTo(-18, -176);
    c.lineTo(20, -176);
    c.lineTo(18, -78);
    c.lineTo(-18, -78);
    c.closePath();
  });
  inked(ctx, WAISTCOAT, (c) => {
    c.moveTo(-18, -164);
    c.lineTo(-2, -164);
    c.lineTo(6, -120);
    c.lineTo(20, -164);
    c.lineTo(20, -80);
    c.lineTo(-18, -80);
    c.closePath();
  });
  ctx.fillStyle = '#d8b25a';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(6, -112 + i * 12, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  inked(ctx, SKIN, (c) => c.ellipse(4, -196, 15, 20, 0, 0, Math.PI * 2));
  eye(ctx, 12, -200, 2.6, blinking(t, 2));
  // The mustache, drooping well past the mouth.
  mouth(ctx, 13, -184, 5, pose.talking, t);
  inked(ctx, '#8d8f96', (c) => {
    c.moveTo(2, -190);
    c.quadraticCurveTo(14, -194, 24, -188);
    c.quadraticCurveTo(30, -178, 26, -168);
    c.quadraticCurveTo(20, -180, 12, -184);
    c.quadraticCurveTo(4, -180, -2, -168);
    c.quadraticCurveTo(-4, -182, 2, -190);
    c.closePath();
  }, 2);
  // Eyeshade visor.
  inked(ctx, VISOR, (c) => {
    c.moveTo(-12, -210);
    c.lineTo(36, -206);
    c.lineTo(22, -198);
    c.lineTo(-10, -202);
    c.closePath();
  }, 2.2);
  ctx.fillStyle = 'rgba(120,220,150,0.25)';
  ctx.beginPath();
  ctx.moveTo(-10, -202);
  ctx.lineTo(22, -198);
  ctx.lineTo(18, -190);
  ctx.lineTo(-8, -194);
  ctx.fill();
  inked(ctx, '#b9b8bd', (c) => c.ellipse(-8, -208, 8, 6, 0, 0, Math.PI * 2), 2);
  // Arms with sleeve garters; the front one holds out a letter when he hands one over.
  const reach = pose.reach ?? 0;
  limb(ctx, -14, -168, -18, -102, 10, SHIRT);
  limb(ctx, 16, -168, 26 + reach * 20, -110 - reach * 26, 10, SHIRT);
  ctx.strokeStyle = '#a3332f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, -146);
  ctx.lineTo(26, -146);
  ctx.stroke();
  inked(ctx, SKIN, (c) => c.arc(28 + reach * 20, -108 - reach * 26, 6, 0, Math.PI * 2), 2);
  ctx.restore();
}

// Palette: read only while drawing, so it can sit below the figure it colours.
const SHIRT = '#e7dcc4';
const WAISTCOAT = '#6a3a3e';
const SKIN = '#e0a98a';
const VISOR = '#3f8a5a';
