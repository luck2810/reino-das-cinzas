// Menus em HTML: acessíveis por mouse, toque e teclado.
RC.ui = (() => {
  const raiz = () => document.getElementById('ui');
  function el(tag, texto, classe) {
    const e = document.createElement(tag); if (texto) e.textContent = texto; if (classe) e.className = classe; return e;
  }
  function botao(texto, acao, desativado) {
    const b = el('button', texto); b.type = 'button'; b.disabled = !!desativado; b.onclick = acao; return b;
  }
  function mostrar(...itens) {
    const p = el('div', '', 'painel'); p.append(...itens); raiz().replaceChildren(p);
    p.querySelector('button:not(:disabled),input')?.focus({ preventScroll: true });
  }
  function opcao(nome, chave, tipo) {
    const l = el('label', nome), i = el('input'); i.type = tipo;
    if (tipo === 'checkbox') i.checked = RC.salvar.config[chave];
    else Object.assign(i, { min: 0, max: 1, step: 0.1, value: RC.salvar.config[chave] });
    i.oninput = () => { RC.salvar.definirConfig(chave, tipo === 'checkbox' ? i.checked : Number(i.value)); RC.som.volume(); };
    l.append(i); return l;
  }
  const configuracoes = voltar => mostrar(el('h2', 'Configurações'), opcao('Partículas', 'particulas', 'checkbox'),
    opcao('Brilho dos cristais', 'brilho', 'checkbox'), opcao('Volume', 'volume', 'range'), opcao('Tremor de impacto', 'tremor', 'checkbox'), botao('Voltar', voltar));
  return { raiz, el, botao, mostrar, configuracoes };
})();
