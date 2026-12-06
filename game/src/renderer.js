// Paints one frame: the scene's cached backdrop, its moving parts, everyone in it sorted by depth,
// the foreground, hotspot markers when revealed, then the dialogue panel, notices, the inventory
// strip, any open overlay, the scene fade, and the cursor on top.
import { FONT_SANS, FONT_SERIF, STAGE, VIEW } from './config.js';
import { contactShadow, grain, rgba, vignette } from './painter.js';
import { seededRandom } from './rng.js';
import { depthScale } from './walkmesh.js';
import { drawPell } from './actors/pell.js';
import { drawDialogue } from './dialogue.js';
import { drawStrip } from './strip.js';
import { actionLabel, drawCursor, drawVerbIcon } from './cursor.js';
import { drawOverlay } from './journal.js';
import { drawTitle, drawEnding } from './screens.js';

const backdrops = new Map();

/** The scene's painted backdrop for this state, painted once and kept. */
export function backdropFor(scene, state) {
  const key = scene.paintKey ? scene.paintKey(state) : scene.id;
  let canvas = backdrops.get(key);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.width = STAGE.width;
    canvas.height = STAGE.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const rng = seededRandom(scene.seed);
    scene.paint(ctx, rng, state);
    vignette(ctx, STAGE.width, STAGE.height, 0.5);
    grain(ctx, STAGE.width, STAGE.height, seededRandom(scene.seed + 1), 12);
    backdrops.set(key, canvas);
  }
  return canvas;
}

/** Draw one figure at its depth scale; a prop (`fixed`) is drawn in scene coordinates as is. */
function drawActor(ctx, actor, scene, pose, t) {
  if (actor.fixed) {
    actor.draw(ctx, pose, t);
    return;
  }
  const s = (actor.scale ?? 1) * depthScale(scene, actor.y);
  ctx.save();
  ctx.translate(actor.x, actor.y);
  ctx.scale(s * (actor.face ?? 1), s);
  actor.draw(ctx, pose, t);
  ctx.restore();
}

function drawHotspotMarkers(ctx, game, t) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 4);
  for (const spot of game.hotspots) {
    const [x, y, w] = spot.box;
    const cx = spot.marker?.[0] ?? x + w / 2;
    const cy = spot.marker?.[1] ?? y + 26;
    ctx.fillStyle = 'rgba(18,22,40,0.72)';
    ctx.beginPath();
    ctx.arc(cx, cy, 21 + pulse * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba('#f2c56e', 0.6 + pulse * 0.4);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    drawVerbIcon(ctx, cx, cy, spot.verb, spot.exit?.dir ?? 0);
    ctx.font = `16px ${FONT_SERIF}`;
    const label = spot.name.replace(/^the /, '');
    const lw = ctx.measureText(label).width + 16;
    const lx = Math.max(6 + lw / 2, Math.min(STAGE.width - 6 - lw / 2, cx));
    ctx.fillStyle = 'rgba(18,22,40,0.8)';
    ctx.beginPath();
    ctx.roundRect(lx - lw / 2, cy + 26, lw, 23, 7);
    ctx.fill();
    ctx.fillStyle = '#f4ead2';
    ctx.textAlign = 'center';
    ctx.fillText(label, lx, cy + 43);
    ctx.textAlign = 'left';
  }
}

function drawToasts(ctx, toasts) {
  let y = STAGE.height - 22;
  for (let i = toasts.length - 1; i >= 0; i -= 1) {
    const toast = toasts[i];
    const alpha = Math.min(1, toast.age * 5, (4.2 - toast.age) * 2);
    if (alpha <= 0) continue;
    ctx.font = `19px ${FONT_SERIF}`;
    const w = ctx.measureText(toast.text).width + 46;
    const x = VIEW.width - w - 18;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = toast.kind === 'solve' ? 'rgba(92,58,20,0.92)' : toast.kind === 'memory' ? 'rgba(60,40,80,0.92)' : 'rgba(18,22,40,0.9)';
    ctx.beginPath();
    ctx.roundRect(x, y - 30, w, 36, 10);
    ctx.fill();
    ctx.strokeStyle = toast.kind === 'solve' ? '#f2a541' : toast.kind === 'memory' ? '#c9a2f0' : 'rgba(242,197,110,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = toast.kind === 'solve' ? '#f2a541' : toast.kind === 'memory' ? '#c9a2f0' : '#f2c56e';
    ctx.font = `bold 18px ${FONT_SANS}`;
    ctx.fillText(toast.kind === 'solve' ? '✓' : toast.kind === 'memory' ? '✦' : '+', x + 14, y - 6);
    ctx.font = `19px ${FONT_SERIF}`;
    ctx.fillStyle = '#f4ead2';
    ctx.fillText(toast.text, x + 34, y - 6);
    ctx.globalAlpha = 1;
    y -= 44;
  }
}

