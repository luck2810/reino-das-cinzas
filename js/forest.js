// Floresta dos Ecos: passagem, obstáculos, Tobin e o confronto do Ninho.
RC.floresta = (() => {
  const s = (x, y, w, h, extra) => ({ x, y, w, h, oculto: true, ...extra });
  const raiz = s(5872, -400, 28, 870), muro = s(6964, 394, 26, 76), veu = s(8200, -400, 30, 870, { veu: true });
  const portoes = [s(8440, -400, 28, 870), s(9130, -400, 28, 870)];
  let onda = false;
  const solidos = e => [...(e.guardiao ? [] : [raiz]), ...(e.muro2 ? [] : [muro]), veu, ...(onda ? portoes : [])];
  const SPAWNS = [['saltador', 6650, 470, 6250, 6760], ['esporo', 7200, 470], ['vigia', 7700, 180], ['saltador', 7950, 470, 7500, 8150], ['esporo', 8350, 470]];
  function atualizar(e) {
    const a = RC.jogador.a, g = RC.jogador.areaGolpe(), ini = RC.inimigos, R = RC.regiao;
    if (!e.muro2 && g && g.x < muro.x + muro.w && g.x + g.w > muro.x && g.y + g.h > muro.y) { e.muro2 = true; R.reconstruir(); R.avisar('Um oco entre as raízes'); }
    if (e.ninho) return false;
    if (!onda && a.x > 8510 && a.x < 9100 && a.vida > 0) {
      onda = true; R.reconstruir();
      ini.iniciar([['saltador', 8900, 470, 8480, 9120], ['saltador', 9050, 470, 8480, 9120], ['esporo', 9090, 470], ['vigia', 8800, 170]]);
      R.avisar('O Ninho desperta');
    } else if (onda && ini.lista.every(i => i.vida <= 0)) {
      onda = false; e.ninho = true; R.reconstruir(); R.povoar(); R.avisar('Os ecos se calam'); return true;
    }
    return false;
  }
  function desenhar(g, e, t) {
    for (const p of solidos(e)) {
      if (p.veu) continue;
      g.fillStyle = '#0a1a1f'; g.fillRect(p.x + 4, p.y, p.w - 8, p.h);
      g.strokeStyle = '#7fc4c0'; g.lineWidth = 3; g.beginPath(); g.moveTo(p.x + 6, 470);
      for (let y = 430; y >= Math.max(0, p.y); y -= 36) g.quadraticCurveTo(p.x + (y % 72 ? -8 : p.w + 8), y + 18, p.x + p.w / 2, y); g.stroke();
    }
    g.strokeStyle = '#8fe0d8'; g.lineWidth = 2;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(8204 + k * 9, 0); for (let y = 47; y <= 470; y += 47) g.quadraticCurveTo(8204 + k * 9 + Math.sin(t * 3 + y + k) * 14, y - 23, 8204 + k * 9, y); g.stroke(); }
    g.fillStyle = '#1d4046'; g.beginPath(); g.moveTo(6130, 470); g.quadraticCurveTo(6135, 425, 6152, 428); g.quadraticCurveTo(6178, 430, 6176, 470); g.fill(); // Tobin
    g.fillStyle = '#e8edf4'; g.beginPath(); g.ellipse(6150, 426, 14, 10, 0.1, 0, 7); g.fill();
    g.strokeStyle = '#05080f'; for (const x of [6145, 6156]) { g.beginPath(); g.arc(x, 426, 3.5, 0, 7); g.stroke(); }
  }
  return { SPAWNS, solidos, atualizar, desenhar, reiniciar() { onda = false; }, emLuta: () => onda };
})();
