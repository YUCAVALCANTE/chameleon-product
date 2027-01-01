// Chameleon.product: uma missão inteira em tela focada, no ciclo do GDD.
// Observar (o caso e a ideia) → prever (a certeza) → construir e testar (etapas e quadros) → refletir (retorno com o porquê)
// → transferir (caso novo) → a regra para o caderno → resultado. O camaleão muda de pele com a etapa da decisão.
import { t, tx, L, nomeMundo } from './i18n.js';
import { h, rico, ricoBlocos, fala, anunciar, limpar } from './ui.js';
import { montarCena, linha } from './cena.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { montarExercicio, contexto } from './exercicios.js';
import { som, vozDoBicho } from './sons.js';
import { ev } from './metricas.js';
import { dominio, liberada } from './progresso.js';
import { icone } from './icones.js';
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

// Bia (aprendiz) e Seu Joaquim (mentor): um balão só por estado. Quem fala muda com o momento; os outros dois
// reagem só com a pose. As falas giram em listas (linha()), para a mesma frase não voltar na tela seguinte.
const FALAS = {
  erro: [['Eu também caí nessa da primeira vez.', 'I fell for that one the first time too.'], ['Ops. Essa me pegou semana passada.', 'Oops. That one got me last week.'], ['Errar aqui sai barato. Bora de novo?', 'Mistakes are cheap here. Again?']],
  certo: [['Bom. Agora diga em voz alta por quê.', 'Good. Now say out loud why.'], ['Isso. Evidência antes de opinião.', 'Yes. Evidence before opinion.'], ['Certo. E o que faria você mudar de ideia?', 'Right. And what would change your mind?'], ['Exato. Guarde o porquê, não só a resposta.', 'Exactly. Keep the why, not just the answer.']],
  regra: [['Vou copiar essa regra no meu caderno de casos.', 'I\'m copying this rule into my casebook.'], ['Anotada! Essa vale em qualquer estúdio.', 'Noted! This one holds in any studio.']],
};
// selo da etapa do método (a cor da etapa nunca muda por causa da resposta): explorar, testar, decidir
const NOME_ETAPA = { explorar: ['explorar', 'explore'], testar: ['testar', 'test'], decidir: ['decidir', 'decide'] };
export const etapaSelo = e => h('p', { class: `etapa-selo etapa-${e}` },
  h('span', { class: 'es-ic', 'aria-hidden': 'true' }, e === 'testar' ? [h('i', {}, 'A'), h('i', {}, 'B')] : h('i', {}, e === 'explorar' ? '?' : icone('balanca'))),
  h('span', {}, `${L('Etapa', 'Stage')}: ${L(...NOME_ETAPA[e])}`));

