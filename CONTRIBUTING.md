# Como contribuir

1. Abra uma issue contando o que quer mudar (erro de conteúdo, tradução, acessibilidade, ideia de missão).
2. Faça um fork, crie uma branch com nome descritivo e mande um pull request para a `main`.
3. Missões ficam em `ferramentas/ato*.py`; depois de editar, rode `python3 ferramentas/gerar_conteudo.py`, `python3 ferramentas/conferir_respostas.py`, `node testes/quadro.mjs`, `python3 ferramentas/gerar_pagina.py` e `python3 ferramentas/gerar_aulas.py`. Nunca edite `conteudo/jogo.json`, `index.html`, `aulas/` ou `ementa/` à mão.
4. Rode os testes do README com a página servida localmente. O check `conteudo` do CI precisa passar.

Regras de conteúdo: todo texto em português e inglês; casos realistas e fictícios (nenhuma empresa ou pessoa real); cada exercício com duas dicas e explicação de cada alternativa; cor nunca como único sinal; linguagem simples, para quem nunca trabalhou com produto; nos quadros, a resposta sai da conta (`conta=` na DSL), nunca digitada à mão, e cada engano comum ganha um retorno próprio. Opções sem padrão: a certa não pode ser sempre a mais longa nem estar sempre no mesmo lugar (`conferir_respostas.py`). O currículo segue o GDD do Chameleon.product no hub da Code Fauna: mudanças de currículo começam lá.

Ao contribuir, você concorda em licenciar o código sob AGPL-3.0 e o conteúdo sob CC BY-NC-SA 4.0.
