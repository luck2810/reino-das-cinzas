// Teclas viram ações; o toque usará as mesmas ações na Etapa 2.
RC.entrada = (() => {
  const mapa = { KeyA: 'esq', ArrowLeft: 'esq', KeyD: 'dir', ArrowRight: 'dir', Space: 'pular',
    KeyJ: 'atacar', KeyK: 'habilidade', KeyQ: 'curar', KeyM: 'mapa', KeyI: 'inventario', KeyS: 'escudo', ArrowDown: 'escudo', ShiftLeft: 'esquivar', ShiftRight: 'esquivar', Escape: 'pausar', KeyE: 'interagir', KeyW: 'interagir', ArrowUp: 'interagir' };
  const ativas = new Set(), novas = new Set();
  const apertar = a => { if (!ativas.has(a)) novas.add(a); ativas.add(a); };
  const soltar = a => ativas.delete(a);
  addEventListener('keydown', e => {
    const a = mapa[e.code];
    // no menu, Espaço deve continuar ativando o botão focado
    if (!a || (e.code === 'Space' && e.target.closest?.('button,input'))) return;
    e.preventDefault(); apertar(a);
  });
  addEventListener('keyup', e => soltar(mapa[e.code]));
  addEventListener('blur', () => { ativas.clear(); if (RC.entrada) RC.entrada.eixo = 0; });
  return { eixo: 0, zerar() { ativas.clear(); novas.clear(); this.eixo = 0; }, apertar, soltar, segurando: a => ativas.has(a), apertou: a => novas.has(a), limpar: () => novas.clear() };
})();
