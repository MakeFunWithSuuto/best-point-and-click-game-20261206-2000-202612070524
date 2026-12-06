// The story's handlers by scene and hotspot, the two objects that combine, the hint Pell gives
// when asked, and her answer when an object is used where it does not belong.
import { ITEMS } from '../items.js';
import { THREADS } from '../state.js';
import { postOfficeStory } from './postOffice.js';
import { quayStory } from './quay.js';
import { marketStory } from './market.js';
import { clockStory } from './clock.js';
import { lampRoomStory, rockStory } from './rock.js';

export const STORY = {
  postOffice: postOfficeStory,
  quay: quayStory,
  market: marketStory,
  clock: clockStory,
  rock: rockStory,
  lampRoom: lampRoomStory,
};

/** Combinations in the satchel, keyed by the two item ids sorted and joined with '+'. */
export const COMBINATIONS = {
  'kiteString+oilcan': async (g) => {
    g.take('kiteString');
    g.give('wick');
    g.solve('wick');
    await g.say('pell', 'String soaked in lamp oil, the way Brine\'s mother made them. One wick, three-ply.');
  },
};

/** What each thread needs before its hint makes sense, so H points at what can be done now. */
const READY = {
  stove: () => true,
  keeper: (s) => s.flags.photoTaken || s.flags.askedKeeper,
  telescope: () => true,
  bell: (s) => s.inventory.includes('bell'),
  chime: (s) => s.flags.clockRunning,
  clock: (s) => s.inventory.includes('oilcan'),
  cat: (s) => s.inventory.includes('eelPie'),
  gossip: (s) => s.flags.knowsBell,
  crossing: (s) => s.flags.bellHung && s.solved.includes('keeper'),
  wick: (s) => s.flags.sawLamp,
  lens: (s) => s.flags.sawLamp,
  light: (s) => s.flags.doorOpen,
};

export function nextHint(state) {
  const open = THREADS.filter((t) => !state.solved.includes(t.id));
  if (!open.length) return 'Everything\'s done. Osk is waiting for his letter.';
  const ready = open.find((t) => READY[t.id](state));
  if (ready) return ready.hint;
  if (!state.flags.knowsBell) return 'Osk won\'t say why the ferry is stopped until I ask him.';
  return open[0].hint;
}

const REFUSALS = [
  (item, spot) => `I don't think ${spot.name} needs my ${item}.`,
  (item, spot) => `My ${item} and ${spot.name}? No.`,
  (item) => `That's not what the ${item} is for.`,
];

export function refusal(itemId, spot) {
  const item = ITEMS[itemId].name.toLowerCase();
  if (spot.npc) return `${spot.name.replace(/^the /, '')} doesn't want my ${item}.`;
  const pick = (itemId.length + spot.id.length) % REFUSALS.length;
  return REFUSALS[pick](item, spot);
}
