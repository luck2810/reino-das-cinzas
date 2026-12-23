// Geometria sólida do Santuário Esquecido e seu desenho em pedra.
RC.mundo = (() => {
  const largura = 20900, solidos = [];
  const caixa = ([x, y, w, h]) => ({ x, y, w, h });
  const plataforma = ([x, y, w, h]) => ({ x, y, w, h, oneWay: true });
  const fixos = [[-60, -400, 60, 1000], [largura, -400, 60, 1000], [-60, 470, largura + 120, 200],
    [330, 390, 150, 24], [560, 315, 150, 24], [830, 250, 180, 24], [1220, 405, 70, 65],
    [2080, 390, 130, 24], [2240, 312, 120, 24], [2420, 242, 150, 24],
    [2600, 370, 190, 24], [2600, 394, 26, 76], [3480, 370, 180, 24], [4560, 385, 140, 24], [4712, 240, 88, 24],
    [6300, 390, 140, 24], [6460, 300, 140, 24], [6800, 370, 190, 24], [6800, 394, 26, 76], [7400, 300, 70, 170], [7600, 390, 130, 24], [7820, 318, 130, 24],
    [9940, 392, 100, 24], [10070, 320, 100, 24], [10800, 370, 190, 24], [10800, 394, 26, 76], [11380, 388, 120, 24], [11540, 308, 120, 24],
    [13700, 390, 120, 24], [13860, 310, 120, 24], [14500, 370, 190, 24], [14500, 394, 26, 76], [15300, 300, 70, 170], [15450, 250, 120, 24],
    [17700, 390, 120, 24], [17860, 310, 120, 24], [18500, 370, 190, 24], [18500, 394, 26, 76], [19300, 300, 70, 170], [19450, 250, 120, 24]];
  function montar(extras) {
    solidos.length = 0;
    // As caixas de 24 px são andaimes: atravessa-se por baixo, mas pousa-se por cima.
    solidos.push(...fixos.map((v, i) => i > 2 && v[3] === 24 ? plataforma(v) : caixa(v)), ...extras);
  }
  const aleatorio = n => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
  function texturaPedra(g, s, i) {
    const grad = g.createLinearGradient(0, s.y, 0, s.y + s.h);
    grad.addColorStop(0, s.oneWay ? '#1b3550' : '#101b2c');
    grad.addColorStop(0.34, '#0d1a2b'); grad.addColorStop(1, '#050a14');
    g.fillStyle = grad; g.beginPath(); g.moveTo(s.x, s.y + 3);
    g.quadraticCurveTo(s.x + s.w / 2, s.y - 3, s.x + s.w, s.y + 3);
    g.lineTo(s.x + s.w - 5, s.y + s.h); g.lineTo(s.x + 5, s.y + s.h); g.closePath(); g.fill();
    // Veios e blocos irregulares dão volume sem transformar a plataforma em uma parede.
    g.save(); g.globalAlpha = 0.28; g.strokeStyle = s.oneWay ? '#6b9ac1' : '#3e5a76'; g.lineWidth = 1;
    for (let x = s.x + 15; x < s.x + s.w - 5; x += 26 + aleatorio(i + x) * 18) {
      g.beginPath(); g.moveTo(x, s.y + 7); g.lineTo(x - 3, s.y + s.h - 4); g.stroke();
    }
    for (let x = s.x + 9; x < s.x + s.w - 8; x += 31) {
      g.beginPath(); g.moveTo(x, s.y + 11 + aleatorio(i + x) * 5); g.lineTo(x + 10, s.y + 13); g.stroke();
    }
    g.restore();
    g.strokeStyle = s.oneWay ? '#a9d9ee' : '#7189a7'; g.lineWidth = s.oneWay ? 2.4 : 1.5;
    g.beginPath(); g.moveTo(s.x + 2, s.y + 2); g.quadraticCurveTo(s.x + s.w / 2, s.y - 3, s.x + s.w - 2, s.y + 2); g.stroke();
    if (s.oneWay) {
      g.strokeStyle = '#78c7e766'; g.lineWidth = 1; g.beginPath();
      g.moveTo(s.x + 8, s.y + s.h - 2); g.lineTo(s.x + s.w - 8, s.y + s.h - 2); g.stroke();
    }
  }
  function desenhar(g) {
    for (const [i, s] of solidos.slice(3).entries()) {
      if (s.oculto) continue;
      texturaPedra(g, s, i);
    }
  }
  montar([]);
  return { largura, solidos, montar, desenhar };
})();
