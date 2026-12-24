// Áudio sintetizado (Web Audio): efeitos, ambiente por região e tensão nos chefes.
RC.som = (() => {
  let ctx, mestre, fundo, grave, relogio = 0, nota = 0, tituloRelogio = 0, tituloNota = 0;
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
  function ruido(dur = 0.12, forca = 0.12, filtro = 900) {
    if (!ctx || ctx.state !== 'running') return;
    const total = Math.max(1, Math.floor(ctx.sampleRate * dur)), buffer = ctx.createBuffer(1, total, ctx.sampleRate), dados = buffer.getChannelData(0);
    for (let n = 0; n < total; n++) dados[n] = (Math.random() * 2 - 1) * (1 - n / total);
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    src.buffer = buffer; f.type = 'bandpass'; f.frequency.value = filtro; f.Q.value = 0.8; g.gain.setValueAtTime(forca, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); src.connect(f).connect(g).connect(mestre); src.start(t); src.stop(t + dur); api.tocados++;
  }
  function acorde(notas, dur = 0.45, forma = 'sine', forca = 0.12) { notas.forEach((f, n) => setTimeout(() => tom(f, f * 1.01, dur, forma, forca), n * 70)); }
  api.efeito = nome => ({
    espada: () => { tom(980, 180, 0.12, 'triangle', 0.16); ruido(0.08, 0.06, 2200); },
    acerto: () => { tom(240, 70, 0.14, 'square', 0.15); ruido(0.06, 0.08, 1100); },
    dano: () => { tom(180, 45, 0.35, 'sawtooth', 0.25); ruido(0.16, 0.1, 320); },
    morte: () => { tom(220, 55, 0.42, 'sawtooth', 0.22); ruido(0.25, 0.13, 180); },
    passo: () => { tom(72, 48, 0.08, 'sine', 0.07); ruido(0.045, 0.035, 180); },
    matar: () => acorde([260, 390, 580], 0.18, 'triangle', 0.12),
    chefeDano: () => { tom(110, 55, 0.3, 'square', 0.18); ruido(0.18, 0.12, 260); },
    chefeGuardiao: () => acorde([110, 165, 220, 330], 0.55, 'sawtooth', 0.14),
    chefeColosso: () => { tom(70, 35, 0.8, 'square', 0.22); ruido(0.55, 0.16, 130); acorde([98, 147], 0.45, 'triangle', 0.1); },
    chefeRainha: () => acorde([196, 247, 330, 494], 0.65, 'sine', 0.13),
    chefeCoracao: () => { acorde([73, 110, 146, 220, 293], 0.8, 'triangle', 0.13); ruido(0.6, 0.12, 500); },
    pulo: () => tom(260, 520, 0.12, 'sine', 0.12), esquiva: () => tom(600, 120, 0.2, 'sine', 0.14), lamina: () => { tom(500, 1400, 0.25, 'triangle'); ruido(0.12, 0.05, 1800); },
    item: () => acorde([660, 880, 1320], 0.35, 'sine', 0.1), cura: () => acorde([330, 440, 660], 0.5, 'sine', 0.1)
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
  const TEMA_TITULO = [220, 261.63, 293.66, 349.23, 329.63, 293.66, 261.63, 196, 220, 261.63, 293.66, 392, 349.23, 293.66, 261.63, 220];
  api.titulo = (dt, reiniciar = false) => {
    if (reiniciar) { tituloRelogio = 0; tituloNota = 0; return; }
    if (!ctx || ctx.state !== 'running') return;
    tituloRelogio -= dt;
    if (tituloRelogio > 0) return;
    const n = tituloNota++ % TEMA_TITULO.length, f = TEMA_TITULO[n], fimFrase = n === 7 || n === 15;
    tituloRelogio = fimFrase ? 0.48 : 0.3;
    tom(f, f * 1.005, fimFrase ? 0.42 : 0.24, 'sine', 0.075);
    if (n % 4 === 0) tom(f / 2, f / 2, 0.48, 'triangle', 0.045);
    if (fimFrase) tom(f * 1.5, f * 1.5, 0.65, 'sine', 0.035);
  };
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, ligar);
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  return api;
})();
