// The inventory strip along the bottom: the journal and map buttons on the left, Pell's satchel
// of objects in the middle (click one to hold it, click it on another to combine), and the count
// of story threads tied off on the right.
import { FONT_SANS, FONT_SERIF, STRIP, VIEW } from './config.js';
import { ITEMS, drawItemIcon } from './items.js';
import { THREADS } from './state.js';
import { paintShape, rgba, wobblyRect } from './painter.js';
import { seededRandom } from './rng.js';

const BUTTONS = [
  { id: 'journal', label: 'Journal', key: 'J', x: 24 },
  { id: 'map', label: 'Map', key: 'M', x: 132 },
];
const BUTTON_W = 96;
const MAX_SLOTS = 10;

let backing = null;

function paintBacking() {
  const canvas = document.createElement('canvas');
  canvas.width = VIEW.width;
  canvas.height = STRIP.height;
  const ctx = canvas.getContext('2d');
  const rng = seededRandom(91);
  ctx.fillStyle = '#2a1f1c';
  ctx.fillRect(0, 0, VIEW.width, STRIP.height);
  // Planks of the satchel's wooden tray.
  for (let i = 0; i < 4; i += 1) {
    paintShape(ctx, rng, wobblyRect(-10, 4 + i * 31, VIEW.width + 20, 30, rng, 2), i % 2 ? '#5a3d2c' : '#634330', { strokes: 160, angle: 0, length: 90, width: 3, texture: 0.22, edge: 0.4 });
  }
  ctx.fillStyle = 'rgba(10,8,14,0.55)';
  ctx.fillRect(0, 0, VIEW.width, 5);
  return canvas;
}

export function slotRect(index) {
  return { x: STRIP.x + index * (STRIP.slot + STRIP.gap), y: STRIP.y + 22, w: STRIP.slot, h: STRIP.slot };
}

function buttonRect(button) {
  return { x: button.x, y: STRIP.y + 18, w: BUTTON_W, h: 92 };
}

function within(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/** What on the strip is at (x, y): { kind: 'item', id } or { kind: 'button', id }, or null. */
export function stripAt(state, x, y) {
  if (y < STRIP.y) return null;
  for (const b of BUTTONS) if (within(buttonRect(b), x, y)) return { kind: 'button', id: b.id };
  const count = Math.min(MAX_SLOTS, state.inventory.length);
  for (let i = 0; i < count; i += 1) if (within(slotRect(i), x, y)) return { kind: 'item', id: state.inventory[i] };
  return null;
}

function drawBook(ctx, x, y) {
  ctx.fillStyle = '#7a2e2a';
  ctx.strokeStyle = '#10142a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x - 20, y - 16, 40, 32, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#efe2c4';
  ctx.fillRect(x - 16, y - 12, 15, 24);
  ctx.fillRect(x + 1, y - 12, 15, 24);
  ctx.strokeStyle = '#9a8a6a';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 6 + i * 5);
    ctx.lineTo(x - 4, y - 6 + i * 5);
    ctx.moveTo(x + 4, y - 6 + i * 5);
    ctx.lineTo(x + 13, y - 6 + i * 5);
    ctx.stroke();
  }
}

