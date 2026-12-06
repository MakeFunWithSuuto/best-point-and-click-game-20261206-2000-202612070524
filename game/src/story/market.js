// Lantern Row, the night market: Auntie Brine trades pies for news she hasn't heard, Smudge the
// cat guards a stolen oilcan, and the kite stall has the string a lamp wick was always made of.
import { remembers } from '../state.js';

async function brineTalk(g) {
  const s = g.state;
  if (!remembers(s, 'brine', 'met')) {
    await g.say('brine', 'Pies for news, dearie! Pennies I\'ve plenty of. It\'s news I\'m short of.');
    g.remember('brine', 'met', 'You stopped at her stall on the last night of the round.');
  } else if (remembers(s, 'brine', 'bell')) {
    await g.say('brine', 'There\'s my little newshound. Tock and his magpie ways, ha!', { memory: 'remembers the news you brought' });
  } else {
    await g.say('brine', 'Back again? Got anything juicy?');
  }
  for (;;) {
    const choices = [];
    if (!remembers(s, 'brine', 'bell')) {
      if (s.flags.knowsBell) choices.push({ text: 'Tock has Osk\'s ferry bell hanging in his clock.', value: 'bell', memory: 'you heard it from Osk' });
      choices.push({ text: 'Osk won\'t row anyone to the Light.', value: 'old', spent: s.flags.toldOld });
    }
    if (s.flags.knowsKeeper && !s.flags.toldKeeper) choices.push({ text: 'Osk was the lighthouse keeper.', value: 'keeper', memory: 'Osk told you himself' });
    if (s.flags.sawLamp && !remembers(s, 'brine', 'wick')) choices.push({ text: 'The great lamp at the Light has no wick.', value: 'wick', memory: 'you saw it through the telescope' });
    choices.push({ text: 'What\'s the cat sitting on?', value: 'cat', spent: s.flags.askedCat });
    choices.push({ text: 'Night, Auntie.', value: 'bye' });
    const pick = await g.choose(choices);
    if (pick === 'bye') return;
    if (pick === 'old') {
      g.flag('toldOld');
      await g.say('brine', 'Old news, pet. Ten years old. I want fresh.');
    } else if (pick === 'bell') {
      await g.say('brine', 'Does he now! The little magpie. Wait till the canal hears that.');
      await g.say('brine', 'That\'s worth a pie. Mind, it\'s hot.');
      g.give('eelPie');
      g.solve('gossip');
      g.remember('brine', 'bell', 'You brought her the news about Tock and the bell.');
    } else if (pick === 'keeper') {
      g.flag('toldKeeper');
      await g.say('brine', 'Everybody knows, pet. Nobody says. That\'s Hollowmere for you.');
    } else if (pick === 'wick') {
      await g.say('brine', 'No wick! My mother braided the Light\'s wicks. Kite string, three-ply, soaked in lamp oil overnight.');
      await g.say('brine', 'Take a ball off the kite stall. Tell them Brine sent you.');
      g.remember('brine', 'wick', 'You told her the Light has no wick, and she told you how they were made.');
    } else if (pick === 'cat') {
      g.flag('askedCat');
      await g.say('brine', 'Smudge? That\'s Tock\'s oilcan. She won\'t give it up for love. For eel, though...');
    }
  }
}

export const marketStory = {
  brine: {
    look: (g) => g.say('pell', 'Auntie Brine. She knows everything that happens in Hollowmere, usually before it does.'),
    act: brineTalk,
    items: {
      penny: (g) => g.say('brine', 'Pennies! Put it away, pet. News, I said.'),
      eelPie: (g) => g.say('brine', 'No refunds, dearie. Find someone hungry.'),
    },
  },
  smudge: {
    look: (g) => g.say('pell', g.state.solved.includes('cat') ? 'Smudge, face-first in an eel pie, purring like an engine.' : 'Smudge the market cat, curled around something shiny. An oilcan?'),
    act: async (g) => {
      if (g.state.solved.includes('cat')) {
        await g.say('smudge', 'Mrrrp.', { memory: 'remembers the pie' });
        return;
      }
      await g.reach();
      g.sfx('meow');
      await g.say('smudge', 'HSSSS.');
      await g.say('pell', 'Fine! Keep it. For now.');
    },
    items: {
      eelPie: async (g) => {
        await g.reach();
        g.take('eelPie');
        g.sfx('meow');
        g.flag('catFed');
        await g.say('smudge', 'Mrrrrow!');
        await g.say('pell', 'She\'s off the oilcan before the pie touches the crate.');
        g.give('oilcan');
        g.solve('cat');
        g.remember('smudge', 'pie', 'You gave her a whole eel pie. She will follow you to the end of the world now, or the end of the pie.');
      },
    },
  },
  kites: {
    look: (g) => g.say('pell', 'Kites for the spring winds, and balls of waxed string hung up like onions.'),
    act: async (g) => {
      if (g.has('kiteString') || g.has('wick') || g.state.flags.wickIn) {
        await g.say('pell', 'One ball of string is all I need.');
        return;
      }
      if (!remembers(g.state, 'brine', 'wick')) {
        await g.say('pell', 'I don\'t need a kite in December.');
        return;
      }
      await g.reach();
      g.give('kiteString');
      await g.say('pell', 'Brine sent me. Three-ply, like she said.');
    },
  },
  piePot: {
    look: (g) => g.say('pell', 'Eel pies bubbling in their tins. The smell could strip paint off a boat.'),
  },
  lanterns: {
    look: (g) => g.say('pell', 'Paper lanterns strung canal to canal. Every one\'s a wish for somebody at sea.'),
  },
  canal: {
    look: (g) => g.say('pell', 'The canal runs straight out to the harbour. On clear nights the Light used to shine right down it.'),
  },
};
