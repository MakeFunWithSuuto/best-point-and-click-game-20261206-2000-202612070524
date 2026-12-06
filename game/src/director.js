// The verbs a story script is written in: say, choose, walk, give, take, remember, solve, go.
// Each returns at once or as a promise the script awaits, so a puzzle reads top to bottom.
import { offer, speak } from './dialogue.js';
import { ITEMS } from './items.js';
import { SPEAKERS } from './speakers.js';
import { THREADS, addItem, remember, removeItem, saveState, solve } from './state.js';
import { reachOut, walkTo } from './player.js';

export function createDirector(game) {
  const toast = (text, kind) => game.toasts.push({ text, kind, age: 0 });

  const g = {
    get state() {
      return game.state;
    },
    get scene() {
      return game.scene;
    },
    say(who, text, options) {
      game.audio.blip(who);
      return speak(game.dialogue, who, text, options);
    },
    choose(choices) {
      return offer(game.dialogue, choices);
    },
    walkTo(x, y) {
      return new Promise((resolve) => walkTo(game.player, game.scene, x, y, false, resolve));
    },
    face(direction) {
      game.player.face = direction;
    },
    reach() {
      reachOut(game.player);
      return g.wait(0.3);
    },
    give(id) {
      addItem(game.state, id);
      game.audio.play('pickup');
      toast(`${ITEMS[id].name} added to the satchel`, 'item');
      saveState(game.state);
    },
    take(id) {
      removeItem(game.state, id);
      if (game.held === id) game.held = null;
    },
    remember(npc, fact, text) {
      if (remember(game.state, npc, fact, text)) toast(`${SPEAKERS[npc].name} will remember that.`, 'memory');
    },
    solve(id) {
      if (!solve(game.state, id)) return;
      const thread = THREADS.find((x) => x.id === id);
      game.audio.play('solve');
      toast(`Thread tied off: ${thread.title}`, 'solve');
      saveState(game.state);
    },
    flag(name, value = true) {
      game.state.flags[name] = value;
      game.repaint = true;
    },
    has(id) {
      return game.state.inventory.includes(id);
    },
    wait(seconds) {
      return new Promise((resolve) => game.timers.push({ left: seconds, resolve }));
    },
    go(sceneId, entry) {
      return new Promise((resolve) => game.changeScene(sceneId, entry, resolve));
    },
    sfx(name) {
      game.audio.play(name);
    },
    shake(amount) {
      game.shake = amount;
    },
    endGame() {
      game.state.ended = true;
      game.screen = 'ending';
      saveState(game.state);
    },
  };
  return g;
}