// a ideia da lição em blocos curtos: até três cartões numerados (frases agrupadas; as listas viram um cartão próprio)
export function blocosIdeia(o) {
  const linhas = String(tx(o)).split('\n').map(x => x.trim()).filter(Boolean);
  const blocos = [];
  let lista = null;
  for (const ln of linhas) {
    if (/^- /.test(ln)) { if (!lista) blocos.push(lista = { lista: [] }); lista.lista.push(ln.slice(2)); continue; }
    lista = null;
    const frases = ln.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [ln];
    for (const f of frases) blocos.push({ texto: f.trim() });
  }
  // junta frases soltas em no máximo três cartões de texto
  const nTextos = blocos.filter(b => b.texto).length;
  const porGrupo = Math.ceil(nTextos / Math.min(3, nTextos || 1));
  const grupos = [];
  let g = null, n = 0;
  for (const b of blocos) {
    if (b.lista) { grupos.push(b); g = null; n = 0; continue; }
    if (!g || n >= porGrupo) { grupos.push(g = { texto: '' }); n = 0; }
    g.texto += (g.texto ? ' ' : '') + b.texto; n++;
  }
  return h('ol', { class: 'ideia-blocos' }, grupos.slice(0, 5).map((b, i) => h('li', { class: `ideia-bloco ib-${i % 3}` },
    h('span', { class: 'ib-n', 'aria-hidden': 'true' }, String(i + 1)),
    b.lista ? h('ul', { class: 'lista-ideia' }, b.lista.map(x => rico(x, 'li'))) : rico(b.texto, 'p'))));
}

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
  const cena = montarCena(F, { estado: 'explorar', bia: 'le', joaquim: 'aponta' });
  const { vivo, etiquetas } = cena;
  const reagir = tipo => vivo.reagir(tipo);
  // as palavras do caso: só as da etapa atual (as que aparecem no enunciado, nas opções ou na ficha). A primeira
  // fica inteira à vista; as outras, num "+N palavras" que abre por cima, sem empurrar nem cortar nada.
  const textoDe = ex => { try { return JSON.stringify(ex).toLowerCase(); } catch { return ''; } };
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
      if (!lista.length) lista = todos.filter(tm => raiz4(tx(tm.t)).some(p => alvo.includes(p)));
      if (!lista.length && ex.tipo === 'quadro') lista = todos;
      if (!lista.length) return;
    }
    const ficha = tm => h('div', { class: 'etiqueta' }, h('dt', {}, tx(tm.t)), h('dd', {}, rico(tm.d, 'span')));
    const resto = lista.slice(1);
    etiquetas.append(h('section', { class: 'nota-pal', 'aria-label': L('Palavras do caso', 'Words in this case') },
      h('p', { class: 'nota-tit' }, L('Palavras do caso', 'Words in this case')),
      h('dl', { class: 'nota-termos' }, ficha(lista[0])),
      resto.length ? h('details', { class: 'nota-mais' }, h('summary', {}, `+${resto.length} ${L(resto.length > 1 ? 'palavras' : 'palavra', resto.length > 1 ? 'words' : 'word')}`), h('dl', { class: 'nota-termos' }, resto.map(ficha))) : null));
  };
  ev('licao_inicio', { licao: id });

  // a trilha do lugar: mundo e missão (no computador, também o nome da missão; no celular fica curta, numa linha)
  const nb = x => x.replace(/ /g, '\u00a0');
  const kicker = (comTitulo = true) => h('p', { class: 'kicker kicker-missao' },
    h('span', { class: 'kk' }, nb(t('mundo', { n: String(mundo.numero).padStart(2, '0') }))),
    h('span', { class: 'kk-nome' }, `\u00a0·\u00a0${nb(nomeMundo(mundo.numero))}`),
    h('span', { class: 'kk' }, `\u00a0·\u00a0${nb(`${L('missão', 'mission')} ${posNoMundo}${mi.desafio ? ` · ${t('desafioAto')}` : ''}`)}`),
    comTitulo ? h('span', { class: 'kk-tit' }, `\u00a0·\u00a0${tx(mi.titulo)}`) : null);
  const dizer = (txt, op) => cena.falar('chameleon', txt, op);
  const botao = (rot, cls, fn, attrs = {}) => h('button', { type: 'button', class: `btn ${cls || ''}`, onclick: fn, ...attrs }, rot);
  const fecharRetorno = () => { limpar(F.retorno); F.piso.classList.remove('com-retorno'); };
  // o bilhete de retorno sobe da mesa; a opção escolhida rola para ficar à vista logo acima dele
  const abrirRetorno = (el, alvo) => {
    limpar(F.retorno).append(el); F.piso.classList.add('com-retorno');
    if (alvo) requestAnimationFrame(() => requestAnimationFrame(() => {
      const r = alvo.getBoundingClientRect(), topoMesa = F.piso.getBoundingClientRect().top;
      const topoTela = (document.querySelector('.foco-topo')?.getBoundingClientRect().bottom || 0) + 8;
      if (r.bottom <= topoMesa - 12) return;
      let dy = Math.min(r.bottom - topoMesa + 20, r.top - topoTela);
      // rodada 8: no celular, a faixa dos bichos nunca fica pela metade embaixo do cabeçalho: ou inteira, ou fora
      const faixa = F.lado.getBoundingClientRect();
      if (!largo.matches && faixa.height && faixa.bottom - dy > topoTela - 8 && faixa.top - dy < topoTela) dy = Math.max(dy, faixa.bottom - topoTela + 8);
      // rodada 9: o mesmo vale para as etiquetas do alto da folha (mundo · missão · etapa): nunca fatiadas sob o cabeçalho
      const cab = F.corpo.querySelector('.cab-folha')?.getBoundingClientRect();
      if (!largo.matches && cab && cab.height && cab.bottom - dy > topoTela - 8 && cab.top - dy < topoTela) dy = Math.max(dy, cab.bottom - topoTela + 10);
      scrollBy({ top: dy, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));
  };

  function ir(n) {
    passo = n;
    E.salvarPasso(id, Math.min(passo, total - 1));
    F.progresso(passo / total, { atual: passo + 1, total });
    som.pagina();
    fecharRetorno();
    const p = passos[passo];
    F.pedirConfirmacao(p !== 'abertura');
    if (p === 'abertura') return abertura();
    if (p === 'transf') return exercicio(mi.transf, true);
    if (p === 'regra') return regra();
    return exercicio(mi.etapas[p], false, p);
  }
  function focarTitulo() { const t1 = F.corpo.querySelector('h1'); if (t1) { t1.focus({ preventScroll: true }); scrollTo({ top: 0 }); } }

  function abertura() {
    // no celular, o caso, a ideia e as palavras viram abas: cada uma cabe na tela sem rolar
    const abas = [['caso', L('O caso', 'The case')], ['ideia', t('ideia')], ...(mi.termos?.length ? [['termos', L('Palavras', 'Words')]] : [])];
    const paineis = {};
    const lista = h('div', { class: 'abas', role: 'tablist', 'aria-label': L('Partes da lição', 'Lesson parts') });
    const mostrar = k => {
      for (const [id2] of abas) {
        const ativo = id2 === k;
        lista.querySelector(`[data-aba="${id2}"]`).setAttribute('aria-selected', String(ativo));
        lista.querySelector(`[data-aba="${id2}"]`).tabIndex = ativo ? 0 : -1;
        paineis[id2].classList.toggle('aba-ativa', ativo);
      }
    };
    abas.forEach(([k, rot], i) => lista.append(h('button', { type: 'button', role: 'tab', id: `aba-${k}`, 'data-aba': k, 'aria-controls': `painel-${k}`, onclick: () => mostrar(k),
      onkeydown: e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const j = (i + (e.key === 'ArrowRight' ? 1 : abas.length - 1)) % abas.length; mostrar(abas[j][0]); lista.children[j].focus(); } } }, rot)));
    paineis.caso = h('section', { class: 'painel painel-caso', role: 'tabpanel', id: 'painel-caso', 'aria-labelledby': 'aba-caso' },
      fala(mi.quem || 'chameleon', rico(mi.abertura)),
      mi.desafio && mi.quem !== 'joaquim' ? fala('joaquim', L('Desafio do ato. Antes de começar, uma pergunta minha: como você vai saber que deu certo? Daqui eu só observo e questiono o resultado.', 'Act challenge. Before you start, one question from me: how will you know it worked? From here I only watch and question the result.')) : null,
      mi.aparte ? fala(mi.aparte.quem, rico(mi.aparte.texto)) : null,
      // rodada 8: no celular, a aba do caso termina apontando para a próxima (a ideia), sem buraco antes da mesa
      h('button', { type: 'button', class: 'aba-seguir', onclick: () => { mostrar('ideia'); lista.querySelector('[data-aba="ideia"]').focus(); } }, L('Agora, a ideia', 'Now, the idea'), h('span', { 'aria-hidden': 'true' }, '\u00a0→')));
    paineis.ideia = h('section', { class: 'painel painel-ideia ideia', role: 'tabpanel', id: 'painel-ideia', 'aria-labelledby': 'aba-ideia' }, h('h2', {}, t('ideia')), blocosIdeia(mi.ideia));
    if (mi.termos?.length) paineis.termos = h('section', { class: 'painel painel-termos termos', role: 'tabpanel', id: 'painel-termos', 'aria-labelledby': 'aba-termos' }, h('h2', {}, t('termos')),
      h('dl', {}, mi.termos.map(x => h('div', { class: 'termo' }, h('dt', {}, tx(x.t)), h('dd', {}, rico(x.d, 'span'))))));
    limpar(F.corpo).append(
      h('div', { class: 'cab-folha' }, kicker(false), etapaSelo('explorar')),
      h('h1', { tabindex: '-1', class: 'tit-licao' }, tx(mi.titulo)),
      lista, h('div', { class: 'paineis' }, Object.values(paineis)));
    mostrar('caso');
    notaTermos(largo.matches);
    // rodada 8: na leitura o Seu Joaquim aponta para o caso e a Bia anota; os dois mudam de lugar (arranjo)
    cena.poses({ etapa: 'explorar', cam: null, bia: 'le', joaquim: 'aponta', arranjo: 'leitura' });
    dizer(retomou && passo === 0 ? t('retomando') : L('Leia o caso com calma e depois comece.', 'Read the case calmly. When you finish, start.'));
    limpar(F.botoes).append(botao(t('comecarMissao'), 'ouro', () => ir(1)));
    focarTitulo();
  }

  function exercicio(ex, transf, indice) {
    notaTermos(true, ex);
    // rodada 8: diante da pergunta, o Seu Joaquim aponta para ela e a Bia segura o bilhete "e se…?"
    cena.poses({ etapa: 'testar', cam: null, bia: ex.tipo === 'quadro' ? 'le' : 'neutra', joaquim: 'aponta', arranjo: ex.tipo === 'quadro' ? 'quadro' : 'pergunta' });
    const x = montarExercicio(ex);
    let pista = 0, demo = false, resolvido = false, certeza = null, errou = false;
    const npistas = (ex.pistas || []).length;
    const escolhaSimples = ex.tipo === 'escolha' || ex.tipo === 'multipla';
    // prever antes de conferir: a certeza vale para todo exercício, inclusive os quadros
    const certezaEl = h('fieldset', { class: 'certeza' }, h('legend', {}, L('Quanta certeza você tem?', 'How sure are you?')),
      ...[1, 2, 3].map(n => { const idc = `cz-${n}`; const r = h('input', { type: 'radio', name: 'certeza', id: idc, value: String(n), class: 'visualmente-oculto', onchange: () => { certeza = n; } }); return h('label', { for: idc, class: 'cz' }, r, h('span', { class: 'cz-marca', 'aria-hidden': 'true' }), h('span', {}, t(`certeza${n}`))); }));
    limpar(F.corpo).append(
      h('div', { class: 'cab-folha' }, transf ? h('p', { class: 'kicker kicker-missao' }, t('casoNovo')) : kicker(), etapaSelo('testar')),
      rico(ex.enunciado, 'h1', { tabindex: '-1' }),
      transf ? h('p', { class: 'sub' }, t('casoNovoTx')) : null,
      ex.apoio ? rico(ex.apoio, 'p', { class: 'apoio' }) : null,
      (ex.contexto || []).map(contexto),
      x.el, certezaEl);
    dizer(ex.fala || (transf ? L('Caso novo. Mesma ideia, outro lugar.', 'New case. Same idea, different place.') : ex.tipo === 'quadro' ? falaQuadro(ex) : (ex.tipo === 'numero' ? L('Faça a conta no papel antes de digitar. Vírgula ou ponto, tanto faz.', 'Work it out on paper before typing. Comma or point, either works.') : ex.tipo === 'ordenar' ? L('Pense na ordem em que as coisas acontecem de verdade.', 'Think about the order things really happen in.') : ex.tipo === 'classificar' ? L('Um item de cada vez: em que gaveta ele cabe?', 'One item at a time: which drawer does it fit?') : L('Escolha com calma; dá para tentar de novo.', 'Take your time; you can try again.'))));

    // o rótulo diz quantas dicas ainda restam ("Mais 1 dica"), não um contador técnico
    const rotDica = () => { const resta = npistas - pista; return pista >= npistas ? t('exemplo') : pista === 0 ? t('pedirDica') : (resta > 1 ? L(`Mais ${resta} dicas`, `${resta} more hints`) : L('Mais 1 dica', '1 more hint')); };
    const darDica = (auto = false) => {
      if (pista < npistas) {
        pista++;
        dizer(ex.pistas[pista - 1], { dica: true, titulo: npistas > 1 ? `${L('Dica', 'Hint')} ${pista}/${npistas}` : null });
        bDica.setAttribute('aria-expanded', 'true');
        if (!auto) cena.poses({ cam: 'dica', bia: 'feliz', joaquim: 'pensa', arranjo: 'dica' });
      } else {
        demo = true;
        dizer(ex.explica, { dica: true, titulo: t('exemplo') });
        bDica.disabled = true;
        cena.poses({ cam: 'dica', bia: 'feliz', joaquim: 'pensa', arranjo: 'dica' });
      }
      bDica.textContent = rotDica();
      anunciar(cena.balao.textContent);
    };
    const bDica = botao(rotDica(), 'couro dica-btn', () => darDica(), { 'aria-expanded': 'false' });
    const bVer = botao(t('verificar'), 'ouro', () => (errou && escolhaSimples ? tentarDeNovo() : conferir()));
    // "Verificar" só acende depois de escolher (nas perguntas de escolher); nos quadros, o aviso diz o que falta
    // rodada 9: no quadro, acende com a primeira casa preenchida (antes ficava aceso com o quadro vazio)
    const algo = () => [...x.el.querySelectorAll('input, select')].some(c => (c.type === 'radio' || c.type === 'checkbox') ? c.checked : c.value.trim() !== '');
    const pronto = () => escolhaSimples ? !!x.el.querySelector('input:checked') : ex.tipo === 'quadro' ? algo() : true;
    const atualizar = () => { if (!errou) bVer.disabled = !pronto(); };
    // mexer na resposta depois de um erro volta ao "Verificar" (e recolhe o bilhete de retorno)
    const mexeu = () => {
      if (resolvido) return;
      if (errou || F.piso.classList.contains('com-retorno')) { errou = false; bVer.textContent = t('verificar'); fecharRetorno(); certezaEl.hidden = false; cena.poses({ cam: null, bia: 'le', joaquim: 'aponta' }); }
      atualizar();
    };
    x.el.addEventListener('change', mexeu); x.el.addEventListener('input', mexeu);
    limpar(F.botoes).append(npistas ? bDica : null, bVer);
    atualizar();
    focarTitulo();

    function tentarDeNovo() {
      errou = false;
      x.el.querySelectorAll('input:checked').forEach(i => { i.checked = false; });
      x.el.querySelectorAll('.ficha').forEach(lb => { lb.dataset.res = ''; const sr = lb.querySelector('.selo-res'); if (sr) sr.textContent = ''; });
      fecharRetorno();
      certezaEl.hidden = false;
      bVer.textContent = t('verificar');
      atualizar();
      cena.poses({ cam: null, bia: 'le', joaquim: 'aponta' });
      x.el.querySelector('input')?.focus();
    }

    function conferir() {
      if (resolvido) return;
      const r = x.conferir();
      const retorno = h('div', { class: 'retorno' });
      if (r.vazio) { retorno.className = 'retorno aviso'; retorno.setAttribute('role', 'status'); retorno.append(h('p', { class: 'retorno-tit' }, r.vazio)); abrirRetorno(retorno); anunciar(r.vazio); return; }
      const chave = `${id}.${transf ? 'T' : indice + 1}`;
      ev('resposta', { licao: id, exercicio: chave, acertou: !!r.ok, detalhe: r.detalhe });
      if (certeza) E.registrarPrevisao(id, transf ? 'transf' : indice, { certeza, acertou: !!r.ok });
      certezaEl.hidden = true; // depois de verificar, o seletor sai; o bilhete mostra só o valor escolhido
      const suaCerteza = certeza ? h('p', { class: 'sua-certeza' }, `${L('Sua certeza', 'Your confidence')}: ${t(`certeza${certeza}`)}`) : null;
      if (r.ok) {
        resolvido = true;
        x.travar();
        const primeira = transf ? !reg.transf : !reg.etapas[indice];
        E.registrarEtapa(id, indice, { pista, demo, transf });
        if (primeira) { const g = (transf ? XP_TRANSF : XP_ETAPA) / (demo ? 2 : 1); xpGanho += g; E.ganharXp(g); }
        retorno.className = 'retorno ok'; retorno.setAttribute('role', 'status');
        retorno.append(...[
          h('p', { class: 'retorno-tit' }, h('span', { class: 'carimbo-ok', 'aria-hidden': 'true' }, '✓'), t('certo')),
          suaCerteza, certeza === 3 ? h('p', { class: 'calibra' }, t('calibrou')) : null,
          h('div', { class: 'retorno-tx' }, r.porque ? rico(r.porque) : null, r.porque ? explicaDobrada(ex.explica) : ricoBlocos(ex.explica, { class: 'explica' }))].filter(Boolean));
        abrirRetorno(retorno, (x.el.matches('.fichas') ? x.el : x.el.querySelector('.fichas')) || x.el.querySelector('input:checked')?.closest('label') || x.el);
        // a comemoração: o Chameleon pula, a Bia ergue as mãos, o Seu Joaquim abre a asa e diz uma frase só dele
        cena.poses({ cam: 'acerto', bia: 'feliz', joaquim: 'aprova' });
        cena.falar('joaquim', linha(FALAS.certo, 'certo'));
        cena.festa(18);
        som.certo();
        limpar(F.botoes).append(botao(t('seguir'), 'ouro', () => ir(passo + 1)));
        F.botoes.querySelector('button').focus();
        anunciar(`${t('certo')} ${retorno.textContent}`);
        vozNoBilhete(retorno);
      } else {
        if (r.porque || r.msg) E.registrarErro(id, r.detalhe || '');
        errou = true;
        retorno.className = 'retorno nao'; retorno.setAttribute('role', 'alert');
        retorno.append(...[h('p', { class: 'retorno-tit' }, h('span', { class: 'carimbo-nao', 'aria-hidden': 'true' }, '?'), r.quase ? t('quase') : t('ainda')),
          suaCerteza, certeza === 3 ? h('p', { class: 'calibra' }, t('surpresa')) : null,
          h('div', { class: 'retorno-tx' }, r.porque ? rico(r.porque) : null, r.msg ? h('p', {}, r.msg) : null),
          h('p', { class: 'small' }, escolhaSimples ? L('Use “Tentar de novo” ou escolha outra opção.', 'Use “Try again” or pick another option.') : L('Ajuste a casa marcada e verifique de novo, ou peça uma dica.', 'Fix the marked box and check again, or get a hint.'))].filter(Boolean));
        abrirRetorno(retorno, (x.el.matches('.fichas') ? x.el : x.el.querySelector('.fichas')) || x.el.querySelector('input:checked')?.closest('label') || x.el.querySelector('.q-errado') || x.el);
        cena.poses({ cam: 'erro', bia: 'ops', joaquim: 'pensa' });
        som.erro();
        // um balão só: com dica disponível, o Chameleon dá a primeira sozinho; sem dica, quem fala é a Bia
        if (pista === 0 && npistas) darDica(true);
        else cena.falar('bia', linha(FALAS.erro, 'erro'));
        // nos quadros, o bilhete fica curto (a casa marcada precisa continuar à vista acima dele)
        if (escolhaSimples) vozNoBilhete(retorno);
        if (escolhaSimples) { bVer.textContent = L('Tentar de novo', 'Try again'); bVer.disabled = false; }
      }
    }
  }

  // rodada 8: no celular, a faixa dos bichos sai de cena quando o bilhete sobe; quem falou (Bia, Seu Joaquim ou a
  // dica do Chameleon) vai junto no bilhete, com o retrato, para a reação não sumir (repetição visual: aria-hidden)
  function vozNoBilhete(retorno) {
    const quem = cena.balao.dataset.quem || 'chameleon';
    const nome = quem === 'bia' ? 'Bia' : quem === 'joaquim' ? 'Seu Joaquim' : 'Chameleon';
    const tit = cena.balao.querySelector('.balao-tit')?.textContent;
    const fala = (tit ? `${tit}: ` : '') + [...cena.balao.querySelectorAll('p')].filter(p => !p.matches('.balao-quem, .balao-tit')).map(p => p.textContent).join(' ');
    if (!fala) return;
    // rodada 9: no bilhete vai o bicho de corpo inteiro, na pose da reação (não só o retrato redondo)
    const pose = quem === 'bia' ? cena.bia.el.dataset.pose : quem === 'joaquim' ? cena.joaquim.el.dataset.pose : null;
    const base = quem === 'bia' ? 'neutra' : 'neutro';
    const src = quem === 'chameleon' ? (cena.vivo.el.querySelector('img.cam-pose.ativa')?.getAttribute('src') || 'img/bichos/retrato-chameleon.webp')
      : `img/arte/${quem}${pose && pose !== base ? `-${pose}` : ''}.webp`;
    const tam = quem === 'bia' ? [392, 210] : quem === 'joaquim' ? [300, 346] : [760, 352];
    retorno.append(h('p', { class: `retorno-voz voz-${quem}`, 'aria-hidden': 'true' },
      h('img', { src, alt: '', width: tam[0], height: tam[1] }), h('span', { class: 'rv-tx' }, h('b', {}, nome), ' ', fala)));
  }

  // o "por que funciona" vem dobrado: o bilhete não cobre as opções
  function explicaDobrada(explica) {
    const d = h('details', { class: 'explica-dobra' }, h('summary', {}, L('Por que funciona', 'Why it works')), ricoBlocos(explica, { class: 'explica' }));
    // rodada 8: dobrado também no computador (aberto, o bilhete cobria a última opção)
    return d;
  }

  function regra() {
    limpar(F.corpo).append(h('div', { class: 'cab-folha' }, kicker(), etapaSelo('decidir')), h('h1', { tabindex: '-1' }, t('regraDiario')),
      h('div', { class: 'lamina-regra' }, h('p', { class: 'lr-tit' }, tx(mi.titulo)), rico(mi.regra, 'p', { class: 'lr-regra' })));
    notaTermos(false);
    cena.poses({ etapa: 'decidir', cam: null, bia: 'le', joaquim: 'aprova', arranjo: 'leitura' });
    cena.falar('bia', linha(FALAS.regra, 'regra'));
    limpar(F.botoes).append(botao(L('Anotar e concluir', 'Write it down and finish'), 'ouro', concluir));
    focarTitulo();
  }

  function concluir() {
    const primeira = !E.estado().missoes[id]?.concluida;
    E.concluirMissao(id);
    F.pedirConfirmacao(false);
    fecharRetorno();
    if (primeira) { xpGanho += XP_MISSAO; E.ganharXp(XP_MISSAO); }
    ev('licao_fim', { licao: id });
    F.progresso(1, { atual: total, total, fim: true });
    som.fim();
    setTimeout(() => { if (F.corpo.isConnected && F.corpo.querySelector('.fim-recibo')) vozDoBicho(); }, 2100); // depois da música, o bicho comemora
    const d = dominio(C, id);
    const novas = novasDesde(C, E.estado(), ganhasAntes);
    const idx = C.ordem.indexOf(id);
    const prox = C.ordem[idx + 1];
    const projetoAberto = !prox && C.projeto;
    const feitasMundo = mundo.missoes.filter(m => E.estado().missoes[m]?.concluida).length;
    const mundoFeito = feitasMundo === mundo.missoes.length;
    const nn = String(mundo.numero).padStart(2, '0');
    const mp = prox ? C.mundos.find(w => w.missoes.includes(prox)) : null;
    // o canhoto: XP e marca primeiro (no celular é o que aparece de cara)
    const recibo = h('div', { class: 'fim-recibo' },
      h('p', { class: 'fim-recibo-tit' }, L('Canhoto da missão', 'Mission stub')),
      h('p', { class: 'fim-xp' }, xpGanho ? t('fimXp', { n: xpGanho }) : L('Sem XP novo', 'No new XP')),
      h('p', { class: 'fim-estrelas-linha' }, h('span', { class: 'fim-estrelas', 'aria-hidden': 'true' }, '★'.repeat(d) + '☆'.repeat(3 - d)), h('span', { class: 'visualmente-oculto' }, L(`marca ${d} de 3`, `mark ${d} of 3`))),
      h('p', { class: 'fim-nivel' }, t('fimNivel', { n: t(`nivel${d}`) })));
    const cartao = h('div', { class: `cartao-mundo ganho${mundoFeito ? ' carimbado' : ''}` },
      h('span', { class: 'cm-n' }, nn), h('img', { class: 'cm-icone', src: `img/mundo-${nn}.svg`, alt: '', width: 64, height: 64 }), h('span', { class: 'cm-nome' }, nomeMundo(mundo.numero)),
      h('span', { class: 'cm-cont' }, L(`${feitasMundo} de ${mundo.missoes.length} missões`, `${feitasMundo} of ${mundo.missoes.length} missions`)),
      h('span', { class: 'cm-pontos', 'aria-hidden': 'true' }, mundo.missoes.map(m => h('i', { class: E.estado().missoes[m]?.concluida ? 'feito' : '' }))),
      mundoFeito ? h('span', { class: 'cm-carimbo', 'aria-hidden': 'true' }, L('decidido', 'decided')) : null);
    limpar(etiquetas);
    const titulo = mundoFeito ? L(`Mundo ${nn} concluído`, `World ${nn} complete`) : t('fimTitulo');
    limpar(F.corpo).append(h('div', { class: `fim${mundoFeito ? ' fim-mundo' : ''}` },
      h('p', { class: 'kicker' }, mundoFeito ? `${nomeMundo(mundo.numero)} · ${L('três missões no caderno', 'three missions in the notebook')}` : tx(mi.titulo)),
      // rodada 9: no fim de mundo, a faixa do título leva à direita a conta dos mundos carimbados (era papel vazio)
      mundoFeito ? h('div', { class: 'fim-faixa' }, h('h1', { tabindex: '-1' }, titulo),
        h('p', { class: 'fim-conta-mundos' }, h('b', {}, `${C.mundos.filter(w => w.missoes.every(m => E.estado().missoes[m]?.concluida)).length}/${C.mundos.length}`), ' ', L('mundos carimbados', 'worlds stamped')))
        : h('h1', { tabindex: '-1' }, titulo),
      h('div', { class: 'fim-mesa' }, recibo, cartao),
      // o balão já diz para onde ir; aqui fica o que o mundo deixou: as regras no caderno
      // no fim do mundo, as três regras ficam presas na parede (o que o mundo deixou), com o atalho para o caderno
      mundoFeito ? h('section', { class: 'fim-regras', 'aria-labelledby': 'fim-regras-t' },
        h('h2', { id: 'fim-regras-t' }, L(`As ${mundo.missoes.length} regras de ${nomeMundo(mundo.numero)}`, `The ${mundo.missoes.length} rules from ${nomeMundo(mundo.numero)}`)),
        h('ol', {}, mundo.missoes.map(m => h('li', {}, h('b', {}, tx(C.missoes[m].titulo)), rico(C.missoes[m].regra, 'span')))),
        h('p', { class: 'fim-prox' }, h('a', { href: '#/diario' }, L('Abrir o caderno', 'Open the notebook'), h('span', { 'aria-hidden': 'true' }, ' →')))) : null,
      avisoNovas(novas)));
    const falaFim = mundoFeito ? (prox ? L(`Carimbado! A próxima pista está em ${nomeMundo(mp.numero)}: “${tx(C.missoes[prox].titulo)}”.`, `Stamped! The next clue is in ${nomeMundo(mp.numero)}: “${tx(C.missoes[prox].titulo)}”.`)
      : L('Os 12 mundos estão carimbados. O projeto final está aberto.', 'All 12 worlds are stamped. The final project is open.'))
      : L(`Mais uma no caderno. Falta${mundo.missoes.length - feitasMundo > 1 ? 'm' : ''} ${mundo.missoes.length - feitasMundo} para o carimbo.`, `One more in the notebook. ${mundo.missoes.length - feitasMundo} to go for the stamp.`);
    // a festa: os três bichos comemoram (no fim do mundo, com mais confete)
    cena.poses({ etapa: 'decidir', cam: 'festa', bia: 'festa', joaquim: 'festa', arranjo: 'fim' });
    // rodada 8: no alto da coluna, a próxima pista presa na parede (a ficha do que vem depois)
    if (prox) {
      const nnp = String(mp.numero).padStart(2, '0');
      etiquetas.append(h('section', { class: 'nota-pista', 'aria-label': L('Próxima pista', 'Next clue') },
        h('p', { class: 'nota-tit' }, L('Próxima pista', 'Next clue')),
        h('div', { class: 'np-ficha' }, h('img', { src: `img/mundo-${nnp}.svg`, alt: '', width: 48, height: 48 }),
          h('p', {}, h('b', {}, `${t('mundo', { n: nnp })} · ${nomeMundo(mp.numero)}`), h('span', {}, tx(C.missoes[prox].titulo))))));
    }
    dizer(falaFim);
    cena.festa(mundoFeito ? 40 : 20);
    limpar(F.botoes).append(
      botao(t('paraEstante'), 'couro', () => { location.hash = '#/'; }),
      prox ? botao(mundoFeito ? L('Próximo mundo', 'Next world') : t('proxima'), 'ouro', () => { location.hash = `#/missao/${prox}`; }) : projetoAberto ? botao(t('projeto'), 'ouro', () => { location.hash = '#/projeto'; }) : null);
    focarTitulo();
    anunciar(`${titulo}. ${xpGanho ? t('fimXp', { n: xpGanho }) : ''}`);
  }

  ir(passo);
}
