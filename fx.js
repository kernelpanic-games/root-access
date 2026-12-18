// ---- sound ----
const fx = (() => {
  let ctx = null;
  let muted = false;
  let humGain = null;

  function ensure() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      startHum();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, endFreq) {
    if (muted) return;
    const c = ensure();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
  }

  function noise(dur, vol, freq) {
    if (muted) return;
    const c = ensure();
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    src.connect(f).connect(g).connect(c.destination);
    src.start();
  }

  function startHum() {
    humGain = ctx.createGain();
    humGain.gain.value = muted ? 0 : 0.02;
    humGain.connect(ctx.destination);

    const bus = ctx.createGain();
    bus.gain.value = 0.8;
    bus.connect(humGain);

    [110, 165].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      o.detune.value = i ? 5 : -5;
      o.connect(bus);
      o.start();
    });

    // very slow swell so it isn't a flat tone
    const lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    lfo.frequency.value = 0.12;
    lg.gain.value = 0.2;
    lfo.connect(lg).connect(bus.gain);
    lfo.start();
  }

  return {
    unlock: ensure,
    click() {
      const now = performance.now();
      if (now - (this._last || 0) < 45) return;
      this._last = now;
      tone(420 + Math.random() * 60, 0.05, 'sine', 0.07, 200);
    },
    buy() {
      tone(660, 0.1, 'triangle', 0.05);
      setTimeout(() => tone(990, 0.16, 'triangle', 0.045), 70);
    },
    error() { tone(160, 0.12, 'square', 0.03, 110); },
    breach() {
      [523, 659, 784, 1046].forEach((f, i) =>
        setTimeout(() => tone(f, 0.18, 'triangle', 0.045), i * 80));
    },
    anomaly() {
      tone(1200, 0.09, 'sine', 0.04, 1800);
      setTimeout(() => tone(1500, 0.12, 'sine', 0.035, 2200), 110);
    },
    trophy() {
      tone(523, 0.4, 'triangle', 0.04);
      tone(659, 0.4, 'triangle', 0.035);
      tone(784, 0.4, 'triangle', 0.035);
    },
    toggle() {
      muted = !muted;
      if (humGain) humGain.gain.value = muted ? 0 : 0.02;
      return !muted;   // true = sound on
    },
    burst(parent, x, y) {
      const chars = '{}<>/;$#';
      for (let i = 0; i < 4; i++) {
        const s = document.createElement('span');
        s.className = 'bit';
        s.textContent = chars[Math.floor(Math.random() * chars.length)];
        s.style.left = x + 'px';
        s.style.top = y + 'px';
        const a = Math.random() * Math.PI * 2;
        const r = 25 + Math.random() * 30;
        s.style.setProperty('--dx', Math.cos(a) * r + 'px');
        s.style.setProperty('--dy', Math.sin(a) * r + 'px');
        parent.appendChild(s);
        s.addEventListener('animationend', () => s.remove());
      }
    },
    glitch(el) {
      el.classList.remove('glitch');
      void el.getBoundingClientRect();   // restart the animation
      el.classList.add('glitch');
    },
  };
})();

document.addEventListener('pointerdown', () => fx.unlock(), { once: true });

const sndBtn = document.getElementById('snd-btn');
sndBtn.addEventListener('click', () => {
  sndBtn.classList.toggle('off', !fx.toggle());
});

// ---- falling code background ----
(function rain() {
  const cv = document.getElementById('rain');
  const g = cv.getContext('2d');
  const chars = '01{}<>/\\;=$#ABCDEF';
  const size = 16;
  let cols, drops;

  function resize() {
    cv.width = innerWidth;
    cv.height = innerHeight;
    cols = Math.floor(cv.width / size);
    drops = Array.from({ length: cols }, () => Math.random() * -50);
  }
  resize();
  addEventListener('resize', resize);

  let last = 0;
  function draw(t) {
    requestAnimationFrame(draw);
    if (t - last < 50) return;          // ~20 fps is plenty
    last = t;
    g.fillStyle = 'rgba(0, 0, 0, 0.12)';
    g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = '#39ff7a';
    g.font = size + 'px monospace';
    for (let i = 0; i < cols; i++) {
      const ch = chars[Math.floor(Math.random() * chars.length)];
      g.fillText(ch, i * size, drops[i] * size);
      if (drops[i] * size > cv.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
  }
  requestAnimationFrame(draw);
})();