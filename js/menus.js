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
    let svg = `<path d="M4 62 C${fim / 40} 18 ${fim / 24} 78 ${fim / 10 - 4} 34" fill="none" stroke="#5a7898" stroke-width="3" stroke-dasharray="7 5"/>`;
    areas.forEach(([ini, nome], n) => {
      const x = ini / 10 + 2, w = ((areas[n + 1]?.[0] ?? fim) - ini) / 10 - 4, visitada = e.visitadas.includes(n), atual = RC.jogador.a.x >= ini && RC.jogador.a.x < (areas[n + 1]?.[0] ?? fim);
      const fill = atual ? '#315777' : visitada ? '#142238' : '#0b1321', stroke = atual ? '#bfe6ff' : visitada ? '#8aa6c8' : '#33445a';
      svg += `<path d="M${x} 32q${w / 2} -9 ${w} 0q5 18 0 34q-${w / 2} 8 -${w} 0q-5 -16 0 -34z" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/><text x="${x + w / 2}" y="54" fill="${visitada || atual ? '#e8edf4' : '#52617a'}" font-size="30" text-anchor="middle">${n + 1}</text>`;
      if (atual) svg += `<circle cx="${x + w / 2}" cy="23" r="4" fill="#8fd3ff"/>`;
    });
    for (const b of RC.regiao.BANCOS) if (b === e.descanso) svg += `<path d="M${b / 10 - 8} 75h16m-13 0v6m10 -6v6" stroke="#e8edf4" stroke-width="2"/>`;
    for (const x of [5680, 12700, 16650, 20640]) svg += `<path d="M${x / 10 - 4} 70l4 -7 4 7z" fill="#b83b4b" stroke="#e8edf4" stroke-width="1"/>`;
    svg += `<circle cx="${RC.jogador.a.x / 10}" cy="20" r="5" fill="#8fd3ff" stroke="#e8edf4" stroke-width="1"/>`;
    const caixa = RC.ui.el('div', '', 'mapa-visual');
    caixa.innerHTML = `<div class="mapa-cabecalho"><strong>Mapa do Santuário</strong><span>Percurso atual</span></div><svg viewBox="0 0 ${fim / 10} 90" role="img" aria-label="Mapa visual do santuário">${svg}</svg><div class="mapa-legenda"><span><i class="ponto-aren"></i>Aren</span><span><i class="ponto-chefe"></i>Chefe</span><span><i class="ponto-banco"></i>Banco</span></div>`;
    const lista = RC.ui.el('div', '', 'mapa-lista');
    lista.append(RC.ui.el('h3', 'Regiões')); areas.forEach(([, nome], n) => lista.append(RC.ui.el('p', `${n + 1}. ${e.visitadas.includes(n) ? nome : 'Área desconhecida'}`)));
    const layout = RC.ui.el('div', '', 'mapa-layout'); layout.append(caixa, lista);
    RC.ui.mostrar(RC.ui.el('h2', 'Reino das Cinzas'), layout,
      RC.ui.el('p', 'A linha mostra o caminho do reino. O ponto azul é Aren, o traço claro marca o banco de descanso e os triângulos vermelhos indicam arenas de chefes.'), RC.ui.botao('Voltar', voltar));
  }
  function inventario(voltar) {
    const e = RC.regiao.estado, p = t => RC.ui.el('p', t), titulo = t => RC.ui.el('h2', t);
    RC.ui.mostrar(titulo('Habilidades'), ...(e.hab.length ? e.hab.filter(h => HAB[h]).map(h => p(`${HAB[h][0]}: ${HAB[h][1]}`)) : [p('Nenhuma ainda.')]),
      titulo('Relíquias'), p(e.guardiao ? 'Coração de Raiz: vida máxima +1.' : 'Nenhuma ainda.'), ...(e.colosso ? [p('Núcleo de Ferro: a espada causa o dobro de dano.')] : []), ...(e.rainha ? [p('Lágrima da Rainha: curar gasta menos energia.')] : []), ...(e.fim ? [p('O Coração foi curado.')] : []),
      titulo(`Memórias (${e.itens.length}/${RC.regiao.ITENS.length})`), ...e.itens.filter(i => MEMORIAS[i]).map(i => p(MEMORIAS[i])), RC.ui.botao('Voltar', voltar));
  }
  return { mapa, inventario };
})();
