// Dois comportamentos: rastejante patrulha; vigia alado paira e mergulha.
RC.inimigos = (() => {
  const lista = [], esporos = [], sangue = [];
  const novo = (tipo, x, y, min, max) => ({ tipo, x, y, x0: x, y0: y, min, max, dir: -1, vida: tipo === 'vigia' || tipo === 'medusa' ? 3 : tipo === 'sentinela' ? 5 : tipo === 'sombra' ? 6 : tipo === 'olho' ? 4 : tipo === 'besouro' ? 4 : 3, vy: 0,
    golpe: 0, dano: 0, recuo: 0, t: x % 7, fim: 0, partes: [] });
  function iniciar(spawns) {
    lista.length = 0; esporos.length = 0; sangue.length = 0;
    lista.push(...spawns.map(p => novo(...p)));
  }
  function atualizar(dt) {
    const j = RC.jogador, a = j.a, golpe = j.areaGolpe();
    for (const p of sangue) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; p.t -= dt; if (p.y >= 470) { p.y = 470; p.vy *= -0.2; p.vx *= 0.7; } }
    for (let n = sangue.length - 1; n >= 0; n--) if (sangue[n].t <= 0) sangue.splice(n, 1);
    for (const p of esporos) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g ?? 900) * dt; if (p.t !== undefined && (p.t -= dt) < 0) p.y = 999;
      if (Math.hypot(a.x - p.x, a.y - 24 - p.y) < 22) { j.ferir(p.x); p.y = 999; }
    }
    for (let n = esporos.length - 1; n >= 0; n--) if (esporos[n].y > 470) esporos.splice(n, 1);
    for (const i of lista) {
      if (i.vida <= 0) { i.fim += dt; for (const p of i.partes) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 1500 * dt; p.r += p.vr * dt; if (p.y > 470) { p.y = 470; p.vy *= -0.18; p.vx *= 0.82; } } continue; }
      i.t += dt; i.dano -= dt;
      const dx = a.x - i.x, dy = a.y - 25 - i.y, d = Math.hypot(dx, dy) || 1;
      if (i.recuo) { i.x += i.recuo * dt; i.recuo *= 0.85; if (Math.abs(i.recuo) < 10) i.recuo = 0; }
      else if (i.tipo === 'saltador') {
        if (i.y >= 470 && i.t % 1.6 < dt) { i.vy = -460; i.dir = Math.sign(dx) || 1; }
        i.vy += 1300 * dt; i.y = Math.min(470, i.y + i.vy * dt);
        if (i.y < 470 && d < 400) i.x = Math.max(i.min, Math.min(i.max, i.x + i.dir * 170 * dt));
      } else if (i.tipo === 'esporo') {
        i.dir = Math.sign(dx) || 1;
        if (i.t % 2.4 < dt && d < 420) esporos.push({ x: i.x, y: i.y - 30, vx: dx * 0.9, vy: -430 });
      } else if (i.tipo === 'sombra') { // dissolve e reaparece perto de Aren
        if (i.t % 3 < dt && d < 500) i.x = a.x + (i.t % 6 < 3 ? 120 : -120);
        if (i.t % 3 > 0.7 && d < 500) i.x += Math.sign(dx) * 95 * dt;
      } else if (i.tipo === 'olho') {
        i.dir = Math.sign(dx) || 1; i.y = i.y0 + Math.sin(i.t * 2) * 30;
        if (i.t % 2.8 < dt && d < 480) esporos.push({ x: i.x, y: i.y, vx: dx / d * 250, vy: dy / d * 250, g: 0, t: 3 });
      } else if (i.tipo === 'medusa') { // sobe e desce, avançando em pulsos
        const pulso = Math.max(0, Math.sin(i.t * 3));
        if (d < 340) { i.x += dx / d * 150 * pulso * dt; i.y += dy / d * 150 * pulso * dt; }
        i.y = Math.min(440, i.y + (1 - pulso) * 20 * dt);
      } else if (i.tipo === 'sentinela') { // mira parada, depois investe com a lança
        const fase = i.t % 2.6;
        if (fase < 1.4) i.dir = Math.sign(dx) || 1;
        else if (fase > 1.9 && Math.abs(dx) < 420) i.x = Math.max(i.min, Math.min(i.max, i.x + i.dir * 360 * dt));
      } else if (i.tipo === 'mineiro') {
        i.dir = Math.sign(dx) || 1;
        if (i.t % 2 < dt && d < 450) esporos.push({ x: i.x, y: i.y - 26, vx: i.dir * 330, vy: 0, g: 0, t: 1.6 });
      } else if (i.tipo === 'rastejante' || i.tipo === 'besouro') {
        const alerta = Math.abs(dx) < 180 && Math.abs(a.y - i.y) < 50;
        const lado = Math.sign(dx) || 1;
        i.vira = alerta && lado !== i.dir ? (i.vira || 0) + dt : 0;
        if (alerta && (i.tipo !== 'besouro' || i.vira > 0.7)) i.dir = lado;
        i.x += i.dir * (alerta ? 115 : 55) * dt;
        if (i.x < i.min) i.dir = 1; if (i.x > i.max) i.dir = -1;
      } else {
        const caca = d < 280 && a.vida > 0 && i.t % 3 > 1; // pausa entre mergulhos
        const tx = caca ? a.x : i.x0, ty = caca ? a.y - 25 : i.y0 + Math.sin(i.t * 2) * 18;
        const m = Math.hypot(tx - i.x, ty - i.y) || 1, v = Math.min(caca ? 170 : 90, m / dt);
        i.x += (tx - i.x) / m * v * dt; i.y += (ty - i.y) / m * v * dt; i.dir = Math.sign(dx) || 1;
      }
      if (i.tipo === 'rastejante' || i.tipo === 'besouro') i.x = Math.max(i.min, Math.min(i.max, i.x));
      const voa = ['vigia', 'medusa', 'olho'].includes(i.tipo), topo = voa ? i.y - 16 : i.y - 26, base = topo + (voa ? 32 : 26);
      if (golpe && i.golpe !== golpe.id && i.x + 20 > golpe.x && i.x - 20 < golpe.x + golpe.w && base > golpe.y && topo < golpe.y + golpe.h) {
        a.energia = Math.min(99, a.energia + 11); i.golpe = golpe.id;
        // a carapaça do besouro rebate golpes pela frente
        if (i.tipo === 'besouro' && a.dir === -i.dir) { a.vx = -a.dir * 220; continue; }
        i.vida -= j.forca(); i.dano = 0.15; i.recuo = a.dir * 320; espirrar(i.x, i.y - 16, i.vida <= 0 ? 12 : 6); if (i.vida <= 0) dividir(i);
      } else if (Math.abs(a.x - i.x) < 28 && a.y > topo && a.y - a.h < base) j.ferir(i.x);
    }
  }
  function espirrar(x, y, n) { for (let k = 0; k < n && sangue.length < 90; k++) { const r = Math.random() * 6.28, v = 45 + Math.random() * 180; sangue.push({ x, y, vx: Math.cos(r) * v, vy: Math.sin(r) * v - 90, t: 0.3 + Math.random() * 0.35 }); } }
  function dividir(i) { if (i.partes.length) return; i.partes = [{ x: i.x - 7, y: i.y - 18, vx: -90, vy: -260, r: 0, vr: -5 }, { x: i.x + 7, y: i.y - 18, vx: 90, vy: -220, r: 0, vr: 5 }]; }
  function desenhar(g) {
    g.fillStyle = '#8fe0d8'; for (const p of esporos) { g.beginPath(); g.arc(p.x, p.y, 7, 0, 7); g.fill(); }
    g.fillStyle = '#b83b4b'; for (const p of sangue) { g.globalAlpha = Math.max(0, p.t * 2.5); g.beginPath(); g.arc(p.x, p.y, 1.5 + p.t * 2, 0, 7); g.fill(); } g.globalAlpha = 1;
    for (const i of lista) {
      if (i.fim > 0.5 || Math.abs(i.x - RC.jogador.a.x) > 1400) continue;
      if (i.vida <= 0) { for (const p of i.partes) { g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = '#702d43'; g.strokeStyle = '#c56b79'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-10, 0); g.lineTo(0, -14); g.lineTo(10, 0); g.lineTo(0, 7); g.closePath(); g.fill(); g.stroke(); g.restore(); } continue; }
      g.save(); g.translate(i.x, i.y); g.globalAlpha = 1 - i.fim * 2; g.scale(i.dir * (1 + i.fim), 1 + i.fim);
      const cores = { saltador: '#493753', esporo: '#244d4c', besouro: '#3d354a', sombra: '#1d2949', olho: '#263d58', medusa: '#23495a', sentinela: '#3d465b', mineiro: '#4a3e43', rastejante: '#263f3b', vigia: '#263b57' };
      const cor = i.dano > 0 ? '#e8f6ff' : (cores[i.tipo] || '#17253d');
      g.fillStyle = cor; g.strokeStyle = '#89acd0'; g.lineWidth = 1.7; g.beginPath();
      if (i.tipo === 'saltador') {
        const h = i.y < 470 ? 40 : 24;
        g.moveTo(-18, -6); g.quadraticCurveTo(-14, -h, 0, -h); g.quadraticCurveTo(20, -h + 4, 20, -8); g.quadraticCurveTo(4, 0, -18, -6); g.fill(); g.stroke();
        for (const x of [-12, 8]) { g.beginPath(); g.moveTo(x, -8); g.lineTo(x - 12, -18); g.lineTo(x - 8, 0); g.stroke(); }
      } else if (i.tipo === 'esporo') {
        g.moveTo(-10, 0); g.quadraticCurveTo(-4, -16, -22, -20); g.bezierCurveTo(-18, -42, 18, -42, 22, -20); g.quadraticCurveTo(4, -16, 10, 0); g.fill(); g.stroke();
      } else if (i.tipo === 'besouro') {
        g.moveTo(-22, -5); g.bezierCurveTo(-22, -34, 16, -36, 20, -20); g.lineTo(34, -26); g.quadraticCurveTo(28, -8, 20, -5); g.closePath(); g.fill(); g.stroke();
        g.moveTo(-4, -30); g.quadraticCurveTo(2, -18, -2, -5); g.stroke();
      } else if (i.tipo === 'sombra') {
        g.globalAlpha *= Math.min(1, (i.t % 3) / 0.7);
        g.moveTo(-18, 0); g.lineTo(-8, -18); g.quadraticCurveTo(-14, -48, 4, -46); g.quadraticCurveTo(24, -36, 10, -18); g.lineTo(20, 0); g.lineTo(0, -8); g.closePath(); g.fill(); g.stroke();
      } else if (i.tipo === 'olho') {
        g.moveTo(-24, 0); g.quadraticCurveTo(0, -30, 24, 0); g.quadraticCurveTo(0, 30, -24, 0); g.fill(); g.stroke();
      } else if (i.tipo === 'medusa') {
        g.moveTo(-18, 2); g.bezierCurveTo(-20, -24, 20, -24, 18, 2); g.closePath(); g.fill(); g.stroke();
        for (const x of [-10, 0, 10]) { g.beginPath(); g.moveTo(x, 2); g.quadraticCurveTo(x + Math.sin(i.t * 6 + x) * 8, 14, x, 26); g.stroke(); }
      } else if (i.tipo === 'sentinela') {
        g.moveTo(-14, 0); g.quadraticCurveTo(-8, -46, 4, -42); g.quadraticCurveTo(20, -30, 12, 0); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(-12, -16); g.lineTo(34 + (i.t % 2.6 > 1.4 ? 8 : -6), -20); g.stroke();
      } else if (i.tipo === 'mineiro') {
        g.moveTo(-13, 0); g.quadraticCurveTo(-14, -30, 0, -30); g.quadraticCurveTo(14, -30, 13, 0); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(-10, -30); g.quadraticCurveTo(6, -52, 24, -30); g.stroke();
      } else if (i.tipo === 'rastejante') {
        g.moveTo(-24, -5); g.bezierCurveTo(-22, -30, -8, -24, -6, -35); g.quadraticCurveTo(0, -23, 7, -30);
        g.bezierCurveTo(22, -26, 27, -12, 23, -4); g.quadraticCurveTo(0, 2, -24, -5); g.fill(); g.stroke();
        for (const x of [-14, -2, 11]) { g.beginPath(); g.moveTo(x, -4); g.quadraticCurveTo(x + 6, -3, x + Math.sin(i.t * 12 + x) * 5, 0); g.stroke(); }
      } else {
        const asa = Math.sin(i.t * 14) * 14;
        g.moveTo(0, -14); g.quadraticCurveTo(-18, -24 - asa, -38, -asa); g.quadraticCurveTo(-20, -4, -9, 6);
        g.quadraticCurveTo(0, 24, 9, 6); g.quadraticCurveTo(20, -4, 38, -asa); g.quadraticCurveTo(18, -24 - asa, 0, -14); g.fill(); g.stroke();
      }
      // Detalhes secundários tornam cada família reconhecível mesmo à distância.
      g.save(); g.globalAlpha *= 0.8; g.strokeStyle = '#b9e6ff88'; g.lineWidth = 1;
      if (i.tipo === 'besouro') { g.beginPath(); g.moveTo(5, -29); g.lineTo(12, -17); g.lineTo(6, -6); g.stroke(); g.beginPath(); g.arc(17, -20, 4, 0, 7); g.stroke(); }
      if (i.tipo === 'sentinela') { g.fillStyle = '#d8b879'; g.fillRect(27, -23, 7, 5); g.beginPath(); g.moveTo(-5, -38); g.lineTo(3, -31); g.stroke(); }
      if (i.tipo === 'mineiro') { g.strokeStyle = '#e9c879'; g.beginPath(); g.arc(0, -31, 15, Math.PI, 0); g.stroke(); g.fillStyle = '#f1d78b'; g.beginPath(); g.arc(7, -42, 3, 0, 7); g.fill(); }
      if (i.tipo === 'esporo' || i.tipo === 'medusa') { g.fillStyle = '#8fe0d8aa'; g.beginPath(); g.arc(0, -20, 4 + Math.sin(i.t * 4) * 1.5, 0, 7); g.fill(); }
      if (i.tipo === 'sombra') { g.strokeStyle = '#7f93ff88'; g.beginPath(); g.moveTo(-8, -42); g.lineTo(0, -32); g.lineTo(8, -42); g.stroke(); }
      g.restore();
      g.fillStyle = i.dano > 0 ? '#ffffff' : '#8fd3ff'; const y = ['vigia', 'medusa', 'olho'].includes(i.tipo) ? -2 : -16;
      for (const x of [5, 14]) { g.beginPath(); g.ellipse(x - (y === -2 ? 9 : 0), y, 2, 3.5, 0, 0, 7); g.fill(); }
      g.restore();
    }
  }
  return { lista, iniciar, atualizar, desenhar, sangrar: espirrar, dividir };
})();
