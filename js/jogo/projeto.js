// Chameleon.product: projeto final. A decisão do Estúdio Furta-Cor sobre a Caderneta (fictícia), passo a passo:
// oito decisões e três quadros de conta (o backlog RICE, o tamanho da amostra e a economia da unidade), sem dicas e sem retorno no meio.
// No fim, o Seu Joaquim dá o parecer: nota de 0 a 100 nas quatro dimensões da rubrica (compreensão 20, aplicação 30,
// transferência 30, justificativa 20), com o comentário de cada passo. Os três quadros são essenciais e uma escolha
// crítica (enganar o cliente, padrão obscuro, esconder a incerteza) reprova sozinha: erro crítico não se compensa com outros acertos.
// Aprovado, entra em missoes['projeto-final'] = { concluida, nota } (o banco confere no certificado).
import { t, tx, L, nomeMundo } from './i18n.js';
import { h, rico, fala, anunciar, limpar, rodape } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { contexto, montarExercicio } from './exercicios.js';
import { camaleaoVivo } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { totalFeitas, feita, proximaMissao } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

const DIMS = [['compreensao', L('Compreensão', 'Comprehension')], ['aplicacao', L('Aplicação', 'Application')],
  ['transferencia', L('Transferência', 'Transfer')], ['justificativa', L('Justificativa', 'Justification')]];

