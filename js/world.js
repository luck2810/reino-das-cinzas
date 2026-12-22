// Geometria sólida do Santuário Esquecido e seu desenho em pedra.
RC.mundo = (() => {
  const largura = 4800, solidos = [];
  const caixa = ([x, y, w, h]) => ({ x, y, w, h });
  const fixos = [[-60, -400, 60, 1000], [largura, -400, 60, 1000], [-60, 470, largura + 120, 200],
    [330, 390, 150, 24], [560, 315, 150, 24], [830, 250, 180, 24], [1220, 405, 70, 65],
    [2080, 390, 130, 24], [2240, 312, 120, 24], [2420, 242, 150, 24],
    [2600, 370, 190, 24], [2600, 394, 26, 76], [3480, 370, 180, 24], [4560, 385, 140, 24], [4712, 240, 88, 24]];
  function montar(extras) { solidos.length = 0; solidos.push(...fixos.map(caixa), ...extras); }
  function desenhar(g) {
    for (const s of solidos.slice(3)) {
      if (s.oculto) continue;
      g.fillStyle = '#080e1a'; g.beginPath(); g.moveTo(s.x, s.y + 3);
      g.quadraticCurveTo(s.x + s.w / 2, s.y - 3, s.x + s.w, s.y + 3);
      g.quadraticCurveTo(s.x + s.w - 3, s.y + s.h * 0.8, s.x + s.w - 6, s.y + s.h);
      g.quadraticCurveTo(s.x + s.w / 2, s.y + s.h + 5, s.x + 5, s.y + s.h);
      g.quadraticCurveTo(s.x + 2, s.y + s.h * 0.7, s.x, s.y + 3); g.fill();
      g.strokeStyle = '#8aa6c8'; g.lineWidth = 2; g.beginPath(); g.moveTo(s.x + 2, s.y + 2);
      g.quadraticCurveTo(s.x + s.w / 2, s.y - 3, s.x + s.w - 2, s.y + 2); g.stroke();
    }
  }
  montar([]);
  return { largura, solidos, montar, desenhar };
})();
