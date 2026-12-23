// Mapa (só áreas visitadas) e inventário (habilidades, relíquias e memórias).
RC.menus = (() => {
  const HAB = { investida: ['Investida Espectral', 'Shift atravessa véus.'], salto: ['Salto Etéreo', 'Um segundo pulo no ar.'],
    lamina: ['Lâmina Astral', 'K dispara um projétil.'], escudo: ['Escudo do Guardião', 'Segure S para se proteger.'] };
  const MEMORIAS = { nave: 'Havia canções aqui antes das cinzas.', galeria: 'Quatro guardiões juraram vigiar o Coração.',
    segredo: 'Um deles escondeu a própria dúvida atrás da pedra.', vigilia: 'Os vigias não fugiram. Esperaram por ordens que não vieram.',
    alem: 'Aren carregava uma lâmina antes de esquecer o próprio nome.', eco: 'A floresta repete o que ouviu na noite da queda.', oco: 'Alguém chamou Aren de guardião, não de criança.',
    ninho: 'O quinto guardião usava uma máscara rachada.', veio: 'Os mineiros cavaram em direção ao Coração.', forja: 'A lâmina de Aren foi forjada aqui.',
    fundo: 'O Colosso selou a descida para a cidade.', sino: 'O sino tocou uma vez, e a água respondeu.', cripta: 'A Rainha conhecia o nome de quem feriu o Coração.',
    trono: 'Aren fez o primeiro corte, tentando salvar o reino.', veia: 'O Coração pedia ajuda muito antes da queda.', selo: 'Os guardiões juraram perdoar quem errasse tentando salvar.',
    origem: 'A doença nasceu do medo que o reino guardou em silêncio.', chuva: 'A primeira rachadura veio de uma mão amiga.' };
  function mapa(voltar) {
    const e = RC.regiao.estado, areas = RC.regiao.AREAS, fim = RC.mundo.largura;
    let svg = '';
    areas.forEach(([ini, nome], n) => {
      if (!e.visitadas.includes(n)) return;
      const x = ini / 10 + 2, w = ((areas[n + 1]?.[0] ?? fim) - ini) / 10 - 4;
      svg += `<path d="M${x} 32q${w / 2} -9 ${w} 0q5 18 0 34q-${w / 2} 8 -${w} 0q-5 -16 0 -34z" fill="#142238" stroke="#8aa6c8" stroke-width="1.5"/><text x="${x + w / 2}" y="54" fill="#e8edf4" font-size="30" text-anchor="middle">${n + 1}</text>`;
    });
    for (const b of RC.regiao.BANCOS) if (b === e.descanso) svg += `<path d="M${b / 10 - 8} 75h16m-13 0v6m10 -6v6" stroke="#e8edf4" stroke-width="2"/>`;
    svg += `<circle cx="${RC.jogador.a.x / 10}" cy="20" r="6" fill="#8fd3ff"/>`;
    const caixa = RC.ui.el('div', '', 'mapa');
    caixa.innerHTML = `<svg viewBox="0 0 ${fim / 10} 90" role="img" aria-label="Mapa do santuário">${svg}</svg>`;
    RC.ui.mostrar(RC.ui.el('h2', 'Reino das Cinzas'), caixa,
      ...areas.map(([, nome], n) => RC.ui.el('p', `${n + 1}. ${e.visitadas.includes(n) ? nome : 'Área desconhecida'}`)),
      RC.ui.el('p', 'O ponto azul é Aren. O traço claro marca o banco onde você descansou.'), RC.ui.botao('Voltar', voltar));
  }
  function inventario(voltar) {
    const e = RC.regiao.estado, p = t => RC.ui.el('p', t), titulo = t => RC.ui.el('h2', t);
    RC.ui.mostrar(titulo('Habilidades'), ...(e.hab.length ? e.hab.filter(h => HAB[h]).map(h => p(`${HAB[h][0]}: ${HAB[h][1]}`)) : [p('Nenhuma ainda.')]),
      titulo('Relíquias'), p(e.guardiao ? 'Coração de Raiz: vida máxima +1.' : 'Nenhuma ainda.'), ...(e.colosso ? [p('Núcleo de Ferro: a espada causa o dobro de dano.')] : []), ...(e.rainha ? [p('Lágrima da Rainha: curar gasta menos energia.')] : []), ...(e.fim ? [p('O Coração foi curado.')] : []),
      titulo(`Memórias (${e.itens.length}/${RC.regiao.ITENS.length})`), ...e.itens.filter(i => MEMORIAS[i]).map(i => p(MEMORIAS[i])), RC.ui.botao('Voltar', voltar));
  }
  return { mapa, inventario };
})();
