// Screenshot staging behind ?shot=<name>: each stage is a moment of a real play-through (the same
// state a player reaches at that point), set up with the game's own state, dialogue and cursor
// code, then painted once. tools/shoot.mjs captures them into screenshots/.
import { createState, remember } from './state.js';
import { offer, speak } from './dialogue.js';
import { placePlayer } from './player.js';

const ALL_MET = (s) => {
  remember(s, 'wendle', 'letter', 'You took the last letter of the year off his hands.');
  remember(s, 'wendle', 'stove', 'You lit his stove when his hands were too cold.');
  remember(s, 'osk', 'asked', 'You asked him to row you out to the Light.');
};

const STAGES = {
  cover: {
    scene: 'quay',
    player: [690, 520, 1],
    solved: ['stove', 'telescope', 'keeper', 'gossip', 'cat', 'clock', 'chime'],
    inventory: ['stampedLetter', 'bell', 'oilcan', 'kiteString', 'lensCloth', 'matchbox'],
    flags: { metWendle: true, stoveLit: true, letterStamped: true, tideTaken: true, photoTaken: true, knowsBell: true, knowsKeeper: true, sawLamp: true, clockRunning: true },
    memories: (s) => {
      ALL_MET(s);
      remember(s, 'osk', 'photo', 'You showed him the old photograph, and he told you about the Long Night.');
    },
    line: ['osk', 'You showed me that photograph and didn\'t laugh. So, post-girl: what else have you brought me?', { memory: 'remembers the photograph you showed him' }],
    reveal: true,
  },
  market: {
    scene: 'market',
    player: [600, 520, -1],
    solved: ['stove', 'telescope', 'keeper'],
    inventory: ['stampedLetter', 'photograph', 'tideTable', 'matchbox'],
    flags: { metWendle: true, stoveLit: true, letterStamped: true, tideTaken: true, photoTaken: true, knowsBell: true, knowsKeeper: true, sawLamp: true },
    memories: (s) => {
      ALL_MET(s);
      remember(s, 'brine', 'met', 'You stopped at her stall on the last night of the round.');
    },
    choices: [
      { text: 'Tock has Osk\'s ferry bell hanging in his clock.', value: 'bell', memory: 'you heard it from Osk' },
      { text: 'Osk won\'t row anyone to the Light.', value: 'old' },
      { text: 'Osk was the lighthouse keeper.', value: 'keeper', memory: 'Osk told you himself' },
      { text: 'The great lamp at the Light has no wick.', value: 'wick', memory: 'you saw it through the telescope' },
      { text: 'What\'s the cat sitting on?', value: 'cat' },
      { text: 'Night, Auntie.', value: 'bye' },
    ],
    choiceHover: 0,
    pointer: [700, 388],
  },
  clock: {
    scene: 'clock',
    player: [360, 510, -1],
    solved: ['stove', 'telescope', 'keeper', 'gossip', 'cat', 'wick'],
    inventory: ['stampedLetter', 'photograph', 'tideTable', 'oilcan', 'wick', 'matchbox'],
    flags: { metWendle: true, stoveLit: true, letterStamped: true, tideTaken: true, photoTaken: true, knowsBell: true, knowsKeeper: true, sawLamp: true, catFed: true },
    memories: ALL_MET,
    held: 'oilcan',
    pointer: [318, 300],
  },
  journal: {
    scene: 'rock',
    player: [560, 520, 1],
    solved: ['stove', 'telescope', 'keeper', 'gossip', 'cat', 'clock', 'chime', 'bell', 'crossing', 'wick'],
    inventory: ['stampedLetter', 'photograph', 'wick', 'lensCloth', 'matchbox'],
    flags: { metWendle: true, stoveLit: true, letterStamped: true, ferryReady: true, bellHung: true, knowsKeeper: true, sawLamp: true, catFed: true, clockRunning: true },
    memories: (s) => {
      ALL_MET(s);
      remember(s, 'osk', 'photo', 'You showed him the old photograph, and he told you about the Long Night.');
      remember(s, 'brine', 'met', 'You stopped at her stall on the last night of the round.');
      remember(s, 'brine', 'bell', 'You brought her the news about Tock and the bell.');
      remember(s, 'tock', 'oiled', 'You brought his oilcan back and started the town clock.');
      remember(s, 'osk', 'bell', 'You brought his ferry bell back from Tock\'s clock.');
      remember(s, 'osk', 'crossing', 'You talked him into rowing to the Rock again.');
    },
    overlay: 'journal',
  },
  lamp: {
    scene: 'lampRoom',
    player: [740, 520, 1],
    solved: ['stove', 'telescope', 'keeper', 'gossip', 'cat', 'clock', 'chime', 'bell', 'crossing', 'wick', 'lens', 'light'],
    inventory: ['stampedLetter', 'photograph', 'matchbox'],
    flags: { metWendle: true, stoveLit: true, letterStamped: true, ferryReady: true, bellHung: true, doorOpen: true, wickIn: true, lensClean: true, lightLit: true, oskClimbed: true, knowsKeeper: true, sawLamp: true },
    memories: (s) => {
      ALL_MET(s);
      remember(s, 'osk', 'bell', 'You brought his ferry bell back from Tock\'s clock.');
      remember(s, 'osk', 'crossing', 'You talked him into rowing to the Rock again.');
    },
    line: ['osk', 'I saw it from the boat. Ten winters dark, and my feet were on the stairs before I knew it.', { memory: 'remembers everything you did tonight' }],
    toast: ['Thread tied off: Light Hollowmere Light', 'solve'],
  },
};

export function stageShot(game, name, { enterScene, update, render }) {
  const stage = STAGES[name];
  if (!stage) {
    enterScene(name, 'default');
    update(0.016);
    render();
    window.__shotReady = true;
    return;
  }
  const state = createState();
  state.solved = [...stage.solved];
  state.inventory = [...stage.inventory];
  Object.assign(state.flags, stage.flags);
  state.visited = ['postOffice', 'quay', 'market', 'clock', 'rock', 'lampRoom'];
  stage.memories?.(state);
  game.state = state;
  enterScene(stage.scene, 'default');
  placePlayer(game.player, ...stage.player);
  game.held = stage.held ?? null;
  game.reveal = Boolean(stage.reveal);
  if (stage.line) {
    speak(game.dialogue, ...stage.line);
    game.dialogue.line.shown = game.dialogue.line.text.length;
    game.busy = true;
  }
  if (stage.choices) {
    offer(game.dialogue, stage.choices);
    game.busy = true;
  }
  game.overlay = stage.overlay ?? null;
  if (stage.toast) game.toasts.push({ text: stage.toast[0], kind: stage.toast[1], age: 1 });
  if (stage.pointer) Object.assign(game.pointer, { x: stage.pointer[0], y: stage.pointer[1], inside: true });
  update(0.016);
  if (stage.choices) game.dialogue.choice.hover = stage.choiceHover;
  render();
  window.__shotReady = true;
}
