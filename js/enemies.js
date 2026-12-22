// Dois comportamentos: rastejante patrulha; vigia alado paira e mergulha.
RC.inimigos = (() => {
  const lista = [];
  const novo = (tipo, x, y, min, max) => ({ tipo, x, y, x0: x, y0: y, min, max, dir: -1, vida: tipo === 'rastejante' ? 3 : 2,
    golpe: 0, dano: 0, recuo: 0, t: x % 7, fim: 0 });
  function iniciar(spawns) {
    lista.length = 0;
    lista.push(...spawns.map(p => novo(...p)));
  }
  function atualizar(dt) {
    const j = RC.jogador, a = j.a, golpe = j.areaGolpe();
    for (const i of lista) {
      if (i.vida <= 0) { i.fim += dt; continue; }
      i.t += dt; i.dano -= dt;
      const dx = a.x - i.x, dy = a.y - 25 - i.y, d = Math.hypot(dx, dy) || 1;
      if (i.recuo) { i.x += i.recuo * dt; i.recuo *= 0.85; if (Math.abs(i.recuo) < 10) i.recuo = 0; }
      else if (i.tipo === 'rastejante') {
        const alerta = Math.abs(dx) < 180 && Math.abs(a.y - i.y) < 50;
        if (alerta) i.dir = Math.sign(dx) || 1;
        i.x += i.dir * (alerta ? 115 : 55) * dt;
        if (i.x < i.min) i.dir = 1; if (i.x > i.max) i.dir = -1;
      } else {
        const caca = d < 280 && a.vida > 0 && i.t % 3 > 1; // pausa entre mergulhos
        const tx = caca ? a.x : i.x0, ty = caca ? a.y - 25 : i.y0 + Math.sin(i.t * 2) * 18;
        const m = Math.hypot(tx - i.x, ty - i.y) || 1, v = Math.min(caca ? 170 : 90, m / dt);
        i.x += (tx - i.x) / m * v * dt; i.y += (ty - i.y) / m * v * dt; i.dir = Math.sign(dx) || 1;
      }
      if (i.tipo === 'rastejante') i.x = Math.max(i.min, Math.min(i.max, i.x));
      const topo = i.tipo === 'rastejante' ? i.y - 26 : i.y - 16, base = topo + (i.tipo === 'rastejante' ? 26 : 32);
      if (golpe && i.golpe !== golpe.id && i.x + 20 > golpe.x && i.x - 20 < golpe.x + golpe.w && base > golpe.y && topo < golpe.y + golpe.h) {
        a.energia = Math.min(99, a.energia + 11); i.golpe = golpe.id; i.vida--; i.dano = 0.15; i.recuo = a.dir * 320;
      } else if (Math.abs(a.x - i.x) < 28 && a.y > topo && a.y - a.h < base) j.ferir(i.x);
    }
  }
  function desenhar(g) {
    for (const i of lista) {
      if (i.fim > 0.5) continue;
      g.save(); g.translate(i.x, i.y); g.globalAlpha = 1 - i.fim * 2; g.scale(i.dir * (1 + i.fim), 1 + i.fim);
      const cor = i.dano > 0 ? '#e8f6ff' : '#05080f';
      g.fillStyle = cor; g.strokeStyle = '#6f93bd'; g.lineWidth = 1.5; g.beginPath();
      if (i.tipo === 'rastejante') {
        g.moveTo(-24, -5); g.bezierCurveTo(-22, -30, -8, -24, -6, -35); g.quadraticCurveTo(0, -23, 7, -30);
        g.bezierCurveTo(22, -26, 27, -12, 23, -4); g.quadraticCurveTo(0, 2, -24, -5); g.fill(); g.stroke();
        for (const x of [-14, -2, 11]) { g.beginPath(); g.moveTo(x, -4); g.quadraticCurveTo(x + 6, -3, x + Math.sin(i.t * 12 + x) * 5, 0); g.stroke(); }
      } else {
        const asa = Math.sin(i.t * 14) * 14;
        g.moveTo(0, -14); g.quadraticCurveTo(-18, -24 - asa, -38, -asa); g.quadraticCurveTo(-20, -4, -9, 6);
        g.quadraticCurveTo(0, 24, 9, 6); g.quadraticCurveTo(20, -4, 38, -asa); g.quadraticCurveTo(18, -24 - asa, 0, -14); g.fill(); g.stroke();
      }
      g.fillStyle = '#8fd3ff'; const y = i.tipo === 'rastejante' ? -15 : -2;
      for (const x of [5, 14]) { g.beginPath(); g.ellipse(x - (y === -2 ? 9 : 0), y, 2, 3.5, 0, 0, 7); g.fill(); }
      g.restore();
    }
  }
  return { lista, iniciar, atualizar, desenhar };
})();
