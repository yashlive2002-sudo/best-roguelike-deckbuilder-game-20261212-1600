// Takes the entry's screenshots: opens each shots.json scene of game/ in headless Edge/Chrome over
// the DevTools protocol at 1280x800 and saves a JPEG, printing any page error it sees.
// usage: node tools/shoot.mjs <browser.exe> <base-url> <out-dir> [only-name]

import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [browser, base, outDir, only] = process.argv.slice(2);
const shots = JSON.parse(readFileSync(new URL('../shots.json', import.meta.url), 'utf8'));
mkdirSync(outDir, { recursive: true });
const port = 9333;
const profile = mkdtempSync(join(tmpdir(), 'alr-shoot-'));
const proc = spawn(browser, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=1280,800', '--hide-scrollbars', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function target() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error('browser did not start');
}

const ws = new WebSocket(await target());
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    console.log('PAGE ERROR:', msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
  } else if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) {
    console.log('CONSOLE', msg.params.type, msg.params.args.map((a) => a.value ?? a.description).join(' '));
  }
});
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const n = ++id;
    pending.set(n, resolve);
    ws.send(JSON.stringify({ id: n, method, params }));
  });

await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
for (const s of shots) {
  if (only && s.name !== only) continue;
  await send('Page.navigate', { url: `${base}/${s.query}` });
  let ready = false;
  for (let i = 0; i < 40 && !ready; i++) {
    await sleep(150);
    const r = await send('Runtime.evaluate', { expression: 'document.body && document.body.dataset.shotReady', returnByValue: true });
    ready = r.result?.result?.value === '1';
  }
  if (!ready) console.log('NOT READY', s.name);
  await sleep(200);
  const isPng = s.name.endsWith('.png');
  const shot = await send('Page.captureScreenshot', { format: isPng ? 'png' : 'jpeg', quality: isPng ? undefined : s.quality ?? 86 });
  const buf = Buffer.from(shot.result.data, 'base64');
  writeFileSync(join(outDir, s.name), buf);
  console.log(s.name, buf.length, 'bytes');
}
ws.close();
proc.kill();
