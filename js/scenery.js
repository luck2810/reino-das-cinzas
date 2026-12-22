// Santuário desenhado em vetor: camadas pré-renderizadas, paralaxe, luz e partículas.
RC.cenario = (() => {
  const L = 1200; // largura que se repete sem emenda
  let s = 7; const r = (a, b) => a + (s = (s * 16807) % 2147483647) / 2147483647 * (b - a);
  function camada(pintar) {
    const c = document.createElement('canvas'); c.width = L; c.height = RC.H;
    const g = c.getContext('2d'); pintar(g); return c;
  }
  function arcos(cor, base, alt, larg) {
    return camada(g => {
      g.fillStyle = cor;
      for (let x = 0; x < L; x += 300) {
        g.beginPath(); // coluna irregular com capitel
        g.moveTo(x + 20, RC.H); g.quadraticCurveTo(x + 40 + r(-8, 8), base, x + 25, base - alt);
        g.lineTo(x + 5, base - alt - 18); g.lineTo(x + 25 + larg, base - alt - 22);
        g.lineTo(x + 5 + larg, base - alt); g.quadraticCurveTo(x + larg - 10 + r(-8, 8), base, x + 10 + larg, RC.H);
        g.fill();
        g.beginPath(); // arco ogival quebrado
        g.moveTo(x + larg, base - alt); g.quadraticCurveTo(x + 130, base - alt - 150, x + 180, base - alt - 130);
        g.lineTo(x + 172, base - alt - 108); g.quadraticCurveTo(x + 130, base - alt - 115, x + larg, base - alt + 25);
        g.fill();
      }
    });
  }
  const chao = () => camada(g => {
    g.fillStyle = '#04070d'; g.beginPath(); g.moveTo(0, RC.H); g.lineTo(0, 470);
    for (let x = 60; x < L; x += 60) g.quadraticCurveTo(x - 30, r(455, 485), x, r(463, 477));
    g.quadraticCurveTo(L - 30, 462, L, 470); g.lineTo(L, RC.H); g.fill();
    g.strokeStyle = '#3d5878'; g.lineWidth = 1.5;
    for (let x = 8; x < L; x += 17) { g.beginPath(); g.moveTo(x, 478); g.quadraticCurveTo(x + r(-6, 6), 466, x + r(-12, 12), r(448, 466)); g.stroke(); }
    g.fillStyle = '#04070d';
    for (let x = 90; x < L - 90; x += 140) { g.beginPath(); g.moveTo(x - 14, 0); g.quadraticCurveTo(x, 40, x + r(-10, 10), r(60, 130)); g.quadraticCurveTo(x + 8, 40, x + 18, 0); g.fill(); }
  });
  let camadas, poeira;
  return {
    iniciar() {
      camadas = [[arcos('#12213a', 420, 200, 60), 0.2], [arcos('#0c172a', 460, 170, 80), 0.5], [chao(), 1]];
      poeira = Array.from({ length: 70 }, () => ({ x: r(0, RC.W), y: r(0, RC.H), v: r(5, 18), t: r(0.6, 2.4), f: r(0, 6) }));
    },
    atualizar(dt) {
      for (const p of poeira) {
        p.f += dt; p.y -= p.v * dt; p.x += Math.sin(p.f) * 6 * dt;
        if (p.y < -5) p.y = RC.H + 5;
      }
    },
    desenhar(g, camera, tempo) {
      const ceu = g.createLinearGradient(0, 0, 0, RC.H);
      ceu.addColorStop(0, '#070b14'); ceu.addColorStop(0.75, '#1d3354'); ceu.addColorStop(1, '#0a1220');
      g.fillStyle = ceu; g.fillRect(0, 0, RC.W, RC.H);
      camadas.forEach(([img, fator], i) => {
        const x = -(((camera * fator) % L) + L) % L;
        for (let k = x; k < RC.W; k += L) g.drawImage(img, k, 0);
        if (i === 1 && RC.salvar.config.brilho) { // cristal do santuário
          const cx = 690 - camera * 0.5 % L, cy = 300 + Math.sin(tempo * 1.3) * 8;
          const luz = g.createRadialGradient(cx, cy, 2, cx, cy, 210);
          luz.addColorStop(0, '#bfe6ffcc'); luz.addColorStop(0.12, '#5aa9e655'); luz.addColorStop(1, '#5aa9e600');
          g.fillStyle = luz; g.fillRect(cx - 210, cy - 210, 420, 420);
          g.fillStyle = '#e8f6ff'; g.beginPath(); g.moveTo(cx, cy - 26);
          g.quadraticCurveTo(cx + 15, cy - 4, cx, cy + 30); g.quadraticCurveTo(cx - 13, cy, cx, cy - 26); g.fill();
        }
      });
      if (!RC.salvar.config.particulas) return;
      g.fillStyle = '#bfe0ff';
      for (const p of poeira) { g.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(p.f)); g.beginPath(); g.arc(p.x, p.y, p.t, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
  };
})();
