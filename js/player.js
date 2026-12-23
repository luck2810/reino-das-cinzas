// Aren: física, colisão por eixo e animação vetorial.
const RECARGAS = Object.freeze({ ataque: 0.36, esquiva: 0.65, investida: 1, salto: 0.8, lamina: 0.8, escudo: 1, cura: 1.4 });
RC.jogador = (() => {
  const a = { x: 120, y: 470, vx: 0, vy: 0, w: 22, h: 46, dir: 1, noChao: true,
    estado: 'parado', fase: 0, movendo: 0, coiote: 0, buffer: 0, impacto: 0, ignorarPlataforma: 0, t: 0 };
  const toca = s => a.x + a.w / 2 > s.x && a.x - a.w / 2 < s.x + s.w && a.y > s.y && a.y - a.h < s.y + s.h;
  const max = () => RC.regiao.estado.guardiao ? 6 : 5;
  function iniciar(x = 120, y = 470, vida = max()) {
    Object.assign(a, { vida, inv: 0, atordoado: 0, golpe: 0, recarga: 0, esquiva: 0, espera: 0, recargaInvestida: 0, recargaSalto: 0, recargaLamina: 0, recargaEscudo: 0, recargaCura: 0, saltoAr: 0, morte: 0, nGolpe: a.nGolpe || 0, energia: 0, escudo: false, aereo: true });
    Object.assign(a, { x, y, vx: 0, vy: 0, dir: 1, noChao: true, movendo: 0, coiote: 0, buffer: 0, impacto: 0, ignorarPlataforma: 0 });
    if (x < 20 || x > RC.mundo.largura - 20 || RC.mundo.solidos.some(toca)) Object.assign(a, { x: 120, y: 470 });
  }
  function atualizar(dt) {
    const e = RC.entrada;
    for (const k of ['inv', 'atordoado', 'golpe', 'recarga', 'esquiva', 'espera', 'recargaInvestida', 'recargaSalto', 'recargaEscudo', 'saltoAr']) a[k] = Math.max(0, a[k] - dt);
    a.ignorarPlataforma = Math.max(0, a.ignorarPlataforma - dt);
    const livre = a.vida > 0 && !a.atordoado;
    if (livre && e.apertou('atacar') && !a.recarga) { a.golpe = 0.18; a.recarga = RECARGAS.ataque; a.nGolpe++; }
    if (livre && e.apertou('esquivar') && !a.espera && !a.recargaInvestida) { a.esquiva = RC.habilidades.tem('investida') ? 0.26 : 0.18; a.espera = RECARGAS.esquiva; if (RC.habilidades.tem('investida')) a.recargaInvestida = RECARGAS.investida; }
    if (a.vida <= 0) a.morte += dt;
    a.escudo = livre && RC.habilidades.tem('escudo') && !a.recargaEscudo && e.segurando('escudo') && a.energia >= 11;
    let eixo = !livre ? 0 : e.eixo || (e.segurando('dir') - e.segurando('esq'));
    a.movendo = eixo ? a.movendo + dt : 0; a.t += dt;
    if (eixo) a.dir = Math.sign(eixo);
    // começa caminhando e passa a correr
    const alvo = (a.escudo ? 0.4 : 1) * eixo * (a.movendo < 0.3 ? 120 : 260);
    const passo = (a.noChao ? 1800 : 1200) * dt;
    if (!a.atordoado) a.vx += Math.max(-passo, Math.min(passo, alvo - a.vx));
    a.coiote = a.noChao ? 0.1 : a.coiote - dt;
    a.buffer = e.apertou('pular') ? 0.12 : a.buffer - dt;
    if (livre && a.buffer > 0 && a.coiote > 0) { a.vy = -590; a.buffer = a.coiote = 0; }
    if (a.noChao) a.aereo = true;
    else if (livre && a.buffer > 0 && a.coiote <= 0 && a.aereo && !a.recargaSalto && RC.habilidades.tem('salto')) { a.vy = -520; a.aereo = false; a.recargaSalto = RECARGAS.salto; a.saltoAr = 0.22; a.buffer = 0; }
    if (!e.segurando('pular') && a.vy < -200) a.vy = -200; // pulo curto
    // Baixo + pulo desce voluntariamente de um andaime one-way.
    if (a.noChao && e.segurando('baixo') && e.apertou('pular')) {
      const plataforma = RC.mundo.solidos.find(s => s.oneWay && Math.abs(a.y - s.y) < 2 && a.x + a.w / 2 > s.x && a.x - a.w / 2 < s.x + s.w);
      if (plataforma) { a.y += 7; a.vy = 90; a.noChao = false; a.coiote = 0; a.ignorarPlataforma = 0.16; }
    }
    a.vy = Math.min(a.vy + 1500 * dt, 760);

    if (a.esquiva) { a.vx = a.dir * 520; a.vy = 0; }
    if (a.vida <= 0) a.vx *= 0.9;

    a.x += a.vx * dt;
    for (const s of RC.mundo.solidos) if (toca(s) && !(s.veu && a.esquiva && RC.habilidades.tem('investida'))) {
      if (s.oneWay) continue;
      a.x = a.vx > 0 ? s.x - a.w / 2 : s.x + s.w + a.w / 2; a.vx = 0;
    }
    const queda = a.vy;
    const pesAnterior = a.y;
    a.y += a.vy * dt; a.noChao = false;
    for (const s of RC.mundo.solidos) if (toca(s) && !(s.veu && a.esquiva && RC.habilidades.tem('investida'))) {
      if (s.oneWay) {
        // Andaimes só capturam o jogador quando os pés cruzam o topo durante a queda.
        if (a.ignorarPlataforma || a.vy <= 0 || pesAnterior > s.y || a.y < s.y) continue;
        a.y = s.y; a.noChao = true; a.vy = 0; continue;
      }
      if (a.vy > 0) { a.y = s.y; a.noChao = true; } else a.y = s.y + s.h + a.h;
      a.vy = 0;
    }
    if (a.noChao && queda > 300) a.impacto = 0.14;
    a.impacto = Math.max(0, a.impacto - dt);
    const v = Math.abs(a.vx);
    a.estado = !a.noChao ? (a.vy < 0 ? 'pulo' : 'queda') : v < 8 ? 'parado' : v < 150 ? 'caminhada' : 'corrida';
    a.fase += v * dt * 0.085;
  }
  function ferir(origem) {
    if (a.inv || a.esquiva || a.vida <= 0) return;
    if (a.escudo && a.energia >= 11) { a.energia -= 11; a.inv = 0.6; a.recargaEscudo = RECARGAS.escudo; return; }
    a.vida--; a.inv = 1.1; a.atordoado = 0.22; a.golpe = 0;
    a.vx = (a.x < origem ? -1 : 1) * 290; a.vy = -280;
  }
  const areaGolpe = () => a.golpe > 0 && a.vida > 0 ? { id: a.nGolpe, x: a.dir > 0 ? a.x : a.x - 66, y: a.y - 56, w: 66, h: 56 } : null;
  function desenhar(g) {
    const corre = a.estado === 'corrida', anda = corre || a.estado === 'caminhada', ar = !a.noChao;
    const balanco = anda ? Math.abs(Math.sin(a.fase)) * (corre ? 3 : 1.5) : Math.sin(a.t * 2.5);
    const achata = a.impacto * 1.4;
    g.save(); g.translate(a.x, a.y); g.scale(a.dir * (1 + achata), 1 - achata);
    g.lineCap = 'round';
    if (a.esquiva) { g.fillStyle = '#8fd3ff44'; g.beginPath(); g.ellipse(-30, -28, 36, 12, 0, 0, 7); g.fill(); }
    if (a.saltoAr > 0) { g.strokeStyle = '#d8f4ffcc'; g.lineWidth = 2; for (const x of [-9, 0, 9]) { g.beginPath(); g.moveTo(x, -3); g.quadraticCurveTo(x * 1.5, 8, x * 0.65, 17); g.stroke(); } g.strokeStyle = '#8fd3ffaa'; g.beginPath(); g.arc(0, 9, 15, 0.15, 2.98); g.stroke(); }
    if (a.vida <= 0) { g.globalAlpha = Math.max(0, 1 - a.morte * 0.8); g.rotate(-Math.min(1.45, a.morte * 4)); }
    else if (a.inv && Math.floor(a.inv * 14) % 2) g.globalAlpha = 0.35;
    if (a.atordoado) g.rotate(-0.3); g.strokeStyle = '#02040a'; g.lineWidth = 5;
    for (const lado of [0, Math.PI]) { // pernas
      const passo = anda ? Math.sin(a.fase + lado) * (corre ? 13 : 7) : lado ? -5 : 5;
      const sobe = anda ? Math.max(0, Math.cos(a.fase + lado)) * (corre ? 9 : 4) : ar ? (lado ? 10 : 4) : 0;
      g.beginPath(); g.moveTo(lado ? -3 : 3, -16); g.quadraticCurveTo(passo * 0.4 + 4, -9 - sobe, passo, -2 - sobe); g.stroke();
    }
    g.translate(corre ? 3 : 0, -balanco); g.rotate(corre ? 0.12 : 0);
    // Corpo, ombreiras e cachecol: volume separado para a silhueta não parecer um único bloco.
    g.fillStyle = '#13243b'; g.strokeStyle = '#6f93bd'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(-8, -31); g.quadraticCurveTo(0, -38, 9, -31); g.lineTo(13, -12);
    g.quadraticCurveTo(5, -7, 0, -10); g.quadraticCurveTo(-6, -7, -13, -12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#375777'; g.beginPath(); g.ellipse(-10, -27, 5, 3, -0.4, 0, 7); g.ellipse(10, -27, 5, 3, 0.4, 0, 7); g.fill();
    g.strokeStyle = '#a9d9ee'; g.lineWidth = 1; g.beginPath(); g.moveTo(-5, -21); g.lineTo(5, -21); g.moveTo(-3, -16); g.lineTo(3, -16); g.stroke();
    // espada nas costas
    g.strokeStyle = '#9fc4e8'; g.lineWidth = 3; if (!a.golpe) { g.beginPath(); g.moveTo(9, -34); g.lineTo(-17, -9); g.stroke(); }
    // capa: a cauda reage à velocidade e à queda
    const vento = Math.abs(a.vx) / 14 + Math.sin(a.t * 9) * (anda ? 3 : 1), ergue = ar ? Math.max(-6, a.vy / 45) : 0;
    g.fillStyle = '#1b3152'; g.strokeStyle = '#6f93bd'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-7, -31); g.quadraticCurveTo(10, -36, 10, -26); g.quadraticCurveTo(12, -16, 11, -10);
    g.lineTo(4, -14); g.lineTo(0, -8); g.lineTo(-7, -14);
    g.quadraticCurveTo(-13 - vento / 2, -10 - ergue, -17 - vento, -9 - ergue);
    g.quadraticCurveTo(-12 - vento / 3, -22 - ergue / 2, -7, -31); g.fill(); g.stroke();
    // máscara: lua rachada com uma única crista curva
    const mascara = g.createLinearGradient(0, -70, 0, -28); mascara.addColorStop(0, '#ffffff'); mascara.addColorStop(0.7, '#e8edf4'); mascara.addColorStop(1, '#a9bbd0');
    g.fillStyle = mascara; g.beginPath(); g.moveTo(-10, -42);
    g.bezierCurveTo(-11, -52, -3, -55, 1, -55); g.quadraticCurveTo(-1, -66, -14, -68);
    g.quadraticCurveTo(7, -72, 9, -53); g.bezierCurveTo(17, -47, 14, -35, 5, -29);
    g.quadraticCurveTo(-7, -30, -10, -42); g.fill();
    g.fillStyle = '#05080f';
    for (const [x, rx] of [[1, 2.4], [10, 1.8]]) { g.beginPath(); g.ellipse(x, -42, rx, a.t % 4 > 3.88 ? 0.6 : 4.5, 0.15, 0, 7); g.fill(); }
    g.strokeStyle = '#5aa9e6'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(5, -54); g.lineTo(3, -50); g.lineTo(6, -47); g.stroke();
    g.strokeStyle = '#7aa6cc'; g.lineWidth = 1; g.beginPath(); g.moveTo(-8, -38); g.quadraticCurveTo(0, -34, 7, -38); g.stroke();
    if (a.golpe) { // lâmina em arco
      const p = 1 - a.golpe / 0.18, ang = -1.5 + p * 2.3;
      g.strokeStyle = '#e8f6ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(8, -26); g.lineTo(8 + Math.cos(ang) * 40, -26 + Math.sin(ang) * 40); g.stroke();
      g.fillStyle = '#bfe6ff99'; g.beginPath(); g.arc(8, -26, 58, -1.5, ang); g.arc(2, -26, 40, ang, -1.5, true); g.fill();
    }
    g.restore();
  }
  return { a, recargas: RECARGAS, forca: () => RC.regiao.estado.colosso ? 2 : 1, custoCura: () => RC.regiao.estado.rainha ? 22 : 33, max, ferir, areaGolpe, iniciar, atualizar, desenhar };
})();
