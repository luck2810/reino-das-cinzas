// Espaço de nomes, gerenciador de cenas e laço com passo fixo.
const RC = window.RC = {
  W: 960, H: 540, PASSO: 1 / 60,
  cenas: {}, atual: null,
  registrar(nome, cena) { this.cenas[nome] = cena; },
  ir(nome) {
    if (!this.cenas[nome]) throw new Error('Cena inexistente: ' + nome);
    this.atual?.sair?.();
    this.atual = this.cenas[nome];
    this.atual.entrar?.();
  },
  iniciarLaco() {
    let antes = performance.now(), acumulado = 0;
    const quadro = agora => {
      // limite evita salto de física ao voltar de outra aba
      acumulado += Math.min((agora - antes) / 1000, 0.1);
      antes = agora;
      while (acumulado >= RC.PASSO) {
        RC.atual.atualizar?.(RC.PASSO);
        RC.entrada.limpar();
        acumulado -= RC.PASSO;
      }
      RC.render.desenhar(RC.atual);
      requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);
  }
};
