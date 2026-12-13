// Drives the real page in headless Edge/Chrome with key presses (start, walk, play cards, end turns)
// and saves a frame after each phase, printing any page error. usage: node tools/playtest.mjs <browser> <url> <out-dir>
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [browser, url, outDir] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const port = 9334;
const proc = spawn(browser, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'alr-play-'))}`, '--window-size=1280,800', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 50 && !wsUrl; i++) {
  try { wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch {}
  await sleep(200);
}
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map(); let errors = 0;
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  else if (m.method === 'Runtime.exceptionThrown') { errors++; console.log('PAGE ERROR:', m.params.exceptionDetails.exception?.description); }
});
const send = (method, params = {}) => new Promise((res) => { const n = ++id; pending.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });
const key = async (k) => {
  const code = k.length === 1 ? (/\d/.test(k) ? `Digit${k}` : `Key${k.toUpperCase()}`) : k;
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, text: k.length === 1 ? k : undefined });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code });
  await sleep(120);
};
const snap = async (name) => { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); writeFileSync(join(outDir, name), Buffer.from(s.result.data, 'base64')); };
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url }); await sleep(1500);
await snap('p0-title.jpg');
await key('Enter'); await sleep(400); await snap('p1-map.jpg');
for (let room = 0; room < 6; room++) {
  await key('1'); await sleep(500);
  for (let turn = 0; turn < 12; turn++) {
    for (let c = 0; c < 6; c++) { await key('1'); await key('1'); }
    if (room === 0 && turn === 0) await snap('p2-combat.jpg');
    await key('e'); await sleep(2600);
  }
  await snap(`p3-after-room${room}.jpg`);
  await key('1'); await key('Enter'); await key('Escape'); await key('s'); await sleep(300);
}
const st = await send('Runtime.evaluate', { expression: 'document.getElementById("status").textContent', returnByValue: true });
console.log('status line:', st.result.result.value, '· errors', errors);
ws.close(); proc.kill();
