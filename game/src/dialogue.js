// The dialogue panel along the top of the scene: a portrait, the speaker's name, the line typing
// itself out, a ribbon when the speaker is drawing on something they remember, and the list of
// things Pell can say when she has a choice. A click finishes a line or moves to the next.
import { FONT_SANS, FONT_SERIF, LINE_MIN_SECONDS, LINE_SECONDS_PER_CHAR, STAGE, TYPE_SPEED } from './config.js';
import { SPEAKERS } from './speakers.js';
import { rgba } from './painter.js';

const PANEL = { x: 22, y: 14, w: 1236, pad: 20, portrait: 50 };
const TEXT_X = PANEL.x + PANEL.pad * 2 + PANEL.portrait * 2;
const TEXT_W = PANEL.w - (TEXT_X - PANEL.x) - PANEL.pad;
const LINE_H = 31;
const CHOICE_H = 33;

export function createDialogue() {
  return { line: null, choice: null };
}

/** Break `text` into lines no wider than `width` at the current font. */
export function wrap(ctx, text, width) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Show a spoken line; resolves when the player moves it on (or it times out). */
export function speak(dialogue, speaker, text, options = {}) {
  return new Promise((resolve) => {
    dialogue.choice = null;
    dialogue.line = {
      speaker,
      text,
      memory: options.memory ?? null,
      shown: 0,
      age: 0,
      hold: Math.max(LINE_MIN_SECONDS, text.length * LINE_SECONDS_PER_CHAR) + 2.5,
      resolve,
    };
  });
}

/** Offer choices [{ text, value, memory? }]; resolves with the picked value. */
export function offer(dialogue, choices) {
  return new Promise((resolve) => {
    dialogue.line = null;
    dialogue.choice = { choices, hover: -1, resolve };
  });
}

export function dialogueBusy(dialogue) {
  return Boolean(dialogue.line || dialogue.choice);
}

export function updateDialogue(dialogue, dt) {
  const line = dialogue.line;
  if (!line) return;
  line.age += dt;
  line.shown = Math.min(line.text.length, line.shown + TYPE_SPEED * dt);
  if (line.age > line.hold) advance(dialogue);
}

/** A click or key while a line shows: finish typing it, or end it. */
export function advance(dialogue) {
  const line = dialogue.line;
  if (!line) return;
  if (line.shown < line.text.length) {
    line.shown = line.text.length;
    return;
  }
  dialogue.line = null;
  line.resolve();
}

/** Pell's choices sit at the foot of the scene, so the faces of whoever she is talking to stay in view. */
function choiceTop(dialogue) {
  const h = Math.max(PANEL.pad * 2 + 30 + dialogue.choice.choices.length * CHOICE_H, PANEL.portrait * 2 + PANEL.pad * 2);
  return { top: STAGE.height - h - 12, h };
}

function choiceRows(dialogue) {
  const { top } = choiceTop(dialogue);
  return dialogue.choice.choices.map((choice, i) => ({ choice, y: top + PANEL.pad + 30 + i * CHOICE_H }));
}

/** Which choice row (x, y) is over, or -1. */
export function choiceAt(dialogue, x, y) {
  if (!dialogue.choice) return -1;
  const rows = choiceRows(dialogue);
  for (let i = 0; i < rows.length; i += 1) {
    if (x > TEXT_X - 10 && x < PANEL.x + PANEL.w && y > rows[i].y - 4 && y < rows[i].y + CHOICE_H - 4) return i;
  }
  return -1;
}

export function pickChoice(dialogue, index) {
  const choice = dialogue.choice;
  if (!choice || index < 0 || index >= choice.choices.length) return;
  dialogue.choice = null;
  choice.resolve(choice.choices[index].value);
}

function drawPortrait(ctx, speakerId, cx, cy, t, talking) {
  const sp = SPEAKERS[speakerId];
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, PANEL.portrait, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(cx, cy - 20, 4, cx, cy, PANEL.portrait);
  g.addColorStop(0, '#5a6a8e');
  g.addColorStop(1, '#232c4a');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();
  ctx.translate(cx, cy);
  ctx.scale(sp.zoom, sp.zoom);
  ctx.translate(-sp.face[0], -sp.face[1] + 6);
  sp.draw(ctx, { talking, walk: 0, moving: false }, t);
  ctx.restore();
  ctx.strokeStyle = rgba(sp.color, 0.9);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, PANEL.portrait, 0, Math.PI * 2);
  ctx.stroke();
}

