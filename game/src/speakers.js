// Who can speak: each speaker's name, the colour their name is set in, how to draw them, and
// where their face sits on their figure (for the dialogue portrait).
import { drawPell } from './actors/pell.js';
import { drawOsk } from './actors/osk.js';
import { drawWendle } from './actors/wendle.js';
import { drawBrine } from './actors/brine.js';
import { drawTock } from './actors/tock.js';
import { drawSmudge } from './actors/smudge.js';

export const SPEAKERS = {
  pell: { name: 'Pell', color: '#f0c25a', draw: drawPell, face: [6, -146], zoom: 1.6 },
  wendle: { name: 'Postmaster Wendle', color: '#8fd3a4', draw: drawWendle, face: [8, -194], zoom: 1.5 },
  osk: { name: 'Osk the Ferryman', color: '#a9bff0', draw: drawOsk, face: [8, -212], zoom: 1.3 },
  brine: { name: 'Auntie Brine', color: '#f08f78', draw: drawBrine, face: [6, -154], zoom: 1.4 },
  tock: { name: 'Mister Tock', color: '#d7c8f2', draw: drawTock, face: [10, -120], zoom: 1.5 },
  smudge: { name: 'Smudge', color: '#e8d24a', draw: drawSmudge, face: [16, -24], zoom: 2.2 },
};
