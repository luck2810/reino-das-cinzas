// Guardião das Raízes: aviso, ataque e pausa; segunda fase com metade da vida.
RC.chefe = (() => {
  const MAX = 30, ESQ = 4968, DIR = 5860;
  const c = { portao: { x: 4940, y: -400, w: 28, h: 870, oculto: true } };
  const raizes = [], sementes = [];
  function iniciar() {
    Object.assign(c, { ativo: false, x: 5680, vida: MAX, fase: 1, ato: 'pausa', tempo: 1.5, vez: 0, dir: -1, dano: 0, golpe: 0, fim: 0, t: 0 });
    raizes.length = sementes.length = 0;
    c.acertos = new WeakSet();
  }
  const trocar = (ato, tempo) => { c.ato = ato; c.tempo = tempo; };
  function proximo(a) {
    const atos = c.fase === 1 ? ['raizes', 'investida'] : ['raizes', 'sementes', 'investida'];
    const ato = atos[c.vez++ % atos.length];
    c.dir = a.x < c.x ? -1 : 1;
    if (ato === 'raizes') {
      const onde = c.fase === 1 ? [0] : [-170, 0, 170];
      for (const d of onde) raizes.push({ x: Math.max(ESQ + 20, Math.min(DIR - 20, a.x + d)), t: 0 });
      trocar('raizes', 1.3);
    } else if (ato === 'investida') trocar('aviso', c.fase === 1 ? 0.8 : 0.6);
    else {
      for (const k of [0.6, 1, 1.4]) sementes.push({ x: c.x, y: 340, vx: (a.x - c.x) * k, vy: -420 });
      trocar('sementes', 1.1);
    }
  }
  function atualizar(dt) {
    const j = RC.jogador, a = j.a, e = RC.regiao.estado;
    if (e.guardiao) { c.fim += dt; return false; }
    if (!c.ativo) {
      if (a.x > 5060 && a.vida > 0) { c.ativo = true; RC.regiao.reconstruir(); RC.regiao.avisar('Guardião das Raízes'); }
      return false;
    }
    c.t += dt; c.tempo -= dt; c.dano -= dt;
    if (c.ato === 'pausa' && c.tempo <= 0) proximo(a);
    else if (c.ato === 'aviso' && c.tempo <= 0) trocar('investida', 2);
    else if (c.ato === 'investida') {
      c.x += c.dir * (c.fase === 1 ? 430 : 540) * dt;
      if (c.x < ESQ + 60 || c.x > DIR - 60) { c.x = Math.max(ESQ + 60, Math.min(DIR - 60, c.x)); trocar('pausa', 1.4); }
    } else if ((c.ato === 'raizes' || c.ato === 'sementes') && c.tempo <= 0) trocar('pausa', c.fase === 1 ? 1.2 : 0.7);

    for (const r of raizes) { r.t += dt; if (r.t > 0.8 && r.t < 1.15 && Math.abs(a.x - r.x) < 34 && a.y > 370) j.ferir(r.x); }
    for (const s of sementes) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 900 * dt;
      if (Math.hypot(a.x - s.x, a.y - 24 - s.y) < 26) { j.ferir(s.x); s.y = 999; }
    }
    for (let n = raizes.length - 1; n >= 0; n--) if (raizes[n].t > 1.3) raizes.splice(n, 1);
    for (let n = sementes.length - 1; n >= 0; n--) if (sementes[n].y > 470) sementes.splice(n, 1);

    const alto = c.ato === 'investida' ? 62 : 135, g = j.areaGolpe();
    if (g && c.golpe !== g.id && g.x < c.x + 48 && g.x + g.w > c.x - 48 && g.y + g.h > 470 - alto) {
      c.golpe = g.id; c.vida -= j.forca(); c.dano = 0.12; RC.inimigos.sangrar(c.x, 355, c.vida <= 0 ? 18 : 8); a.energia = Math.min(99, a.energia + 11);
    }
    for (const p of RC.habilidades.tiros) if (!c.acertos.has(p) && Math.abs(p.x - c.x) < 48 && p.y > 470 - alto) { c.acertos.add(p); c.vida -= 2; c.dano = 0.12; RC.inimigos.sangrar(c.x, 350, c.vida <= 0 ? 18 : 8); }
    if (Math.abs(a.x - c.x) < 50 && a.y > 470 - alto) j.ferir(c.x);

    if (c.fase === 1 && c.vida <= MAX / 2) { c.fase = 2; c.vez = 0; trocar('pausa', 1.6); raizes.length = 0; RC.regiao.avisar('As raízes despertam em fúria'); }
    if (c.vida <= 0 && a.vida > 0) {
      e.guardiao = true; c.ativo = false; raizes.length = sementes.length = 0;
      a.vida = j.max(); a.energia = 99; RC.regiao.reconstruir(); RC.regiao.avisar('Relíquia: Coração de Raiz. Vida máxima +1');
      return true;
    }
    return false;
  }
  function desenhar(g) {
    const venceu = RC.regiao.estado.guardiao;
    if (c.ativo) { g.fillStyle = '#111d31'; g.fillRect(4944, -10, 20, 480); g.strokeStyle = '#6f93bd'; g.lineWidth = 3; g.beginPath(); g.moveTo(4954, 0); for (let y = 40; y <= 480; y += 40) g.quadraticCurveTo(4930 + (y % 80) * 0.6, y - 20, 4954, y); g.stroke(); }
    for (const r of raizes) {
      if (r.t < 0.8) { g.fillStyle = `rgba(143,211,255,${0.2 + r.t * 0.6})`; g.beginPath(); g.ellipse(r.x, 468, 34, 6, 0, 0, 7); g.fill(); continue; }
      g.fillStyle = '#05080f'; g.strokeStyle = '#8fd3ff'; g.lineWidth = 1.5;
      for (const d of [-20, 0, 20]) { const h = d ? 65 : 100; g.beginPath(); g.moveTo(r.x + d - 11, 470); g.quadraticCurveTo(r.x + d + 8, 470 - h / 2, r.x + d * 1.3, 470 - h); g.quadraticCurveTo(r.x + d + 2, 470 - h / 2, r.x + d + 11, 470); g.fill(); g.stroke(); }
    }
    g.fillStyle = '#bfe6ff'; for (const s of sementes) { g.beginPath(); g.ellipse(s.x, s.y, 9, 13, s.t ?? s.x / 40, 0, 7); g.fill(); }
    if (venceu && c.fim > 1.5) return;
    g.save(); g.translate(c.x, 470); g.globalAlpha = venceu ? 1 - c.fim / 1.5 : 1;
    if (venceu) g.translate(0, c.fim * 60);
    const agacha = c.ato === 'investida' ? 0.5 : c.ato === 'aviso' ? 0.8 : 1 + Math.sin(c.t * 2) * 0.025;
    g.scale(c.dir, agacha); if (c.ato === 'aviso') g.rotate(-0.15);
    g.fillStyle = c.dano > 0 ? '#c9e6ff' : '#070c17'; g.strokeStyle = '#7f9fc6'; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-58, 0); g.quadraticCurveTo(-25, -15, -34, -60); g.bezierCurveTo(-52, -105, -24, -140, 4, -132);
    g.bezierCurveTo(44, -136, 52, -95, 32, -62); g.quadraticCurveTo(26, -18, 58, 0); g.quadraticCurveTo(28, -5, 18, -30); g.quadraticCurveTo(8, -8, 0, 0); g.quadraticCurveTo(-8, -28, -22, -26); g.quadraticCurveTo(-30, -4, -58, 0); g.fill(); g.stroke();
    g.lineWidth = 6; g.strokeStyle = '#1d2c48';
    const galhos = c.fase === 2 ? [-60, -30, 25, 55] : [-35, 35];
    for (const d of galhos) { const s = Math.sin(c.t * 3 + d) * 5; g.beginPath(); g.moveTo(d / 3, -125); g.quadraticCurveTo(d, -135, d + s, -180); g.moveTo(d * 0.8, -148); g.lineTo(d * 1.5 + s, -158); g.stroke(); }
    g.fillStyle = '#e8edf4'; g.beginPath(); g.moveTo(2, -112); g.quadraticCurveTo(34, -122, 36, -96); g.quadraticCurveTo(28, -70, 16, -66); g.quadraticCurveTo(0, -90, 2, -112); g.fill();
    g.fillStyle = c.fase === 2 ? '#3aa0ff' : '#05080f'; g.beginPath(); g.ellipse(21, -97, 4, 9, -0.3, 0, 7); g.fill();
    if (c.fase === 2) { g.strokeStyle = '#8fd3ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-18, -110); g.lineTo(-6, -90); g.lineTo(-20, -70); g.lineTo(-8, -44); g.stroke(); }
    g.restore();
  }
  function desenharHud(g) {
    if (!c.ativo) return;
    const y = RC.H - RC.render.margemY() - 56, w = 420, x = (RC.W - w) / 2;
    g.fillStyle = '#28354d'; g.fillRect(x, y, w, 7); g.fillStyle = '#e8edf4'; g.fillRect(x, y, w * Math.max(0, c.vida) / MAX, 7);
    g.font = '15px Georgia'; g.textAlign = 'center'; g.fillText('Guardião das Raízes', RC.W / 2, y - 7);
  }
  iniciar();
  return { c, iniciar, atualizar, desenhar, desenharHud };
})();
