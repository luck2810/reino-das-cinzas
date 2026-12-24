// Coração Primordial: segredo, Oren e o Coração Corrompido.
RC.coracao = (() => {
  const s = (x, y, w, h, extra) => ({ x, y, w, h, oculto: true, ...extra });
  const entrada = s(16900, -400, 28, 870), muro = s(18664, 394, 26, 76), veu = s(19100, -400, 30, 870, { veu: true }), portao = s(19940, -400, 28, 870);
  const MAX = 60, X = 20640, c = {}, veias = [], orbes = [], pulsos = [];
  const SPAWNS = [['sombra', 17600, 470], ['olho', 18000, 190], ['sombra', 18900, 470], ['olho', 19250, 200], ['sombra', 19650, 470]];
  function iniciar() {
    Object.assign(c, { ativo: false, vida: MAX, tempo: 2, vez: 0, dano: 0, golpe: 0, fim: 0, mostrou: false });
    c.acertos = new WeakSet(); veias.length = orbes.length = pulsos.length = 0;
  }
  const solidos = e => [...(e.rainha ? [] : [entrada]), ...(e.muro5 ? [] : [muro]), veu, ...(c.ativo ? [portao] : [])];
  function atacar(a, furia) {
    const ato = ['veias', 'pulso', 'orbes'][c.vez++ % (furia ? 3 : 2)];
    if (ato === 'veias') for (const d of furia ? [-150, 0, 150] : [0]) veias.push({ x: a.x + d, t: 0 });
    if (ato === 'pulso') { pulsos.push({ x: X, v: furia ? 400 : 300 }); if (furia) pulsos.push({ x: X + 300, v: 400 }); }
    if (ato === 'orbes') for (let k = 0; k < 7; k++) { const g = Math.PI * (0.55 + k * 0.15); orbes.push({ x: X, y: 300, vx: Math.cos(g) * 240, vy: -Math.sin(g) * 160 + 60, t: 4 }); }
    c.tempo = furia ? 1.4 : 2;
  }
  function atualizar(dt, e) {
    const j = RC.jogador, a = j.a, R = RC.regiao, g = j.areaGolpe(), furia = c.vida <= MAX / 2;
    let salvar = false;
    if (!e.muro5 && g && g.x < muro.x + muro.w && g.x + g.w > muro.x && g.y + g.h > muro.y) { e.muro5 = salvar = true; R.reconstruir(); R.avisar('Uma câmara esquecida'); }
    if (e.fim) {
      if ((c.fim += dt) > 2.5 && c.final && !c.mostrou) { c.mostrou = true; RC.concluir(); }
      return salvar;
    }
    if (!c.ativo) {
      if (a.x > 20060 && a.vida > 0) { c.ativo = true; R.reconstruir(); R.avisar('Coração Corrompido'); }
      return salvar;
    }
    c.dano -= dt;
    if ((c.tempo -= dt) <= 0) atacar(a, furia);
    for (const v of veias) { v.t += dt; if (v.t > 0.8 && v.t < 1.15 && Math.abs(a.x - v.x) < 30 && a.y > 370) j.ferir(v.x); }
    for (const p of pulsos) { p.x -= p.v * dt; if (Math.abs(a.x - p.x) < 20 && a.y > 435) j.ferir(p.x); }
    for (const o of orbes) { o.t -= dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.y > 450) o.vy = -Math.abs(o.vy); if (Math.hypot(a.x - o.x, a.y - 24 - o.y) < 24) { j.ferir(o.x); o.t = 0; } }
    for (const [lista, fica] of [[veias, v => v.t < 1.3], [pulsos, p => p.x > 19970], [orbes, o => o.t > 0]]) for (let n = lista.length - 1; n >= 0; n--) if (!fica(lista[n])) lista.splice(n, 1);
    // o coração pende baixo o bastante para a espada alcançar do chão
    if (g && c.golpe !== g.id && g.x < X + 60 && g.x + g.w > X - 60 && g.y < 440) { c.golpe = g.id; c.vida -= j.forca(); c.dano = 0.12; RC.inimigos.sangrar(X, 340, c.vida <= 0 ? 24 : 10); a.energia = Math.min(99, a.energia + 11); }
    for (const p of RC.habilidades.tiros) if (!c.acertos.has(p) && Math.abs(p.x - X) < 60 && p.y > 240) { c.acertos.add(p); c.vida -= 2; c.dano = 0.12; RC.inimigos.sangrar(X, 340, c.vida <= 0 ? 24 : 10); }
    if (Math.abs(a.x - X) < 50 && a.y > 360) j.ferir(X);
    if (c.vida <= 0 && a.vida > 0) {
      e.fim = c.final = true; c.ativo = false; veias.length = orbes.length = pulsos.length = 0; a.vida = j.max(); R.reconstruir(); R.avisar('O Coração silencia'); return true;
    }
    return salvar;
  }
  function desenhar(g, e, t) {
    for (const p of solidos(e)) if (!p.veu) { g.fillStyle = '#101020'; g.fillRect(p.x, Math.max(0, p.y), p.w, 470 - Math.max(0, p.y)); g.strokeStyle = '#a8b8ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x + p.w / 2, 470); for (let y = 430; y > Math.max(0, p.y); y -= 40) g.lineTo(p.x + (y % 80 ? 4 : p.w - 4), y); g.stroke(); }
    g.strokeStyle = '#a8b8ff'; g.lineWidth = 2;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(19104 + k * 9, 0); for (let y = 47; y <= 470; y += 47) g.quadraticCurveTo(19104 + k * 9 + Math.sin(t * 4 + y + k) * 14, y - 23, 19104 + k * 9, y); g.stroke(); }
    g.fillStyle = '#20203a'; g.beginPath(); g.moveTo(17222, 470); g.quadraticCurveTo(17236, 390, 17250, 396); g.quadraticCurveTo(17270, 398, 17280, 470); g.fill(); // Oren
    g.fillStyle = '#e8edf4'; g.beginPath(); g.ellipse(17250, 398, 12, 15, 0, 0, 7); g.fill(); g.strokeStyle = '#05080f'; g.beginPath(); g.moveTo(17254, 384); g.lineTo(17248, 397); g.lineTo(17255, 404); g.stroke();
    for (const v of veias) {
      if (v.t < 0.8) { g.fillStyle = `rgba(168,184,255,${0.2 + v.t * 0.6})`; g.beginPath(); g.ellipse(v.x, 468, 30, 6, 0, 0, 7); g.fill(); continue; }
      g.fillStyle = '#c4ceff'; g.beginPath(); g.moveTo(v.x - 24, 470); g.lineTo(v.x - 6, 400); g.lineTo(v.x, 440); g.lineTo(v.x + 8, 372); g.lineTo(v.x + 24, 470); g.fill();
    }
    g.fillStyle = '#a8b8ff'; for (const p of pulsos) { g.beginPath(); g.moveTo(p.x - 18, 470); g.quadraticCurveTo(p.x - 24, 425, p.x + 22, 470); g.fill(); }
    for (const o of orbes) { g.beginPath(); g.arc(o.x, o.y, 9, 0, 7); g.fill(); }
    if (e.fim && (!c.final || c.fim > 2)) return;
    const furia = c.vida <= MAX / 2, bate = 1 + Math.pow(Math.max(0, Math.sin(t * (furia ? 9 : 4))), 6) * 0.1;
    g.save(); g.translate(X, 340); g.globalAlpha = e.fim ? 1 - c.fim / 2 : 1;
    g.strokeStyle = '#2b2b4d'; g.lineWidth = 9; for (const [x, y] of [[-190, -340], [-70, -340], [90, -340], [220, -340], [-160, 130], [170, 130]]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(x * 0.2, y * 0.8, x, y); g.stroke(); }
    g.scale(bate, bate); g.fillStyle = c.dano > 0 ? '#e8edf4' : '#14142a'; g.strokeStyle = '#a8b8ff'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, 80); g.bezierCurveTo(-90, 30, -85, -70, -35, -62); g.quadraticCurveTo(-8, -60, 0, -34); g.bezierCurveTo(20, -88, 92, -56, 68, 10); g.quadraticCurveTo(50, 52, 0, 80); g.fill(); g.stroke();
    g.fillStyle = '#e8edf4'; g.beginPath(); g.ellipse(-8, 4, 22, furia ? 26 : 8, 0, 0, 7); g.fill(); g.fillStyle = '#14142a'; g.beginPath(); g.ellipse(-14, 4, 7, furia ? 14 : 6, 0, 0, 7); g.fill();
    if (furia) { g.beginPath(); g.moveTo(20, -55); g.lineTo(34, -10); g.lineTo(18, 14); g.lineTo(36, 50); g.stroke(); }
    g.restore();
  }
  function desenharHud(g) {
    if (!c.ativo) return;
    const y = RC.H - RC.render.margemY() - 56;
    g.fillStyle = '#28354d'; g.fillRect(270, y, 420, 7); g.fillStyle = '#e8edf4'; g.fillRect(270, y, 420 * Math.max(0, c.vida) / MAX, 7);
    g.font = '15px Georgia'; g.textAlign = 'center'; g.fillText('Coração Corrompido', RC.W / 2, y - 7);
  }
  iniciar();
  return { c, SPAWNS, iniciar, solidos, atualizar, desenhar, desenharHud };
})();
