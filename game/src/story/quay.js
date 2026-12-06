// Wick Quay: Osk and his bell-less ferry, the penny telescope, and the dark Light far out. Osk
// is the heart of the story: he refuses, he remembers, and in the end he rows.
import { remembers } from '../state.js';

async function showPhotograph(g) {
  if (g.state.solved.includes('keeper')) {
    await g.say('osk', 'I know who\'s in it. You needn\'t keep showing me.', { memory: 'remembers the photograph' });
    return;
  }
  await g.say('pell', 'Is this you? The tall one, with the hat.');
  await g.wait(0.6);
  await g.say('osk', '...Ten winters ago. The Long Night gale. The oil boat never came out to the Rock, and the lamp burned dry at two bells.');
  await g.say('osk', 'The Saltwife ran onto the reef in the dark. Her two lads swam ashore. I kept the Light, and the Light went out. So now I keep a ferry.');
  g.solve('keeper');
  g.flag('knowsKeeper');
  g.remember('osk', 'photo', 'You showed him the old photograph, and he told you about the Long Night.');
}

async function showLetter(g, item) {
  const s = g.state;
  if (item === 'letter') {
    await g.say('osk', 'No postmark. Wendle would have your satchel for that.');
    return;
  }
  if (!s.flags.bellHung) {
    await g.say('osk', 'Letter or no letter, no bell, no crossing.');
    return;
  }
  if (!s.solved.includes('keeper')) {
    await g.say('osk', '"To the Keeper." There\'s no keeper. Ask anyone.');
    return;
  }
  if (s.flags.ferryReady) {
    await g.say('osk', 'I said I\'d row you. Get in the boat.');
    return;
  }
  await g.say('pell', 'It\'s addressed to the Keeper, Osk. That\'s you. It always was.');
  await g.wait(0.6);
  await g.say('osk', 'Postmarked and all. Wendle\'s rules.', { memory: 'remembers the bell you brought back' });
  await g.say('osk', 'Fine. I\'ll row you to the Rock. But I\'ll not climb those stairs. Here, the door wants this. I\'ve carried it ten years.');
  g.give('key');
  g.flag('ferryReady');
  g.solve('crossing');
  g.remember('osk', 'crossing', 'You talked him into rowing to the Rock again.');
}

async function oskTalk(g) {
  const s = g.state;
  if (!remembers(s, 'osk', 'asked')) {
    await g.say('osk', 'Ferry\'s not running.');
    await g.say('pell', 'I\'ve a letter for the Light.');
    await g.wait(0.4);
    await g.say('osk', '...Then you\'ve a letter for nobody.');
    g.remember('osk', 'asked', 'You asked him to row you out to the Light.');
  } else if (s.flags.ferryReady) {
    await g.say('osk', 'The tide won\'t wait for us. Step into the boat when you\'re ready.', { memory: 'remembers he promised you' });
  } else if (remembers(s, 'osk', 'photo') && !s.flags.bellHung) {
    await g.say('osk', 'You showed me that photograph and didn\'t laugh. So, post-girl: what else have you brought me?', { memory: 'remembers the photograph you showed him' });
  } else if (s.flags.bellHung) {
    await g.say('osk', 'You brought back my bell. I\'ll not forget that.', { memory: 'remembers the bell you brought back' });
  } else {
    await g.say('osk', 'Still here, post-girl?', { memory: 'remembers you asked about the Light' });
  }
  for (;;) {
    const choices = [];
    if (!s.flags.bellHung) choices.push({ text: 'Why won\'t the ferry run?', value: 'why', spent: s.flags.knowsBell });
    if (g.has('photograph') && !s.solved.includes('keeper')) choices.push({ text: 'Show him the old photograph.', value: 'photo' });
    if ((g.has('stampedLetter') || g.has('letter')) && !s.flags.ferryReady) choices.push({ text: 'Show him the letter.', value: 'letter' });
    if (s.solved.includes('keeper')) choices.push({ text: 'It wasn\'t your fault, the Long Night.', value: 'fault', memory: 'he told you about the gale', spent: s.flags.saidFault });
    choices.push({ text: 'Goodbye, Osk.', value: 'bye' });
    const pick = await g.choose(choices);
    if (pick === 'bye') return;
    if (pick === 'why') {
      g.flag('knowsBell');
      await g.say('osk', 'The bell\'s gone. The Rock must hear a boat coming before it sees one. That\'s the rule I made, and I keep it.');
      await g.say('osk', 'Tock borrowed it for his clock. Tock borrows everything and returns it in pieces.');
    } else if (pick === 'photo') await showPhotograph(g);
    else if (pick === 'letter') await showLetter(g, g.has('stampedLetter') ? 'stampedLetter' : 'letter');
    else if (pick === 'fault') {
      g.flag('saidFault');
      await g.say('osk', 'Folk say so. Folk weren\'t up there with an empty oil drum and a black lamp.');
    }
  }
}

export const quayStory = {
  osk: {
    look: (g) => g.say('pell', 'Osk the Ferryman. Tallest man in Hollowmere, and he stoops like he\'s apologising for it.'),
    act: oskTalk,
    items: {
      bell: async (g) => {
        g.take('bell');
        await g.reach();
        g.sfx('bell');
        g.flag('bellHung');
        g.solve('bell');
        g.remember('osk', 'bell', 'You brought his ferry bell back from Tock\'s clock.');
        await g.say('osk', 'There she is. Hear that? The ferry runs.');
        await g.say('osk', 'Anywhere you like. Anywhere but the Rock.');
      },
      photograph: showPhotograph,
      stampedLetter: (g) => showLetter(g, 'stampedLetter'),
      letter: (g) => showLetter(g, 'letter'),
      eelPie: (g) => g.say('osk', 'I\'ve eaten Brine\'s pies for sixty years. That\'s enough for one life.'),
    },
  },
  telescope: {
    look: (g) => g.say('pell', 'The penny telescope, pointed at the Rock since before I was born.'),
    act: async (g) => {
      if (g.state.solved.includes('telescope')) {
        await g.say('pell', 'My penny\'s spent. The view stays in my head: salt on the lens, no wick in the lamp.');
        return;
      }
      await g.say('pell', 'It wants a penny before it shows you anything.');
    },
    items: {
      penny: async (g) => {
        g.take('penny');
        await g.reach();
        g.sfx('tick');
        await g.say('pell', 'The lamp room, close enough to touch. The great lens is crusted white with salt...');
        await g.say('pell', '...and the burner has no wick at all. Ten winters of gulls have had it for their nests.');
        g.flag('sawLamp');
        g.solve('telescope');
      },
    },
  },
  lighthouse: {
    look: (g) => g.say('pell', g.state.flags.lightLit ? 'Burning. One, two, three, sweep.' : 'Hollowmere Light. When I was small I counted its beam from my bed: one, two, three, sweep. Then it stopped.'),
  },
  ferry: {
    look: (g) => g.say('pell', g.state.flags.bellHung ? 'The ferry, with its bell back on the bow.' : 'Osk\'s ferry. The bell post at the bow stands empty.'),
    act: async (g) => {
      if (!g.state.flags.ferryReady) {
        await g.say('pell', 'I can\'t row it myself, and Osk won\'t.');
        return;
      }
      g.sfx('bell');
      await g.say('osk', 'Hold the gunwale. Off we go.');
      await g.go('rock', 'quay');
    },
  },
};
