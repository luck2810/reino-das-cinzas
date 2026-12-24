// Observa o estado do jogo e dispara sons, faíscas e tremor, sem alterar as regras.
RC.fx = (() => {
  const faiscas = []; let antes = null, tremor = 0, passo = 0;
  function explodir(x, y, n) {
    for (let k = 0; k < n && faiscas.length < 120; k++) {
      const g = Math.random() * 6.28, v = 80 + Math.random() * 220;
      faiscas.push({ x, y, vx: Math.cos(g) * v, vy: Math.sin(g) * v, t: 0.25 + Math.random() * 0.25 });
    }
  }
  function foto() {
    const a = RC.jogador.a, e = RC.regiao.estado, chefes = [RC.chefe, RC.minas, RC.cidade, RC.coracao].map(m => m.c);
    return { golpe: a.nGolpe, vida: a.vida, andando: a.noChao && a.movendo > 0, esquiva: a.esquiva > 0, subiu: a.vy < -450, pousou: a.impacto > 0, tiros: RC.habilidades.tiros.length,
      itens: e.itens.length + e.hab.length, inimigos: RC.inimigos.lista.map(i => [i, i.vida]), chefes: chefes.map(c => c.vida), luta: chefes.findIndex(c => c.ativo) };
  }
  function atualizar(dt) {
    const s = RC.som, a = RC.jogador.a, agora = foto();
    s.musica(dt, a.x, agora.luta >= 0 || RC.floresta.emLuta());
    if (antes) {
      if (agora.golpe > antes.golpe) s.efeito('espada');
      if (agora.andando) { passo -= dt; if (passo <= 0) { s.efeito('passo'); passo = 0.24; } } else passo = 0;
      if (agora.esquiva && !antes.esquiva) s.efeito('esquiva');
      if (agora.subiu && !antes.subiu) s.efeito('pulo');
      if (agora.pousou && !antes.pousou) explodir(a.x, a.y, 10);
      if (agora.tiros > antes.tiros) s.efeito('lamina');
      if (agora.itens > antes.itens) { s.efeito('item'); explodir(a.x, a.y - 30, 20); }
      if (agora.vida < antes.vida) { s.efeito(agora.vida <= 0 ? 'morte' : 'dano'); explodir(a.x, a.y - 25, 14); tremor = 0.25; }
      if (agora.vida > antes.vida) s.efeito('cura');
      for (const [i, vida] of antes.inimigos) if (i.vida < vida) { s.efeito(i.vida <= 0 ? 'matar' : 'acerto'); explodir(i.x, i.y - 16, i.vida <= 0 ? 14 : 8); tremor = Math.max(tremor, 0.08); }
      agora.chefes.forEach((v, n) => { if (v < antes.chefes[n]) { s.efeito(v <= 0 ? ['chefeGuardiao', 'chefeColosso', 'chefeRainha', 'chefeCoracao'][n] : 'chefeDano'); explodir(a.x + a.dir * 50, a.y - 30, v <= 0 ? 24 : 10); tremor = Math.max(tremor, v <= 0 ? 0.25 : 0.1); } });
    }
    antes = agora; tremor = Math.max(0, tremor - dt);
    for (const f of faiscas) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 500 * dt; }
    for (let n = faiscas.length - 1; n >= 0; n--) if (faiscas[n].t <= 0) faiscas.splice(n, 1);
  }
  const deslocar = () => RC.salvar.config.tremor && tremor ? (Math.random() - 0.5) * tremor * 40 : 0;
  function desenhar(g) {
    if (!RC.salvar.config.particulas) return;
    for (const f of faiscas) { g.globalAlpha = Math.max(0, Math.min(1, f.t * 4)); g.fillStyle = f.vy < 0 ? '#d8f4ff' : '#8fb7d3'; g.beginPath(); g.arc(f.x, f.y, 1.5 + f.t * 3, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
  return { faiscas, atualizar, desenhar, deslocar, reiniciar() { antes = null; tremor = 0; passo = 0; faiscas.length = 0; } };
})();
