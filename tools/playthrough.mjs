// Plays Hollowmere Light from the title to the ending with real clicks and keys in headless
// Chrome, checking each story thread ties off, and fails loudly on any page error.
// Usage: node tools/playthrough.mjs [http://localhost:8093/]  (serve game/ first: node serve.ts)
import { openBrowser } from './browser.mjs';

const url = process.argv[2] ?? 'http://localhost:8093/';
const b = await openBrowser(url);
const G = 'window.hollowmere';

async function settle(limit = 400) {
  for (let i = 0; i < limit; i += 1) {
    const s = await b.eval(`(() => { const g = ${G}; return { busy: g.busy, line: g.dialogue.line?.text ?? null, choices: g.dialogue.choice?.choices.map((c) => c.text) ?? null, moving: Boolean(g.player.target), fading: Boolean(g.fading) }; })()`);
    if (s.choices) return s.choices;
    if (s.line) {
      console.log(`    "${s.line.slice(0, 90)}"`);
      await b.key('Enter');
      await b.key('Enter');
      continue;
    }
    if (!s.busy && !s.moving && !s.fading) return null;
    await b.sleep(50);
  }
  throw new Error('never settled');
}

async function pick(fragment) {
  const choices = await settle();
  if (!choices) throw new Error(`no choices when looking for "${fragment}"`);
  const index = choices.findIndex((c) => c.includes(fragment));
  if (index < 0) throw new Error(`no choice "${fragment}" in ${JSON.stringify(choices)}`);
  console.log(`  > ${choices[index]}`);
  await b.key(`Digit${index + 1}`, String(index + 1));
}

async function leave(fragment) {
  await pick(fragment);
  await settle();
}

async function spot(id) {
  const box = await b.eval(`${G}.hotspots.find((h) => h.id === '${id}')?.box ?? null`);
  if (!box) throw new Error(`no hotspot ${id} in ${await b.eval(`${G}.scene.id`)}`);
  console.log(`click ${id}`);
  await b.click(box[0] + box[2] / 2, box[1] + box[3] / 2);
  await b.sleep(80);
}

async function use(item, id) {
  const index = await b.eval(`${G}.state.inventory.indexOf('${item}')`);
  if (index < 0) throw new Error(`no ${item} in the satchel`);
  await b.click(246 + index * 84 + 38, 592 + 22 + 38);
  console.log(`use ${item} on ${id}`);
  if (id.startsWith('item:')) {
    const other = await b.eval(`${G}.state.inventory.indexOf('${id.slice(5)}')`);
    await b.click(246 + other * 84 + 38, 592 + 22 + 38);
  } else await spot(id);
  await settle();
}

async function expectSolved(id) {
  const solved = await b.eval(`${G}.state.solved`);
  if (!solved.includes(id)) throw new Error(`thread ${id} not tied off; solved: ${solved}`);
  console.log(`  ✓ ${id}  (${solved.length}/12)`);
}

async function go(id, scene) {
  await spot(id);
  await settle();
  const now = await b.eval(`${G}.scene.id`);
  if (now !== scene) throw new Error(`expected ${scene}, in ${now}`);
}

try {
  await b.eval('localStorage.clear()');
  await b.click(640, 436);
  await settle();
  await spot('wendle');
  await settle();
  await use('matchbox', 'stove');
  await spot('stamp');
  await settle();
  await expectSolved('stove');
  await spot('pigeonholes');
  await settle();
  await spot('photograph');
  await settle();
  await go('door', 'quay');
  await use('penny', 'telescope');
  await expectSolved('telescope');
  await spot('osk');
  await pick('Why won');
  await pick('photograph');
  await leave('Goodbye');
  await expectSolved('keeper');
  await go('marketSteps', 'market');
  await spot('brine');
  await pick('ferry bell');
  await pick('no wick');
  await leave('Night');
  await expectSolved('gossip');
  await use('eelPie', 'smudge');
  await expectSolved('cat');
  await spot('kites');
  await settle();
  await use('kiteString', 'item:oilcan');
  await expectSolved('wick');
  await go('steps', 'quay');
  await go('clockArch', 'clock');
  await spot('tock');
  await pick('going up');
  await leave('Bye');
  await use('oilcan', 'gears');
  await expectSolved('clock');
  await use('tideTable', 'tock');
  await expectSolved('chime');
  await go('ladder', 'quay');
  await use('bell', 'osk');
  await expectSolved('bell');
  await spot('osk');
  await pick('letter');
  await leave('Goodbye');
  await expectSolved('crossing');
  await go('ferry', 'rock');
  await use('key', 'door');
  await go('door', 'lampRoom');
  await use('lensCloth', 'lens');
  await expectSolved('lens');
  await use('wick', 'burner');
  await use('matchbox', 'burner');
  await expectSolved('light');
  await spot('osk');
  await settle();
  const screen = await b.eval(`${G}.screen`);
  if (screen !== 'ending') throw new Error(`expected the ending, on ${screen}`);
  await b.screenshot('/tmp/pc-ending.png');
  console.log('PLAYTHROUGH OK: title to ending, 12/12 threads');
} catch (err) {
  console.error('FAILED:', err.message);
  await b.screenshot('/tmp/pc-fail.png');
  process.exitCode = 1;
} finally {
  if (b.logs.length) console.log(b.logs.join('\n'));
  await b.close();
}
