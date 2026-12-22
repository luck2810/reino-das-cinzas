// Santuário Esquecido: descanso, diálogo, itens, segredo, barreira e a Vigília.
RC.regiao = (() => {
  const BANCO = 1450, ILMA = 1680;
  const ITENS = [['nave', 920, 215], ['galeria', 2495, 208], ['segredo', 2660, 445], ['vigilia', 3570, 335], ['alem', 4630, 350], ['chuva', 40, 440]];
  const AREAS = [[0, 'Átrio do Despertar'], [1320, 'Nave das Lamparinas'], [2000, 'Galeria Partida'], [3200, 'Sala da Vigília'], [4050, 'Portão Espectral']];
  const muro = { x: 2764, y: 394, w: 26, h: 76, oculto: true };
  const barreira = { x: 4300, y: -400, w: 30, h: 870, oculto: true, veu: true };
  const portoes = [3230, 3950].map(x => ({ x, y: -400, w: 28, h: 870, oculto: true }));
  const e = {};
  let onda = 0, aviso = '', tempoAviso = 0, area = '', t = 0;
  const avisar = texto => { aviso = texto; tempoAviso = 2.8; };
  const solidos = () => RC.mundo.montar([...(e.muro ? [] : [muro]), barreira, ...(onda ? portoes : [])]);
  const povoar = () => RC.inimigos.iniciar([['rastejante', 850, 470, 610, 1150], ['vigia', 1050, 190],
    ['rastejante', 2300, 470, 2000, 2520], ['vigia', 2330, 170], ['rastejante', 3000, 470, 2840, 3150]]);
  function montar(salvo) {
    Object.assign(e, { itens: [...(salvo?.itens ?? [])], muro: !!salvo?.muro, vigilia: !!salvo?.vigilia, descanso: salvo?.descanso ?? 120, hab: [...(salvo?.hab ?? [])], cristal: !!salvo?.cristal });
    onda = 0; area = ''; tempoAviso = 0; solidos(); povoar();
  }
  const perto = () => {
    const a = RC.jogador.a;
    if (!a.noChao || onda) return null;
    return Math.abs(a.x - BANCO) < 45 ? 'Descansar' : Math.abs(a.x - ILMA) < 55 ? 'Conversar' : null;
  };
  function atualizar(dt, falar) {
    const a = RC.jogador.a, golpe = RC.jogador.areaGolpe(), ini = RC.inimigos;
    t += dt; tempoAviso -= dt;
    const nome = AREAS.filter(([x]) => a.x >= x).pop()[1];
    if (nome !== area) { area = nome; avisar(nome); }
    for (const [id, x, y] of ITENS) if (!e.itens.includes(id) && Math.abs(a.x - x) < 24 && Math.abs(a.y - 23 - y) < 40) {
      e.itens.push(id); avisar(`Fragmento de memória ${e.itens.length} de ${ITENS.length}`);
    }
    if (!e.muro && golpe && golpe.x < muro.x + muro.w && golpe.x + golpe.w > muro.x && golpe.y + golpe.h > muro.y) {
      e.muro = true; solidos(); avisar('A parede rachada cedeu');
    }
    if (a.x > 4240 && a.x < 4300 && !e.hab.includes('investida')) avisar('Um véu espectral. Falta uma habilidade para atravessar.');
    if (!e.vigilia) {
      if (!onda && a.x > 3310 && a.x < 3900) {
        onda = 1; solidos(); ini.iniciar([['rastejante', 3750, 470, 3270, 3930], ['rastejante', 3870, 470, 3270, 3930]]);
        avisar('Os portões se fecham');
      } else if (onda && ini.lista.every(i => i.vida <= 0)) {
        if (onda === 1) { onda = 2; ini.iniciar([['vigia', 3400, 180], ['vigia', 3800, 180], ['rastejante', 3850, 470, 3270, 3930]]); avisar('A Vigília desperta outra vez'); }
        else { onda = 0; e.vigilia = true; solidos(); povoar(); avisar('Vigília vencida'); }
      }
    }
    const acao = perto(), botao = document.querySelector('.agir');
    if (botao) { botao.hidden = !acao; botao.textContent = acao || ''; }
    if (!RC.entrada.apertou('interagir') || !acao) return false;
    if (acao === 'Descansar') {
      a.vida = 5; a.energia = 99; e.descanso = BANCO; povoar(); avisar('Vida restaurada e jogo salvo'); return true;
    }
    falar(e.vigilia
      ? ['Você calou a Vigília. Eles já foram guardiões, como você.', 'O Coração Primordial não adoeceu sozinho. Alguém o feriu.']
      : ['Acordou, pequeno. Eu sou Ilma, e cuido das lamparinas.', 'Seu nome é Aren. O resto a pedra guardou em fragmentos.', 'Descanse no banco. A leste, a Vigília ainda não dorme.']);
    return false;
  }
  function desenhar(g) {
    const a = RC.jogador.a;
    g.lineCap = 'round';
    g.strokeStyle = '#8aa6c8'; g.lineWidth = 4; g.beginPath(); // banco
    g.moveTo(BANCO - 34, 448); g.quadraticCurveTo(BANCO, 454, BANCO + 34, 448);
    g.moveTo(BANCO - 24, 452); g.lineTo(BANCO - 28, 468); g.moveTo(BANCO + 24, 452); g.lineTo(BANCO + 28, 468);
    g.moveTo(BANCO - 32, 448); g.bezierCurveTo(BANCO - 52, 405, BANCO - 20, 410, BANCO - 24, 430); g.stroke();
    g.fillStyle = '#24344f'; g.beginPath(); g.moveTo(ILMA - 22, 470); g.quadraticCurveTo(ILMA - 16, 420, ILMA, 418); // Ilma
    g.quadraticCurveTo(ILMA + 18, 425, ILMA + 20, 470); g.fill();
    g.fillStyle = '#e8edf4'; g.beginPath(); g.ellipse(ILMA - 3, 421, 10, 13, -0.2, 0, 7); g.fill();
    g.strokeStyle = '#05080f'; g.lineWidth = 2; g.beginPath(); g.moveTo(ILMA - 9, 421); g.lineTo(ILMA - 4, 422); g.stroke();
    g.fillStyle = '#8fd3ff'; g.beginPath(); g.ellipse(ILMA - 27, 440 + Math.sin(t * 2) * 3, 6, 9, 0, 0, 7); g.fill();
    for (const [id, x, y] of ITENS) if (!e.itens.includes(id) && (id !== 'segredo' || e.muro)) {
      const h = y + Math.sin(t * 3 + x) * 4;
      g.fillStyle = '#bfe6ff'; g.beginPath(); g.moveTo(x, h - 13); g.quadraticCurveTo(x + 3, h - 2, x + 9, h); g.quadraticCurveTo(x + 2, h + 3, x, h + 13); g.quadraticCurveTo(x - 4, h + 2, x - 9, h); g.quadraticCurveTo(x - 2, h - 3, x, h - 13); g.fill();
    }
    for (const s of [...(e.muro ? [] : [muro]), ...(onda ? portoes : [])]) {
      g.fillStyle = '#111d31'; g.beginPath(); g.moveTo(s.x, 470); g.quadraticCurveTo(s.x - 5, 200, s.x + 3, s.y); g.lineTo(s.x + s.w, s.y); g.quadraticCurveTo(s.x + s.w + 4, 300, s.x + s.w, 470); g.fill();
      g.strokeStyle = '#6f93bd'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(s.x + 5, 400); g.lineTo(s.x + 18, 422); g.lineTo(s.x + 8, 438); g.lineTo(s.x + 20, 466); g.stroke();
    }
    g.strokeStyle = '#8fd3ff'; g.lineWidth = 2; // véu espectral
    for (let k = 0; k < 4; k++) { g.globalAlpha = 0.7 - k * 0.12; g.beginPath(); g.moveTo(4303 + k * 8, 0); for (let y = 0; y <= 470; y += 47) g.quadraticCurveTo(4303 + k * 8 + Math.sin(t * 3 + y + k) * 14, y - 23, 4303 + k * 8, y); g.stroke(); }
    g.globalAlpha = 1;
    const acao = perto();
    if (acao) { g.fillStyle = '#e8edf4'; g.font = '17px Georgia'; g.textAlign = 'center'; g.fillText(matchMedia('(pointer: coarse)').matches ? acao : `E: ${acao.toLowerCase()}`, a.x, a.y - 82); }
  }
  function desenharHud(g) {
    g.fillStyle = '#b7c5d8'; g.font = '16px Georgia'; g.textAlign = 'left';
    g.fillText(`Fragmentos ${e.itens.length}/${ITENS.length}`, RC.render.margem() + 18, RC.render.margemY() + 64);
    if (tempoAviso > 0) {
      g.globalAlpha = Math.min(1, tempoAviso); g.fillStyle = '#e8edf4'; g.textAlign = 'center';
      g.font = `${aviso.length > 34 ? 17 : 24}px Georgia`; g.fillText(aviso, RC.W / 2, RC.render.margemY() + 100); g.globalAlpha = 1;
    }
  }
  return { avisar, estado: e, montar, atualizar, desenhar, desenharHud };
})();
