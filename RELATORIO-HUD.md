# Revisão do HUD e levantamento de habilidades

## Correções feitas no HUD

O canto superior direito foi dividido em três faixas. O botão Pausar fica isolado no topo. Mapa e Inventário ocupam uma grade própria logo abaixo. As habilidades touch ficam em um painel separado, abaixo da navegação, com três colunas e espaçamento fixo.

Os botões de habilidade não usam mais posições absolutas independentes. Isso impede que Lâmina, Escudo e Curar se sobreponham quando aparecem juntos. Cada botão tem área de toque própria, tamanho proporcional à largura da tela e texto centralizado.

Joystick, pulo, ataque e esquiva continuam nas áreas inferiores. O joystick permanece à esquerda. Pulo, ataque e esquiva ficam agrupados à direita, com posições calculadas a partir do tamanho do botão de pulo. As margens respeitam as áreas seguras do aparelho.

Em telas com largura de até 360 px, o HUD reduz a grade e o tamanho dos textos. O painel de navegação e o painel de habilidades continuam separados. A identidade visual foi preservada com as cores azuladas, bordas translúcidas, textura de pedra/metal, brilho interno e sombras do jogo.

## Arquivos modificados

- `css/style.css`: novo layout responsivo do HUD, grade de navegação, painel de habilidades, tamanhos fluidos e regra para telas estreitas.
- `js/touch.js`: agrupamento das habilidades em um painel próprio. Os comandos e eventos existentes foram preservados.

## Habilidades e ações existentes

| Nome | Efeito | Ativação | Recarga ou custo | Estado real |
|---|---|---|---|---|
| Pulo | Salto vertical com altura controlável ao soltar o botão antes do topo. Usa buffer e coyote time. | Espaço, botão Pular | Sem recarga. | Implementado e funcional desde o início. |
| Salto Etéreo | Segundo salto no ar. | Espaço novamente após desbloquear `salto`. | Sem recarga própria. Consome o salto aéreo disponível até tocar o chão. | Implementado e funcional. Começa bloqueado e é liberado no altar em `x=4420`. |
| Ataque | Golpe corpo a corpo na direção do personagem. | J ou botão Atacar. | Janela de ataque de `0,18 s` e recarga de `0,36 s`. | Implementado e funcional. Disponível desde o início. |
| Esquiva | Deslocamento rápido horizontal. | Shift ou botão Esquivar. | Duração de `0,18 s` e espera de `0,65 s`. | Implementado e funcional desde o início. |
| Investida Espectral | Melhora a esquiva para `0,26 s` e permite atravessar véus marcados como `veu`. | Shift ou botão Esquivar, após desbloquear `investida`. | Usa a espera normal da esquiva: `0,65 s`. | Implementado e funcional. Começa bloqueado e é liberado no altar em `x=4100`. |
| Lâmina Astral | Cria um projétil horizontal que causa dano aos inimigos e interage com alguns obstáculos. | K ou botão Lâmina. | Custa 33 de energia. O projétil dura `0,7 s`. Não há recarga separada. | Implementado e funcional. Começa bloqueada e é liberada no altar em `x=4756, y=240`. O botão touch só aparece após o desbloqueio. |
| Escudo do Guardião | Enquanto segurado, o escudo absorve um golpe e concede invulnerabilidade temporária. | S, botão Escudo ou controle equivalente. | Custa 11 de energia ao bloquear um golpe. Não drena energia apenas por permanecer segurado. | Implementado e funcional. Começa bloqueado, depende do cristal e é liberado no altar em `x=1880`. O botão touch só aparece após o desbloqueio. |
| Cura | Recupera uma vida quando o personagem está no chão e abaixo da vida máxima. | Q ou botão Curar. | Custa 33 de energia. O custo cai para 22 quando a relíquia da Rainha está ativa. | Implementado e funcional. Não depende de altar de habilidade. O botão touch fica disponível, mas a ação só funciona quando as condições são atendidas. |
| Descer andaime | Desce voluntariamente de uma plataforma one-way. | Baixo + Espaço. | Sem recarga. | Implementado e funcional. É uma mecânica de plataforma, não uma habilidade desbloqueável. |

Mapa, Inventário, Interagir e Pausar são comandos de interface ou exploração. Eles não são habilidades de combate e não foram contabilizados como habilidades.

## Habilidades bloqueadas, incompletas ou apenas visuais

As quatro habilidades coletáveis — Investida Espectral, Salto Etéreo, Lâmina Astral e Escudo do Guardião — têm lógica de desbloqueio, efeito em jogo e persistência no estado salvo. Elas não são apenas elementos visuais.

Nenhuma habilidade listada acima está apenas desenhada sem lógica. O altar mostra o ponto de aquisição e a mensagem correspondente, enquanto a lógica de uso está nos sistemas de jogador e habilidades.

No início de um jogo novo, as quatro habilidades coletáveis aparecem bloqueadas. Lâmina e Escudo também têm seus botões touch ocultos até o desbloqueio. Pulo, ataque, esquiva e cura são ações disponíveis conforme suas condições normais.

## Teste do HUD em resolução de celular

O HUD foi carregado com ponteiro touch simulado. A navegação foi medida em uma grade separada das habilidades. Os três botões de habilidade foram medidos com largura de aproximadamente 67 px no viewport de teste e sem sobreposição entre si.

A medição final confirmou que Mapa/Inventário não se sobrepõem às habilidades. Pausar também ficou separado da navegação. As regras de largura estreita foram verificadas no CSS para telas de até 360 px.

Não foram alteradas a movimentação, a física, os inimigos, os chefes, o balanceamento ou os efeitos das habilidades.
