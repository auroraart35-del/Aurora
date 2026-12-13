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

  function mountToggle() {
    if (document.getElementById('aurora-sfx-toggle')) return;
    const btn = document.createElement('button');
    btn.id = 'aurora-sfx-toggle';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Alternar efeitos sonoros retrô');
    Object.assign(btn.style, {
      position: 'fixed',
      left: '0.85rem',
      bottom: '0.85rem',
      zIndex: '9990',
      fontFamily: 'inherit',
      fontSize: '0.68rem',
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      padding: '0.28rem 0.55rem',
      border: '1px solid currentColor',
      background: 'var(--bg, #0d0024)',
      color: 'inherit',
      opacity: '0.72',
      cursor: 'pointer',
    });
    const syncLabel = () => {
      const on = isEnabled();
      btn.textContent = on ? 'SFX · ON' : 'SFX · OFF';
      btn.style.opacity = on ? '0.78' : '0.42';
    };
    syncLabel();
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = !isEnabled();
      localStorage.setItem(KEY, next ? '1' : '0');
      syncLabel();
      if (next) playTeletext();
    });
    document.body.appendChild(btn);
  }

  if (!window._auroraSfxBound) {
    window._auroraSfxBound = true;
    document.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target || target.closest('#aurora-sfx-toggle')) return;
      if (target.closest('button, .btn, .leitor-citar-btn')) {
        playPress();
      } else if (target.closest('a')) {
        playRelay();
      }
    }, true);

    document.addEventListener('submit', () => {
      playTeletext();
    }, true);
  }

  mountToggle();
  document.addEventListener('astro:page-load', mountToggle);

})();