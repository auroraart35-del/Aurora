(() => {
  const KEY = 'aurora_sfx_enabled';
  let ctx = null;

  const isEnabled = () => localStorage.getItem(KEY) !== '0';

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

  // 1. Rele eletromecanico (links e navegacao)
  function playRelay() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [1250, 880].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      const start = t + idx * 0.022;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, start + 0.014);
      gain.gain.setValueAtTime(0.035, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.016);
      osc.connect(gain).connect(c.destination);
      osc.start(start);
      osc.stop(start + 0.018);
    });
  }

  // 2. Prensa tipografica / teletipo (botoes e copiar citacao)
  function playPress() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(95, t);
    osc.frequency.exponentialRampToValueAtTime(36, t + 0.055);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.065);
  }

  // 3. Bipe teletexto CRT (envio de formulario / confirmar)
  function playTeletext() {
    const c = getCtx();
    if (!c) return;
    const t = c.currentTime;
    [440, 660].forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      const start = t + idx * 0.055;
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.022, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.045);
      osc.connect(gain).connect(c.destination);
      osc.start(start);
      osc.stop(start + 0.05);
    });
  }

  

})();