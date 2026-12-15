(() => {
  const KEY = 'aurora_sfx_enabled';
  const VOL = 1; // volume geral dos efeitos (0 a 1)
  let ctx = null;
  let noiseBuf = null;

  const isEnabled = () => {
    try { return localStorage.getItem(KEY) !== '0'; } catch { return true; }
  };

  function getCtx() {
    if (!isEnabled()) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  // ---------- peças analógicas ----------
  // Som analógico = ruído filtrado (estalo do mecanismo) + corpo grave curto (madeira/metal oco).
  // Cada toque varia um pouco (tom e volume), como um aparelho de verdade; nunca soa idêntico.
  const jitter = (v, p = 0.08) => v * (1 + (Math.random() * 2 - 1) * p);

  function noise(c) {
    if (!noiseBuf) {
      const len = Math.floor(c.sampleRate * 0.25);
      noiseBuf = c.createBuffer(1, len, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return noiseBuf;
  }

  // estalo: rajada curta de ruído filtrado
  function burst(c, t, { dur, type, freq, q = 1, gain }) {
    const src = c.createBufferSource();
    src.buffer = noise(c);
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.value = jitter(freq);
    f.Q.value = q;
    const g = c.createGain();
    const peak = jitter(gain, 0.12) * VOL;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.0008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(c.destination);
    src.start(t, Math.random() * 0.1);
    src.stop(t + dur + 0.01);
  }

  // corpo: pancada grave que cai de tom
  function thump(c, t, { from, to, dur, gain }) {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(jitter(from), t);
    osc.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(jitter(gain, 0.12) * VOL, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.01);
  }

  // 1. Interruptor / relé mecânico (links e navegação): "clic" ao descer + "tic" ao soltar
  function playRelay() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    burst(c, t, { dur: 0.012, type: 'bandpass', freq: 3200, q: 1.2, gain: 0.1 });
    thump(c, t, { from: 180, to: 90, dur: 0.03, gain: 0.05 });
    burst(c, t + 0.05, { dur: 0.008, type: 'bandpass', freq: 4200, q: 1.5, gain: 0.05 });
  }

  // 2. Tecla de máquina de escrever (botões e copiar citação)
  function playPress() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    burst(c, t, { dur: 0.03, type: 'lowpass', freq: 1800, q: 0.7, gain: 0.14 });
    thump(c, t, { from: 120, to: 50, dur: 0.07, gain: 0.12 });
    burst(c, t + 0.004, { dur: 0.015, type: 'bandpass', freq: 5200, q: 6, gain: 0.04 });
    burst(c, t + 0.07, { dur: 0.015, type: 'bandpass', freq: 2500, q: 1, gain: 0.06 });
  }

  // 3. Sineta de máquina de escrever (envio de formulário / confirmar)
  function playBell() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [[2093, 0.03, 0.55], [5776, 0.012, 0.3]].forEach(([freq, gain, dur]) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = jitter(freq, 0.01);
      g.gain.setValueAtTime(gain * VOL, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(c.destination);
      osc.start(t);
      osc.stop(t + dur + 0.01);
    });
    burst(c, t, { dur: 0.01, type: 'bandpass', freq: 4000, q: 2, gain: 0.04 });
  }

  // ---------- ligação aos cliques ----------
  // (o botão flutuante foi removido; desligar à mão: localStorage.aurora_sfx_enabled = '0')
  if (!window._auroraSfxBound) {
    window._auroraSfxBound = true;
    document.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      if (target.closest('button, .btn, .leitor-citar-btn')) {
        playPress();
      } else if (target.closest('a')) {
        playRelay();
      }
    }, true);

    document.addEventListener('submit', () => {
      playBell();
    }, true);
  }
})();
