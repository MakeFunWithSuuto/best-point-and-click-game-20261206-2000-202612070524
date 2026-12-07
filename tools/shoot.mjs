// Captures the screenshots/ set from the game's own staged moments (?shot=<name>, see
// game/src/shots.js) in headless Chrome at 1280x720, as JPEGs under the 256 KiB cap.
// Usage: node tools/shoot.mjs [http://localhost:8093/]  (serve game/ first)
import { statSync } from 'node:fs';
import { openBrowser } from './browser.mjs';

const base = process.argv[2] ?? 'http://localhost:8093/';
const SHOTS = [
  ['1-wick-quay.jpg', 'cover'],
  ['2-lantern-row.jpg', 'market'],
  ['3-clock-loft.jpg', 'clock'],
  ['4-journal.jpg', 'journal'],
];
const CAP = 256 * 1024;

for (const [file, shot] of SHOTS) {
  const b = await openBrowser(`${base}?shot=${shot}`);
  for (let i = 0; i < 50 && !(await b.eval('window.__shotReady === true')); i += 1) await b.sleep(100);
  const path = `screenshots/${file}`;
  for (const quality of [90, 86, 82, 78, 72, 66]) {
    await b.screenshot(path, quality);
    if (statSync(path).size <= CAP) break;
  }
  const size = statSync(path).size;
  if (b.logs.length) console.log(b.logs.join('\n'));
  console.log(`${path}  ${(size / 1024).toFixed(0)} KiB${size > CAP ? '  OVER CAP' : ''}`);
  await b.close();
}
