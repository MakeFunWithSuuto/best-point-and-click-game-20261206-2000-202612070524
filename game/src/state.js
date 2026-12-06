// The whole of a playthrough as plain data: where Pell is, what she carries, which story threads
// are tied off, and what each townsperson remembers of her. It saves to and loads from JSON.
import { SAVE_KEY } from './config.js';

/** The twelve story threads, in the order the journal lists them, with a hint for each. */
export const THREADS = [
  { id: 'stove', title: 'Thaw the postmark stamp', hint: 'Wendle\'s stamp is frozen to the desk. The stove is out, and his fingers are too stiff for a match.' },
  { id: 'telescope', title: 'Look across to the Rock', hint: 'The quay telescope takes a penny. What does the dark lamp room lack?' },
  { id: 'gossip', title: 'Trade Auntie Brine some news', hint: 'Brine pays in pies, but only for news. Something you learned about Osk would do.' },
  { id: 'cat', title: 'Get the oilcan back from Smudge', hint: 'The cat stole Tock\'s oilcan. Cats trade, too.' },
  { id: 'clock', title: 'Start the town clock', hint: 'Tock\'s gears are seized. Oil.' },
  { id: 'chime', title: 'Free the ferry bell from the clock', hint: 'Tock only took the bell to wake him at high tide. Something else could tell him the tide.' },
  { id: 'bell', title: 'Return the bell to Osk', hint: 'No bell, no crossing.' },
  { id: 'keeper', title: 'Learn who kept the Light', hint: 'The photograph in the post office: who wears a hat that wide?' },
  { id: 'crossing', title: 'Persuade Osk to row to the Rock', hint: 'Show Osk who the letter is for.' },
  { id: 'wick', title: 'Make a wick for the great lamp', hint: 'Brine says wicks were braided like kite string, and soaked.' },
  { id: 'lens', title: 'Clear the salt from the lens', hint: 'Every keeper of glass carries a cloth. Tock does.' },
  { id: 'light', title: 'Light Hollowmere Light', hint: 'A wick, a clean lens, and the last of my matches.' },
];

export function createState() {
  return {
    scene: 'postOffice',
    player: { x: 640, y: 520, face: 1 },
    inventory: ['matchbox', 'penny'],
    flags: {},
    solved: [],
    /** npc id -> list of { fact, text } in the order they were learned. */
    memory: { wendle: [], osk: [], brine: [], tock: [], smudge: [] },
    visited: ['postOffice'],
    ended: false,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
}

export function isSolved(state, id) {
  return state.solved.includes(id);
}

/** Tie off a story thread; true the first time only. */
export function solve(state, id) {
  if (state.solved.includes(id)) return false;
  state.solved.push(id);
  return true;
}

/** Whether `npc` remembers `fact` about Pell. */
export function remembers(state, npc, fact) {
  return state.memory[npc].some((m) => m.fact === fact);
}

/** `npc` remembers `fact`, told in the journal as `text`; true the first time only. */
export function remember(state, npc, fact, text) {
  if (remembers(state, npc, fact)) return false;
  state.memory[npc].push({ fact, text });
  return true;
}

export function saveState(state) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be off; the game then lasts this visit only.
  }
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return { ...createState(), ...data };
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Nothing saved to clear.
  }
}
