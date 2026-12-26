# Chameleon.product

**Discover. Build. Adapt.**

Curso de gestão de produtos digitais grátis, jogando, da [Code Fauna](https://yucavalcante.com/code-fauna/). No Estúdio Furta-Cor, cada produto chega com orçamento curto e pedidos que brigam entre si. Com o camaleão Chameleon, a Bia (PM júnior) e o Seu Joaquim (fundador do estúdio), você investiga antes de escolher o que construir, mede o que importa e muda de plano quando a evidência pede. A pergunta que o Chameleon repete em todo caso: **como vamos saber que deu certo?**

- Jogo: https://yucavalcante.com/chameleon-product/
- Ementa: https://yucavalcante.com/chameleon-product/ementa/
- Aulas para ler (sem JavaScript): https://yucavalcante.com/chameleon-product/aulas/
- Documento de design (GDD): [code-fauna/docs/gdd/chameleon-product.md](https://github.com/YUCAVALCANTE/code-fauna/blob/main/docs/gdd/chameleon-product.md)

## O que tem no jogo

- **12 mundos, 36 missões, em 4 atos**: propósito, descoberta, mercado, estratégia, métricas, priorização, MVP, experimentos, roadmap, entrega, economia e responsabilidade. Cada mundo fecha com um caso.
- **Quadros de mesa**: a pessoa faz a conta e decide com números de verdade. Funil e taxas, coorte de retenção, TAM de baixo para cima, RICE, ICE, custo do atraso, intervalo de confiança de um teste A/B, tamanho de amostra, SRM, árvore de métricas, Kano, Agora/Depois/Mais tarde, cartão de hipótese, roteiro de entrevista, CAC, LTV e payback. Erros comuns (somar taxa com total, esquecer a confiança, ler o intervalo errado) têm retorno próprio.
- **Projeto final**: "A decisão do Estúdio Furta-Cor". Escolher o próximo passo de um app de finanças para MEI, do brief ao memorando, com RICE, desenho do teste, amostra, leitura do resultado, economia da unidade (margem de contribuição, CAC, LTV com churn e payback), ética e privacidade (padrões obscuros e bases legais da LGPD), roadmap e pré-mortem. Rubrica de 100 pontos em quatro dimensões; os três quadros de conta são essenciais e uma decisão crítica (consentimento pré-marcado, cancelamento escondido, esconder a incerteza) reprova.
- **Certificado** com código (CF-CHM-…), validado no hub da Code Fauna: 36 missões e o projeto final aprovado. Carga horária: 16 horas.
- Revisão espaçada, teste "Já sei um pouco" por mundo, diário com as regras de cada missão, selos, português e inglês completos.

## Como mexer

- Missões: `ferramentas/ato1.py` a `ato4.py` (DSL em `ferramentas/conteudo.py`; as respostas dos quadros são calculadas pela própria conta, nunca digitadas). Projeto final: `ferramentas/projeto_final.py`.
- Depois de editar, gere tudo (nunca edite `conteudo/jogo.json`, `index.html`, `aulas/` ou `ementa/` à mão):

```
python3 ferramentas/gerar_conteudo.py
python3 ferramentas/conferir_respostas.py
python3 ferramentas/gerar_pagina.py
python3 ferramentas/gerar_aulas.py
python3 scripts/gerar.py
python3 ferramentas/gerar_selos.py
```

- Motor do jogo: `js/jogo/` (as regras dos quadros ficam em `quadro-regras.js`, o mesmo módulo que os testes usam). Visual: `css/jogo.css` (colagem de papel) e `css/aula.css`. A ementa usa `css/tema.css` e `css/estilo.css`.
- Conta, progresso na nuvem e certificado: `supabase/esquema.sql` (rode no SQL Editor do Supabase; pode rodar de novo).

## Testes

Todos rodam no CI (`.github/workflows/testes.yml`). Localmente:

```
node testes/quadro.mjs                       # regras dos quadros, sem navegador
npm install --no-save playwright axe-core@4
mkdir -p code-fauna/js && printf '// vazio\n' > code-fauna/js/medicao.js
python3 -m http.server 8765 &
node testes/jogo.mjs http://localhost:8765/            # joga as 36 missões, o projeto final e o certificado
node testes/conta.mjs http://localhost:8765/           # conta com o Supabase simulado
node testes/acessibilidade.mjs http://localhost:8765/  # axe em todas as telas, computador, iPhone e 320 px
node testes/ementa.mjs http://localhost:8765/ementa/
```

O certificado foi testado em PostgreSQL limpo (stub local do Supabase e roteiro guardados fora do repositório, junto com o registro do estúdio).

## Licenças

Código sob AGPL-3.0 (`LICENSE`); conteúdo educacional e arte sob CC BY-NC-SA 4.0 (`LICENSE-CONTEUDO`). O Estúdio Furta-Cor, os produtos, as empresas e os números dos casos são fictícios. Nome e logo seguem a política de marca da Code Fauna.
