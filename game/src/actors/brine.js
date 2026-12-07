// Auntie Brine, who sells eel pies at the night market and trades in gossip: round as a kettle,
// a red shawl and headscarf, a ladle always in hand.
import { blinking, breath, eye, inked, limb, mouth } from './body.js';

export function drawBrine(ctx, pose, t) {
  const b = breath(t, 3) * 1.4;
  ctx.save();
  ctx.translate(0, b * 0.4);
  inked(ctx, DRESS, (c) => {
    c.moveTo(-40, -110);
    c.quadraticCurveTo(-66, -40, -48, 0);
    c.lineTo(52, 0);
    c.quadraticCurveTo(70, -40, 44, -110);
    c.closePath();
  });
  inked(ctx, '#e8dcc0', (c) => {
    c.moveTo(-26, -96);
    c.lineTo(30, -96);
    c.quadraticCurveTo(40, -40, 30, -4);
    c.lineTo(-24, -4);
    c.quadraticCurveTo(-34, -40, -26, -96);
    c.closePath();
  }, 2);
  inked(ctx, SHAWL, (c) => {
    c.moveTo(-44, -132);
    c.quadraticCurveTo(0, -150, 48, -132);
    c.quadraticCurveTo(54, -96, 30, -84);
    c.quadraticCurveTo(0, -94, -30, -84);
    c.quadraticCurveTo(-54, -100, -44, -132);
    c.closePath();
  });
  ctx.fillStyle = '#e7c35a';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.arc(-34 + i * 14, -90 + Math.abs(i - 2.5) * 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  inked(ctx, SKIN, (c) => c.ellipse(4, -156, 22, 22, 0, 0, Math.PI * 2));
  ctx.fillStyle = 'rgba(214,94,80,0.45)';
  ctx.beginPath();
  ctx.ellipse(16, -150, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  eye(ctx, 14, -160, 3, blinking(t, 3));
  mouth(ctx, 16, -146, 8, pose.talking, t);
  // Headscarf with a knot on top.
  inked(ctx, SHAWL, (c) => {
    c.moveTo(-20, -160);
    c.quadraticCurveTo(-18, -186, 6, -184);
    c.quadraticCurveTo(28, -184, 26, -166);
    c.quadraticCurveTo(10, -176, -20, -160);
    c.closePath();
  });
  inked(ctx, SHAWL, (c) => c.ellipse(-6, -186, 9, 6, -0.5, 0, Math.PI * 2), 2);
  // Ladle arm.
  const stir = Math.sin(t * 2.4) * 6;
  limb(ctx, 30, -118, 52, -86 + stir * 0.3, 12, SHAWL);
  inked(ctx, SKIN, (c) => c.arc(54, -84 + stir * 0.3, 7, 0, Math.PI * 2), 2);
  ctx.strokeStyle = '#9aa3ad';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(56, -86 + stir * 0.3);
  ctx.lineTo(70 + stir, -48);
  ctx.stroke();
  inked(ctx, '#9aa3ad', (c) => c.ellipse(72 + stir, -44, 8, 5, 0, 0, Math.PI * 2), 2);
  ctx.restore();
}

// Palette: read only while drawing, so it can sit below the figure it colours.
const SHAWL = '#b3402f';
const DRESS = '#4d5b7a';
const SKIN = '#d79a74';
