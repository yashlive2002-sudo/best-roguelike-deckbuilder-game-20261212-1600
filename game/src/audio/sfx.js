// Sound made in the browser with WebAudio: no audio files. Card flicks, hits, block clinks, a rising
// chime for each resonance link, and a low drone under the road. Starts on the first input.

export function createSfx() {
  let ac = null;
  let master = null;
  const ensure = () => {
    if (ac) return ac;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = 0.35;
    master.connect(ac.destination);
    startDrone();
    return ac;
  };

  function tone(freq, dur, type = 'sine', vol = 0.3, slide = 0) {
    if (!ensure()) return;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, ac.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ac.currentTime + dur);
    g.gain.setValueAtTime(vol, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g).connect(master);
    o.start();
    o.stop(ac.currentTime + dur);
  }

  function noise(dur, vol = 0.3, cutoff = 1800) {
    if (!ensure()) return;
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = cutoff;
    const g = ac.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(master);
    src.start();
  }

  function startDrone() {
    const notes = [55, 82.4];
    for (const n of notes) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'triangle';
      o.frequency.value = n;
      g.gain.value = 0.03;
      o.connect(g).connect(master);
      o.start();
    }
  }

  const PENTA = [392, 440, 523, 587, 659, 784, 880, 1046];
  return {
    unlock: ensure,
    card: () => noise(0.08, 0.15, 3000),
    hit: (big) => {
      noise(big ? 0.25 : 0.14, big ? 0.5 : 0.35, big ? 900 : 1400);
      tone(big ? 90 : 140, 0.2, 'square', 0.12, -60);
    },
    block: () => tone(880, 0.12, 'triangle', 0.12, 200),
    chain: (n) => {
      for (let i = 0; i < Math.min(n, 8); i++) setTimeout(() => tone(PENTA[i], 0.25, 'sine', 0.16), i * 55);
    },
    slain: () => tone(220, 0.5, 'sawtooth', 0.12, -160),
    click: () => tone(660, 0.05, 'square', 0.06),
    win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.18), i * 120)),
    lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'sine', 0.18), i * 180)),
  };
}
