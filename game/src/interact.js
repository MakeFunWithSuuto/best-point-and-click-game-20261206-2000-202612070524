// What a click does. During a script it moves the dialogue on; on the strip it picks up, combines
// or looks at an object; in the scene it walks Pell to the hotspot and, the moment she arrives,
// runs that hotspot's story handler for the verb (or for the object in hand).
import { STAGE } from './config.js';
import { ITEMS } from './items.js';
import { advance, choiceAt, pickChoice } from './dialogue.js';
import { walkTo } from './player.js';
import { stripAt } from './strip.js';
import { canTravel, insideBook, mapPlaceAt } from './journal.js';
import { STORY, COMBINATIONS, refusal } from './story/index.js';
import { saveState } from './state.js';

/** The hotspot under (x, y) in the current scene, topmost (last listed) first. */
export function hotspotAt(game, x, y) {
  if (y >= STAGE.height) return null;
  for (let i = game.hotspots.length - 1; i >= 0; i -= 1) {
    const spot = game.hotspots[i];
    const [bx, by, bw, bh] = spot.box;
    if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) return spot;
  }
  return null;
}

/** Run a story script with input held for it; the save is written when it ends. */
export async function runScript(game, script) {
  if (game.busy) return;
  game.busy = true;
  try {
    await script(game.director);
  } finally {
    game.busy = false;
    saveState(game.state);
  }
}

function handlerFor(game, spot) {
  return STORY[game.scene.id]?.[spot.id] ?? {};
}

async function useHotspot(game, spot, verb, item) {
  const handler = handlerFor(game, spot);
  const g = game.director;
  g.face(spot.box[0] + spot.box[2] / 2 > game.player.x ? 1 : -1);
  if (item) {
    const fn = handler.items?.[item] ?? handler.anyItem;
    game.held = null;
    if (fn) await fn(g, item);
    else await g.say('pell', refusal(item, spot));
    return;
  }
  if (verb === 'look') {
    if (handler.look) await handler.look(g);
    else await g.say('pell', `It's ${spot.name}.`);
    return;
  }
  if (handler.act) {
    await handler.act(g);
    return;
  }
  if (spot.exit) {
    g.sfx('door');
    await g.go(spot.exit.to, spot.exit.entry);
    return;
  }
  if (handler.look) await handler.look(g);
}

async function combine(game, a, b) {
  const key = [a, b].sort().join('+');
  const fn = COMBINATIONS[key];
  game.held = null;
  if (fn) await runScript(game, fn);
  else await runScript(game, (g) => g.say('pell', `The ${ITEMS[a].name.toLowerCase()} and the ${ITEMS[b].name.toLowerCase()} have nothing to say to each other.`));
}

function overlayClick(game, x, y) {
  if (!insideBook(x, y)) {
    game.overlay = null;
    return;
  }
  if (game.overlay !== 'map') return;
  const place = mapPlaceAt(x, y);
  if (!place || !canTravel(game.state, place) || place === game.state.scene) return;
  game.overlay = null;
  const scene = game.scenes[place];
  runScript(game, (g) => g.go(place, Object.keys(scene.entries).includes(game.state.scene) ? game.state.scene : 'default'));
}

/** A click at (x, y). `right` is a right click (look), `double` the second of a double click. */
export function click(game, x, y, { right = false, double = false } = {}) {
  game.audio.start();
  if (game.busy) {
    if (game.dialogue.choice) pickChoice(game.dialogue, choiceAt(game.dialogue, x, y));
    else advance(game.dialogue);
    return;
  }
  if (game.overlay) {
    overlayClick(game, x, y);
    return;
  }

  const onStrip = stripAt(game.state, x, y);
  if (onStrip) {
    if (onStrip.kind === 'button') {
      game.overlay = onStrip.id;
      return;
    }
    const id = onStrip.id;
    if (right) {
      runScript(game, (g) => g.say('pell', ITEMS[id].look));
      return;
    }
    if (game.held && game.held !== id) combine(game, game.held, id);
    else game.held = game.held === id ? null : id;
    return;
  }
  if (y >= STAGE.height) return;

  const spot = hotspotAt(game, x, y);
  if (right) {
    if (spot) runScript(game, (g) => useHotspot(game, spot, 'look', null));
    else game.held = null;
    return;
  }
  if (!spot) {
    if (game.held) {
      game.held = null;
      return;
    }
    game.clickMark = { x, y, age: 0 };
    walkTo(game.player, game.scene, x, y, double, null);
    return;
  }

  const item = game.held;
  const sceneAtClick = game.scene;
  const arrive = () => {
    if (game.scene !== sceneAtClick) return;
    runScript(game, () => useHotspot(game, spot, spot.verb, item));
  };
  // A double click on a way out skips the walk.
  if (double && spot.exit && !item) {
    arrive();
    return;
  }
  game.clickMark = { x: spot.stand[0], y: spot.stand[1], age: 0 };
  walkTo(game.player, game.scene, spot.stand[0], spot.stand[1], double, () => {
    game.player.face = spot.face ?? game.player.face;
    arrive();
  });
}