export function telaProjeto(C, raiz) {
  const P = C.projeto;
  if (totalFeitas(C) < C.ordem.length) { envelopeFechado(C, raiz); return; }
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o projeto', 'Close the project') });
  const vivo = camaleaoVivo({ classe: 'no-palco' });
  const balao = h('div', { class: 'balao', role: 'status' });
  F.lado.append(h('div', { class: 'lado-base' }, balao, vivo.el),
    // a banca: a Bia trouxe a pesquisa, o Seu Joaquim lê o memorando no fim
    h('div', { class: 'turma turma-lado' },
      h('figure', { class: 'turma-bia' }, h('img', { src: 'img/arte/bia.webp', alt: '', width: 360, height: 211 }), h('figcaption', { class: 'turma-nota' }, h('span', { class: 'turma-quem' }, 'Bia'), h('p', { class: 'turma-tx' }, L('Os números da pesquisa estão na folha. Use.', 'The research numbers are on the sheet. Use them.')))),
      h('figure', { class: 'turma-joaquim' }, h('img', { src: 'img/arte/joaquim.webp', alt: '', width: 300, height: 369 }), h('figcaption', { class: 'turma-nota' }, h('span', { class: 'turma-quem' }, 'Seu Joaquim'), h('p', { class: 'turma-tx' }, L('No fim eu leio o memorando. Sem dica.', 'At the end I read the memo. No hints.'))))));
  const dizer = txt => limpar(balao).append(rico(txt));
  const escolhas = [];
  const antes = idsGanhas(C, E.estado());
  let i = -1;
  const maximo = d => (d.quadro ? d.pontos : Math.max(...d.opcoes.map(x => x.pontos)));
  // quadro: certo vale tudo; com um único engano ("quase"), metade; mais que isso, zero
  const pontos = (d, k) => (d.quadro ? (escolhas[k].ok ? d.pontos : escolhas[k].quase ? Math.floor(d.pontos / 2) : 0) : d.opcoes[escolhas[k]].pontos);

  function abertura() {
    F.progresso(0);
    vivo.estado('explorar');
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')), h('h1', { tabindex: '-1' }, tx(P.titulo)),
      fala('joaquim', rico(P.cenario)), h('section', { class: 'ideia' }, h('h2', {}, L('Como funciona', 'How it works')), rico(P.como)),
      h('ul', { class: 'rubrica' }, DIMS.map(([id, nome]) => h('li', {}, h('b', {}, String(P.decisoes.filter(d => d.dimensao === id).reduce((s, d) => s + maximo(d), 0))), tx(nome)))));
    dizer(L('Onze passos e nenhuma dica: agora quem decide é você. Eu só pergunto: como vamos saber que deu certo?', 'Eleven steps and no hints: now you decide. I only ask: how will we know it worked?'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn ouro', onclick: () => { i = 0; decisao(); } }, L('Começar a decisão', 'Start the decision')));
    F.corpo.querySelector('h1').focus();
  }

  function decisao() {
    F.progresso((i + 1) / (P.decisoes.length + 1));
    const d = P.decisoes[i];
    vivo.estado(d.quadro ? 'testar' : 'decidir');
    const ex = d.quadro || { tipo: 'escolha', enunciado: d.enunciado, opcoes: d.opcoes };
    const x = montarExercicio(ex);
    const aviso = h('p', { class: 'retorno aviso', hidden: true, role: 'status' });
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('projeto')} · ${L('passo', 'step')} ${i + 1}/${P.decisoes.length} · ${tx(d.tema)}`),
      rico(d.quadro ? d.quadro.enunciado : d.enunciado, 'h1', { tabindex: '-1' }), (d.contexto || ex.contexto || []).map(contexto), x.el, aviso);
    dizer(d.quadro ? L('Faça as contas com calma. Este quadro só é conferido no parecer final.', 'Take your time with the maths. This board is only checked in the final review.')
      : L('Pense no que o Seu Joaquim vai perguntar: e se der errado?', 'Think about what Seu Joaquim will ask: and if it goes wrong?'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn ouro', onclick: () => {
      if (d.quadro) {
        const r = x.conferir();
        if (r.vazio) { aviso.hidden = false; aviso.textContent = r.vazio; return; }
        escolhas[i] = { ok: !!r.ok, quase: !!r.quase };
      } else {
        const marcada = [...F.corpo.querySelectorAll('input[type=radio]')].findIndex(r => r.checked);
        if (marcada < 0) { aviso.hidden = false; aviso.textContent = t('escolhaUma'); return; }
        escolhas[i] = marcada;
      }
      i++; i < P.decisoes.length ? decisao() : parecer();
    } }, d.quadro ? L('Registrar o quadro', 'Record the board') : L('Registrar a decisão', 'Record the decision')));
    F.corpo.querySelector('h1').focus();
  }

  function parecer() {
    F.progresso(1);
    const nota = P.decisoes.reduce((s, d, k) => s + pontos(d, k), 0);
    const essenciais = P.decisoes.every((d, k) => !d.essencial || pontos(d, k) === maximo(d));
    const criticos = P.decisoes.filter((d, k) => !d.quadro && d.opcoes[escolhas[k]].critico);
    const aprovado = nota >= P.minimo && essenciais && !criticos.length;
    ev('resposta', { licao: 'projeto-final', acertou: aprovado, detalhe: `nota ${nota}` });
    if (aprovado) {
      const m = E.missao('projeto-final');
      m.nota = Math.max(m.nota || 0, nota);
      E.concluirMissao('projeto-final');
      E.registrarAtividade(); E.salvar();
      som.fim(); vivo.reagir('festa');
    } else vivo.reagir('pensa');
    const novas = novasDesde(C, E.estado(), antes);
    const porDim = DIMS.map(([id, nome]) => {
      const ds = P.decisoes.map((d, k) => [d, k]).filter(([d]) => d.dimensao === id);
      return h('li', {}, h('small', {}, tx(nome)), `${ds.reduce((s, [d, k]) => s + pontos(d, k), 0)}/${ds.reduce((s, [d]) => s + maximo(d), 0)}`);
    });
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('projeto')),
      h('h1', { tabindex: '-1' }, aprovado ? L('Decisão aprovada pelo Seu Joaquim', 'Decision approved by Seu Joaquim') : L('O Seu Joaquim pediu ajustes', 'Seu Joaquim asked for changes')),
      h('p', { class: 'fim-xp' }, L(`Nota: ${nota} de 100 (mínimo ${P.minimo})`, `Score: ${nota} out of 100 (minimum ${P.minimo})`)),
      h('ul', { class: 'notas-dim' }, porDim),
      essenciais ? null : h('p', { class: 'retorno aviso' }, L('Os três quadros de conta (RICE, tamanho da amostra e economia da unidade) são essenciais e ainda não estão todos certos: sem eles, a decisão não é aprovada.', 'The three calculation boards (RICE, sample size and unit economics) are essential and aren\'t all right yet: without them, the decision isn\'t approved.')),
      criticos.length ? h('p', { class: 'retorno aviso' }, L('Uma escolha engana o cliente, usa um padrão obscuro ou esconde a incerteza. Esse é um erro crítico: ele reprova sozinho, qualquer que seja a nota.', 'One choice deceives the customer, uses a dark pattern or hides uncertainty. That\'s a critical error: it fails on its own, whatever the score.')) : null,
      avisoNovas(novas),
      h('ol', { class: 'parecer' }, P.decisoes.map((d, k) => {
        const p = pontos(d, k), m = maximo(d), crit = !d.quadro && d.opcoes[escolhas[k]].critico;
        return h('li', { class: crit ? 'critico' : p === m ? 'cheio' : 'parcial' },
          h('p', { class: 'par-tit' }, `${tx(d.tema)} · ${p}/${m}${crit ? L(' · erro crítico', ' · critical error') : ''}`),
          rico(d.quadro ? (p === m ? d.porque_ok : d.porque_nao) : d.opcoes[escolhas[k]].porque));
      })));
    dizer(aprovado ? L('Problema claro, conta feita, teste honesto e risco escrito. Isso é decidir como quem gere produto.', 'A clear problem, the maths done, an honest test and written risk. That\'s deciding like a product manager.')
      : L('Leia o parecer de cada passo e tente de novo. A nota que vale é a melhor.', 'Read the feedback on each step and try again. Your best score is the one that counts.'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn couro', onclick: () => { escolhas.length = 0; abertura(); } }, L('Refazer a decisão', 'Redo the decision')),
      aprovado ? h('a', { class: 'btn ouro', href: '#/certificado' }, t('certificado')) : null);
    F.corpo.querySelector('h1').focus();
    anunciar(F.corpo.querySelector('h1').textContent);
  }
  abertura();
}

// Em que missões se aprende o que cada passo pede (na ordem das decisões do projeto)
const MISSOES_DO_PASSO = [['m01b', 'm01c'], ['m02a', 'm02b'], ['m06a', 'm06c'], ['m05a', 'm08a'], ['m08b'], ['m08a', 'm08c'], ['m11a', 'm11b'], ['m12a', 'm12b'], ['m09a', 'm09b'], ['m12c'], ['m04c', 'm12c']];

// Projeto ainda fechado: o envelope com fita, quanto falta e o que será entregue (sem abrir as decisões)
function envelopeFechado(C, raiz) {
  const P = C.projeto;
  const feitas = totalFeitas(C), total = C.ordem.length, faltam = total - feitas;
  const proxima = proximaMissao(C);
  const regua = h('i');
  regua.style.setProperty('width', `${Math.max(3, (feitas / total) * 100).toFixed(1)}%`);
  limpar(raiz).append(h('div', { class: 'volume' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('section', { class: 'envelope-projeto travado envelope-grande', 'aria-labelledby': 'env-t' },
      h('div', { class: 'ep-tx' },
        h('p', { class: 'kicker' }, t('projeto')),
        h('h1', { id: 'env-t', class: 'ep-tit', tabindex: '-1' }, tx(P.titulo)),
        h('p', {}, L(`Faltam ${faltam} de ${total} missões para abrir o envelope.`, `${faltam} of ${total} missions to go before the envelope opens.`)),
        h('div', { class: 'regua-nivel', role: 'img', 'aria-label': L(`${feitas} de ${total} missões feitas`, `${feitas} of ${total} missions done`) }, regua))),
    h('section', { class: 'papel placa' },
      h('h2', {}, L('O que você vai entregar', 'What you will deliver')),
      fala('joaquim', rico(P.cenario)),
      h('ol', { class: 'passos-projeto' }, P.decisoes.map((d, k) => {
        const ms = MISSOES_DO_PASSO[k] || [];
        const pronto = ms.length && ms.every(feita);
        const mundos = [...new Set(ms.map(id => Number(id.slice(1, 3))))];
        return h('li', {}, h('b', {}, tx(d.tema)), ' · ',
          mundos.map(n => `${String(n).padStart(2, '0')} ${nomeMundo(n)}`).join(', '),
          ' · ', pronto ? L('pronto ✓', 'ready ✓') : L('falta', 'to do'));
      })),
      rico(P.como, 'p', { class: 'small' })),
    h('p', { class: 'acoes' },
      proxima ? h('a', { class: 'btn ouro', href: `#/missao/${proxima}` }, L('Ir para a próxima missão', 'Go to the next mission')) : null,
      h('a', { class: `btn ${proxima ? 'couro' : 'ouro'}`, href: '#/' }, t('voltarEstante'))),
    rodape()));
  raiz.querySelector('h1').focus();
}
