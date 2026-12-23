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
  const torres = (cor, passo, alt) => camada(g => {
    for (let x = 0; x < L; x += passo) {
      const w = passo * 0.55, topo = RC.H - alt - r(20, 150);
      g.fillStyle = cor; g.beginPath(); g.moveTo(x, RC.H); g.lineTo(x, topo); g.quadraticCurveTo(x + w / 2, topo - 110, x + w, topo); g.lineTo(x + w, RC.H); g.fill();
      g.fillStyle = '#6fb4e044'; for (let y = topo + 10; y < 430; y += 60) { g.beginPath(); g.moveTo(x + w / 2 - 7, y + 26); g.lineTo(x + w / 2 - 7, y + 8); g.arc(x + w / 2, y + 8, 7, Math.PI, 0); g.lineTo(x + w / 2 + 7, y + 26); g.fill(); }
    }
  });
  const raizame = (cor, passo, esp) => camada(g => {
    g.strokeStyle = cor; g.lineCap = 'round';
    for (let x = 0; x < L; x += passo) for (let k = 0; k < 3; k++) {
      g.lineWidth = esp / (k + 1); g.beginPath(); g.moveTo(x + passo / 2, k === 1 ? RC.H : 0);
      g.bezierCurveTo(x + r(0, passo), r(150, 250), x + r(0, passo), r(250, 380), x + r(20, passo - 20), k === 1 ? r(180, 300) : r(300, 470)); g.stroke();
    }
  });
  let camadas, mata, mina, urbe, nucleo, poeira;
  const vigas = (cor, passo, esp) => camada(g => {
    for (let x = 0; x < L; x += passo) {
      g.strokeStyle = cor; g.lineWidth = esp; g.beginPath(); g.moveTo(x + 20, RC.H); g.lineTo(x + 34, 140); g.moveTo(x + passo - 40, RC.H); g.lineTo(x + passo - 54, 140);
      g.moveTo(x, 150); g.quadraticCurveTo(x + passo / 2, 128, x + passo - 20, 150); g.moveTo(x + 32, 220); g.lineTo(x + 110, 142); g.stroke();
      g.fillStyle = '#a9d8f5'; for (let k = 0; k < 4; k++) { const cx = x + r(50, passo - 60), cy = r(200, 430); g.beginPath(); g.moveTo(cx, cy - 9); g.lineTo(cx + 3, cy); g.lineTo(cx, cy + 6); g.lineTo(cx - 3, cy); g.fill(); }
    }
  });
  const troncos = (cor, passo, larg, brilho) => camada(g => {
    for (let x = 0; x < L; x += passo) {
      const meio = x + passo / 2;
      g.fillStyle = cor; g.beginPath(); g.moveTo(meio - larg, RC.H); g.bezierCurveTo(meio + 30, 380, meio - 50, 230, meio - 8, 0);
      g.lineTo(meio + larg * 0.6, 0); g.bezierCurveTo(meio, 220, meio + 80, 370, meio + larg, RC.H); g.fill();
      for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(meio + r(-90, 90), r(0, 60), r(60, 110), r(30, 60), 0, 0, 7); g.fill(); }
      g.fillStyle = brilho; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(meio + r(-70, 70), r(180, 440), 6, 3, 0, Math.PI, 0); g.fill(); }
    }
  });
  return {
    iniciar() {
      camadas = [[arcos('#12213a', 420, 200, 60), 0.2], [arcos('#0c172a', 460, 170, 80), 0.5], [chao(), 1]];
      mata = [[troncos('#0f2b30', 240, 26, '#4fa9a0'), 0.2], [troncos('#091c21', 400, 40, '#9ff0e4'), 0.5]];
      mina = [[vigas('#1c222d', 240, 14), 0.2], [vigas('#11161f', 400, 24), 0.5]];
      urbe = [[torres('#102b42', 200, 250), 0.2], [torres('#0a1d30', 300, 180), 0.5]];
      nucleo = [[raizame('#1b1b36', 240, 16), 0.2], [raizame('#121228', 400, 28), 0.5]];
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
      const floresta = Math.max(0, Math.min(1, (camera - 5500) / 500));
      if (floresta) {
        g.globalAlpha = floresta; g.fillStyle = '#0b2126'; g.fillRect(0, 0, RC.W, RC.H);
        for (const [img, fator] of [...mata, camadas[2]]) for (let k = -(((camera * fator) % L) + L) % L; k < RC.W; k += L) g.drawImage(img, k, 0);
        g.globalAlpha = 1;
      }
      const fundo = Math.max(0, Math.min(1, (camera - 8800) / 500));
      if (fundo) {
        g.globalAlpha = fundo; g.fillStyle = '#0c0f15'; g.fillRect(0, 0, RC.W, RC.H);
        for (const [img, fator] of [...mina, camadas[2]]) for (let k = -(((camera * fator) % L) + L) % L; k < RC.W; k += L) g.drawImage(img, k, 0);
        g.globalAlpha = 1;
      }
      const agua = Math.max(0, Math.min(1, (camera - 12500) / 500));
      if (agua) {
        g.globalAlpha = agua; g.fillStyle = '#07182a'; g.fillRect(0, 0, RC.W, RC.H);
        for (const [img, fator] of [...urbe, camadas[2]]) for (let k = -(((camera * fator) % L) + L) % L; k < RC.W; k += L) g.drawImage(img, k, 0);
        g.strokeStyle = '#9fd4f433'; g.lineWidth = 2; // reflexos da água
        for (let y = 60; y < 440; y += 90) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= RC.W; x += 80) g.quadraticCurveTo(x + 40, y + Math.sin(tempo * 2 + x + y) * 9, x + 80, y); g.stroke(); }
        g.globalAlpha = 1;
      }
      const centro = Math.max(0, Math.min(1, (camera - 16500) / 500));
      if (centro) {
        g.globalAlpha = centro; g.fillStyle = '#0a0a1c'; g.fillRect(0, 0, RC.W, RC.H);
        g.fillStyle = `rgba(120,140,255,${0.05 + Math.pow(Math.max(0, Math.sin(tempo * 3)), 6) * 0.07})`; g.fillRect(0, 0, RC.W, RC.H);
        for (const [img, fator] of [...nucleo, camadas[2]]) for (let k = -(((camera * fator) % L) + L) % L; k < RC.W; k += L) g.drawImage(img, k, 0);
        g.globalAlpha = 1;
      }
      if (!RC.salvar.config.particulas) return;
      g.fillStyle = '#bfe0ff';
      for (const p of poeira) { g.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(p.f)); g.beginPath(); g.arc(p.x, p.y, p.t, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
  };
})();
