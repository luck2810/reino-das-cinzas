// Quatro habilidades, energia, cura e os obstáculos que elas vencem.
RC.habilidades = (() => {
  const ALTARES = [['investida', 4100, 470, 'Investida Espectral: Shift atravessa véus'], ['salto', 4420, 470, 'Salto Etéreo: pule de novo no ar'],
    ['lamina', 4756, 240, 'Lâmina Astral: K dispara luz'], ['escudo', 1880, 470, 'Escudo do Guardião: segure S']];
  const tiros = [];
  let t = 0;
  const tem = id => !!RC.regiao.estado.hab?.includes(id);
  function atualizar(dt) {
    const j = RC.jogador, a = j.a, e = RC.regiao.estado, en = RC.entrada;
    let salvar = false; t += dt;
    for (const [id, x, y, texto] of ALTARES) if (!tem(id) && (id !== 'escudo' || e.cristal) && Math.abs(a.x - x) < 26 && Math.abs(a.y - y) < 30) {
      e.hab.push(id); a.energia = 99; salvar = true; RC.regiao.avisar(texto);
    }
    for (const k of ['recargaLamina', 'recargaCura']) a[k] = Math.max(0, (a[k] || 0) - dt);
    if (en.apertou('habilidade') && tem('lamina') && !a.recargaLamina && a.energia >= 33) { a.energia -= 33; a.recargaLamina = j.recargas.lamina; tiros.push({ x: a.x + a.dir * 20, y: a.y - 26, d: a.dir, vida: 0.7, acertos: new Set() }); }
    if (en.apertou('curar') && !a.recargaCura && a.noChao && a.vida < j.max() && a.energia >= j.custoCura()) { a.energia -= j.custoCura(); a.vida++; a.recargaCura = j.recargas.cura; RC.regiao.avisar('Ferida fechada'); }
    for (const p of tiros) {
      p.vida -= dt; p.x += p.d * 620 * dt;
      for (const i of RC.inimigos.lista) if (i.vida > 0 && !p.acertos.has(i) && Math.abs(i.x - p.x) < 28 && Math.abs((['vigia', 'medusa', 'olho'].includes(i.tipo) ? i.y : i.y - 16) - p.y) < 28) { p.acertos.add(i); i.vida -= 2; i.dano = 0.15; RC.inimigos.sangrar(i.x, i.y - 16, i.vida <= 0 ? 12 : 6); if (i.vida <= 0) RC.inimigos.dividir(i); }
      if (!e.cristal && Math.abs(p.x - 1880) < 24) { e.cristal = true; salvar = true; p.vida = 0; RC.regiao.avisar('O cristal se partiu'); }
      if (RC.mundo.solidos.some(s => p.x > s.x && p.x < s.x + s.w && p.y > s.y && p.y < s.y + s.h)) p.vida = 0;
    }
    for (let n = tiros.length - 1; n >= 0; n--) if (tiros[n].vida <= 0) tiros.splice(n, 1);
    if (a.x > 75 && a.x < 115 && a.vida > 0) j.ferir(0); // cortina de estilhaços
    for (const [classe, id] of [['lamina', 'lamina'], ['escudo', 'escudo']]) { const b = document.querySelector('.' + classe); if (b) b.hidden = !tem(id); }
    return salvar;
  }
  function desenhar(g) {
    const a = RC.jogador.a, e = RC.regiao.estado;
    for (const [id, x, y] of ALTARES) if (!tem(id)) {
      const luz = g.createRadialGradient(x, y - 30, 2, x, y - 30, 34); luz.addColorStop(0, '#e8f6ff'); luz.addColorStop(1, '#5aa9e600');
      g.fillStyle = luz; g.beginPath(); g.arc(x, y - 30 + Math.sin(t * 2 + x) * 3, 34, 0, 7); g.fill();
    }
    if (!e.cristal) { g.fillStyle = '#7fb8e899'; g.strokeStyle = '#e8f6ff'; g.beginPath(); g.moveTo(1854, 470); g.lineTo(1860, 425); g.lineTo(1878, 392); g.lineTo(1898, 420); g.lineTo(1908, 470); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = '#bfe6ff'; g.lineWidth = 2;
    for (let n = 0; n < 24; n++) { const y = (t * 420 + n * 67) % 470, x = 80 + (n * 13) % 32; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 18); g.stroke(); }
    g.fillStyle = '#e8f6ff';
    for (const p of tiros) { g.beginPath(); g.moveTo(p.x + p.d * 18, p.y); g.quadraticCurveTo(p.x, p.y - 18, p.x - p.d * 14, p.y - 14); g.quadraticCurveTo(p.x + p.d * 4, p.y, p.x - p.d * 14, p.y + 14); g.quadraticCurveTo(p.x, p.y + 18, p.x + p.d * 18, p.y); g.fill(); }
    if (a.escudo) { g.strokeStyle = '#8fd3ff'; g.lineWidth = 3; g.beginPath(); g.ellipse(a.x, a.y - 30, 30, 40, 0, 0, 7); g.stroke(); }
  }
  function desenharHud(g) {
    const x = RC.render.margem() + 18, y = RC.render.margemY() + 76;
    g.fillStyle = '#28354d'; g.fillRect(x, y, 132, 5); g.fillStyle = '#8fd3ff'; g.fillRect(x, y, 132 * RC.jogador.a.energia / 99, 5);
  }
  function atualizarHud() {
    const a = RC.jogador.a, energia = a.energia;
    const definir = (seletor, restante, total, bloqueada = false) => {
      const b = document.querySelector(seletor); if (!b) return;
      const indicador = b.querySelector('.indicador-recarga');
      const emRecarga = restante > 0.001;
      b.classList.toggle('recarregando', emRecarga);
      b.classList.toggle('bloqueada', bloqueada && !emRecarga);
      b.dataset.cooldown = emRecarga ? restante.toFixed(2) : '';
      b.style.setProperty('--recarga', total ? Math.max(0, Math.min(1, restante / total)) : 0);
      if (indicador) indicador.textContent = emRecarga ? `${restante.toFixed(1)}s` : '';
      b.setAttribute('aria-label', emRecarga ? `Recarga: ${restante.toFixed(1)} segundos` : bloqueada ? 'Indisponível' : 'Disponível');
    };
    definir('.golpe', a.recarga, RC.jogador.recargas.ataque);
    definir('.desvio', Math.max(a.espera, a.recargaInvestida || 0), tem('investida') ? RC.jogador.recargas.investida : RC.jogador.recargas.esquiva);
    definir('.pulo', a.recargaSalto || 0, RC.jogador.recargas.salto, tem('salto') && !a.aereo);
    definir('.lamina', a.recargaLamina || 0, RC.jogador.recargas.lamina, tem('lamina') && energia < 33);
    definir('.escudo', a.recargaEscudo || 0, RC.jogador.recargas.escudo, tem('escudo') && energia < 11);
    definir('.cura', a.recargaCura || 0, RC.jogador.recargas.cura, a.vida >= RC.jogador.max() || energia < RC.jogador.custoCura() || !a.noChao);
  }
  return { tiros, tem, atualizar, atualizarHud, desenhar, desenharHud };
})();
