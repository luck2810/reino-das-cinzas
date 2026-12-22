// Persistência em LocalStorage, tolerante a bloqueio e dados corrompidos.
RC.salvar = (() => {
  const CHAVE = 'reinoCinzas.v1';
  const padrao = () => ({ config: { particulas: true, brilho: true, volume: 0.7 }, jogo: null });
  let dados = padrao();
  try {
    const lido = JSON.parse(localStorage.getItem(CHAVE));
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
