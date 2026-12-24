// Cenas: menu inicial e santuário (prévia do sistema de renderização).
(() => {
  const { ui, cenario, salvar, entrada } = RC;
  let tempo = 0, camera = 0;
  const fundo = dt => { tempo += dt; cenario.atualizar(dt); };
  const pintar = g => cenario.desenhar(g, camera, tempo);

  function principal() {
    ui.mostrar(ui.el('h1', 'Reino das Cinzas'),
      ui.botao('Novo jogo', () => {
        if (salvar.jogo) return ui.mostrar(ui.el('h2', 'Apagar o progresso salvo?'),
          ui.botao('Apagar e começar', comecar), ui.botao('Voltar', principal));
        comecar();
      }),
      ui.botao('Continuar', () => RC.ir('santuario'), !salvar.jogo),
      ui.botao('Configurações', () => ui.configuracoes(principal)),
      ui.botao('Controles', () => ui.mostrar(ui.el('h2', 'Controles'),
        ui.el('p', 'A/D ou setas movem. Espaço pula. Baixo + Espaço desce andaimes. J ataca. K usa habilidade. Shift esquiva. Esc pausa.'),
        ui.el('p', 'Nesta etapa estão ativos mover, pular, atacar, esquivar e pausar.'), ui.botao('Voltar', principal))));
  }
  function comecar() {
    const ok = salvar.salvarJogo({ regiao: 'santuario', x: 120, y: 470, vida: 5 });
    RC.ir('santuario');
    if (!ok) ui.raiz().append(ui.el('p', 'O navegador bloqueou o salvamento. O progresso não será mantido.', 'dica'));
  }
  RC.registrar('menu', { entrar() { camera = 0; RC.som.titulo(0, true); principal(); }, atualizar(dt) { camera += 8 * dt; fundo(dt); RC.som.titulo(dt); }, desenhar: pintar });

  const { jogador, mundo, inimigos, regiao, habilidades, chefe, menus } = RC;
  let pausado = false;
  const gravar = () => jogador.a.vida > 0 && salvar.salvarJogo({ ...regiao.estado, regiao: 'santuario', x: Math.round(jogador.a.x), y: Math.round(jogador.a.y), vida: jogador.a.vida });
  let caiu = false;
  function reviver() {
    regiao.montar(salvar.jogo); jogador.iniciar(regiao.estado.descanso); gravar(); caiu = false; camera = jogador.a.x - RC.W / 2; seguir(1); retomar();
  }
  function derrota() {
    caiu = true; entrada.zerar();
    ui.mostrar(ui.el('h2', 'Aren caiu'), ui.el('p', 'O santuário o chama de volta.'),
      ui.botao('Despertar novamente', reviver), ui.botao('Sair para o menu', () => RC.ir('menu')));
  }
  function seguir(dt) {
    const m = RC.render.margem();
    // na luta, a câmera se prende à arena para o chefe ficar visível
    const arena = chefe.c.ativo ? 4940 : RC.minas.c.ativo ? 11940 : RC.cidade.c.ativo ? 15940 : RC.coracao.c.ativo ? 19940 : 0;
    const [de, ate] = arena ? [arena - m, arena + m] : [-m, mundo.largura - RC.W + m];
    const alvo = Math.max(de, Math.min(ate, jogador.a.x - RC.W / 2));
    camera += (alvo - camera) * Math.min(1, dt * 8);
  }
  function falar(linhas, nome = 'Ilma', n = 0) {
    pausado = true; entrada.zerar();
    ui.mostrar(ui.el('h2', nome), ui.el('p', linhas[n]),
      ui.botao(n + 1 < linhas.length ? 'Continuar ouvindo' : 'Despedir-se', () => n + 1 < linhas.length ? falar(linhas, nome, n + 1) : retomar()));
  }
  let aberto = null;
  function abrir(qual) {
    if (jogador.a.vida <= 0) return;
    pausado = true; aberto = qual; entrada.zerar(); gravar(); menus[qual](retomar);
  }
  RC.concluir = () => {
    pausado = true; entrada.zerar(); gravar();
    const n = regiao.estado.itens.length, total = regiao.ITENS.length;
    ui.mostrar(ui.el('h2', 'O reino respira'), ui.el('p', 'Aren devolve a própria luz ao Coração. A corrupção recua, e os ecos finalmente descansam.'),
      ui.el('p', n === total ? 'Com todas as memórias, ele desperta outra vez, sabendo quem é.' : 'Ele adormece sem recordar tudo. Ainda há memórias perdidas no reino.'),
      ui.el('p', `Memórias reunidas: ${n} de ${total}.`), ui.botao('Continuar explorando', retomar), ui.botao('Voltar ao menu', () => RC.ir('menu')));
  };
  function hud() {
    const atalhos = ui.el('div', '', 'atalhos');
    atalhos.append(ui.botao('Mapa', () => abrir('mapa')), ui.botao('Inventário', () => abrir('inventario')));
    const agir = ui.botao('', () => entrada.apertar('interagir')); agir.className = 'agir'; agir.hidden = true;
    agir.addEventListener('click', () => setTimeout(() => entrada.soltar('interagir'), 50));
    const b = ui.botao('Pausar', pausar); b.className = 'canto';
    const barraSuperior = ui.el('div', '', 'barra-superior'); barraSuperior.append(b, atalhos);
    const toque = RC.toque();
      ui.raiz().replaceChildren(barraSuperior, ...toque, ...(toque.length ? [agir] : []), ui.el('p', toque.length ? '' : 'A/D move, Espaço pula, Baixo + Espaço desce andaimes, J ataca, Shift esquiva, E interage, Q cura, M mapa, I inventário.', 'dica'));
    habilidades.atualizarHud();
  }
  function pausar() {
    if (jogador.a.vida <= 0) return;
    pausado = true; entrada.zerar(); gravar();
    ui.mostrar(ui.el('h2', 'Jogo pausado'), ui.botao('Retomar', retomar),
      ui.botao('Configurações', () => ui.configuracoes(pausar)), ui.botao('Sair para o menu', () => RC.ir('menu')));
  }
  function retomar() { pausado = false; aberto = null; entrada.zerar(); hud(); }
  let relogio = 0;
  RC.registrar('santuario', {
    entrar() {
      RC.fx.reiniciar(); regiao.montar(salvar.jogo); jogador.iniciar(salvar.jogo?.x, salvar.jogo?.y, salvar.jogo?.vida); caiu = false;
      camera = jogador.a.x - RC.W / 2; seguir(1); retomar();
    },
    sair() { gravar(); entrada.zerar(); },
    atualizar(dt) {
      for (const q of ['mapa', 'inventario']) if (entrada.apertou(q)) return aberto === q ? retomar() : abrir(q);
      if (entrada.apertou('pausar')) pausado ? retomar() : pausar();
      if (pausado) return;
      if (caiu) return;
      RC.fx.atualizar(dt); jogador.atualizar(dt); inimigos.atualizar(dt); if (habilidades.atualizar(dt)) gravar(); habilidades.atualizarHud(); if (chefe.atualizar(dt)) gravar(); if (regiao.atualizar(dt, falar)) gravar(); seguir(dt); fundo(dt);
      if (jogador.a.vida <= 0) {
        // grava já o renascimento, para que recarregar não trave o jogo
        salvar.salvarJogo({ ...regiao.estado, regiao: 'santuario', x: regiao.estado.descanso, y: 470, vida: jogador.max() });
        if (jogador.a.morte > 1.2) derrota();
        return;
      }
      // salvamento automático a cada 5 s, apenas em terreno firme
      if ((relogio += dt) > 5 && jogador.a.noChao) { relogio = 0; gravar(); }
    },
    desenhar(g) {
      pintar(g); g.save(); g.translate(RC.fx.deslocar() - camera, RC.fx.deslocar());
      mundo.desenhar(g); regiao.desenhar(g); inimigos.desenhar(g); jogador.desenhar(g); chefe.desenhar(g); habilidades.desenhar(g); RC.fx.desenhar(g); g.restore();
      const x = RC.render.margem() + 26, y = RC.render.margemY() + 28;
      for (let n = 0; n < jogador.max(); n++) { // indicador de vida: pequenas máscaras
        g.fillStyle = n < jogador.a.vida ? '#e8edf4' : '#28354d';
        g.beginPath(); g.ellipse(x + n * 28, y, 9, 12, 0, 0, 7); g.fill();
        g.fillStyle = '#05080f'; g.fillRect(x + n * 28 - 4, y - 3, 2, 6); g.fillRect(x + n * 28 + 2, y - 3, 2, 6);
      }
      regiao.desenharHud(g); habilidades.desenharHud(g); chefe.desenharHud(g); RC.minas.desenharHud(g); RC.cidade.desenharHud(g); RC.coracao.desenharHud(g);
    }
  });
  addEventListener('pagehide', () => { if (RC.atual === RC.cenas.santuario) gravar(); });
  addEventListener('visibilitychange', () => { if (document.hidden && RC.atual === RC.cenas.santuario && !pausado) pausar(); });
})();
