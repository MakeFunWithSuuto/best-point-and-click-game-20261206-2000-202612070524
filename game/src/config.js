// Tunable numbers for the whole game, kept in one place so pacing can be adjusted without
// touching the logic that uses them.

/** The logical canvas: every scene is painted at this size and the page scales it to fit. */
export const VIEW = { width: 1280, height: 720 };

/** The painted scene sits above the inventory strip. */
export const STAGE = { width: 1280, height: 592 };

/** The inventory strip along the bottom edge. */
export const STRIP = { y: 592, height: 128, slot: 76, gap: 8, x: 246 };

/** Walking speed in logical pixels per second at full scale; a double click runs. */
export const WALK_SPEED = 260;
export const RUN_FACTOR = 2.1;

/** Seconds a spoken line stays up per character, with a floor, before it moves on by itself. */
export const LINE_SECONDS_PER_CHAR = 0.045;
export const LINE_MIN_SECONDS = 1.6;

/** Characters revealed per second when a line types itself out. */
export const TYPE_SPEED = 90;

/** Fade between scenes, seconds each way: short, so no one waits on a door. */
export const FADE_SECONDS = 0.22;

export const SAVE_KEY = 'hollowmere-light-save-v1';

export const FONT_SERIF = '"Palatino Linotype", "Book Antiqua", Palatino, Georgia, "DejaVu Serif", serif';
export const FONT_SANS = '"Gill Sans", "Trebuchet MS", "Ubuntu", "DejaVu Sans", sans-serif';

/** The shared palette: dusk over a flooded town, lit by amber lamps. */
export const INK = {
  night: '#141a2e',
  dusk: '#263257',
  slate: '#4a5a78',
  tide: '#2f6670',
  moss: '#5d7449',
  rust: '#a4462f',
  amber: '#f2a541',
  lamp: '#ffd98f',
  paper: '#efe2c4',
  oilskin: '#e3b23c',
  plum: '#5b3a5e',
};
