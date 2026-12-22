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
        ui.el('p', 'A/D ou setas movem. Espaço pula. J ataca. K usa habilidade. Shift esquiva. Esc pausa.'),
        ui.el('p', 'Nesta etapa estão ativos mover, pular, atacar, esquivar e pausar.'), ui.botao('Voltar', principal))));
  }
  function comecar() {
    const ok = salvar.salvarJogo({ regiao: 'santuario', x: 120, y: 470, vida: 5 });
    RC.ir('santuario');
    if (!ok) ui.raiz().append(ui.el('p', 'O navegador bloqueou o salvamento. O progresso não será mantido.', 'dica'));
  }
  RC.registrar('menu', { entrar() { camera = 0; principal(); }, atualizar(dt) { camera += 8 * dt; fundo(dt); }, desenhar: pintar });

  const { jogador, mundo, inimigos, regiao, habilidades } = RC;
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
    const alvo = Math.max(-m, Math.min(mundo.largura - RC.W + m, jogador.a.x - RC.W / 2));
    camera += (alvo - camera) * Math.min(1, dt * 8);
  }
  function falar(linhas, n = 0) {
    pausado = true; entrada.zerar();
    ui.mostrar(ui.el('h2', 'Ilma'), ui.el('p', linhas[n]),
      ui.botao(n + 1 < linhas.length ? 'Continuar ouvindo' : 'Despedir-se', () => n + 1 < linhas.length ? falar(linhas, n + 1) : retomar()));
  }
  function hud() {
    const agir = ui.botao('', () => entrada.apertar('interagir')); agir.className = 'agir'; agir.hidden = true;
    agir.addEventListener('click', () => setTimeout(() => entrada.soltar('interagir'), 50));
    const b = ui.botao('Pausar', pausar); b.className = 'canto';
    const toque = RC.toque();
    ui.raiz().replaceChildren(b, ...toque, ...(toque.length ? [agir] : []), ui.el('p', toque.length ? '' : 'A/D move, Espaço pula, J ataca, Shift esquiva, E interage, Q cura.', 'dica'));
  }
  function pausar() {
    if (jogador.a.vida <= 0) return;
    pausado = true; entrada.zerar(); gravar();
    ui.mostrar(ui.el('h2', 'Jogo pausado'), ui.botao('Retomar', retomar),
      ui.botao('Configurações', () => ui.configuracoes(pausar)), ui.botao('Sair para o menu', () => RC.ir('menu')));
  }
  function retomar() { pausado = false; entrada.zerar(); hud(); }
  let relogio = 0;
  RC.registrar('santuario', {
    entrar() {
      regiao.montar(salvar.jogo); jogador.iniciar(salvar.jogo?.x, salvar.jogo?.y, salvar.jogo?.vida); caiu = false;
      camera = jogador.a.x - RC.W / 2; seguir(1); retomar();
    },
    sair() { gravar(); entrada.zerar(); },
    atualizar(dt) {
      if (entrada.apertou('pausar')) pausado ? retomar() : pausar();
      if (pausado) return;
      if (caiu) return;
      jogador.atualizar(dt); inimigos.atualizar(dt); if (habilidades.atualizar(dt)) gravar(); if (regiao.atualizar(dt, falar)) gravar(); seguir(dt); fundo(dt);
      if (jogador.a.vida <= 0) {
        // grava já o renascimento, para que recarregar não trave o jogo
        salvar.salvarJogo({ ...regiao.estado, regiao: 'santuario', x: regiao.estado.descanso, y: 470, vida: 5 });
        if (jogador.a.morte > 1.2) derrota();
        return;
      }
      // salvamento automático a cada 5 s, apenas em terreno firme
      if ((relogio += dt) > 5 && jogador.a.noChao) { relogio = 0; gravar(); }
    },
    desenhar(g) {
      pintar(g); g.save(); g.translate(-camera, 0);
      mundo.desenhar(g); regiao.desenhar(g); inimigos.desenhar(g); jogador.desenhar(g); habilidades.desenhar(g); g.restore();
      const x = RC.render.margem() + 26, y = RC.render.margemY() + 28;
      for (let n = 0; n < 5; n++) { // indicador de vida: pequenas máscaras
        g.fillStyle = n < jogador.a.vida ? '#e8edf4' : '#28354d';
        g.beginPath(); g.ellipse(x + n * 28, y, 9, 12, 0, 0, 7); g.fill();
        g.fillStyle = '#05080f'; g.fillRect(x + n * 28 - 4, y - 3, 2, 6); g.fillRect(x + n * 28 + 2, y - 3, 2, 6);
      }
      regiao.desenharHud(g); habilidades.desenharHud(g);
    }
  });
  addEventListener('pagehide', () => { if (RC.atual === RC.cenas.santuario) gravar(); });
  addEventListener('visibilitychange', () => { if (document.hidden && RC.atual === RC.cenas.santuario && !pausado) pausar(); });
})();
