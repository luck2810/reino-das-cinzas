// Minas Abandonadas: mecanismo de cristal, segredo, Brasa e o Colosso de Ferro.
RC.minas = (() => {
  const s = (x, y, w, h) => ({ x, y, w, h, oculto: true });
  const entrada = s(9172, -400, 28, 870), grade = s(10260, -400, 30, 870), muro = s(10964, 394, 26, 76), portao = s(11940, -400, 28, 870);
  const MAX = 40, ESQ = 11968, DIR = 12900, c = {}, ondas = [], pedras = [];
  const SPAWNS = [['besouro', 9800, 470, 9650, 10150], ['mineiro', 10620, 470], ['vigia', 10700, 180], ['besouro', 11250, 470, 11100, 11550], ['mineiro', 11700, 470]];
  function iniciar() {
    Object.assign(c, { ativo: false, x: 12700, vida: MAX, ato: 'pausa', tempo: 1.5, vez: 0, dir: -1, dano: 0, golpe: 0, fim: 0, t: 0 });
    c.acertos = new WeakSet(); ondas.length = pedras.length = 0;
  }
  const solidos = e => [...(e.ninho ? [] : [entrada]), ...(e.grade ? [] : [grade]), ...(e.muro3 ? [] : [muro]), ...(c.ativo ? [portao] : [])];
  const trocar = (ato, tempo) => { c.ato = ato; c.tempo = tempo; };
  function atualizar(dt, e) {
    const j = RC.jogador, a = j.a, R = RC.regiao, g = j.areaGolpe(), furia = c.vida <= MAX / 2;
    let salvar = false;
    if (!e.grade && RC.habilidades.tiros.some(p => Math.abs(p.x - 10205) < 22 && Math.abs(p.y - 292) < 32)) { e.grade = salvar = true; R.reconstruir(); R.avisar('A grade de ferro se ergue'); }
    if (!e.muro3 && g && g.x < muro.x + muro.w && g.x + g.w > muro.x && g.y + g.h > muro.y) { e.muro3 = salvar = true; R.reconstruir(); R.avisar('A rocha solta desaba'); }
    if (!e.grade && !RC.habilidades.tem('lamina') && a.x > 10180 && a.x < 10262) R.avisar('A Lâmina Astral repousa no alto, após o primeiro véu');
    if (e.colosso) { c.fim += dt; return salvar; }
    if (!c.ativo) {
      if (a.x > 12060 && a.vida > 0) { c.ativo = true; R.reconstruir(); R.avisar('Colosso de Ferro'); }
      return salvar;
    }
    c.t += dt; c.tempo -= dt; c.dano -= dt;
    if (c.tempo <= 0) {
      c.dir = a.x < c.x ? -1 : 1;
      if (c.ato === 'erguer') { // o martelo cai e solta ondas rasteiras
        for (const d of [-1, 1]) ondas.push({ x: c.x + d * 60, d, v: furia ? 420 : 320 });
        if (furia) for (const d of [-200, 0, 200]) pedras.push({ x: a.x + d, t: -0.5 });
        trocar('golpe', 0.5);
      } else if (c.ato === 'pausa') {
        if (++c.vez % 3 === 0) { for (let k = 0; k < (furia ? 5 : 3); k++) pedras.push({ x: a.x + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 130, t: -k * 0.15 }); trocar('rugido', 1.2); }
        else trocar('erguer', furia ? 0.65 : 0.9);
      } else trocar('pausa', furia ? 0.8 : 1.4);
    }
    if (c.ato === 'pausa') c.x = Math.max(ESQ + 80, Math.min(DIR - 80, c.x + Math.sign(a.x - c.x) * (furia ? 110 : 60) * dt));
    for (const o of ondas) { o.x += o.d * o.v * dt; if (Math.abs(a.x - o.x) < 20 && a.y > 440) j.ferir(o.x); }
    for (const p of pedras) { p.t += dt; p.y = p.t < 0.7 ? -60 : (p.t - 0.7) * 800; if (Math.abs(a.x - p.x) < 28 && Math.abs(a.y - 25 - p.y) < 40) j.ferir(p.x); }
    for (let n = ondas.length - 1; n >= 0; n--) if (ondas[n].x < ESQ || ondas[n].x > DIR) ondas.splice(n, 1);
    for (let n = pedras.length - 1; n >= 0; n--) if (pedras[n].y > 470) pedras.splice(n, 1);
    if (g && c.golpe !== g.id && g.x < c.x + 55 && g.x + g.w > c.x - 55 && g.y + g.h > 320) { c.golpe = g.id; c.vida -= j.forca(); c.dano = 0.12; RC.inimigos.sangrar(c.x, 370, c.vida <= 0 ? 18 : 8); a.energia = Math.min(99, a.energia + 11); }
    for (const p of RC.habilidades.tiros) if (!c.acertos.has(p) && Math.abs(p.x - c.x) < 55 && p.y > 320) { c.acertos.add(p); c.vida -= 2; c.dano = 0.12; RC.inimigos.sangrar(c.x, 360, c.vida <= 0 ? 18 : 8); }
    if (Math.abs(a.x - c.x) < 58 && a.y > 340) j.ferir(c.x);
    if (c.vida <= 0 && a.vida > 0) {
      e.colosso = true; c.ativo = false; ondas.length = pedras.length = 0; a.vida = j.max(); R.reconstruir();
      R.avisar('Relíquia: Núcleo de Ferro. Espada mais forte'); return true;
    }
    return salvar;
  }
  function parede(g, p) {
    g.fillStyle = '#151b25'; g.fillRect(p.x, Math.max(0, p.y), p.w, Math.min(470, p.y + p.h) - Math.max(0, p.y));
    g.strokeStyle = '#8b98aa'; g.lineWidth = 3; g.beginPath();
    for (let y = Math.max(12, p.y); y < 470; y += 34) { g.moveTo(p.x, y); g.quadraticCurveTo(p.x + p.w / 2, y + 7, p.x + p.w, y); } g.stroke();
  }
  function desenhar(g, e, t) {
    for (const p of solidos(e)) parede(g, p);
    if (!e.grade) { g.fillStyle = '#bfe6ff'; g.beginPath(); g.moveTo(10205, 266); g.quadraticCurveTo(10224, 292, 10205, 320); g.quadraticCurveTo(10188, 292, 10205, 266); g.fill(); }
    g.fillStyle = '#2a2f3a'; g.beginPath(); g.moveTo(9474, 470); g.quadraticCurveTo(9478, 418, 9502, 420); g.quadraticCurveTo(9530, 422, 9528, 470); g.fill(); // Brasa
    g.fillStyle = '#e8edf4'; g.beginPath(); g.ellipse(9500, 418, 12, 12, 0, 0, 7); g.fill(); g.strokeStyle = '#05080f'; g.lineWidth = 4; g.beginPath(); g.moveTo(9488, 414); g.lineTo(9513, 414); g.stroke();
    g.fillStyle = '#bfc9d8'; for (const o of ondas) { g.beginPath(); g.moveTo(o.x - 24, 470); g.quadraticCurveTo(o.x + o.d * 14, 420, o.x + 24, 470); g.fill(); }
    for (const p of pedras) { g.fillStyle = 'rgba(232,237,244,.35)'; g.beginPath(); g.ellipse(p.x, 468, 28, 5, 0, 0, 7); g.fill(); g.fillStyle = '#5d6b80'; g.beginPath(); g.moveTo(p.x - 20, p.y); g.quadraticCurveTo(p.x - 8, p.y - 28, p.x + 16, p.y - 16); g.quadraticCurveTo(p.x + 26, p.y + 12, p.x - 4, p.y + 16); g.closePath(); g.fill(); }
    if (e.colosso && c.fim > 1.5) return;
    g.save(); g.translate(c.x, 470); g.scale(c.dir, 1); g.globalAlpha = e.colosso ? 1 - c.fim / 1.5 : 1; if (e.colosso) g.rotate(c.fim * 0.3);
    const furia = c.vida <= MAX / 2, bafo = Math.sin(t * 2) * 3;
    g.fillStyle = c.dano > 0 ? '#e8edf4' : '#252d3b'; g.strokeStyle = '#9aa8bd'; g.lineWidth = 2.5;
    for (const x of [-42, 18]) { g.beginPath(); g.roundRect(x, -44, 28, 44, 8); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(-58, -48); g.bezierCurveTo(-78, -150 + bafo, 70, -176 + bafo, 58, -50); g.quadraticCurveTo(0, -26, -58, -48); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(14, -150 + bafo, 44, 34, 14); g.fill(); g.stroke();
    g.fillStyle = furia ? '#8fd3ff' : '#e8edf4'; g.fillRect(30, -138 + bafo, 24, 5);
    if (furia) { g.beginPath(); g.arc(-6, -88 + bafo, 12 + Math.sin(t * 8) * 2, 0, 7); g.fill(); }
    g.translate(32, -100); g.rotate(c.ato === 'erguer' ? -1.9 : c.ato === 'golpe' ? 0.9 : bafo / 30); // martelo
    g.lineWidth = 12; g.strokeStyle = '#59667b'; g.beginPath(); g.moveTo(0, 0); g.lineTo(62, 22); g.stroke();
    g.fillStyle = '#3a4457'; g.strokeStyle = '#9aa8bd'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(48, -4, 34, 58, 9); g.fill(); g.stroke();
    g.restore();
  }
  function desenharHud(g) {
    if (!c.ativo) return;
    const y = RC.H - RC.render.margemY() - 56;
    g.fillStyle = '#28354d'; g.fillRect(270, y, 420, 7); g.fillStyle = '#e8edf4'; g.fillRect(270, y, 420 * Math.max(0, c.vida) / MAX, 7);
    g.font = '15px Georgia'; g.textAlign = 'center'; g.fillText('Colosso de Ferro', RC.W / 2, y - 7);
  }
  iniciar();
  return { c, SPAWNS, iniciar, solidos, atualizar, desenhar, desenharHud };
})();
