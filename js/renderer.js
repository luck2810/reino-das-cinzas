// Resolução lógica fixa 960x540, cobrindo a tela sem distorcer.
RC.render = (() => {
  let tela, ctx, escala = 1, dx = 0, dy = 0, dpr = 1;
  function ajustar() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const w = innerWidth, h = innerHeight;
    tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr);
    escala = Math.max(w / RC.W, h / RC.H);
    // em tela estreita, limita o corte lateral
    escala = Math.min(escala, w / (RC.W * 0.6));
    dx = (w - RC.W * escala) / 2; dy = (h - RC.H * escala) / 2;
  }
  return {
    margemY: () => Math.max(0, -dy / escala),
    // largura lógica cortada em cada lado
    margem: () => Math.max(0, -dx / escala),
    iniciar(c) { tela = c; ctx = c.getContext('2d'); addEventListener('resize', ajustar); ajustar(); },
    desenhar(cena) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#04060b'; ctx.fillRect(0, 0, tela.width, tela.height);
      ctx.setTransform(escala * dpr, 0, 0, escala * dpr, dx * dpr, dy * dpr);
      cena.desenhar?.(ctx);
    }
  };
})();
