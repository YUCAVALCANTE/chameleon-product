// Chameleon.product: uma missão inteira em tela focada, no ciclo do GDD.
// Observar (o caso e a ideia) → prever (a certeza) → construir e testar (etapas e quadros) → refletir (retorno com o porquê)
// → transferir (caso novo) → a regra para o caderno → resultado. O camaleão muda de pele com a etapa da decisão.
import { t, tx, L, nomeMundo } from './i18n.js';
import { h, rico, ricoBlocos, fala, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { montarExercicio, contexto } from './exercicios.js';
import { camaleaoVivo } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { dominio, liberada } from './progresso.js';
import { idsGanhas, novasDesde, avisoNovas } from './conquistas.js';

const XP_ETAPA = 10, XP_TRANSF = 20, XP_MISSAO = 25;

// o que o camaleão diz ao abrir cada ferramenta de mesa
const FALA_QUADRO = {
  funil: ['Toda taxa tem um denominador. Antes de dividir, pergunte: de quem?', 'Every rate has a denominator. Before dividing, ask: out of whom?'],
  coorte: ['Leia a coorte em diagonal e em linha: cada linha é uma turma que começou junta.', 'Read the cohort by row: each row is a group that started together.'],
  tam: ['De baixo para cima: conte clientes possíveis, multiplique pelo preço por ano, recorte com motivo.', 'Bottom up: count possible customers, multiply by yearly price, cut with a reason.'],
  experimento: ['Taxa de cada grupo, diferença, incerteza. Só então a decisão.', 'Each group\'s rate, the difference, the uncertainty. Only then the decision.'],
  srm: ['Antes de olhar o resultado, confira se a divisão dos grupos saiu como planejada.', 'Before looking at the result, check the groups split as planned.'],
  economia: ['Unidade por unidade: quanto custa trazer um cliente, quanto ele deixa por mês.', 'Unit by unit: what it costs to bring in a customer, what they leave per month.'],
  conta: ['Faça a conta na mesa. Se errar, o quadro aponta onde.', 'Do the maths on the desk. If you slip, the board points to where.'],
  rice: ['Preencha a partir da evidência, não do entusiasmo. O quadro soma por você.', 'Fill it from the evidence, not the enthusiasm. The board does the maths for you.'],
  ice: ['Notas de 1 a 10, com a evidência ao lado. Depois, a fila.', 'Scores from 1 to 10, with the evidence beside them. Then the queue.'],
  arvore: ['Cada cartão sob a North Star precisa empurrá-la. O que não empurra fica fora.', 'Each card under the North Star has to push it. Whatever doesn\'t stays off.'],
  roadmap: ['Agora, depois, mais tarde: quanto mais longe, menos certeza e menos detalhe.', 'Now, next, later: the further out, the less certainty and detail.'],
  encaixe: ['Encaixe cada cartão onde ele faz sentido. Dá para mudar de ideia.', 'Place each card where it makes sense. You can change your mind.'],
  kano: ['Pergunte: e se faltar? e se for ótimo? A reação diz a categoria.', 'Ask: what if it\'s missing? what if it\'s great? The reaction tells the category.'],
  hipotese: ['Uma hipótese boa pode dar errado. Escolha as peças que deixam isso claro.', 'A good hypothesis can fail. Pick the pieces that make that clear.'],
  entrevista: ['Fatos do passado, nada de “você usaria?”. Marque e troque.', 'Past facts, no “would you use it?”. Mark and replace.'],
};
const falaQuadro = ex => L(...(FALA_QUADRO[ex.ferramenta] || FALA_QUADRO.conta));

// Bia (aprendiz) e Seu Joaquim (mentor) acompanham a folha: falas curtas que reagem ao momento e nunca entregam a resposta
const TURMA = {
  abertura: [['Esse caso parece um que eu vi semana passada.', 'This case looks like one I saw last week.'], ['Antes da solução, o problema. Leia com calma.', 'Before the solution, the problem. Read calmly.']],
  ler: [['Eu leio o enunciado duas vezes antes de escolher.', 'I read the question twice before choosing.'], ['O que faria você mudar de ideia?', 'What would make you change your mind?']],
  dica: [['A dica mostra por onde começar, não a resposta.', 'The hint shows where to start, not the answer.'], ['Com a dica ou sem ela, quem decide é você.', 'With or without the hint, you decide.']],
  certo: [['Anotei no meu caderno de casos!', 'Into my casebook it goes!'], ['Bom. Agora diga em voz alta por quê.', 'Good. Now say out loud why.']],
  erro: [['Eu também caí nessa da primeira vez.', 'I fell for that one the first time too.'], ['Errar aqui sai barato. Leia o retorno.', 'Mistakes are cheap here. Read the feedback.']],
  regra: [['Vou copiar essa regra no meu caderno.', 'I\'m copying this rule into my notebook.'], ['Essa regra vale em qualquer estúdio.', 'This rule holds in any studio.']],
};
function turma(classe) {
  const fb = h('p', { class: 'turma-tx' }), fj = h('p', { class: 'turma-tx' });
  const el = h('div', { class: `turma ${classe}` },
    h('figure', { class: 'turma-bia' }, h('img', { src: 'img/arte/bia.webp', alt: '', width: 360, height: 211 }), h('figcaption', { class: 'turma-nota' }, h('span', { class: 'turma-quem' }, 'Bia'), fb)),
    h('figure', { class: 'turma-joaquim' }, h('img', { src: 'img/arte/joaquim.webp', alt: '', width: 300, height: 369 }), h('figcaption', { class: 'turma-nota' }, h('span', { class: 'turma-quem' }, 'Seu Joaquim'), fj)));
  return { el, dizer(k) { const [b, j] = TURMA[k] || TURMA.ler; fb.textContent = L(...b); fj.textContent = L(...j); el.dataset.momento = k; } };
}
// selo da etapa do método (a cor da etapa nunca muda por causa da resposta): explorar, testar, decidir
const NOME_ETAPA = { explorar: ['explorar', 'explore'], testar: ['testar', 'test'], decidir: ['decidir', 'decide'] };
const etapaSelo = e => h('p', { class: `etapa-selo etapa-${e}` },
  h('span', { class: 'es-ic', 'aria-hidden': 'true' }, e === 'testar' ? [h('i', {}, 'A'), h('i', {}, 'B')] : h('i', {}, e === 'explorar' ? '?' : '✓')),
  h('span', {}, `${L('Etapa', 'Stage')}: ${L(...NOME_ETAPA[e])}`));

export function telaMissao(C, raiz, id) {
  const mi = C.missoes[id];
  if (!mi || !liberada(C, id)) { location.hash = '#/'; return; }
  const mundo = C.mundos[mi.mundo - 1];
  const posNoMundo = mundo.missoes.indexOf(id) + 1;
  const reg = E.missao(id);
  const passos = ['abertura', ...mi.etapas.map((_, i) => i), 'transf', 'regra'];
  const total = passos.length;
  let passo = Math.min(reg.passo || 0, total - 1);
  const retomou = passo > 0;
  const ganhasAntes = idsGanhas(C, E.estado());
  let xpGanho = 0;
  const F = abrirFoco(raiz, { mundo: mi.mundo });
  const largo = matchMedia('(min-width: 1021px)');
  // no computador ele olha para a folha (galho preso na borda direita do quadro); no celular, galho na borda esquerda
  const vivo = camaleaoVivo({ classe: 'no-palco', espelho: largo.matches });
  largo.addEventListener?.('change', e => vivo.orientar(e.matches));
  const tA = turma('turma-lado'), tB = turma('turma-pe');
  const conversa = k => { tA.dizer(k); tB.dizer(k); };
  const reagir = tipo => vivo.reagir(tipo);
  const balao = h('div', { class: 'balao', role: 'status' });
  // ao lado: as palavras do caso (post-its) e, embaixo delas, o Chameleon no galho com o balão.
  // Bia e Seu Joaquim falam dentro da folha, com o retrato ao lado da fala, quando o caso é deles.
  const etiquetas = h('div', { class: 'etiquetas', role: 'region', tabindex: '0', 'aria-label': L('Palavras do caso', 'Words in this case') });
  // só as palavras da etapa atual (as que aparecem no enunciado, nas opções ou na ficha); duas à vista e o resto num "+N".
  // No celular a lista vira uma barra recolhida "Palavras do caso · N", que abre ao toque.
  const textoDe = ex => { try { return JSON.stringify(ex).toLowerCase(); } catch { return ''; } };
  // raízes de 5 letras das palavras de um termo; palavras genéricas (teste, código, baseado) não ligam um termo a uma etapa
  const GENERICAS = new Set(['produ', 'clien', 'custo', 'usuar', 'users']);
  const raiz4 = w => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(p => p.length > 3).map(p => p.slice(0, 5)).filter(p => !GENERICAS.has(p));
  const notaTermos = (mostrar, ex) => {
    limpar(etiquetas);
    const todos = mi.termos || [];
    if (!mostrar || !todos.length) return;
    let lista = todos;
    if (ex) {
      const alvo = textoDe(ex).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      lista = todos.filter(tm => { const r = raiz4(tx(tm.t)); return r.length && r.every(p => alvo.includes(p)); });
      // nenhum termo inteiro na etapa: vale o que tem ao menos uma palavra dela ("valor-limite" numa pergunta sobre fronteiras e valores)
      if (!lista.length) lista = todos.filter(tm => raiz4(tx(tm.t)).some(p => alvo.includes(p)));
      if (!lista.length && ex.tipo === 'quadro') lista = todos; // no quadro as palavras do caso servem à mesa inteira
      if (!lista.length) return;
    }
    const ficha = tm => h('div', { class: 'etiqueta' }, h('dt', {}, tx(tm.t)), h('dd', {}, rico(tm.d, 'span')));
    const vistas = lista.slice(0, 2), resto = lista.slice(2);
    const corpo = h('div', { class: 'nota-corpo' }, h('dl', { class: 'nota-termos' }, vistas.map(ficha)),
      resto.length ? h('details', { class: 'nota-mais' }, h('summary', {}, `+${resto.length} ${L(resto.length > 1 ? 'palavras' : 'palavra', resto.length > 1 ? 'words' : 'word')}`), h('dl', { class: 'nota-termos' }, resto.map(ficha))) : null);
    const caixa = h('details', { class: 'nota-pal' }, h('summary', { class: 'nota-tit aba-papel' }, L('Palavras do caso', 'Words in this case'), h('span', { class: 'nota-n' }, ` · ${lista.length}`)), corpo);
    if (!matchMedia('(max-width: 1020px)').matches) { caixa.open = true; etiquetas.append(caixa); return; }
    // no celular a barra recolhida fica no pé da folha, como na arte aprovada (a folha é montada logo depois desta chamada)
    caixa.classList.add('no-pe');
    queueMicrotask(() => { if (F.corpo.isConnected) F.corpo.append(caixa); });
  };
  const base = h('div', { class: 'lado-base' }, balao, vivo.el);
  const bocaNoBalao = () => { const b = vivo.boca(); if (b) { base.style.setProperty('--boca-x', `${b[0]}%`); base.style.setProperty('--boca-y', `${b[1]}%`); } };
  vivo.el.addEventListener('pose', bocaNoBalao); bocaNoBalao();
  F.lado.append(etiquetas, base, tA.el);
  let conferirAtual = null;
  ev('licao_inicio', { licao: id });

  // a mesma trilha em todas as telas da missão: mundo, missão e, nos desafios, a marca de desafio
  // fora da abertura (onde o título da missão já é o h1), a trilha leva o nome da missão: é o mesmo das aulas e da tela do mundo
  // linha de contexto em pedaços que não quebram por dentro: no celular o nome da missão desce para uma linha só dele
  const nb = x => x.replace(/ /g, '\u00a0');
  const kicker = (comTitulo = true) => h('p', { class: 'kicker kicker-missao' },
    h('span', { class: 'kk' }, nb(t('mundo', { n: String(mundo.numero).padStart(2, '0') })), h('span', { class: 'kk-nome' }, nb(` · ${nomeMundo(mundo.numero)}`))), ' ',
    h('span', { class: 'kk-sep', 'aria-hidden': 'true' }, '· '), h('span', { class: 'kk' }, nb(`${L('missão', 'mission')} ${posNoMundo}${mi.desafio ? ` · ${t('desafioAto')}` : ''}`)),
    comTitulo ? h('span', { class: 'kk-tit' }, h('span', { class: 'kk-sep', 'aria-hidden': 'true' }, ' · '), tx(mi.titulo)) : null);
  // o balão sai da boca do Chameleon; a dica é outro objeto: um bilhete de papel salmão que ele estende, com o rótulo "Dica"
  const dizer = (txt, { dica = false, titulo = null } = {}) => {
    base.classList.remove('sem-fala'); balao.classList.toggle('dica', dica);
    limpar(balao).append(dica ? h('p', { class: 'balao-tit' }, titulo || L('Dica do Chameleon', 'Chameleon\'s hint')) : null, typeof txt === 'string' ? h('p', {}, txt) : rico(txt));
    mostrarBalao();
  };
  const calar = () => { limpar(balao); base.classList.add('sem-fala'); };
  // no celular o Chameleon fica preso embaixo; ao rolar a página o balão recolhe para não cobrir o texto,
  // e volta quando ele tem algo novo a dizer (ou quando você toca nele)
  let rolagem = scrollY, rolandoSozinho = 0;
  // no celular o balão fica por cima da página: fala o tempo de ler e recolhe sozinho (tocar no Chameleon mostra de novo)
  const celular = matchMedia('(max-width: 760px)');
  let recolher = null;
  function mostrarBalao() {
    base.classList.remove('recolhido'); rolagem = scrollY;
    clearTimeout(recolher);
    if (!celular.matches) return;
    const letras = balao.textContent.length;
    recolher = setTimeout(() => base.classList.add('recolhido'), Math.min(14000, Math.max(4500, 1500 + letras * 55)));
  }
  balao.addEventListener('pointerdown', () => clearTimeout(recolher));
  const aoRolar = () => {
    if (!base.isConnected) { removeEventListener('scroll', aoRolar); return; }
    if (Date.now() < rolandoSozinho) { rolagem = scrollY; return; }   // a rolagem foi do próprio jogo, não sua
    if (Math.abs(scrollY - rolagem) > 60) base.classList.add('recolhido');
  };
  addEventListener('scroll', aoRolar, { passive: true });
  vivo.el.addEventListener('click', mostrarBalao);
  const botao = (rot, cls, fn, attrs = {}) => h('button', { type: 'button', class: `btn ${cls || ''}`, onclick: fn, ...attrs }, rot);

  function ir(n) {
    passo = n;
    E.salvarPasso(id, Math.min(passo, total - 1));
    F.progresso(passo / total, { atual: passo + 1, total });
    som.pagina();
    const p = passos[passo];
    F.pedirConfirmacao(p !== 'abertura');
    if (p === 'abertura') return abertura();
    if (p === 'transf') return exercicio(mi.transf, true);
    if (p === 'regra') return regra();
    return exercicio(mi.etapas[p], false, p);
  }
  function focarTitulo() { const t1 = F.corpo.querySelector('h1'); if (t1) { t1.focus({ preventScroll: true }); scrollTo({ top: 0 }); } }

  function abertura() {
    limpar(F.corpo).append(
      h('div', { class: 'cab-folha' }, kicker(false), etapaSelo('explorar')),
      h('h1', { tabindex: '-1' }, tx(mi.titulo)),
      fala(mi.quem || 'chameleon', rico(mi.abertura)),
      mi.desafio && mi.quem !== 'joaquim' ? fala('joaquim', L('Desafio do ato. Antes de começar, uma pergunta minha: como você vai saber que deu certo? Daqui eu só observo e questiono o resultado.', 'Act challenge. Before you start, one question from me: how will you know it worked? From here I only watch and question the result.')) : null,
      mi.aparte ? fala(mi.aparte.quem, rico(mi.aparte.texto)) : null,
      h('section', { class: 'ideia' }, h('h2', {}, t('ideia')), ricoBlocos(mi.ideia)),
      // no celular a coluna do lado fica embaixo: lá as palavras do caso também aparecem dentro da folha
      mi.termos?.length ? h('section', { class: 'termos so-cel' }, h('h2', {}, t('termos')),
        h('dl', {}, mi.termos.map(x => h('div', { class: 'termo' }, h('dt', {}, tx(x.t)), h('dd', {}, rico(x.d, 'span')))))) : null, tB.el);
    // no computador as palavras do caso ficam na coluna do lado, como nas perguntas, e o Chameleon aponta para elas
    notaTermos(largo.matches);
    vivo.estado('explorar'); vivo.reagir(null); conversa('abertura');
    dizer(retomou && passo === 0 ? t('retomando') : largo.matches && mi.termos?.length ? L('As palavras novas do caso estão aqui em cima. Quando terminar de ler, comece.', 'The case\'s new words are up here. When you finish reading, start.') : L('Quando terminar de ler, comece.', 'When you finish reading, start.'));
    limpar(F.botoes).append(botao(t('comecarMissao'), 'ouro', () => ir(1)));
    focarTitulo();
  }

  function exercicio(ex, transf, indice) {
    notaTermos(true, ex);
    reagir(null);
    vivo.estado('testar'); conversa('ler');
    const x = montarExercicio(ex);
    const retorno = h('div', { class: 'retorno', hidden: true });
    let pista = 0, demo = false, resolvido = false, certeza = null;
    const npistas = (ex.pistas || []).length;
    // a pergunta de certeza vale para todo exercício, inclusive os quadros: prever antes de conferir é parte do ciclo
    const certezaEl = true ? h('fieldset', { class: 'certeza' }, h('legend', {}, t('certeza')),
      ...[1, 2, 3].map(n => { const idc = `cz-${n}`; const r = h('input', { type: 'radio', name: 'certeza', id: idc, value: String(n), class: 'visualmente-oculto', onchange: () => { certeza = n; } }); return h('label', { for: idc, class: 'cz' }, r, h('span', {}, t(`certeza${n}`))); })) : null;
    limpar(F.corpo).append(
      h('div', { class: 'cab-folha' }, transf ? h('p', { class: 'kicker kicker-missao' }, t('casoNovo')) : kicker(), etapaSelo('testar')),
      rico(ex.enunciado, 'h1', { tabindex: '-1' }),
      transf ? h('p', { class: 'sub' }, t('casoNovoTx')) : null,
      ex.apoio ? rico(ex.apoio, 'p', { class: 'apoio' }) : null,
      (ex.contexto || []).map(contexto),
      x.el, certezaEl, retorno, tB.el);
    dizer(ex.fala || (transf ? L('Caso novo. Mesma ideia, outro lugar.', 'New case. Same idea, different place.') : ex.tipo === 'quadro' ? falaQuadro(ex) : (ex.tipo === 'numero' ? L('Faça a conta no papel antes de digitar. Vírgula ou ponto, tanto faz.', 'Work it out on paper before typing. Comma or point, either works.') : ex.tipo === 'ordenar' ? L('Pense na ordem em que as coisas acontecem de verdade.', 'Think about the order things really happen in.') : ex.tipo === 'classificar' ? L('Um item de cada vez: em que gaveta ele cabe?', 'One item at a time: which drawer does it fit?') : L('Escolha com calma; dá para tentar de novo.', 'Take your time; you can try again.'))));

    const bDica = botao(t('pedirDica'), 'couro dica-btn', () => {
      if (pista < npistas) {
        pista++;
        dizer(ex.pistas[pista - 1], { dica: true, titulo: npistas > 1 ? `${L('Dica', 'Hint')} ${pista}/${npistas}` : null });
        bDica.textContent = pista < npistas ? `${t('pedirDica')} (${pista + 1}/${npistas + 1})` : t('exemplo');
        bDica.setAttribute('aria-expanded', 'true');
        reagir('fala'); conversa('dica');
      } else {
        demo = true;
        dizer(ex.explica, { dica: true, titulo: t('exemplo') });
        bDica.disabled = true;
      }
      anunciar(balao.textContent);
    }, { 'aria-expanded': 'false' });
    const bVer = botao(t('verificar'), 'ouro', conferir);
    limpar(F.botoes).append(bDica, bVer);
    focarTitulo();

    function conferir() {
      if (resolvido) return;
      const r = x.conferir();
      retorno.hidden = false;
      if (r.vazio) { limpar(retorno).append(h('p', { class: 'retorno-tit' }, r.vazio)); retorno.className = 'retorno aviso'; retorno.setAttribute('role', 'status'); anunciar(r.vazio); return; }
      const chave = `${id}.${transf ? 'T' : indice + 1}`;
      ev('resposta', { licao: id, exercicio: chave, acertou: !!r.ok, detalhe: r.detalhe });
      if (certeza) E.registrarPrevisao(id, transf ? 'transf' : indice, { certeza, acertou: !!r.ok });
      if (r.ok) {
        resolvido = true;
        x.travar();
        // depois de acertar, a certeza fica marcada e travada; se a pessoa não escolheu, o bloco sai
        if (certezaEl) { if (certeza) certezaEl.querySelectorAll('input').forEach(i => { i.disabled = true; }); else certezaEl.hidden = true; }
        const primeira = transf ? !reg.transf : !reg.etapas[indice];
        E.registrarEtapa(id, indice, { pista, demo, transf });
        if (primeira) { const g = (transf ? XP_TRANSF : XP_ETAPA) / (demo ? 2 : 1); xpGanho += g; E.ganharXp(g); }
        retorno.className = 'retorno ok'; retorno.setAttribute('role', 'status');
        limpar(retorno).append(camRetorno('feliz'),
          h('p', { class: 'retorno-tit' }, h('span', { class: 'carimbo-ok', 'aria-hidden': 'true' }, '✓'), t('certo')),
          certeza === 3 ? h('p', { class: 'calibra' }, t('calibrou')) : null,
          r.porque ? rico(r.porque) : null, ricoBlocos(ex.explica, { class: 'explica' }));
        dizer(ex.falaOk || (ex.tipo === 'quadro' ? L('As contas fecham. Com elas na mesa, dá para decidir.', 'The numbers add up. With them on the desk, we can decide.') : L('Isso. Com essa evidência, dá para decidir.', 'Yes. With that evidence, we can decide.')));
        reagir('feliz'); som.certo(); conversa('certo');
        limpar(F.botoes).append(botao(t('seguir'), 'ouro', () => ir(passo + 1)));
        F.botoes.querySelector('button').focus();
        mostrarRetorno(retorno);
        anunciar(`${t('certo')} ${retorno.textContent}`);
      } else {
        if (r.porque || r.msg) E.registrarErro(id, r.detalhe || '');
        retorno.className = 'retorno nao'; retorno.setAttribute('role', 'alert');
        limpar(retorno).append(camRetorno('pensa'), h('p', { class: 'retorno-tit' }, h('span', { class: 'carimbo-nao', 'aria-hidden': 'true' }, '?'), r.quase ? t('quase') : t('ainda')),
          certeza === 3 ? h('p', { class: 'calibra' }, t('surpresa')) : null,
          r.porque ? rico(r.porque) : null, r.msg ? h('p', {}, r.msg) : null,
          h('p', { class: 'small' }, L('Ajuste e verifique de novo, ou peça uma dica.', 'Adjust and check again, or get a hint.')));
        reagir('pensa'); som.erro(); conversa('erro');
        mostrarRetorno(retorno);
        if (!(pista === 0 && npistas)) dizer(L('Hum, ainda não fecha. Releia o retorno e tente de novo.', 'Hmm, it doesn\'t add up yet. Read the feedback and try again.'));
        if (pista === 0 && npistas) dizer(ex.pistas[0], { dica: true }), pista = 1, bDica.setAttribute('aria-expanded', 'true'), bDica.textContent = pista < npistas ? `${t('pedirDica')} (${pista + 1}/${npistas + 1})` : t('exemplo');
      }
    }
  }

  // no celular o retorno fica longe do Chameleon do alto da folha: ele aparece de novo, pequeno, no galho preso ao bilhete
  const camRetorno = pose => h('img', { class: 'retorno-cam', src: `img/arte/cam-${pose}-turquesa-e.webp`, alt: '', width: 760, height: 352, 'aria-hidden': 'true' });
  // no celular, o retorno e o Chameleon ficam abaixo da pergunta: rola até eles, acima do piso de botões
  function mostrarRetorno(el) {
    rolandoSozinho = Date.now() + 900;
    el.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function regra() {
    limpar(F.corpo).append(h('div', { class: 'cab-folha' }, kicker(), etapaSelo('decidir')), h('h1', { tabindex: '-1' }, t('regraDiario')),
      h('div', { class: 'lamina-regra' }, h('p', { class: 'lr-tit' }, tx(mi.titulo)), rico(mi.regra, 'p', { class: 'lr-regra' })), tB.el);
    dizer(L('Essa vai para o caderno de conceitos. Você vai precisar dela.', 'This one goes in the concept notebook. You\'ll need it.'));
    vivo.estado('decidir'); reagir('feliz'); conversa('regra');
    limpar(F.botoes).append(botao(L('Anotar e concluir', 'Write it down and finish'), 'ouro', concluir));
    focarTitulo();
  }

  function concluir() {
    const primeira = !E.estado().missoes[id]?.concluida;
    E.concluirMissao(id);
    F.pedirConfirmacao(false);
    if (primeira) { xpGanho += XP_MISSAO; E.ganharXp(XP_MISSAO); }
    ev('licao_fim', { licao: id });
    F.progresso(1, { atual: total, total, fim: true });
    som.fim();
    const d = dominio(C, id);
    const novas = novasDesde(C, E.estado(), ganhasAntes);
    const idx = C.ordem.indexOf(id);
    const prox = C.ordem[idx + 1];
    const projetoAberto = !prox && C.projeto;
    // o cartão do mundo no quadro: carimbado quando as três missões estão feitas (a Bia comemora na turma); senão "n/3"
    const feitasMundo = mundo.missoes.filter(m => E.estado().missoes[m]?.concluida).length;
    const mundoFeito = feitasMundo === mundo.missoes.length;
    const nn = String(mundo.numero).padStart(2, '0');
    const fichaDoMundo = () => h('div', { class: `vitoria${mundoFeito ? '' : ' meio'}` },
      h('div', { class: `cartao-mundo ganho${mundoFeito ? ' carimbado' : ''}` },
        h('span', { class: 'cm-n' }, nn), h('img', { class: 'cm-icone', src: `img/mundo-${nn}.svg`, alt: '', width: 64, height: 64 }), h('span', { class: 'cm-nome' }, nomeMundo(mundo.numero)),
        h('span', { class: 'cm-cont' }, mundoFeito ? L('completo', 'complete') : `${feitasMundo}/${mundo.missoes.length}`),
        mundoFeito ? h('span', { class: 'cm-carimbo', 'aria-hidden': 'true' }, L('decidido', 'decided')) : null),
      h('p', { class: 'vitoria-tx' }, mundoFeito ? L(`Mundo ${nn} completo: as três missões estão no caderno.`, `World ${nn} complete: all three missions are in the notebook.`) : L(`Mundo ${nn}: ${feitasMundo} de ${mundo.missoes.length} missões. Faltam ${mundo.missoes.length - feitasMundo} para o carimbo.`, `World ${nn}: ${feitasMundo} of ${mundo.missoes.length} missions. ${mundo.missoes.length - feitasMundo} more for the stamp.`)));
    limpar(etiquetas); // no fim da missão as palavras do caso já não servem: sobra o Chameleon comemorando
    limpar(F.corpo).append(h('div', { class: 'fim' },
      h('p', { class: 'kicker' }, tx(mi.titulo)),
      h('h1', { tabindex: '-1' }, t('fimTitulo')),
      h('div', { class: 'fim-mesa' },
        fichaDoMundo(),
        // o recibo da missão: um canhoto de papel com o XP, a marca e o que ela quer dizer
        h('div', { class: 'fim-recibo' },
          h('p', { class: 'fim-xp' }, xpGanho ? t('fimXp', { n: xpGanho }) : L('Sem XP novo: esta você já tinha feito.', 'No new XP: you had done this one before.')),
          h('p', { class: 'fim-nivel' }, h('span', { class: 'fim-estrelas', 'aria-hidden': 'true' }, '★'.repeat(d) + '☆'.repeat(3 - d)), ' ', t('fimNivel', { n: t(`nivel${d}`) })),
          h('p', { class: 'small' }, t(`nivelExp${d}`)))),
      avisoNovas(novas)));
    const falaFim = mundoFeito ? (prox ? (() => { const mp = C.mundos.find(w => w.missoes.includes(prox)); const np = String(mp.numero).padStart(2, '0'); return L(`Mundo ${nn} fechado. A próxima pista está no Mundo ${np}, ${nomeMundo(mp.numero)}: “${tx(C.missoes[prox].titulo)}”.`, `World ${nn} closed. The next clue is in World ${np}, ${nomeMundo(mp.numero)}: “${tx(C.missoes[prox].titulo)}”.`); })() : L('Os 12 mundos estão carimbados. O projeto final está aberto: a decisão do Estúdio Furta-Cor.', 'All 12 worlds are stamped. The final project is open: the Studio Furta-Cor decision.')) : L('Ainda há missão neste mundo antes do carimbo do cartão.', 'There\'s still a mission in this world before the card gets its stamp.');
    dizer(falaFim);
    // no celular o camaleão não aparece no fim (a tela cabe inteira): a fala dele vira uma linha da própria folha
    F.corpo.querySelector('.fim').append(h('p', { class: 'fim-prox' }, h('b', {}, 'Chameleon: '), falaFim));
    vivo.estado('decidir'); reagir('festa'); conversa('certo');
    limpar(F.botoes).append(
      botao(t('paraEstante'), 'couro', () => { location.hash = '#/'; }),
      prox ? botao(t('proxima'), 'ouro', () => { location.hash = `#/missao/${prox}`; }) : projetoAberto ? botao(t('projeto'), 'ouro', () => { location.hash = '#/projeto'; }) : null);
    focarTitulo();
    anunciar(`${t('fimTitulo')}. ${xpGanho ? t('fimXp', { n: xpGanho }) : ''}`);
  }

  ir(passo);
}
