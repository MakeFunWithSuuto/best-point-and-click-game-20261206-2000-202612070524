// A small Chrome DevTools Protocol driver (Node 22, standard library only): launches headless
// Chrome at 1280x720, sends real mouse and key events to the served game, reads its state and
// takes screenshots. Used by playthrough.mjs and shoot.mjs.
import { spawn } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

function findChrome() {
  const base = join(homedir(), '.cache/ms-playwright');
  const dir = readdirSync(base).find((d) => d.startsWith('chromium_headless_shell-'));
  return join(base, dir, 'chrome-headless-shell-linux64', 'chrome-headless-shell');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function openBrowser(url, port = 9333) {
  const proc = spawn(findChrome(), ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--window-size=1280,720', `--remote-debugging-port=${port}`, 'about:blank'], { stdio: 'ignore' });
  let targets = null;
  for (let i = 0; i < 50 && !targets; i += 1) {
    await sleep(100);
    try {
      targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    } catch {
      targets = null;
    }
  }
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0;
  const pending = new Map();
  const logs = [];
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else if (msg.method === 'Runtime.exceptionThrown') logs.push(`EXCEPTION ${msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text}`);
    else if (msg.method === 'Runtime.consoleAPICalled') logs.push(`${msg.params.type}: ${msg.params.args.map((a) => a.value ?? a.description).join(' ')}`);
  });
  const send = (method, params = {}) => new Promise((resolve) => {
    id += 1;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  await sleep(1200);

  const b = {
    logs,
    sleep,
    async eval(expression) {
      const res = await send('Runtime.evaluate', { expression, returnByValue: true });
      if (res.result?.exceptionDetails) throw new Error(res.result.exceptionDetails.exception?.description ?? 'eval failed');
      return res.result?.result?.value;
    },
    async move(x, y) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    },
    async click(x, y, { button = 'left', count = 1 } = {}) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button, clickCount: count, buttons: button === 'left' ? 1 : 2 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button, clickCount: count });
      await sleep(60);
    },
    async key(code, key = code) {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', code, key });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', code, key });
      await sleep(40);
    },
    async keyDown(code, key = code) {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', code, key });
    },
    async screenshot(path, quality = 88) {
      const res = await send('Page.captureScreenshot', { format: path.endsWith('.png') ? 'png' : 'jpeg', quality, clip: { x: 0, y: 0, width: 1280, height: 720, scale: 1 } });
      writeFileSync(path, Buffer.from(res.result.data, 'base64'));
    },
    async close() {
      ws.close();
      proc.kill();
    },
  };
  return b;
}
