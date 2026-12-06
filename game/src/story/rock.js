// Hollowmere Rock and the lamp room at the top of the Light: the key, the salted lens, the wick,
// the last match, and Osk climbing the stairs after all.
import { remembers } from '../state.js';

async function lightTheLamp(g) {
  const s = g.state;
  if (s.flags.lightLit) {
    await g.say('pell', 'It\'s burning. I\'ll keep my last match.');
    return;
  }
  if (!s.flags.wickIn) {
    await g.say('pell', 'Nothing in the burner to light. The gulls took the old wick.');
    return;
  }
  if (!s.solved.includes('lens')) {
    await g.say('pell', 'A flame behind all that salt would light nothing but the salt.');
    return;
  }
  await g.reach();
  g.sfx('match');
  await g.wait(0.6);
  g.flag('lightLit');
  g.sfx('light');
  g.shake(4);
  g.solve('light');
  await g.wait(1.2);
  g.shake(0);
  await g.say('pell', 'One... two... three... sweep.');
  await g.wait(0.5);
  g.flag('oskClimbed');
  g.sfx('door');
  await g.say('osk', 'I saw it from the boat. Ten winters dark, and my feet were on the stairs before I knew it.', { memory: 'remembers everything you did tonight' });
}

async function lampOsk(g) {
  if (!g.has('stampedLetter')) {
    await g.say('osk', 'Read it to me, Pell. My eyes aren\'t what they were.');
    return;
  }
  await g.say('pell', 'This came for you, Keeper. Postmarked and everything.', { memory: undefined });
  g.take('stampedLetter');
  await g.say('osk', 'Wendle\'s hand on the front. Brine\'s eel grease on the seal. Tock\'s oil on the corner...');
  await g.say('osk', '...and a hundred children\'s names, one under the other.', { memory: 'remembers everything you did tonight' });
  g.remember('osk', 'letter', 'You delivered the last letter of the year to the Keeper of Hollowmere Light.');
  await g.wait(0.6);
  g.endGame();
}

export const rockStory = {
  door: {
    look: (g) => g.say('pell', g.state.flags.doorOpen ? 'The door stands open on the spiral stair.' : 'An iron door, salt-scabbed and locked. The keyhole is as big as my thumb.'),
    act: async (g) => {
      if (g.state.flags.doorOpen) {
        g.sfx('door');
        await g.go('lampRoom', 'rock');
        return;
      }
      await g.say('pell', 'Locked. Osk\'s key should fit.');
    },
    items: {
      key: async (g) => {
        await g.reach();
        g.sfx('door');
        g.take('key');
        g.flag('doorOpen');
        await g.say('pell', 'It turns like it was oiled yesterday. He must have kept it oiled all ten years.');
      },
    },
  },
  boat: {
    look: (g) => g.say('pell', 'Osk\'s ferry, rocking at the landing. He\'s staring at the door, not at me.'),
    act: async (g) => {
      await g.say('osk', 'Back to the quay, then.');
      g.sfx('bell');
      await g.go('quay', 'rock');
    },
  },
  osk: {
    look: (g) => g.say('pell', 'Osk, holding the boat to the landing with one hand and his hat with the other.'),
    act: async (g) => {
      if (g.state.flags.lightLit) {
        await g.say('osk', 'Go on up. I\'m coming.');
        return;
      }
      await g.say('osk', 'I\'ll wait. I\'ve waited ten winters; I can wait an hour.', { memory: remembers(g.state, 'osk', 'bell') ? 'remembers the bell you brought back' : undefined });
    },
  },
  plaque: {
    look: (g) => g.say('pell', '"HOLLOWMERE LIGHT. KEPT SINCE 1781." And scratched beneath, newer: "and kept, and kept."'),
  },
  gulls: {
    look: (g) => g.say('pell', 'The gulls who stole the wick. They don\'t look sorry.'),
  },
};

export const lampRoomStory = {
  lens: {
    look: (g) => g.say('pell', g.state.solved.includes('lens') ? 'The great lens, clean as ice, a hundred prisms ringed round the burner.' : 'The great lens, ringed with prisms and furred white with ten winters of salt.'),
    act: (g) => g.say('pell', g.state.solved.includes('lens') ? 'Clean.' : 'I\'d need a soft cloth. My sleeve would only scratch it.'),
    items: {
      lensCloth: async (g) => {
        await g.reach();
        g.take('lensCloth');
        g.flag('lensClean');
        g.solve('lens');
        await g.say('pell', 'Ring by ring, the salt comes away. Every prism catches the lantern and throws it back ten times over.');
      },
    },
  },
  burner: {
    look: (g) => g.say('pell', g.state.flags.wickIn ? 'A fresh wick, standing up in the burner like a candle in a cake.' : 'The burner. An empty wick holder and a nest of gull feathers.'),
    act: (g) => g.say('pell', g.state.flags.wickIn ? 'Ready. It only wants a flame.' : 'It needs a wick.'),
    items: {
      wick: async (g) => {
        await g.reach();
        g.take('wick');
        g.flag('wickIn');
        await g.say('pell', 'In it goes. It smells exactly like this room did when I was small.');
      },
      kiteString: (g) => g.say('pell', 'Dry string would flare up and be gone in a minute. It has to soak in oil first.'),
      matchbox: lightTheLamp,
    },
  },
  logbook: {
    look: (g) => g.say('pell', 'The keeper\'s log. The last entry: "Oil boat not come. Burning the reserve. 2 bells: dark." After that, nothing but the date, every night, for ten years.'),
  },
  window: {
    look: (g) => g.say('pell', g.state.flags.lightLit ? 'Every window in Hollowmere is open. People are on the roofs.' : 'The whole of Hollowmere, small as a toy, and the post office window still lit.'),
  },
  osk: {
    look: (g) => g.say('pell', 'Osk, in the doorway of his own lamp room, hat in his hands.'),
    act: lampOsk,
    items: { stampedLetter: lampOsk },
  },
};
