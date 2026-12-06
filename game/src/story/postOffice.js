// The post office: Wendle, a frozen postmark stamp, a cold stove, the pigeonholes and the old
// photograph of the lighthouse crew. The round starts here.
import { remembers } from '../state.js';

async function wendleTalk(g) {
  const s = g.state;
  if (!s.flags.metWendle) {
    g.flag('metWendle');
    await g.say('wendle', 'Evening, Pell. Last round before the freeze, and one letter left in the whole office.');
    await g.say('wendle', 'Addressed "To the Keeper of Hollowmere Light." Ten winters dark, that light.');
    await g.say('pell', 'Then who\'s it for?');
    await g.say('wendle', 'Rules is rules: no stamp, no delivery. And my stamp is frozen to the blotter, the stove\'s out, and my fingers are too stiff to strike a match.');
    g.give('letter');
    g.remember('wendle', 'letter', 'You took the last letter of the year off his hands.');
    return;
  }
  if (remembers(s, 'wendle', 'stove')) {
    await g.say('wendle', 'Warm as toast in here now. You\'re a good girl, Pell, whatever your mother says.', { memory: 'remembers you lit his stove' });
  } else {
    await g.say('wendle', 'Still cold enough to keep fish in here.');
  }
  for (;;) {
    const choices = [
      { text: 'Who wrote the letter?', value: 'who', spent: s.flags.askedWho },
      { text: 'Who used to keep the Light?', value: 'keeper', spent: s.flags.askedKeeper },
    ];
    if (remembers(s, 'osk', 'asked')) choices.push({ text: 'Osk won\'t row me out to the Rock.', value: 'osk', memory: 'Osk refused you' });
    choices.push({ text: 'I\'d better get on.', value: 'bye' });
    const pick = await g.choose(choices);
    if (pick === 'bye') {
      await g.say('wendle', 'The Post always delivers. Mind the ice on the quay.');
      return;
    }
    if (pick === 'who') {
      g.flag('askedWho');
      await g.say('wendle', 'Can\'t say. It was in the box this morning. Smells of eel pie, tea and clock oil, which narrows it down to everyone.');
    } else if (pick === 'keeper') {
      g.flag('askedKeeper');
      await g.say('wendle', 'Don\'t ask me about the Light. Ask that photograph by the stove. I\'ve stared at it ten years and it never answers either.');
    } else if (pick === 'osk') {
      await g.say('wendle', 'Osk hasn\'t rowed past the harbour wall since the Long Night. Some men row away from a thing all their lives.');
    }
  }
}

async function stampLetter(g) {
  const s = g.state;
  if (!s.flags.stoveLit) {
    await g.say('pell', 'Frozen solid to the blotter. If I yank it, the handle will snap.');
    return;
  }
  if (!g.has('letter')) {
    await g.say('pell', s.flags.letterStamped ? 'One postmark is plenty.' : 'Nothing to stamp. Wendle still has the letter.');
    return;
  }
  await g.reach();
  g.sfx('tick');
  g.take('letter');
  g.flag('letterStamped');
  g.give('stampedLetter');
  g.solve('stove');
  await g.say('wendle', 'Postmarked. Now it\'s the Post\'s business, and the Post always delivers.');
}

export const postOfficeStory = {
  wendle: {
    look: (g) => g.say('pell', 'Postmaster Wendle. Forty years behind that counter and the mustache has done all the talking for the last ten.'),
    act: wendleTalk,
    items: {
      photograph: async (g) => {
        await g.say('wendle', 'Don\'t wave that at me. Show it to the tall one in it, if you want answers.');
      },
      letter: async (g) => {
        await g.say('wendle', 'Not without a postmark. Unfreeze my stamp and we\'ll talk.');
      },
    },
  },
  stove: {
    look: (g) => g.say('pell', g.state.flags.stoveLit ? 'Roaring now. Wendle has pulled his stool so close his boots are steaming.' : 'Stone cold. A full scuttle of coal and no one to strike a match.'),
    act: (g) => g.say('pell', g.state.flags.stoveLit ? 'Lovely and warm.' : 'Coal\'s laid, but I need something to light it with.'),
    items: {
      matchbox: async (g) => {
        if (g.state.flags.stoveLit) {
          await g.say('pell', 'It\'s lit already. Two matches left. I\'ll keep them.');
          return;
        }
        await g.reach();
        g.sfx('match');
        g.flag('stoveLit');
        await g.wait(0.5);
        await g.say('wendle', 'Ahh. Feel that. Bless you, girl. The stamp will come loose now. It\'s yours to use.');
        g.remember('wendle', 'stove', 'You lit his stove when his hands were too cold.');
      },
    },
  },
  stamp: {
    look: (g) => g.say('pell', g.state.flags.stoveLit ? 'The postmark stamp, warm and free.' : 'The postmark stamp, iced to the desk.'),
    act: stampLetter,
    items: { letter: stampLetter },
  },
  pigeonholes: {
    look: (g) => g.say('pell', 'A pigeonhole for every house in Hollowmere. The one marked LIGHT has held nothing for ten years.'),
    act: async (g) => {
      if (g.state.flags.tideTaken) {
        await g.say('pell', 'The LIGHT pigeonhole is still empty. Not for long.');
        return;
      }
      await g.reach();
      g.flag('tideTaken');
      g.give('tideTable');
      await g.say('pell', 'This winter\'s tide table. Wendle keeps spares for the boats.');
    },
  },
  photograph: {
    look: (g) => g.say('pell', 'The lighthouse crew, ten winters ago. Three men, and the tallest wears a hat as wide as a cartwheel.'),
    act: async (g) => {
      if (g.state.flags.photoTaken) {
        await g.say('pell', 'Just a pale square on the wall where it hung.');
        return;
      }
      await g.say('wendle', 'Take it if it helps. I\'ve no heart to look at it any more.');
      await g.reach();
      g.flag('photoTaken');
      g.give('photograph');
    },
  },
  window: {
    look: (g) => g.say('pell', 'Snow coming in over the moor. Past the roofs, the Rock sits black against the last of the sun.'),
  },
};
