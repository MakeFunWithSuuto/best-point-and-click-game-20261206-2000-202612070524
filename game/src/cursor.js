// The cursor says what will answer back before you click: its icon changes with the verb a click
// would do (walk, look, talk, take, use, go), and a label beside it names the action in full,
// "Talk to Osk the Ferryman" or "Use Oilcan on the seized gears".
import { FONT_SERIF, VIEW } from './config.js';
import { ITEMS, drawItemIcon } from './items.js';
import { OUTLINE } from './actors/body.js';

const VERB_WORDS = { look: 'Look at', talk: 'Talk to', take: 'Pick up', use: 'Use', go: 'Go to', walk: 'Walk' };

/** The full sentence a click would carry out on `target` (a hotspot) with `held` (an item id). */
export function actionLabel(target, held, verbOverride) {
  if (held) {
    const itemName = ITEMS[held].name;
    if (!target) return `Use ${itemName} on…`;
    if (target.kind === 'item') return `Use ${itemName} with ${ITEMS[target.id].name}`;
    if (target.npc) return `Give ${itemName} to ${target.name}`;
    return `Use ${itemName} on ${target.name}`;
  }
  if (!target) return '';
  const verb = verbOverride ?? target.verb;
  return `${VERB_WORDS[verb]} ${target.name}`;
}

function eyeIcon(ctx) {
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(0, -12, 14, 0);
  ctx.quadraticCurveTo(0, 12, -14, 0);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

function talkIcon(ctx) {
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.ellipse(0, -2, 15, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-6, 7);
  ctx.lineTo(-11, 15);
  ctx.lineTo(1, 8);
  ctx.fill();
  ctx.fillStyle = OUTLINE;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.arc(i * 6, -2, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function handIcon(ctx, open) {
  ctx.fillStyle = '#eab48c';
  ctx.beginPath();
  ctx.roundRect(-9, -2, 18, 16, 5);
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.roundRect(-9 + i * 4.6, open ? -14 : -8, 4.4, open ? 14 : 9, 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.roundRect(-15, 2, 8, 5, 2);
  ctx.fill();
  ctx.stroke();
}

function gearIcon(ctx) {
  ctx.fillStyle = '#e3b23c';
  ctx.beginPath();
  for (let i = 0; i < 16; i += 1) {
    const r = i % 2 ? 9 : 13;
    const a = (i / 16) * Math.PI * 2;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function arrowIcon(ctx, dir) {
  ctx.save();
  ctx.rotate(dir);
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(15, 0);
  ctx.lineTo(0, -12);
  ctx.lineTo(0, -5);
  ctx.lineTo(-13, -5);
  ctx.lineTo(-13, 5);
  ctx.lineTo(0, 5);
  ctx.lineTo(0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function walkIcon(ctx) {
  ctx.strokeStyle = '#f4ead2';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

/** The icon for `verb` centred on (x, y); `exitDir` points a go arrow. */
export function drawVerbIcon(ctx, x, y, verb, exitDir = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  if (verb === 'look') eyeIcon(ctx);
  else if (verb === 'talk') talkIcon(ctx);
  else if (verb === 'take') handIcon(ctx, true);
  else if (verb === 'use') gearIcon(ctx);
  else if (verb === 'go') arrowIcon(ctx, exitDir);
  else walkIcon(ctx);
  ctx.restore();
}

/** Draw the cursor at (x, y): the verb icon, or the held item, and the action label. */
export function drawCursor(ctx, x, y, verb, label, held, exitDir = 0) {
  if (held) {
    ctx.fillStyle = 'rgba(18,22,40,0.55)';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
    drawItemIcon(ctx, held, x, y, 52);
  } else drawVerbIcon(ctx, x, y, verb, exitDir);

  if (!label) return;
  ctx.font = `20px ${FONT_SERIF}`;
  const w = ctx.measureText(label).width + 24;
  let lx = x + 26;
  if (lx + w > VIEW.width - 6) lx = x - 26 - w;
  const ly = y - 34;
  ctx.fillStyle = 'rgba(18,22,40,0.88)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, w, 30, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,197,110,0.6)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#ffe3a3';
  ctx.fillText(label, lx + 12, ly + 21);
}
