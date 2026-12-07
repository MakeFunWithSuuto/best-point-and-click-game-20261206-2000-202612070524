// Pell Marrow, the post-runner the player walks: a mustard oilskin with a hood that ends in a
// long drooping point, a satchel too big for her, a tide-green scarf. The hood point and the
// satchel make her read in silhouette from across any scene.
import { blinking, breath, eye, inked, limb, mouth, stride } from './body.js';

export function drawPell(ctx, pose, t) {
  const s = stride(pose.walk, pose.moving, 13);
  const lift = pose.moving ? -s.bob : breath(t, 1) * 0.5;
  const reach = pose.reach ?? 0;

  // Back leg, then the satchel behind the body.
  limb(ctx, -6, -60 + lift, -6 + s.b, -6 - s.liftB, 12, TROUSERS);
  inked(ctx, BOOT, (c) => c.ellipse(-2 + s.b, -5 - s.liftB, 11, 6, 0, 0, Math.PI * 2));

  ctx.save();
  ctx.translate(0, lift);
  inked(ctx, SATCHEL, (c) => {
    c.moveTo(-44, -100);
    c.lineTo(-10, -104);
    c.lineTo(-8, -58);
    c.lineTo(-46, -54);
    c.closePath();
  });
  ctx.fillStyle = '#f3ead2';
  ctx.fillRect(-38, -112, 9, 12);
  ctx.fillRect(-27, -110, 9, 10);
  ctx.fillStyle = '#c9b48a';
  ctx.fillRect(-37, -109, 6, 2);
  inked(ctx, '#5c3520', (c) => {
    c.moveTo(-46, -100);
    c.lineTo(-8, -104);
    c.lineTo(-10, -86);
    c.lineTo(-44, -82);
    c.closePath();
  }, 2);
  ctx.fillStyle = '#d9a64a';
  ctx.fillRect(-29, -88, 6, 6);
  ctx.restore();

  // Front leg.
  limb(ctx, 6, -60 + lift, 6 + s.a, -6 - s.liftA, 12, TROUSERS);
  inked(ctx, BOOT, (c) => c.ellipse(10 + s.a, -5 - s.liftA, 11, 6, 0, 0, Math.PI * 2));

  ctx.save();
  ctx.translate(0, lift);
  // The oilskin coat: an A-line from the shoulders.
  inked(ctx, OILSKIN, (c) => {
    c.moveTo(-18, -132);
    c.quadraticCurveTo(0, -140, 20, -130);
    c.lineTo(32, -56);
    c.quadraticCurveTo(0, -46, -32, -54);
    c.closePath();
  });
  ctx.strokeStyle = OILSKIN_DARK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(4, -128);
  ctx.lineTo(8, -54);
  ctx.moveTo(-14, -100);
  ctx.lineTo(-20, -60);
  ctx.stroke();
  ctx.fillStyle = '#7a5a20';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(11, -118 + i * 20, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Satchel strap across the chest.
  ctx.strokeStyle = '#5c3520';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(16, -130);
  ctx.lineTo(-30, -96);
  ctx.stroke();

  // Scarf, its tail lifting in the wind.
  const flutter = Math.sin(t * 3.1) * 4 + (pose.moving ? 6 : 0);
  inked(ctx, SCARF, (c) => {
    c.moveTo(-14, -136);
    c.quadraticCurveTo(4, -128, 20, -136);
    c.lineTo(18, -126);
    c.quadraticCurveTo(2, -118, -14, -126);
    c.closePath();
  }, 2.2);
  inked(ctx, SCARF, (c) => {
    c.moveTo(-12, -132);
    c.quadraticCurveTo(-30, -126 - flutter, -46, -118 - flutter * 1.4);
    c.lineTo(-42, -110 - flutter);
    c.quadraticCurveTo(-26, -118, -10, -124);
    c.closePath();
  }, 2.2);

  // Face under the hood.
  inked(ctx, SKIN, (c) => c.ellipse(8, -150, 16, 17, 0, 0, Math.PI * 2));
  ctx.fillStyle = 'rgba(214,104,92,0.45)';
  ctx.beginPath();
  ctx.ellipse(16, -144, 4.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  eye(ctx, 15, -152, 3, blinking(t, 1));
  mouth(ctx, 17, -140, 6, pose.talking, t);
  // The hood: wide brim around the face and a long point drooping behind.
  const droop = Math.sin(t * 1.7) * 3 + (pose.moving ? Math.sin(pose.walk * 2) * 3 : 0);
  inked(ctx, OILSKIN, (c) => {
    c.moveTo(24, -160);
    c.quadraticCurveTo(14, -178, -6, -174);
    c.quadraticCurveTo(-30, -172, -46, -158 + droop);
    c.quadraticCurveTo(-62, -146 + droop, -70, -128 + droop);
    c.quadraticCurveTo(-52, -140, -30, -146);
    c.quadraticCurveTo(-18, -142, -10, -132);
    c.quadraticCurveTo(-8, -152, 6, -164);
    c.quadraticCurveTo(16, -166, 24, -160);
    c.closePath();
  });
  ctx.fillStyle = OILSKIN_DARK;
  ctx.beginPath();
  ctx.arc(-70, -128 + droop, 4, 0, Math.PI * 2);
  ctx.fill();

  // Front arm: swings while walking, reaches out to use or take.
  const swing = pose.moving ? -s.a * 0.9 : 0;
  const handX = 10 + swing + reach * 34;
  const handY = -84 - reach * 30;
  limb(ctx, 6, -124, handX, handY, 11, OILSKIN);
  inked(ctx, SKIN, (c) => c.arc(handX + 2, handY + 2, 6, 0, Math.PI * 2), 2);
  ctx.restore();
}

export const PELL_HEIGHT = 180;

// Palette: read only while drawing, so it can sit below the figure it colours.
const OILSKIN = '#e3b23c';
const OILSKIN_DARK = '#b5832a';
const SCARF = '#2f7a80';
const SKIN = '#eab48c';
const TROUSERS = '#2c3150';
const BOOT = '#3b2418';
const SATCHEL = '#7b4a2b';
