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
import { montarCena } from './cena.js';
import { etapaSelo } from './missao.js';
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
  // a banca: o Seu Joaquim abre e fecha (é ele quem lê o memorando); a Bia e o Chameleon se revezam nos passos
  const cena = montarCena(F, { estado: 'explorar', bia: 'le', joaquim: 'aponta' });
  const escolhas = [];
  const antes = idsGanhas(C, E.estado());
  const N = P.decisoes.length;
  let i = -1;
  const maximo = d => (d.quadro ? d.pontos : Math.max(...d.opcoes.map(x => x.pontos)));
  // quadro: certo vale tudo; com um único engano ("quase"), metade; mais que isso, zero
  const pontos = (d, k) => (d.quadro ? (escolhas[k].ok ? d.pontos : escolhas[k].quase ? Math.floor(d.pontos / 2) : 0) : d.opcoes[escolhas[k]].pontos);
  const passos = atual => F.progresso(atual / (N + 1), { atual, total: N });
  const fecharRetorno = () => { limpar(F.retorno); F.piso.classList.remove('com-retorno'); };
  const FALAS_PASSO = [
    ['bia', ['Os números da pesquisa estão na folha. Use.', 'The research numbers are on the sheet. Use them.']],
    ['chameleon', ['Pense no que o Seu Joaquim vai perguntar: e se der errado?', 'Think about what Seu Joaquim will ask: and if it goes wrong?']],
    ['bia', ['Eu desconfiaria da opção mais bonita.', 'I\'d be wary of the prettiest option.']],
    ['chameleon', ['Decisão boa tem evidência e um plano para o erro.', 'A good decision has evidence and a plan for being wrong.']],
  ];

  function abertura() {
    F.progresso(0, { atual: 0, total: N });
    fecharRetorno();
    cena.poses({ etapa: 'explorar', cam: null, bia: 'le', joaquim: 'aponta' });
    // a abertura do clímax: o estúdio inteiro em volta do quadro grande. O Seu Joaquim no meio (é ele quem lê o
    // memorando), a Bia e o Chameleon dos lados, e os passos da decisão presos na cortiça. Embaixo, a carta do cliente
    // em blocos curtos e, logo ao lado, a rubrica do parecer.
    F.corpo.parentElement.classList.add('climax');
    const cen = tx(P.cenario);
    const corte = cen.search(/ (Você conduz|You (lead|run|take))/);
    const pedido = corte > 0 ? cen.slice(0, corte) : cen;
    const fala = L(`${N} passos e nenhuma dica: agora quem decide é você. Eu só pergunto uma coisa: como vamos saber que deu certo?`, `${N} steps and no hints: now you decide. I only ask one thing: how will we know it worked?`);
    limpar(F.corpo).append(
      h('div', { class: 'cab-folha' }, h('p', { class: 'kicker kicker-missao' }, `${t('projeto')} · ${L('o clímax', 'the climax')}`)),
      h('h1', { tabindex: '-1', class: 'tit-licao' }, tx(P.titulo)),
      h('section', { class: 'climax-quadro', 'aria-labelledby': 'cx-t' },
        h('h2', { id: 'cx-t', class: 'cx-tit' }, L(`Os ${N} passos da decisão`, `The ${N} steps of the decision`)),
        h('ol', { class: 'cx-passos' }, P.decisoes.map((d, k) => h('li', { class: `${d.quadro ? 'conta' : ''}` }, h('b', { 'aria-hidden': 'true' }, String(k + 1).padStart(2, '0')), h('span', {}, tx(d.tema)))),
          // rodada 8: a última casa da grade é o destino (o certificado na parede), não um buraco na cortiça
          h('li', { class: 'cx-fim', 'aria-hidden': 'true' }, h('span', {}, L('→ o certificado na parede', '→ the certificate on the wall')))),
        h('div', { class: 'cx-turma', 'aria-hidden': 'true' },
          h('img', { class: 'cx-bia', src: 'img/arte/bia-le.webp', alt: '', width: 392, height: 210 }),
          h('div', { class: 'cx-centro' }, h('p', { class: 'cx-fala' }, h('span', { class: 'balao-quem' }, 'Seu Joaquim'), fala),
            h('img', { class: 'cx-joaquim', src: 'img/arte/joaquim-aponta.webp', alt: '', width: 300, height: 346 })),
          h('img', { class: 'cx-cam', src: 'img/arte/cam-explorar-verde.webp', alt: '', width: 760, height: 352 }))),
      h('div', { class: 'cx-baixo', 'data-aviso-rolar': L('O pedido do cliente e como o parecer conta', 'The client\'s request and how the review scores') },
        h('div', { class: 'envelope-aberto' }, h('span', { class: 'ea-aba', 'aria-hidden': 'true' }),
          h('div', { class: 'ea-carta' }, h('p', { class: 'ea-de' }, L('O pedido do cliente', 'The client\'s request')), rico(pedido),
            h('p', { class: 'ea-voce' }, L(`Você conduz a decisão inteira, nos ${N} passos do quadro.`, `You run the whole decision, across the ${N} steps on the board.`)))),
        h('section', { class: 'rubrica-sec' }, h('h2', {}, L('Como o parecer conta', 'How the review scores')),
          h('ul', { class: 'rubrica' }, DIMS.map(([id, nome], k) => h('li', { class: `rb rb-${k}` }, h('b', {}, String(P.decisoes.filter(d => d.dimensao === id).reduce((s, d) => s + maximo(d), 0))), h('span', {}, tx(nome))))),
          // as regras do parecer em quatro bilhetes curtos (o texto longo de "Como funciona" fica no envelope fechado)
          h('ul', { class: 'regras-projeto' },
            h('li', {}, L(`${N} passos, nenhuma dica`, `${N} steps, no hints`)),
            h('li', {}, L(`Aprova com ${P.minimo} e os 3 quadros de conta certos`, `Passes with ${P.minimo} and the 3 calculation boards right`)),
            h('li', {}, L('Enganar o cliente reprova sozinho', 'Deceiving the customer fails on its own')),
            h('li', {}, L('Dá para refazer: vale a melhor nota', 'You can redo it: your best score counts'))))));
    cena.falar('joaquim', fala);
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn ouro', onclick: () => { i = 0; decisao(); } }, L('Começar a decisão', 'Start the decision')));
    F.corpo.querySelector('h1').focus();
  }

  function decisao() {
    passos(i + 1);
    fecharRetorno();
    F.pedirConfirmacao(true);
    F.corpo.parentElement.classList.remove('climax');
    const d = P.decisoes[i];
    const etapa = d.quadro ? 'testar' : 'decidir';
    cena.poses({ etapa, cam: null, bia: 'neutra', joaquim: 'aponta', arranjo: 'pergunta' });
    const ex = d.quadro || { tipo: 'escolha', enunciado: d.enunciado, opcoes: d.opcoes };
    const x = montarExercicio(ex);
    limpar(F.corpo).append(
      h('div', { class: 'cab-folha' }, h('p', { class: 'kicker kicker-missao' }, h('span', { class: 'kk' }, t('projeto')), h('span', { class: 'kk-tit' }, '\u00a0·\u00a0', tx(d.tema))), etapaSelo(etapa)),
      rico(d.quadro ? d.quadro.enunciado : d.enunciado, 'h1', { tabindex: '-1', class: 'enunciado-preso' }), h('div', { class: 'recortes' }, (d.contexto || ex.contexto || []).map(contexto)), x.el);
    if (d.quadro) cena.falar('chameleon', L('Faça as contas com calma. Este quadro só é conferido no parecer final.', 'Take your time with the maths. This board is only checked in the final review.'));
    else { const [quem, fl] = FALAS_PASSO[i % FALAS_PASSO.length]; cena.falar(quem, L(...fl)); }
    const registrar = h('button', { type: 'button', class: 'btn ouro', onclick: () => {
      if (d.quadro) {
        const r = x.conferir();
        if (r.vazio) { limpar(F.retorno).append(h('div', { class: 'retorno aviso', role: 'status' }, h('p', { class: 'retorno-tit' }, r.vazio))); F.piso.classList.add('com-retorno'); return; }
        escolhas[i] = { ok: !!r.ok, quase: !!r.quase };
      } else {
        escolhas[i] = [...F.corpo.querySelectorAll('input[type=radio]')].findIndex(r => r.checked);
      }
      i++; i < N ? decisao() : parecer();
    } }, d.quadro ? L('Registrar o quadro', 'Record the board') : L('Registrar a decisão', 'Record the decision'));
    // decisão de escolher: o botão só acende com uma opção marcada
    if (!d.quadro) {
      registrar.disabled = true;
      x.el.addEventListener('change', () => { registrar.disabled = !x.el.querySelector('input:checked'); });
    } else {
      // rodada 9: no quadro, o botão acende com a primeira casa preenchida (o aviso diz o que ainda falta)
      const algo = () => [...x.el.querySelectorAll('input, select')].some(c => (c.type === 'radio' || c.type === 'checkbox') ? c.checked : c.value.trim() !== '');
      registrar.disabled = true;
      const mexeu = () => { fecharRetorno(); registrar.disabled = !algo(); };
      x.el.addEventListener('input', mexeu); x.el.addEventListener('change', mexeu);
    }
    limpar(F.botoes).append(registrar);
    F.corpo.querySelector('h1').focus();
  }

  function parecer() {
    F.corpo.parentElement.classList.remove('climax');
    F.progresso(1, { atual: N, total: N, fim: true });
    F.pedirConfirmacao(false);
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
      som.fim();
      cena.poses({ etapa: 'decidir', cam: 'festa', bia: 'feliz', joaquim: 'aprova' });
      cena.festa(40);
    } else cena.poses({ etapa: 'decidir', cam: 'erro', bia: 'ops', joaquim: 'pensa' });
    const novas = novasDesde(C, E.estado(), antes);
    const porDim = DIMS.map(([id, nome], k) => {
      const ds = P.decisoes.map((d, j) => [d, j]).filter(([d]) => d.dimensao === id);
      return h('li', { class: `rb rb-${k}` }, h('b', {}, `${ds.reduce((s, [d, j]) => s + pontos(d, j), 0)}/${ds.reduce((s, [d]) => s + maximo(d), 0)}`), h('span', {}, tx(nome)));
    });
    limpar(F.corpo).append(h('div', { class: 'cab-folha' }, h('p', { class: 'kicker kicker-missao' }, t('projeto'))),
      h('h1', { tabindex: '-1' }, aprovado ? L('Decisão aprovada pelo Seu Joaquim', 'Decision approved by Seu Joaquim') : L('O Seu Joaquim pediu ajustes', 'Seu Joaquim asked for changes')),
      h('div', { class: `memorando${aprovado ? ' aprovado' : ''}` },
        h('p', { class: 'fim-xp' }, L(`Nota: ${nota} de 100`, `Score: ${nota} out of 100`), h('small', {}, L(` (mínimo ${P.minimo})`, ` (minimum ${P.minimo})`))),
        aprovado ? h('span', { class: 'cm-carimbo', 'aria-hidden': 'true' }, L('aprovado', 'approved')) : null,
        h('ul', { class: 'rubrica notas-dim' }, porDim)),
      essenciais ? null : h('p', { class: 'retorno aviso' }, L('Os três quadros de conta (RICE, tamanho da amostra e economia da unidade) são essenciais e ainda não estão todos certos: sem eles, a decisão não é aprovada.', 'The three calculation boards (RICE, sample size and unit economics) are essential and aren\'t all right yet: without them, the decision isn\'t approved.')),
      criticos.length ? h('p', { class: 'retorno aviso' }, L('Uma escolha engana o cliente, usa um padrão obscuro ou esconde a incerteza. Esse é um erro crítico: ele reprova sozinho, qualquer que seja a nota.', 'One choice deceives the customer, uses a dark pattern or hides uncertainty. That\'s a critical error: it fails on its own, whatever the score.')) : null,
      avisoNovas(novas),
      h('section', { class: 'parecer-det' }, h('h2', {}, L('O comentário de cada passo', 'The comment on each step')),
        h('ol', { class: 'parecer' }, P.decisoes.map((d, k) => {
          const p = pontos(d, k), m = maximo(d), crit = !d.quadro && d.opcoes[escolhas[k]].critico;
          return h('li', { class: crit ? 'critico' : p === m ? 'cheio' : 'parcial' },
            h('p', { class: 'par-tit' }, `${tx(d.tema)} · ${p}/${m}${crit ? L(' · erro crítico', ' · critical error') : ''}`),
            rico(d.quadro ? (p === m ? d.porque_ok : d.porque_nao) : d.opcoes[escolhas[k]].porque));
        }))));
    cena.falar('joaquim', aprovado ? L('Problema claro, conta feita, teste honesto e risco escrito. Isso é decidir como quem gere produto.', 'A clear problem, the maths done, an honest test and written risk. That\'s deciding like a product manager.')
      : L('Leia o comentário de cada passo e tente de novo. A nota que vale é a melhor.', 'Read the comment on each step and try again. Your best score is the one that counts.'));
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
