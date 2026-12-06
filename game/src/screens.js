// The two full screens around the story: the title over the dusk quay, and the ending card
// once Hollowmere Light burns again, with the letter read out and what the town remembers.
import { FONT_SANS, FONT_SERIF, STAGE, VIEW } from './config.js';
import { THREADS } from './state.js';
import { glow } from './painter.js';
import { wrap } from './dialogue.js';

export const TITLE_BUTTONS = [
  { id: 'new', label: 'Begin the last round', y: 446 },
  { id: 'continue', label: 'Continue', y: 506 },
];

export function titleButtonAt(game, x, y) {
  for (const b of TITLE_BUTTONS) {
    if (b.id === 'continue' && !game.hasSave) continue;
    if (x > 440 && x < 840 && y > b.y - 34 && y < b.y + 14) return b.id;
  }
  return null;
}

export function drawTitle(ctx, game, t) {
  if (game.titleBackdrop) ctx.drawImage(game.titleBackdrop, 0, 0, VIEW.width, STAGE.height);
  ctx.fillStyle = 'rgba(10,12,26,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  glow(ctx, 720, 160, 160 + Math.sin(t * 1.5) * 10, '#fff0b8', 0.25);
  ctx.textAlign = 'center';
  ctx.font = `italic 30px ${FONT_SERIF}`;
  ctx.fillStyle = '#f2c56e';
  ctx.fillText('the last post to', 640, 196);
  ctx.font = `bold 76px ${FONT_SERIF}`;
  ctx.fillStyle = '#10142a';
  ctx.fillText('Hollowmere Light', 644, 284);
  ctx.fillStyle = '#f6e7c4';
  ctx.fillText('Hollowmere Light', 640, 280);
  ctx.font = `20px ${FONT_SERIF}`;
  ctx.fillStyle = 'rgba(244,234,210,0.85)';
  ctx.fillText('A letter with no stamp, for a lighthouse with no keeper.', 640, 330);
  ctx.fillText('Six painted places, five townsfolk who remember, twelve story threads.', 640, 360);
  for (const b of TITLE_BUTTONS) {
    if (b.id === 'continue' && !game.hasSave) continue;
    const hot = game.titleHover === b.id;
    ctx.fillStyle = hot ? 'rgba(242,165,65,0.35)' : 'rgba(18,22,40,0.75)';
    ctx.beginPath();
    ctx.roundRect(440, b.y - 34, 400, 48, 12);
    ctx.fill();
    ctx.strokeStyle = '#f2c56e';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.font = `24px ${FONT_SERIF}`;
    ctx.fillStyle = '#ffe3a3';
    ctx.fillText(b.label, 640, b.y);
  }
  ctx.font = `15px ${FONT_SANS}`;
  ctx.fillStyle = 'rgba(244,234,210,0.7)';
  ctx.fillText('Mouse: click to walk, talk, take and use  ·  right click: look  ·  Space: show what can be clicked  ·  J journal  ·  M map  ·  H hint', 640, 640);
  ctx.textAlign = 'left';
}

export const LETTER = 'Dear Keeper. The Light has been dark ten winters and we have stopped asking why. The night the ferry went down, the lamp was out because the oil boat never came; that was the town\'s fault and not yours. Come back up. We will bring the oil. — Wendle, Brine, Tock, and every child who ever counted your beam from bed.';

export function drawEnding(ctx, game, t) {
  ctx.fillStyle = 'rgba(8,10,20,0.35)';
  ctx.fillRect(0, 0, VIEW.width, STAGE.height);
  ctx.fillStyle = 'rgba(234,220,184,0.95)';
  ctx.beginPath();
  ctx.roundRect(40, 40, 560, 510, 14);
  ctx.fill();
  ctx.strokeStyle = '#a4462f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(52, 52, 536, 486, 10);
  ctx.stroke();
  ctx.font = `bold 32px ${FONT_SERIF}`;
  ctx.fillStyle = '#4a2a22';
  ctx.fillText('Hollowmere Light burns again', 76, 100);
  ctx.font = `italic 19px ${FONT_SERIF}`;
  ctx.fillStyle = '#2a1a14';
  let y = 142;
  for (const line of wrap(ctx, LETTER, 490)) {
    ctx.fillText(line, 76, y);
    y += 27;
  }
  y += 14;
  ctx.font = `17px ${FONT_SANS}`;
  ctx.fillStyle = '#6a3a5a';
  const remembered = Object.values(game.state.memory).reduce((n, list) => n + list.length, 0);
  ctx.fillText(`${game.state.solved.length} of ${THREADS.length} story threads tied off`, 76, y);
  ctx.fillText(`${remembered} things the town remembers about you`, 76, y + 24);
  ctx.font = `20px ${FONT_SERIF}`;
  ctx.fillStyle = `rgba(74,42,34,${0.6 + 0.4 * Math.sin(t * 3)})`;
  ctx.fillText('Click to walk the round again', 76, 520);
}