function drawSceneName(ctx, scene, state) {
  ctx.font = `italic 26px ${FONT_SERIF}`;
  const w = ctx.measureText(scene.name).width;
  ctx.fillStyle = 'rgba(18,22,40,0.55)';
  ctx.beginPath();
  ctx.roundRect(14, 14, w + 36, 42, 12);
  ctx.fill();
  ctx.fillStyle = '#f4ead2';
  ctx.fillText(scene.name, 32, 44);
  if (scene.timeOfDay) {
    ctx.font = `15px ${FONT_SANS}`;
    ctx.fillStyle = 'rgba(244,234,210,0.7)';
    ctx.fillText(scene.timeOfDay(state), 32, 74);
  }
}

export function render(ctx, game, t) {
  ctx.save();
  if (game.shake > 0) ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  ctx.fillStyle = '#0c0f1c';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  if (game.screen === 'title') {
    drawTitle(ctx, game, t);
  } else {
    const scene = game.scene;
    const state = game.state;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, STAGE.width, STAGE.height);
    ctx.clip();
    ctx.drawImage(backdropFor(scene, state), 0, 0);
    scene.animate?.(ctx, t, state);
    scene.shadows?.(ctx, state);
    const player = game.player;
    const ps = depthScale(scene, player.y);
    contactShadow(ctx, player.x, player.y, 34 * ps, 9 * ps, 0.4);
    const speaking = game.dialogue.line?.speaker;
    const actors = scene.actors(state).map((a) => ({ ...a, pose: { talking: speaking === a.id, mood: a.mood, walk: 0, moving: false } }));
    if (!game.hidePlayer) actors.push({ id: 'pell', draw: drawPell, x: player.x, y: player.y, face: player.face, scale: 0.92, pose: { walk: player.walk, moving: player.moving, talking: speaking === 'pell', reach: player.reach } });
    actors.sort((a, b) => a.y - b.y);
    for (const actor of actors) drawActor(ctx, actor, scene, actor.pose, t);
    scene.front?.(ctx, t, state);
    if (game.clickMark) {
      const m = game.clickMark;
      ctx.strokeStyle = rgba('#f2c56e', 1 - m.age * 2);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, 10 + m.age * 40, 4 + m.age * 14, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (game.reveal && game.screen === 'play') drawHotspotMarkers(ctx, game, t);
    ctx.restore();

    if (game.screen === 'ending') drawEnding(ctx, game, t);
    else {
      if (!game.dialogue.line && !game.dialogue.choice && !game.overlay) drawSceneName(ctx, scene, state);
      drawDialogue(ctx, game.dialogue, t);
      drawToasts(ctx, game.toasts);
    }
    drawStrip(ctx, state, game.hoverStrip, game.held, t);
    if (game.overlay) drawOverlay(ctx, game, t);
  }

  if (game.fade > 0) {
    ctx.fillStyle = `rgba(8,10,20,${game.fade})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  ctx.restore();

  if (game.pointer.inside && !game.hideCursor) {
    const target = game.hoverStrip?.kind === 'item' ? game.hoverStrip : game.hover;
    const blocked = game.busy || game.overlay || game.screen !== 'play';
    const label = blocked ? '' : game.hoverStrip?.kind === 'item' && !game.held ? '' : actionLabel(target, game.held, game.pointer.right ? 'look' : null);
    const verb = blocked ? 'walk' : game.hover?.verb ?? 'walk';
    drawCursor(ctx, game.pointer.x, game.pointer.y, game.pointer.right && game.hover ? 'look' : verb, label, blocked ? null : game.held, game.hover?.exit?.dir ?? 0);
  }
}
