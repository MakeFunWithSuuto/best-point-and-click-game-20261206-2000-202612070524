// Boot and the loop. Builds the game object every module shares, wires mouse and keys to it,
// and each frame moves Pell, the dialogue, timers and fades along before painting.
// ?shot=<name> stages a screenshot scene instead of the title (see shots.js).
import { FADE_SECONDS, VIEW } from './config.js';
import { SCENES } from './scenes/index.js';
import { createState, loadState, clearSave, saveState } from './state.js';
import { createPlayer, placePlayer, updatePlayer } from './player.js';
import { createDialogue, advance, choiceAt, dialogueBusy, pickChoice, updateDialogue } from './dialogue.js';
import { createDirector } from './director.js';
import { createAudio } from './audio.js';
import { attachInput } from './input.js';
import { click, hotspotAt, runScript } from './interact.js';
import { backdropFor, render } from './renderer.js';
import { stripAt } from './strip.js';
import { mapPlaceAt } from './journal.js';
import { titleButtonAt } from './screens.js';
import { nextHint } from './story/index.js';
import { stageShot } from './shots.js';
import { onEnter } from './story/arrivals.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const game = {
  scenes: SCENES,
  state: createState(),
  scene: SCENES.postOffice,
  player: createPlayer(640, 520, 1),
  dialogue: createDialogue(),
  audio: createAudio(),
  toasts: [],
  timers: [],
  hotspots: [],
  busy: false,
  held: null,
  hover: null,
  hoverStrip: null,
  overlay: null,
  reveal: false,
  screen: 'title',
  fade: 0,
  fading: null,
  shake: 0,
  clickMark: null,
  hasSave: Boolean(loadState()),
  titleBackdrop: null,
  pointer: null,
};
game.director = createDirector(game);

/** Fade out, move to `sceneId` at its `entry`, fade in, then call `done`. */
game.changeScene = (sceneId, entry, done) => {
  game.fading = { phase: 'out', t: 0, sceneId, entry, done };
};

function enterScene(sceneId, entry) {
  const scene = SCENES[sceneId];
  game.scene = scene;
  game.state.scene = sceneId;
  if (!game.state.visited.includes(sceneId)) game.state.visited.push(sceneId);
  const spot = scene.entries[entry] ?? scene.entries.default;
  placePlayer(game.player, spot[0], spot[1], spot[2]);
  game.held = null;
  game.audio.setAmbience(scene.outdoors ? 1 : 0.25);
  saveState(game.state);
  status.textContent = `${scene.name}.`;
}

function startPlaying(state) {
  game.state = state;
  game.screen = 'play';
  enterScene(state.scene, 'saved');
  game.player.x = state.player.x;
  game.player.y = state.player.y;
  game.player.face = state.player.face;
  if (state.scene === 'postOffice' && !state.flags.metWendle) {
    placePlayer(game.player, ...SCENES.postOffice.entries.default);
    runScript(game, (g) => onEnter(g, 'postOffice', true));
  }
}

function newGame() {
  clearSave();
  startPlaying(createState());
}

function hint() {
  if (game.busy || game.screen !== 'play') return;
  runScript(game, (g) => g.say('pell', nextHint(game.state)));
}