function panel(ctx, h, top = PANEL.y) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = 'rgba(18,22,40,0.9)';
  ctx.beginPath();
  ctx.roundRect(PANEL.x, top, PANEL.w, h, 14);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(242,197,110,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(PANEL.x + 5, top + 5, PANEL.w - 10, h - 10, 10);
  ctx.stroke();
}

function memoryRibbon(ctx, text, x, y) {
  ctx.font = `italic 17px ${FONT_SERIF}`;
  const w = ctx.measureText(text).width + 40;
  ctx.fillStyle = 'rgba(242,165,65,0.18)';
  ctx.beginPath();
  ctx.roundRect(x - 6, y - 15, w, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#f2b75a';
  ctx.beginPath();
  const sx = x + 8;
  const sy = y - 3;
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 ? 2.6 : 7;
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
  }
  ctx.fill();
  ctx.fillText(text, x + 22, y + 3);
}

export function drawDialogue(ctx, dialogue, t) {
  if (dialogue.line) {
    const line = dialogue.line;
    const sp = SPEAKERS[line.speaker];
    ctx.font = `23px ${FONT_SERIF}`;
    const lines = wrap(ctx, line.text, TEXT_W);
    const top = line.memory ? 30 : 0;
    const h = Math.max(PANEL.portrait * 2 + PANEL.pad * 2, 64 + top + lines.length * LINE_H);
    panel(ctx, h);
    drawPortrait(ctx, line.speaker, PANEL.x + PANEL.pad + PANEL.portrait, PANEL.y + PANEL.pad + PANEL.portrait, t, line.shown < line.text.length);
    let y = PANEL.y + PANEL.pad + 18;
    ctx.fillStyle = sp.color;
    ctx.font = `bold 19px ${FONT_SANS}`;
    ctx.fillText(sp.name, TEXT_X, y);
    if (line.memory) {
      memoryRibbon(ctx, line.memory, TEXT_X + ctx.measureText(sp.name).width + 26, y);
      y += 4;
    }
    y += 32;
    ctx.font = `23px ${FONT_SERIF}`;
    ctx.fillStyle = '#f4ead2';
    let left = Math.floor(line.shown);
    for (const text of lines) {
      if (left <= 0) break;
      ctx.fillText(text.slice(0, left), TEXT_X, y);
      left -= text.length + 1;
      y += LINE_H;
    }
    if (line.shown >= line.text.length) {
      ctx.fillStyle = rgba('#f2c56e', 0.5 + 0.5 * Math.sin(t * 5));
      ctx.beginPath();
      const ax = PANEL.x + PANEL.w - 30;
      const ay = PANEL.y + h - 22;
      ctx.moveTo(ax - 7, ay - 4);
      ctx.lineTo(ax + 7, ay - 4);
      ctx.lineTo(ax, ay + 4);
      ctx.fill();
    }
  } else if (dialogue.choice) {
    const rows = choiceRows(dialogue);
    const { top, h } = choiceTop(dialogue);
    panel(ctx, h, top);
    drawPortrait(ctx, 'pell', PANEL.x + PANEL.pad + PANEL.portrait, top + PANEL.pad + PANEL.portrait, t, false);
    ctx.font = `bold 19px ${FONT_SANS}`;
    ctx.fillStyle = SPEAKERS.pell.color;
    ctx.fillText('Pell could say…', TEXT_X, top + PANEL.pad + 18);
    rows.forEach(({ choice, y }, i) => {
      const hot = i === dialogue.choice.hover;
      if (hot) {
        ctx.fillStyle = 'rgba(242,197,110,0.16)';
        ctx.beginPath();
        ctx.roundRect(TEXT_X - 12, y - 2, TEXT_W + 6, CHOICE_H - 4, 8);
        ctx.fill();
      }
      ctx.font = `21px ${FONT_SERIF}`;
      ctx.fillStyle = hot ? '#ffe3a3' : choice.spent ? '#9aa0b4' : '#f4ead2';
      const label = `${i + 1}.  ${choice.text}`;
      ctx.fillText(label, TEXT_X, y + 22);
      if (choice.memory) {
        const w = ctx.measureText(label).width;
        ctx.font = `italic 16px ${FONT_SERIF}`;
        ctx.fillStyle = '#f2b75a';
        ctx.fillText(`✦ ${choice.memory}`, TEXT_X + w + 16, y + 22);
      }
    });
  }
}
