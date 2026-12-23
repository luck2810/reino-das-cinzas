// Persistência em LocalStorage, tolerante a bloqueio e dados corrompidos.
RC.salvar = (() => {
  const CHAVE = 'reinoCinzas.v1';
  const padrao = () => ({ config: { particulas: true, brilho: true, volume: 0.7, tremor: true }, jogo: null });
  let dados = padrao();
  try {
    const lido = JSON.parse(localStorage.getItem(CHAVE));
    // descarta campos com formato inválido em vez de quebrar o jogo
    const j = lido?.jogo;
    if (j && typeof j === 'object') {
      for (const k of ['itens', 'hab', 'visitadas']) if (!Array.isArray(j[k])) delete j[k];
      for (const k of ['x', 'y', 'vida', 'descanso']) if (!Number.isFinite(j[k])) delete j[k];
      if (j.vida <= 0) delete j.vida;
    } else if (lido) lido.jogo = null;
    if (lido) dados = { config: { ...dados.config, ...lido.config }, jogo: lido.jogo ?? null };
  } catch (e) { console.warn('Salvamento ilegível; usando padrão.', e); }
  const gravar = () => {
    try { localStorage.setItem(CHAVE, JSON.stringify(dados)); return true; }
    catch (e) { console.warn('Não foi possível salvar.', e); return false; }
  };
  return {
    get config() { return dados.config; },
    get jogo() { return dados.jogo; },
    definirConfig(k, v) { dados.config[k] = v; return gravar(); },
    salvarJogo(estado) { dados.jogo = estado; return gravar(); }
  };
})();
