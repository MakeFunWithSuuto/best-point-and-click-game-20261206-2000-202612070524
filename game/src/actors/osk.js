// Osk Varrow, the ferryman who was once the lighthouse keeper: very tall, stooped, a hat as wide
// as a cartwheel, a white beard to his belt and a punt pole taller than he is.
import { blinking, breath, eye, inked, limb, mouth } from './body.js';

export function drawOsk(ctx, pose, t) {
  const b = breath(t, 4);
  const lean = pose.mood === 'proud' ? -6 : 0;
  // The pole, held upright beside him.
  ctx.strokeStyle = '#10142a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(46, 6);
  ctx.lineTo(40 + lean, -300);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a44';
  ctx.lineWidth = 5;
  ctx.stroke();

  limb(ctx, -10, -70, -14, -4, 15, '#202842');
  limb(ctx, 10, -70, 14, -4, 15, '#202842');
  inked(ctx, '#2a1a12', (c) => c.ellipse(-10, -4, 14, 7, 0, 0, Math.PI * 2));
  inked(ctx, '#2a1a12', (c) => c.ellipse(20, -4, 14, 7, 0, 0, Math.PI * 2));

  ctx.save();
  ctx.translate(lean * 0.3, b);
  // Greatcoat, long and heavy, hunched forward at the shoulders.
  inked(ctx, COAT, (c) => {
    c.moveTo(-26, -190);
    c.quadraticCurveTo(0, -206, 30, -186);
    c.lineTo(40, -40);
    c.quadraticCurveTo(0, -30, -38, -40);
    c.closePath();
  });
  ctx.strokeStyle = '#1b2440';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(14, -186);
  ctx.lineTo(16, -42);
  ctx.stroke();
  ctx.fillStyle = '#c9a24a';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(22, -168 + i * 30, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Head and the long beard.
  inked(ctx, SKIN, (c) => c.ellipse(6, -214, 18, 21, 0, 0, Math.PI * 2));
  inked(ctx, BEARD, (c) => {
    c.moveTo(-8, -210);
    c.quadraticCurveTo(10, -200, 26, -210);
    c.quadraticCurveTo(30, -160, 14, -118);
    c.quadraticCurveTo(4, -140, -6, -150);
    c.quadraticCurveTo(-12, -180, -8, -210);
    c.closePath();
  });
  ctx.strokeStyle = 'rgba(150,140,120,0.7)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(4 + i * 5, -200);
    ctx.quadraticCurveTo(10 + i * 3, -170, 12 + i * 1.5, -136);
    ctx.stroke();
  }
  eye(ctx, 16, -220, 2.8, blinking(t, 4));
  ctx.strokeStyle = '#efe9da';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, -228);
  ctx.lineTo(24, -226);
  ctx.stroke();
  mouth(ctx, 18, -206, 7, pose.talking, t);
  // The cartwheel hat.
  inked(ctx, HAT, (c) => c.ellipse(4, -232, 62, 11, -0.04, 0, Math.PI * 2));
  inked(ctx, HAT, (c) => {
    c.moveTo(-22, -234);
    c.quadraticCurveTo(-20, -262, 4, -264);
    c.quadraticCurveTo(28, -262, 30, -236);
    c.closePath();
  });
  ctx.fillStyle = '#8b2f2a';
  ctx.fillRect(-21, -244, 50, 7);
  // Arm on the pole.
  limb(ctx, 22, -176, 40 + lean, -150, 13, COAT);
  inked(ctx, SKIN, (c) => c.arc(41 + lean, -150, 7, 0, Math.PI * 2), 2);
  ctx.restore();
}

export const OSK_HEIGHT = 264;

// Palette: read only while drawing, so it can sit below the figure it colours.
const COAT = '#2b3a5c';
const HAT = '#3a2c2a';
const BEARD = '#e9e4d6';
const SKIN = '#c98f6c';
