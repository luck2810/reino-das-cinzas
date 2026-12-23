// Joystick analógico e botão de pulo, exibidos em telas de toque.
RC.toque = () => {
  if (!matchMedia('(pointer: coarse)').matches) return [];
  const e = RC.entrada, base = RC.ui.el('div', '', 'joystick'), pino = RC.ui.el('span');
  base.append(pino);
  let id = null;
  const mover = ev => {
    if (ev.pointerId !== id) return;
    const r = base.getBoundingClientRect();
    const v = Math.max(-1, Math.min(1, (ev.clientX - r.left - r.width / 2) / 40));
    pino.style.transform = `translateX(${v * 36}px)`;
    // inclinação leve caminha, inclinação total corre
    e.eixo = Math.abs(v) < 0.2 ? 0 : Math.abs(v) < 0.75 ? Math.sign(v) * 0.45 : Math.sign(v);
  };
  const parar = ev => { if (ev.pointerId === id) { id = null; e.eixo = 0; pino.style.transform = ''; } };
  base.onpointerdown = ev => { id = ev.pointerId; base.setPointerCapture(id); mover(ev); };
  base.onpointermove = mover; base.onpointerup = base.onpointercancel = parar;
  const pulo = RC.ui.botao(''); pulo.className = 'pulo';
  pulo.append(RC.ui.el('span', 'Pular', 'rotulo'), RC.ui.el('span', '', 'indicador-recarga'));
  pulo.onpointerdown = ev => { pulo.setPointerCapture(ev.pointerId); e.apertar('pular'); };
  pulo.onpointerup = pulo.onpointercancel = ev => { if (pulo.hasPointerCapture?.(ev.pointerId)) pulo.releasePointerCapture(ev.pointerId); e.soltar('pular'); };
  const acao = (nome, a, classe) => {
    const b = RC.ui.botao(''); b.className = classe;
    b.append(RC.ui.el('span', nome, 'rotulo'), RC.ui.el('span', '', 'indicador-recarga'));
    b.onpointerdown = ev => { b.setPointerCapture(ev.pointerId); e.apertar(a); };
    b.onpointerup = b.onpointercancel = ev => { if (b.hasPointerCapture?.(ev.pointerId)) b.releasePointerCapture(ev.pointerId); e.soltar(a); };
    return b;
  };
  const habilidades = RC.ui.el('div', '', 'habilidades');
  habilidades.append(acao('Lâmina', 'habilidade', 'lamina'), acao('Escudo', 'escudo', 'escudo'), acao('Curar', 'curar', 'cura'));
  return [base, pulo, acao('Atacar', 'atacar', 'golpe'), acao('Esquivar', 'esquivar', 'desvio'), habilidades];
};