const handlers = {
  click(x, y, options) {
    game.audio.start();
    if (game.fading) return;
    if (game.screen === 'title') {
      const pick = titleButtonAt(game, x, y);
      if (pick === 'new') newGame();
      else if (pick === 'continue') startPlaying(loadState());
      return;
    }
    if (game.screen === 'ending') {
      game.screen = 'title';
      game.hasSave = false;
      clearSave();
      return;
    }
    click(game, x, y, options);
  },
  key(code, repeat) {
    game.audio.start();
    if (game.screen !== 'play') {
      if (code === 'Enter' || code === 'Space') {
        if (game.screen === 'title') {
          if (game.hasSave) startPlaying(loadState());
          else newGame();
        }
        return true;
      }
      return false;
    }
    if (game.dialogue.choice && /^Digit[1-9]$/.test(code)) {
      pickChoice(game.dialogue, Number(code.slice(5)) - 1);
      return true;
    }
    if (code === 'Tab' || (code === 'Space' && !game.dialogue.line)) {
      game.reveal = true;
      return true;
    }
    if (code === 'Space') {
      advance(game.dialogue);
      return true;
    }
    if (code === 'Enter') {
      advance(game.dialogue);
      return true;
    }
    if (repeat) return false;
    if (code === 'Escape') {
      if (game.overlay) game.overlay = null;
      else game.held = null;
      return true;
    }
    if (code === 'KeyJ') game.overlay = game.overlay === 'journal' ? null : 'journal';
    else if (code === 'KeyM') game.overlay = game.overlay === 'map' ? null : 'map';
    else if (code === 'KeyH') hint();
    else if (code === 'KeyN') game.audio.toggleMute();
    else if (/^Digit[1-9]$/.test(code) && !game.busy) {
      const id = game.state.inventory[Number(code.slice(5)) - 1];
      if (id) game.held = game.held === id ? null : id;
    } else return false;
    return true;
  },
  keyUp(code) {
    if (code === 'Space' || code === 'Tab') game.reveal = false;
  },
};

function updateHover() {
  const p = game.pointer;
  game.hover = null;
  game.hoverStrip = null;
  game.mapHover = null;
  game.titleHover = null;
  if (game.screen === 'title') {
    game.titleHover = titleButtonAt(game, p.x, p.y);
    return;
  }
  if (game.dialogue.choice) game.dialogue.choice.hover = choiceAt(game.dialogue, p.x, p.y);
  if (game.overlay === 'map') game.mapHover = mapPlaceAt(p.x, p.y);
  if (game.overlay || dialogueBusy(game.dialogue)) return;
  game.hoverStrip = stripAt(game.state, p.x, p.y);
  if (!game.hoverStrip) game.hover = hotspotAt(game, p.x, p.y);
}

function update(dt) {
  game.hotspots = game.scene.hotspots(game.state);
  if (game.fading) {
    const f = game.fading;
    f.t += dt;
    if (f.phase === 'out') {
      game.fade = Math.min(1, f.t / FADE_SECONDS);
      if (f.t >= FADE_SECONDS) {
        enterScene(f.sceneId, f.entry);
        f.phase = 'in';
        f.t = 0;
      }
    } else {
      game.fade = Math.max(0, 1 - f.t / FADE_SECONDS);
      if (f.t >= FADE_SECONDS) {
        game.fading = null;
        game.fade = 0;
        const firstVisit = !game.state.flags[`seen_${f.sceneId}`];
        game.state.flags[`seen_${f.sceneId}`] = true;
        f.done?.();
        if (firstVisit) setTimeout(() => runScript(game, (g) => onEnter(g, f.sceneId, true)), 0);
      }
    }
  }
  const stepBefore = Math.floor(game.player.walk / Math.PI);
  updatePlayer(game.player, game.scene, dt);
  if (game.player.moving && Math.floor(game.player.walk / Math.PI) !== stepBefore) game.audio.play('step');
  game.state.player = { x: game.player.x, y: game.player.y, face: game.player.face };
  updateDialogue(game.dialogue, dt);
  for (const timer of game.timers) timer.left -= dt;
  const due = game.timers.filter((x) => x.left <= 0);
  game.timers = game.timers.filter((x) => x.left > 0);
  due.forEach((x) => x.resolve());
  for (const toast of game.toasts) toast.age += dt;
  game.toasts = game.toasts.filter((x) => x.age < 4.2).slice(-4);
  if (game.clickMark) {
    game.clickMark.age += dt;
    if (game.clickMark.age > 0.5) game.clickMark = null;
  }
  game.audio.update(dt);
  updateHover();
}

game.pointer = attachInput(canvas, handlers);
// Exposed for the play-through test in tools/, which reads state between clicks.
window.hollowmere = game;
canvas.style.cursor = 'none';
game.titleBackdrop = backdropFor(SCENES.quay, game.state);

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  game.screen = 'play';
  stageShot(game, shot, { enterScene, update, render: () => render(ctx, game, 3.2) });
} else {
  let last = performance.now();
  let clock = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    update(dt);
    render(ctx, game, clock);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

