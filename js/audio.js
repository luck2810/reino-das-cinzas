// Áudio sintetizado (Web Audio): efeitos, ambiente por região e tensão nos chefes.
RC.som = (() => {
  let ctx, mestre, fundo, grave, relogio = 0, nota = 0;
  const api = { tocados: 0, get estado() { return ctx?.state; } };
  // raiz (Hz) e escala de cada região
  const TEMAS = [[0, 110], [5900, 98], [9200, 82], [12900, 92], [16900, 73]], ESCALA = [1, 1.2, 1.5, 1.8, 2, 2.4];
  function ligar() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); mestre = ctx.createGain(); mestre.connect(ctx.destination);
      fundo = ctx.createGain(); fundo.gain.value = 0.05; fundo.connect(mestre);
      grave = ctx.createOscillator(); grave.frequency.value = 55; grave.connect(fundo); grave.start();
      api.volume();
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  api.volume = () => { if (mestre) mestre.gain.value = RC.salvar.config.volume; };
  function tom(de, ate, dur, forma = 'sine', forca = 0.2) {
    if (!ctx || ctx.state !== 'running') return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = forma; o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(forca, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(mestre); o.start(t); o.stop(t + dur + 0.02); api.tocados++;
  }
  api.efeito = nome => ({
    espada: () => tom(900, 180, 0.12, 'triangle'), acerto: () => tom(240, 70, 0.14, 'square', 0.15), dano: () => tom(180, 45, 0.35, 'sawtooth', 0.25),
    pulo: () => tom(260, 520, 0.12, 'sine', 0.12), esquiva: () => tom(600, 120, 0.2, 'sine', 0.14), lamina: () => tom(500, 1400, 0.25, 'triangle'),
    item: () => [660, 880, 1320].forEach((f, n) => setTimeout(() => tom(f, f, 0.35), n * 90)), cura: () => tom(330, 660, 0.5)
  })[nome]?.();
  // chamado a cada passo: notas esparsas sobre um bordão grave
  api.musica = (dt, x, luta) => {
    if (!ctx || ctx.state !== 'running') return;
    const raiz = TEMAS.filter(([ini]) => x >= ini).pop()?.[1] ?? 110;
    grave.frequency.setTargetAtTime(raiz / 2, ctx.currentTime, 1);
    if ((relogio -= dt) > 0) return;
    relogio = luta ? 0.28 : 1.6 + Math.random();
    const f = raiz * ESCALA[luta ? [0, 2, 1, 2][nota++ % 4] : Math.floor(Math.random() * ESCALA.length)] * (luta ? 1 : 2);
    tom(f, f * 0.995, luta ? 0.25 : 2.2, luta ? 'triangle' : 'sine', luta ? 0.09 : 0.05);
  };
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, ligar);
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  return api;
})();
