// Tock's clock loft: seized gears, a borrowed ferry bell hung on the chime hammer, and a little
// man who will give anything back if the clock can tell the tide without it.
import { remembers } from '../state.js';

async function tockTalk(g) {
  const s = g.state;
  if (!remembers(s, 'tock', 'met')) {
    await g.say('tock', 'Shh! Shh. Listen.');
    await g.wait(0.8);
    await g.say('tock', 'Nothing! Not a tick! The gears have seized, and that wretched market cat has run off with my oilcan.');
    g.remember('tock', 'met', 'You found him listening to a silent clock.');
  } else if (s.flags.clockRunning) {
    await g.say('tock', 'Hear her? Tick, tock, tick. You did that, Pell.', { memory: 'remembers you oiled the gears' });
  } else {
    await g.say('tock', 'Still not a tick. Oil, I need oil.');
  }
  for (;;) {
    const choices = [];
    if (!s.solved.includes('chime')) choices.push({ text: 'That\'s Osk\'s ferry bell on your chime hammer.', value: 'bell', spent: s.flags.askedTockBell });
    if (s.flags.sawLamp && !remembers(s, 'tock', 'light')) choices.push({ text: 'I\'m going up to the Light. The lens is white with salt.', value: 'light', memory: 'you saw it through the telescope' });
    choices.push({ text: 'Bye, Mister Tock.', value: 'bye' });
    const pick = await g.choose(choices);
    if (pick === 'bye') return;
    if (pick === 'bell') {
      g.flag('askedTockBell');
      g.flag('knowsBell');
      await g.say('tock', 'Borrowed! My chime bell cracked, and a clock must wake me at high tide or how will I know when to wind the weights?');
      await g.say('tock', 'Give me some other way to tell the tide and Osk can have his bell. But first, the gears. Oil!');
    } else if (pick === 'light') {
      await g.say('tock', 'Up the Light! Oh my. Then you\'ll want this. Every keeper of glass carries one.');
      g.give('lensCloth');
      g.remember('tock', 'light', 'You told him you were going up to the Light; he gave you his spectacle cloth.');
    }
  }
}

export const clockStory = {
  tock: {
    look: (g) => g.say('pell', 'Mister Tock. His spectacles are thicker than the clock glass.'),
    act: tockTalk,
    items: {
      tideTable: async (g) => {
        if (!g.state.flags.clockRunning) {
          await g.say('tock', 'Tides later! First the gears, girl. A stopped clock can\'t strike anything.');
          return;
        }
        g.take('tideTable');
        await g.say('tock', 'A tide table! Pin it by the escapement, set the strike to the high waters...');
        g.sfx('clock');
        await g.say('tock', 'There! The whole clock strikes the tide now. I don\'t need a bell to wake me. Take it back to Osk, with my apologies. Small ones.');
        g.give('bell');
        g.flag('bellFreed');
        g.solve('chime');
        g.remember('tock', 'tide', 'You gave him the tide table so the clock could strike the tide.');
      },
      oilcan: (g) => g.say('tock', 'My oilcan! Don\'t give it to me, oil the gears with it! My hands are shaking.'),
    },
  },
  gears: {
    look: (g) => g.say('pell', g.state.flags.clockRunning ? 'Turning sweetly. Each tooth shining with oil.' : 'Seized solid. Dry as old bread.'),
    act: (g) => g.say('pell', g.state.flags.clockRunning ? 'Better not put my fingers in there now.' : 'They won\'t budge. They want oil.'),
    items: {
      oilcan: async (g) => {
        if (g.state.flags.clockRunning) {
          await g.say('pell', 'They\'re oiled. I\'ll save the rest.');
          return;
        }
        await g.reach();
        g.flag('clockRunning');
        g.sfx('tick');
        await g.wait(0.4);
        g.sfx('tick');
        g.solve('clock');
        g.remember('tock', 'oiled', 'You brought his oilcan back and started the town clock.');
        await g.say('tock', 'It ticks! It TICKS! Hollowmere has time again!');
      },
    },
  },
  bell: {
    look: (g) => g.say('pell', 'Osk\'s ferry bell, tied to Tock\'s chime hammer with a bootlace.'),
    act: (g) => g.say('tock', 'Hands off! That bell is my whole morning. Find me another way to know the tide.'),
  },
  clockFace: {
    look: (g) => g.say('pell', 'The clock face from behind. The whole town, upside down through the glass numerals.'),
  },
  bench: {
    look: (g) => g.say('pell', 'Springs, pins, a cracked chime bell, and a spectacle cloth folded square.'),
    act: (g) => g.say('pell', 'Not my bench to rummage on. Tock would hear me from the moon.'),
  },
};