function drawMapIcon(ctx, x, y) {
  ctx.fillStyle = '#d9c79a';
  ctx.strokeStyle = '#10142a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 14);
  ctx.lineTo(x - 7, y - 18);
  ctx.lineTo(x + 7, y - 14);
  ctx.lineTo(x + 22, y - 18);
  ctx.lineTo(x + 22, y + 14);
  ctx.lineTo(x + 7, y + 18);
  ctx.lineTo(x - 7, y + 14);
  ctx.lineTo(x - 22, y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#2f6670';
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 8);
  ctx.quadraticCurveTo(x - 2, y - 12, x + 14, y - 6);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#a4462f';
  ctx.beginPath();
  ctx.arc(x + 14, y - 6, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

/** Paint the strip. `hover` is what stripAt gives for the pointer, `held` the item in hand. */
export function drawStrip(ctx, state, hover, held, t) {
  if (!backing) backing = paintBacking();
  ctx.drawImage(backing, 0, STRIP.y);

  for (const b of BUTTONS) {
    const r = buttonRect(b);
    const hot = hover?.kind === 'button' && hover.id === b.id;
    ctx.fillStyle = hot ? 'rgba(242,197,110,0.22)' : 'rgba(10,8,16,0.35)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    if (b.id === 'journal') drawBook(ctx, r.x + r.w / 2, r.y + 34);
    else drawMapIcon(ctx, r.x + r.w / 2, r.y + 34);
    ctx.font = `15px ${FONT_SANS}`;
    ctx.fillStyle = '#f4ead2';
    ctx.textAlign = 'center';
    ctx.fillText(`${b.label} (${b.key})`, r.x + r.w / 2, r.y + 78);
    ctx.textAlign = 'left';
  }

  for (let i = 0; i < MAX_SLOTS; i += 1) {
    const r = slotRect(i);
    const id = state.inventory[i];
    const hot = id && hover?.kind === 'item' && hover.id === id;
    const isHeld = id && held === id;
    ctx.fillStyle = isHeld ? 'rgba(242,165,65,0.35)' : hot ? 'rgba(242,197,110,0.2)' : 'rgba(10,8,16,0.42)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = isHeld ? '#f2a541' : 'rgba(239,226,196,0.22)';
    ctx.lineWidth = isHeld ? 3 : 1.5;
    ctx.stroke();
    if (id) {
      const bob = isHeld ? Math.sin(t * 6) * 2 : 0;
      drawItemIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2 + bob, r.w * 0.92);
    }
  }

  const solved = state.solved.length;
  const x = VIEW.width - 184;
  let titleSize = 19;
  do {
    ctx.font = `italic bold ${titleSize}px ${FONT_SERIF}`;
    titleSize -= 1;
  } while (ctx.measureText('Hollowmere Light').width > VIEW.width - x - 10 && titleSize > 10);
  ctx.fillStyle = '#f4ead2';
  ctx.fillText('Hollowmere Light', x, STRIP.y + 34);
  ctx.font = `bold 28px ${FONT_SERIF}`;
  ctx.fillStyle = '#f2c56e';
  const count = `${solved} / ${THREADS.length}`;
  ctx.fillText(count, x, STRIP.y + 70);
  const countWidth = ctx.measureText(count).width;
  ctx.font = `14px ${FONT_SANS}`;
  ctx.fillStyle = 'rgba(244,234,210,0.75)';
  ctx.fillText('threads', x + countWidth + 8, STRIP.y + 68);
  for (let i = 0; i < THREADS.length; i += 1) {
    ctx.fillStyle = i < solved ? '#f2a541' : 'rgba(244,234,210,0.2)';
    ctx.beginPath();
    ctx.arc(x + 6 + i * 13, STRIP.y + 92, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = `14px ${FONT_SANS}`;
  ctx.fillStyle = 'rgba(244,234,210,0.6)';
  ctx.fillText('H hint   N sound on/off', x, STRIP.y + 116);

  // The name of the item under the pointer, on a label above its slot.
  if (hover?.kind === 'item') {
    const index = state.inventory.indexOf(hover.id);
    const r = slotRect(index);
    ctx.font = `18px ${FONT_SERIF}`;
    const name = ITEMS[hover.id].name;
    const w = ctx.measureText(name).width + 22;
    const lx = Math.min(VIEW.width - w - 8, Math.max(8, r.x + r.w / 2 - w / 2));
    ctx.fillStyle = 'rgba(18,22,40,0.92)';
    ctx.beginPath();
    ctx.roundRect(lx, STRIP.y - 30, w, 28, 8);
    ctx.fill();
    ctx.fillStyle = rgba('#f4ead2', 1);
    ctx.fillText(name, lx + 11, STRIP.y - 10);
  }
}
