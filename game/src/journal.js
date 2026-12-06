// The two overlays the strip's buttons open. The journal: the twelve story threads, ticked as they
// are tied off, beside what each townsperson remembers of Pell. The map: Hollowmere's six places,
// where any place already visited is one click away.
import { FONT_SANS, FONT_SERIF, STAGE } from './config.js';
import { THREADS } from './state.js';
import { SPEAKERS } from './speakers.js';
import { paintShape, wobblyRect } from './painter.js';
import { seededRandom } from './rng.js';
import { wrap } from './dialogue.js';

const BOOK = { x: 80, y: 26, w: 1120, h: 540 };

/** Where each place sits on the town map, and the paths between them. */
export const MAP_PLACES = {
  postOffice: { name: 'Post Office', x: 300, y: 300 },
  quay: { name: 'Wick Quay', x: 470, y: 380 },
  market: { name: 'Lantern Row', x: 330, y: 470 },
  clock: { name: 'Tock\'s Clock Loft', x: 600, y: 230 },
  rock: { name: 'Hollowmere Rock', x: 930, y: 330 },
  lampRoom: { name: 'The Lamp Room', x: 990, y: 190 },
};
const PATHS = [['postOffice', 'quay'], ['quay', 'market'], ['quay', 'clock'], ['quay', 'rock'], ['rock', 'lampRoom']];

let pages = null;

function paintPages() {
  const canvas = document.createElement('canvas');
  canvas.width = BOOK.w;
  canvas.height = BOOK.h;
  const ctx = canvas.getContext('2d');
  const rng = seededRandom(404);
  paintShape(ctx, rng, wobblyRect(0, 0, BOOK.w, BOOK.h, rng, 3), '#5a2a26', { strokes: 60, texture: 0.2 });
  paintShape(ctx, rng, wobblyRect(18, 14, BOOK.w / 2 - 22, BOOK.h - 28, rng, 2), '#eadcb8', { strokes: 160, angle: 0, length: 60, width: 6, texture: 0.08, edge: 0.2 });
  paintShape(ctx, rng, wobblyRect(BOOK.w / 2 + 4, 14, BOOK.w / 2 - 22, BOOK.h - 28, rng, 2), '#eadcb8', { strokes: 160, angle: 0, length: 60, width: 6, texture: 0.08, edge: 0.2 });
  const g = ctx.createLinearGradient(BOOK.w / 2 - 30, 0, BOOK.w / 2 + 30, 0);
  g.addColorStop(0, 'rgba(60,30,20,0)');
  g.addColorStop(0.5, 'rgba(60,30,20,0.35)');
  g.addColorStop(1, 'rgba(60,30,20,0)');
  ctx.fillStyle = g;
  ctx.fillRect(BOOK.w / 2 - 30, 14, 60, BOOK.h - 28);
  return canvas;
}

function drawThreads(ctx, state, x, y) {
  ctx.fillStyle = '#4a2a22';
  ctx.font = `bold 26px ${FONT_SERIF}`;
  ctx.fillText('Story threads', x, y);
  ctx.font = `15px ${FONT_SANS}`;
  ctx.fillStyle = '#7a5a48';
  ctx.fillText(`${state.solved.length} of ${THREADS.length} tied off`, x + 200, y);
  THREADS.forEach((thread, i) => {
    const ty = y + 40 + i * 36;
    const done = state.solved.includes(thread.id);
    ctx.strokeStyle = '#4a2a22';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, ty - 16, 18, 18);
    if (done) {
      ctx.strokeStyle = '#a4462f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 3, ty - 7);
      ctx.lineTo(x + 8, ty);
      ctx.lineTo(x + 20, ty - 18);
      ctx.stroke();
    }
    ctx.font = `20px ${FONT_SERIF}`;
    ctx.fillStyle = done ? '#8a7060' : '#2a1a14';
    ctx.fillText(thread.title, x + 30, ty);
    if (done) {
      ctx.strokeStyle = 'rgba(138,112,96,0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 30, ty - 6);
      ctx.lineTo(x + 30 + ctx.measureText(thread.title).width, ty - 6);
      ctx.stroke();
    }
  });
}

