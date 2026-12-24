// Cidade Afundada: segredo, Mira e a Rainha Afogada.
RC.cidade = (() => {
  const s = (x, y, w, h) => ({ x, y, w, h, oculto: true });
  const entrada = s(12900, -400, 28, 870), muro = s(14664, 394, 26, 76), portao = s(15940, -400, 28, 870);
  const MAX = 44, ESQ = 15968, DIR = 16900, c = {}, bolhas = [], mares = [];
  const SPAWNS = [['sentinela', 13500, 470, 13350, 14100], ['medusa', 14000, 190], ['sentinela', 14900, 470, 14750, 15260], ['medusa', 15100, 200], ['medusa', 15650, 180]];
  function iniciar() {
    Object.assign(c, { ativo: false, x: 16650, y: 300, vida: MAX, ato: 'pausa', tempo: 1.5, vez: 0, dano: 0, golpe: 0, fim: 0, alvo: 0 });
    c.acertos = new WeakSet(); bolhas.length = mares.length = 0;
  }
  const solidos = e => [...(e.colosso ? [] : [entrada]), ...(e.muro4 ? [] : [muro]), ...(c.ativo ? [portao] : [])];
  const trocar = (ato, tempo) => { c.ato = ato; c.tempo = tempo; };
  function atualizar(dt, e) {
    const j = RC.jogador, a = j.a, R = RC.regiao, g = j.areaGolpe(), furia = c.vida <= MAX / 2;
    let salvar = false;
    if (!e.muro4 && g && g.x < muro.x + muro.w && g.x + g.w > muro.x && g.y + g.h > muro.y) { e.muro4 = salvar = true; R.reconstruir(); R.avisar('A cripta se abre'); }
    if (e.rainha) { c.fim += dt; return salvar; }
    if (!c.ativo) {
      if (a.x > 16060 && a.vida > 0) { c.ativo = true; R.reconstruir(); R.avisar('Rainha Afogada'); }
      return salvar;
    }
    c.tempo -= dt; c.dano -= dt;
    if (c.tempo <= 0) {
      if (c.ato === 'pausa') {
        const ato = ['bolhas', 'sumir', furia ? 'mare' : 'bolhas'][c.vez++ % 3];
        if (ato === 'bolhas') for (let k = 0; k < (furia ? 5 : 3); k++) bolhas.push({ x: c.x, y: c.y - 30 + k * 16, t: -k * 0.3, vx: 0, vy: 0 });
        if (ato === 'mare') { const d = a.x < c.x ? -1 : 1; mares.push({ x: d < 0 ? DIR : ESQ, d }, { x: d < 0 ? DIR + 330 : ESQ - 330, d }); }
        trocar(ato, ato === 'sumir' ? 0.9 : 2);
      } else if (c.ato === 'sumir') { c.alvo = Math.max(ESQ + 50, Math.min(DIR - 50, a.x)); c.x = c.alvo; c.y = 620; trocar('aviso', furia ? 0.6 : 0.9); }
      else if (c.ato === 'aviso') trocar('erupcao', 1.1);
      else trocar('pausa', furia ? 0.8 : 1.3);
    }
    const destino = c.ato === 'sumir' ? 620 : c.ato === 'aviso' ? 620 : c.ato === 'erupcao' ? 390 : 340 + Math.sin(performance.now() / 500) * 20;
    c.y += (destino - c.y) * Math.min(1, dt * (c.ato === 'erupcao' ? 14 : 5));
    for (const b of bolhas) {
      b.t += dt; if (b.t < 0) continue;
      const d = Math.hypot(a.x - b.x, a.y - 24 - b.y) || 1;
      b.vx += (a.x - b.x) / d * 260 * dt; b.vy += (a.y - 24 - b.y) / d * 260 * dt;
      b.vx *= 0.99; b.vy *= 0.99; b.x += b.vx * dt; b.y += b.vy * dt;
      if (d < 26) { j.ferir(b.x); b.t = 9; }
      if (g && b.x > g.x && b.x < g.x + g.w && b.y > g.y && b.y < g.y + g.h) b.t = 9;
    }
    for (const m of mares) { m.x += m.d * 330 * dt; if (m.x > ESQ && m.x < DIR && Math.abs(a.x - m.x) < 24 && a.y > 420) j.ferir(m.x); }
    for (let n = bolhas.length - 1; n >= 0; n--) if (bolhas[n].t > 4) bolhas.splice(n, 1);
    for (let n = mares.length - 1; n >= 0; n--) if (mares[n].d > 0 ? mares[n].x > DIR : mares[n].x < ESQ) mares.splice(n, 1);
    const acerta = (x, y, w, h) => x < c.x + 40 && x + w > c.x - 40 && y < c.y + 60 && y + h > c.y - 60;
    if (g && c.golpe !== g.id && acerta(g.x, g.y, g.w, g.h)) { c.golpe = g.id; c.vida -= j.forca(); c.dano = 0.12; RC.inimigos.sangrar(c.x, c.y - 35, c.vida <= 0 ? 18 : 8); a.energia = Math.min(99, a.energia + 11); }
    for (const p of RC.habilidades.tiros) if (!c.acertos.has(p) && acerta(p.x - 8, p.y - 8, 16, 16)) { c.acertos.add(p); c.vida -= 2; c.dano = 0.12; RC.inimigos.sangrar(c.x, c.y - 35, c.vida <= 0 ? 18 : 8); }
    if (acerta(a.x - 11, a.y - 46, 22, 46)) j.ferir(c.x);
    if (c.vida <= 0 && a.vida > 0) {
      e.rainha = true; c.ativo = false; bolhas.length = mares.length = 0; a.vida = j.max(); R.reconstruir();
      R.avisar('Relíquia: Lágrima da Rainha. Cura mais barata'); return true;
    }
    return salvar;
  }
  function desenhar(g, e, t) {
    g.lineCap = 'round';
    for (const p of solidos(e)) { g.fillStyle = '#10263a'; g.fillRect(p.x, Math.max(0, p.y), p.w, 470 - Math.max(0, p.y)); g.strokeStyle = '#86bfe0'; g.lineWidth = 2; g.beginPath(); for (let y = Math.max(20, p.y); y < 470; y += 40) g.arc(p.x + p.w / 2, y, p.w / 2, Math.PI, 0); g.stroke(); }
    g.fillStyle = '#1a3a52'; g.beginPath(); g.moveTo(13228, 470); g.quadraticCurveTo(13238, 400, 13252, 414); g.quadraticCurveTo(13268, 400, 13276, 470); g.fill(); // Mira
    g.fillStyle = '#e8edf4'; g.beginPath(); g.ellipse(13252, 414, 9, 13, 0, 0, 7); g.fill(); g.fillStyle = '#05080f'; g.fillRect(13247, 411, 3, 3); g.fillRect(13255, 411, 3, 3);
    g.strokeStyle = '#bfe6ff'; g.lineWidth = 2;
    for (const b of bolhas) if (b.t >= 0) { g.beginPath(); g.arc(b.x, b.y, 11, 0, 7); g.stroke(); }
    g.fillStyle = '#7fc0ecaa';
    for (const m of mares) if (m.x > ESQ && m.x < DIR) { g.beginPath(); g.moveTo(m.x - 30, 470); g.quadraticCurveTo(m.x + m.d * 30, 395, m.x + 30, 470); g.fill(); }
    if (c.ato === 'aviso') { g.beginPath(); g.ellipse(c.alvo, 466, 52 + Math.sin(t * 20) * 6, 9, 0, 0, 7); g.fill(); }
    if (e.rainha && c.fim > 1.5) return;
    g.save(); g.translate(c.x, c.y); g.globalAlpha = e.rainha ? 1 - c.fim / 1.5 : 1;
    g.fillStyle = c.dano > 0 ? '#e8edf4' : '#0b1b2e'; g.strokeStyle = '#86bfe0'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, -38); g.bezierCurveTo(30, -30, 24, 20, 56, 70);
    for (let x = 40; x >= -56; x -= 24) g.quadraticCurveTo(x + 8, 40 + Math.sin(t * 4 + x) * 14, x - 8, 70);
    g.bezierCurveTo(-24, 20, -30, -30, 0, -38); g.fill(); g.stroke();
    g.fillStyle = '#e8edf4'; g.beginPath(); g.ellipse(0, -46, 15, 19, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-17, -58); for (const [x, y] of [[-22, -86], [-8, -68], [0, -94], [8, -68], [22, -86], [17, -58]]) g.lineTo(x, y); g.fill();
    g.strokeStyle = c.vida <= MAX / 2 ? '#3aa0ff' : '#05080f'; g.lineWidth = 3; g.beginPath(); for (const x of [-6, 6]) { g.moveTo(x, -48); g.lineTo(x, c.vida <= MAX / 2 ? -28 : -40); } g.stroke();
    g.restore();
  }
  function desenharHud(g) {
    if (!c.ativo) return;
    const y = RC.H - RC.render.margemY() - 56;
    g.fillStyle = '#28354d'; g.fillRect(270, y, 420, 7); g.fillStyle = '#e8edf4'; g.fillRect(270, y, 420 * Math.max(0, c.vida) / MAX, 7);
    g.font = '15px Georgia'; g.textAlign = 'center'; g.fillText('Rainha Afogada', RC.W / 2, y - 7);
  }
  iniciar();
  return { c, SPAWNS, iniciar, solidos, atualizar, desenhar, desenharHud };
})();
