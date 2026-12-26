# Acessibilidade · Chameleon.product

Meta: WCAG 2.2 nível AA, no jogo, nas aulas, na ementa e na página 404.

- **Teste automático do jogo** (`testes/acessibilidade.mjs`, roda no CI): axe-core com as regras WCAG 2.0, 2.1 e 2.2 A/AA e boas práticas em todas as telas (início, ajustes, mundo, diário, selos, certificado, revisão, "Já sei um pouco", projeto final aberto e fechado, aulas, ementa, 404), em cada tipo de pergunta e em um quadro de cada ferramenta (pergunta, aviso, erro e acerto), no fim de missão e de mundo e no parecer do projeto. Roda no computador (1280 × 900), no iPhone 13 e em 320 px, em português e inglês, com e sem animação. Também confere rolagem lateral (pela largura da tela, não da janela) e alvos de toque de pelo menos 24 px. O jogo só entra com zero problemas.
- **Teste da ementa** (`testes/ementa.mjs`): as mesmas regras, nas três larguras, com os mundos abertos.
- **Teclado e leitor de tela**: todas as opções são `input` reais (rádio, caixa, seleção) dentro de rótulos; os quadros usam campos com rótulo e `aria-invalid` na casa errada; o retorno de cada verificação é anunciado; a barra de progresso tem `aria-valuetext`.
- **Sem depender de cor**: certo e errado têm texto e símbolo; a casa errada do quadro tem borda e mensagem.
- **Movimento**: respeita "reduzir movimento" do sistema e tem opção própria nos ajustes; o camaleão para de respirar e piscar.
- **Texto maior e contraste alto** nos ajustes, guardados no navegador.
- **Aulas sem JavaScript**: cada mundo tem uma página estática com o conteúdo para ler (`aulas/`).
- Testes com pessoas e tecnologias assistivas ainda são necessários antes de declarar conformidade total.