function drawMemories(ctx, state, x, y, width) {
  ctx.fillStyle = '#4a2a22';
  ctx.font = `bold 26px ${FONT_SERIF}`;
  ctx.fillText('What Hollowmere remembers', x, y);
  let cy = y + 36;
  let any = false;
  for (const [npc, facts] of Object.entries(state.memory)) {
    if (!facts.length) continue;
    any = true;
    ctx.font = `bold 17px ${FONT_SANS}`;
    ctx.fillStyle = '#6a3a5a';
    ctx.fillText(SPEAKERS[npc].name, x, cy);
    cy += 24;
    ctx.font = `italic 18px ${FONT_SERIF}`;
    ctx.fillStyle = '#2a1a14';
    for (const fact of facts.slice(-3)) {
      for (const line of wrap(ctx, `✦ ${fact.text}`, width)) {
        ctx.fillText(line, x + 10, cy);
        cy += 23;
      }
    }
    cy += 8;
    if (cy > BOOK.y + BOOK.h - 40) break;
  }
  if (!any) {
    ctx.font = `italic 19px ${FONT_SERIF}`;
    ctx.fillStyle = '#7a5a48';
    ctx.fillText('No one has had reason to remember you yet.', x, cy);
  }
}

/** Whether Pell can travel to `id` from the map right now. */
export function canTravel(state, id) {
  if (!state.visited.includes(id)) return false;
  if ((id === 'rock' || id === 'lampRoom') && !state.flags.ferryReady) return false;
  return true;
}

/** The map place at (x, y), or null. */
export function mapPlaceAt(x, y) {
  for (const [id, place] of Object.entries(MAP_PLACES)) {
    if (Math.hypot(x - (BOOK.x + place.x), y - (BOOK.y + place.y)) < 44) return id;
  }
  return null;
}

function drawMap(ctx, game, t) {
  const state = game.state;
  ctx.fillStyle = '#4a2a22';
  ctx.font = `bold 26px ${FONT_SERIF}`;
  ctx.fillText('Hollowmere', BOOK.x + 60, BOOK.y + 66);
  ctx.font = `italic 17px ${FONT_SERIF}`;
  ctx.fillStyle = '#7a5a48';
  ctx.fillText('Click a place you have been to walk straight there.', BOOK.x + 60, BOOK.y + 92);
  // Water across the right page, toward the Rock.
  ctx.fillStyle = 'rgba(47,102,112,0.18)';
  ctx.beginPath();
  ctx.ellipse(BOOK.x + 900, BOOK.y + 300, 270, 200, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = '#7a5a48';
  ctx.lineWidth = 2;
  for (const [a, b] of PATHS) {
    const pa = MAP_PLACES[a];
    const pb = MAP_PLACES[b];
    ctx.beginPath();
    ctx.moveTo(BOOK.x + pa.x, BOOK.y + pa.y);
    ctx.lineTo(BOOK.x + pb.x, BOOK.y + pb.y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const [id, place] of Object.entries(MAP_PLACES)) {
    const px = BOOK.x + place.x;
    const py = BOOK.y + place.y;
    const open = canTravel(state, id);
    const here = state.scene === id;
    const hot = game.mapHover === id && open;
    ctx.fillStyle = here ? '#e3b23c' : open ? (hot ? '#f2c56e' : '#d9c79a') : '#b8a888';
    ctx.strokeStyle = '#4a2a22';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(px, py, hot ? 30 : 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = `bold 20px ${FONT_SERIF}`;
    ctx.fillStyle = '#4a2a22';
    ctx.textAlign = 'center';
    ctx.fillText(state.visited.includes(id) ? place.name : '?', px, py + 52);
    if (here) {
      ctx.font = `14px ${FONT_SANS}`;
      ctx.fillText('you are here', px, py + 5);
    }
    ctx.textAlign = 'left';
  }
  const pulse = Math.sin(t * 3);
  ctx.strokeStyle = `rgba(164,70,47,${0.4 + pulse * 0.2})`;
  ctx.lineWidth = 3;
  const lr = MAP_PLACES.lampRoom;
  ctx.beginPath();
  ctx.arc(BOOK.x + lr.x, BOOK.y + lr.y, 40 + pulse * 3, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawOverlay(ctx, game, t) {
  if (!pages) pages = paintPages();
  ctx.fillStyle = 'rgba(6,8,16,0.6)';
  ctx.fillRect(0, 0, 1280, STAGE.height);
  ctx.drawImage(pages, BOOK.x, BOOK.y);
  if (game.overlay === 'journal') {
    drawThreads(ctx, game.state, BOOK.x + 56, BOOK.y + 66);
    drawMemories(ctx, game.state, BOOK.x + BOOK.w / 2 + 40, BOOK.y + 66, BOOK.w / 2 - 90);
  } else drawMap(ctx, game, t);
  ctx.font = `15px ${FONT_SANS}`;
  ctx.fillStyle = '#7a5a48';
  ctx.fillText('Esc or click outside to close', BOOK.x + BOOK.w - 230, BOOK.y + BOOK.h - 24);
}

export function insideBook(x, y) {
  return x >= BOOK.x && x <= BOOK.x + BOOK.w && y >= BOOK.y && y <= BOOK.y + BOOK.h;
}
