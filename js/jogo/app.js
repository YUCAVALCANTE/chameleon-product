// Chameleon.product: abertura do jogo, rotas e telas do Estúdio Furta-Cor (início, quadro do estúdio, mundo, diário, selos).
// Rotas: #/  #/mundo/N  #/missao/ID  #/revisao  #/diagnostico[/N]  #/projeto  #/diario  #/conquistas  #/certificado
import { t, tx, L, getLang, setLang, idiomaInicial, nomeMundo } from './i18n.js';
import { h, rico, anunciar, limpar, rodape } from './ui.js';
import * as E from './estado.js';
import { camaleaoVivo, botaoPausa } from './mascote.js';
import { icone } from './icones.js';
import { telaMissao } from './missao.js';
import { telaRevisao, itensDevidos } from './revisao.js';
import { telaDiagnostico } from './diagnostico.js';
import { telaProjeto } from './projeto.js';
import { telaCertificado } from './certificado.js';
import { calcularConquistas, selo } from './conquistas.js';
import { fecharFoco } from './foco.js';
import { situacao, mundoLiberado, feitasNoMundo, proximaMissao, totalFeitas, dominio } from './progresso.js';
import { iniciarMetricas } from './metricas.js';
import { iniciarConta, botaoConta } from './conta.js';

const raiz = document.getElementById('app');
const topo = document.getElementById('topo');
let C = null;

// ---------- ajustes visuais ----------
function aplicarAjustes() {
  const a = E.estado().ajustes;
  document.documentElement.classList.toggle('texto-maior', !!a.textoMaior);
  document.documentElement.classList.toggle('contraste', !!a.contraste);
  const reduz = a.animacoes === false || (a.animacoes == null && matchMedia('(prefers-reduced-motion: reduce)').matches);
  document.documentElement.classList.toggle('sem-movimento', reduz);
}

function abrirAjustes() {
  const voltar = document.activeElement;
  const a = E.estado().ajustes;
  const fechar = () => { dlg.close(); dlg.remove(); voltar?.focus?.(); };
  const alternar = (chave, rot, desc) => {
    const id = `aj-${chave}`;
    const c = h('input', { type: 'checkbox', id, role: 'switch', onchange: () => { E.ajustar(chave, c.checked); aplicarAjustes(); } });
    c.checked = chave === 'animacoes' ? !document.documentElement.classList.contains('sem-movimento') : a[chave] !== false && !!a[chave];
    return h('div', { class: 'aj-linha' }, h('label', { for: id }, rot), c, desc ? h('p', { class: 'small' }, desc) : null);
  };
  let confirmar = false;
  const apagar = h('button', { type: 'button', class: 'btn perigo', onclick: () => {
    if (!confirmar) { confirmar = true; apagar.textContent = t('apagarQ'); return; }
    E.limparProgresso(); anunciar(t('apagado')); fechar(); rota();
  } }, t('apagar'));
  const dlg = h('dialog', { class: 'ajustes', 'aria-labelledby': 'aj-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'aj-t' }, t('ajustes')), h('button', { type: 'button', class: 'botao-icone', 'aria-label': t('fechar'), onclick: fechar }, '✕')),
    h('div', { class: 'aj-linha' }, h('span', { id: 'aj-idioma' }, t('idioma')),
      h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'aj-idioma' }, ['pt', 'en'].map(l => h('button', { type: 'button', 'aria-pressed': String(getLang() === l), onclick: () => { trocarIdioma(l); fechar(); } }, l === 'pt' ? 'Português' : 'English')))),
    alternar('textoMaior', t('textoMaior')), alternar('contraste', t('contraste')), alternar('animacoes', t('animacoes')), alternar('sons', t('sons')),
    alternar('metricas', t('metricas'), t('metricasTx')), h('hr'), apagar);
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  document.body.append(dlg);
  dlg.showModal();
}

function trocarIdioma(l) {
  setLang(l, true);
  document.title = t('titulo');
  const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null, '', u);
  rota();
}

// ---------- topo ----------
function montarTopo() {
  limpar(topo).append(h('div', { class: 'topo-in' },
    h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': t('voltarCf') }, h('span', { 'aria-hidden': 'true' }, '‹'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
    h('a', { class: 'marca', href: '#/' }, 'Chameleon', h('b', {}, '.product')),
    h('nav', { class: 'topo-acoes', 'aria-label': L('Atalhos', 'Shortcuts') },
      h('div', { class: 'lang', role: 'group', 'aria-label': L('Idioma', 'Language') }, ['pt', 'en'].map(l => h('button', { type: 'button', lang: l, 'aria-pressed': String(getLang() === l), 'aria-label': l === 'pt' ? 'PT, Português' : 'EN, English', onclick: () => { if (getLang() !== l) trocarIdioma(l); } }, l.toUpperCase()))),
      (() => { const o = getLang() === 'pt' ? 'en' : 'pt'; return h('button', { type: 'button', class: 'lang-troca', lang: o, 'aria-label': o === 'pt' ? 'PT, Português' : 'EN, English', onclick: () => trocarIdioma(o) }, o.toUpperCase()); })(),
      botaoPausa('no-topo'),
      h('button', { type: 'button', class: 'botao-icone', 'aria-label': t('ajustes'), onclick: abrirAjustes }, icone('engrenagem')),
      botaoConta())));
}

// ---------- início: o cartão de entrada com o camaleão vivo, o quadro do estúdio, o placar e as gavetas ----------
function telaInicio() {
  const st = E.estado();
  const prox = proximaMissao(C);
  const nv = E.nivel();
  const novo = !Object.keys(st.missoes).length;
  const proxDef = prox && C.missoes[prox];
  // o camaleão vivo da capa é um recorte da própria cena, por cima do desenho: passa pelas três etapas devagar
  // (explorar, testar, decidir); parado com "reduzir movimento" ou com o botão de pausa
  const vivo = camaleaoVivo({ classe: 'na-entrada', cena: 'pc' });
  const vivoCel = camaleaoVivo({ classe: 'na-entrada-cel', cena: 'cel' });
  vivo.ciclar(); vivoCel.ciclar();
  const acao = proxDef ? h('a', { class: 'btn ouro grande', href: `#/missao/${prox}` }, novo ? t('comecar') : t('continuar'))
    : C.projeto && !st.missoes[C.projeto.id]?.concluida ? h('a', { class: 'btn ouro grande', href: '#/projeto' }, t('projeto'))
      : h('a', { class: 'btn ouro grande', href: '#/certificado' }, t('certificado'));
  const entrada = h('section', { class: 'entrada', 'aria-labelledby': 'titulo' },
    h('div', { class: 'entrada-cartao papel fita-2' },
      h('p', { class: 'kicker' }, L('Gestão de produtos digitais · curso grátis', 'Digital product management · free course')),
      h('h1', { id: 'titulo', tabindex: '-1' }, 'Chameleon', h('span', {}, '.product')),
      h('p', { class: 'slogan' }, L('Descubra. Construa. Adapte.', 'Discover. Build. Adapt.')),
      h('p', { class: 'lead' }, t('lead')),
      h('p', { class: 'lead-curto' }, t('leadCurto')),
      proxDef && !novo ? h('p', { class: 'proxima-missao' }, h('span', {}, t('proximaMissao')), ' ', tx(proxDef.titulo)) : null,
      novo ? h('p', { class: 'small primeira' }, t('primeiraVez')) : null,
      acao),
    h('div', { class: 'entrada-cena' }, h('div', { class: 'cena-dentro' },
      h('picture', {}, h('source', { media: '(max-width: 760px)', srcset: 'img/arte/cena-celular.webp', width: 780, height: 1688 }),
        h('img', { class: 'cena-img', src: 'img/arte/cena.webp', width: 1600, height: 1000, alt: L('O Estúdio Furta-Cor em papel recortado: na parede de papelão, o quadro de hipóteses com post-its e um funil de 1.000 visitas; o camaleão Chameleon num galho, a sapinha Bia na mesa e o tucano Seu Joaquim sobre uma pilha de livros.', 'Studio Furta-Cor in cut paper: on the cardboard wall, the hypothesis board with post-its and a funnel of 1,000 visits; Chameleon the chameleon on a branch, Bia the frog on the desk and Seu Joaquim the toucan on a pile of books.') })),
      vivo.el, vivoCel.el), botaoPausa('na-cena')));
  const meta = st.meta?.porSemana || 0;
  const nivelFrac = nv.prox ? Math.max(0, Math.min(1, ((st.xp || 0) - nv.atual) / (nv.prox - nv.atual))) : 1;
  const nivelBarra = h('i');
  nivelBarra.style.width = `${(nivelFrac * 100).toFixed(0)}%`;
  if (nivelFrac <= 0) nivelBarra.classList.add('vazia');
  const placar = h('section', { class: 'placar papel', 'aria-label': L('Seu placar', 'Your score') },
    h('dl', {},
      h('div', {}, h('dt', {}, t('xp')), h('dd', {}, String(st.xp || 0))),
      h('div', {}, h('dt', {}, t('nivel')), h('dd', {}, `${nv.n}`, h('small', {}, t(`nivelNome${nv.n}`)))),
      h('div', {}, h('dt', {}, t('sequencia')), h('dd', {}, String(E.sequencia())))),
    h('div', { class: 'regua-bloco' },
      h('p', { class: 'regua-rot', id: 'regua-rot' }, nv.prox ? L(`${(st.xp || 0) - nv.atual}/${nv.prox - nv.atual} XP · faltam ${nv.prox - (st.xp || 0)} para o nível ${nv.n + 1}`, `${(st.xp || 0) - nv.atual}/${nv.prox - nv.atual} XP · ${nv.prox - (st.xp || 0)} to level ${nv.n + 1}`) : L('Nível máximo', 'Top level')),
      h('div', { class: 'regua-nivel', role: 'progressbar', 'aria-labelledby': 'regua-rot', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(nivelFrac * 100)) }, nivelBarra)),
    h('div', { class: 'meta' }, h('span', { id: 'meta-rot' }, L('Meta da semana: em quantos dias você quer estudar?', 'Weekly goal: how many days do you want to study?')),
      h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'meta-rot' }, [2, 3, 5].map(n => h('button', { type: 'button', 'aria-pressed': String(meta === n), onclick: () => { E.definirMeta(meta === n ? 0 : n); rota(); } }, L(`${n} dias`, `${n} days`)))),
      h('p', { class: 'small' }, meta ? t('metaDias', { a: Math.min(E.diasNaSemana(), meta), b: meta }) : L('Nenhuma meta escolhida. A sequência nunca pune: um dia sem estudar não apaga nada.', 'No goal chosen. The streak never punishes: a day off erases nothing.'))));
  const dev = itensDevidos(C).length;
  const conq = calcularConquistas(C, st);
  const gaveta = (href, ic, rot, sub) => h('li', {}, h('a', { class: 'gaveta', href }, icone(ic), h('span', { class: 'gaveta-tx' }, h('b', {}, rot), h('small', {}, sub))));
  const gavetas = h('nav', { class: 'gavetas', 'aria-label': t('gavetas') }, h('ul', {},
    gaveta('#/revisao', 'relogio', t('revisao'), dev ? t('revisaoTx', { n: dev }) : t('revisaoNada')),
    gaveta('#/diario', 'pena', t('diario'), t('diarioTx', { n: totalFeitas(C) })),
    gaveta('#/conquistas', 'escudo', t('conquistas'), t('conquistasTx', { a: conq.filter(c => c.ganha).length, b: conq.length })),
    gaveta('#/diagnostico', 'alvo', t('jaSei'), t('jaSeiTx')),
    gaveta('#/certificado', 'folha', t('certificado'), t('certificadoTx', { a: totalFeitas(C), b: C.ordem.length }))));
  limpar(raiz).append(h('div', { class: 'casa' }, entrada, mapa(), h('div', { class: 'casa-baixo' }, placar, gavetas), rodape()));
}

// ---------- o quadro do estúdio: cada mundo é um cartão de papel preso com fita no papelão, em quatro faixas (os atos) ----------
const ROMANO = ['I', 'II', 'III', 'IV'];
function mapa() {
  const projetoFeito = C.projeto && E.estado().missoes[C.projeto.id]?.concluida;
  const tudo = totalFeitas(C) >= C.ordem.length;
  const atual = C.mundos.find(m => mundoLiberado(C, m) && feitasNoMundo(m) < m.missoes.length);
  const cartao = m => {
    const lib = mundoLiberado(C, m);
    const f = feitasNoMundo(m), n = m.missoes.length;
    const estado = !lib ? 'fechado' : f === n ? 'carimbado' : f ? 'andamento' : 'aberto';
    const nn = String(m.numero).padStart(2, '0');
    const corpo = [
      h('span', { class: 'cm-n', 'aria-hidden': 'true' }, nn),
      h('img', { class: 'cm-icone', src: `img/mundo-${nn}.svg`, alt: '', width: 64, height: 64 }),
      h('span', { class: 'cm-nome' }, nomeMundo(m.numero)),
      h('span', { class: 'cm-tema' }, tx(m.tema)),
      h('span', { class: 'cm-pontos', 'aria-hidden': 'true' }, m.missoes.map(id => h('i', { class: E.estado().missoes[id]?.concluida ? 'feito' : '' }))),
      estado === 'carimbado' ? h('span', { class: 'cm-carimbo', 'aria-hidden': 'true' }, L('decidido', 'decided')) : null,
      estado === 'fechado' ? h('span', { class: 'cm-fita', 'aria-hidden': 'true' }) : null,
      m === atual ? h('span', { class: 'cm-aqui', 'aria-hidden': 'true' }, h('img', { src: 'img/bichos/retrato-chameleon.webp', alt: '', width: 176, height: 176 }), h('span', {}, L('Você está aqui', 'You are here'))) : null,
      h('span', { class: 'visualmente-oculto' }, `. ${lib ? t('missoesDe', { a: f, b: n }) : t('travado', { n: String(m.numero - 1).padStart(2, '0') })}`)];
    const li = h('li', { class: `cartao-mundo ${estado}${m === atual ? ' atual' : ''}`, 'data-mundo': m.numero });
    li.append(lib ? h('a', { href: `#/mundo/${m.numero}`, 'aria-label': null }, h('span', { class: 'visualmente-oculto' }, `${t('mundo', { n: nn })}: `), corpo)
      : h('span', { class: 'cm-in', 'aria-disabled': 'true' }, h('span', { class: 'visualmente-oculto' }, `${t('mundo', { n: nn })}: `), corpo));
    return li;
  };
  const faixas = C.atos.map((a, i) => h('section', { class: `faixa-ato ato-${i + 1}`, 'aria-labelledby': `ato-${i + 1}` },
    h('h3', { class: 'fita-ato', id: `ato-${i + 1}` }, `${L('Ato', 'Act')} ${ROMANO[i]} · ${tx(a.nome)}`),
    h('ol', { class: 'cartoes' }, C.mundos.filter(m => m.ato === i + 1).map(cartao))));
  const faltam = C.ordem.length - totalFeitas(C);
  const projeto = C.projeto ? h('div', { class: `envelope-projeto${tudo ? '' : ' travado'}${projetoFeito ? ' completo' : ''}` },
    h('div', { class: 'ep-tx' },
      h('p', { class: 'kicker' }, t('projeto')), h('p', { class: 'ep-tit' }, tx(C.projeto.titulo)),
      h('p', { class: 'small' }, tudo ? L('Os 12 mundos estão completos: o envelope está aberto.', 'All 12 worlds are complete: the envelope is open.')
        : L(`Abre quando as ${C.ordem.length} missões estiverem concluídas. Faltam ${faltam}.`, `Opens when all ${C.ordem.length} missions are complete. ${faltam} to go.`))),
    tudo ? h('a', { class: 'btn ouro', href: '#/projeto' }, projetoFeito ? t('jogarDeNovo') : t('comecarMissao'))
      : h('a', { class: 'link-seta', href: '#/projeto' }, L('Ver o que vem', 'See what\'s coming'), h('span', { 'aria-hidden': 'true' }, ' →'))) : null;
  // o roadmap do estúdio na parede: o Chameleon anda no galho preso no alto do quadro; o Seu Joaquim guarda o envelope
  const vivo = camaleaoVivo({ classe: 'no-mapa', estado: 'explorar' });
  return h('section', { class: 'mapa-sec', 'aria-labelledby': 'mapa-t' },
    h('div', { class: 'mapa-topo' },
      h('div', { class: 'mapa-cab' }, h('p', { class: 'kicker' }, L('Roadmap do estúdio', 'Studio roadmap')), h('h2', { id: 'mapa-t' }, t('estante')), h('p', { class: 'sub' }, t('estanteTx')), h('p', { class: 'sub-curto' }, t('estanteCurto'))),
      vivo.el),
    h('div', { class: 'quadro-estudio' }, faixas, projeto ? h('div', { class: 'projeto-linha' }, projeto, h('img', { class: 'joaquim-envelope', src: 'img/arte/joaquim.webp', alt: '', width: 300, height: 369 })) : null));
}

// ---------- um mundo: o cartão aberto na mesa, com as três missões em tiras ----------
function telaMundo(n) {
  const m = C.mundos[n - 1];
  if (!m || !mundoLiberado(C, m)) { location.hash = '#/'; return; }
  const ato = C.atos[m.ato - 1];
  const nn = String(m.numero).padStart(2, '0');
  // o Chameleon pousa no galho preso na borda do cartão do mundo, olhando para as missões
  const vivoMundo = camaleaoVivo({ classe: 'no-mundo', estado: 'explorar', espelho: true });
  limpar(raiz).append(h('div', { class: 'volume' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('div', { class: 'mundo-aberto' },
      h('section', { class: 'mundo-cab papel fita-2' },
        h('img', { class: 'mundo-icone', src: `img/mundo-${nn}.svg`, alt: '', width: 64, height: 64 }),
        h('div', { class: 'mundo-tit' },
          h('p', { class: 'kicker' }, `${t('ato', { n: ROMANO[m.ato - 1] })} · ${tx(ato.nome)} · ${t('mundo', { n: nn })}`),
          h('h1', { tabindex: '-1' }, nomeMundo(m.numero), h('small', {}, `${m.nome} · ${tx(m.tema)}`)),
          (() => { const ld = rico(m.missao, 'p', { class: 'lead' }); ld.prepend(h('b', {}, L('Missão prática: ', 'Hands-on mission: '))); return ld; })()),
        vivoMundo.el),
      h('section', { class: 'mundo-missoes', 'aria-labelledby': 'sum-t' },
        h('h2', { id: 'sum-t', class: 'visualmente-oculto' }, t('sumario')),
        h('ol', { class: 'sumario' }, m.missoes.map((id, i) => {
          const mi = C.missoes[id], sit = situacao(C, id);
          const d = dominio(C, id);
          return h('li', { class: `cap tira ${sit}` },
            h('span', { class: 'cap-n', 'aria-hidden': 'true' }, String(i + 1)),
            h('div', { class: 'cap-tx' },
              h('p', { class: 'cap-tit' }, tx(mi.titulo), mi.desafio ? h('span', { class: 'tag' }, t('desafioAto')) : null),
              h('p', { class: 'cap-sit' }, t(sit === 'travada' ? 'nova' : sit),
                d ? h('span', { class: 'cap-dom' }, ' · ', h('span', { 'aria-hidden': 'true' }, '★'.repeat(d) + '☆'.repeat(3 - d)), h('span', { class: 'visualmente-oculto' }, L(`marca da missão ${d} de 3`, `mission mark ${d} of 3`))) : null)),
            sit === 'travada' ? h('span', { class: 'cap-trava' }, L('Depois da anterior', 'After the previous one'))
              : h('a', { class: `btn ${sit === 'concluida' ? 'couro' : 'ouro'} mini`, href: `#/missao/${id}`, 'aria-label': `${t(sit === 'concluida' ? 'jogarDeNovo' : sit === 'emAndamento' ? 'retomar' : 'jogar')}: ${tx(mi.titulo)}` },
                t(sit === 'concluida' ? 'jogarDeNovo' : sit === 'emAndamento' ? 'retomar' : 'jogar')));
        }))),
      // a mesa embaixo do quadro: a Bia (pesquisa) sobre a pilha de post-its e o bilhete do que você leva do mundo
      h('div', { class: 'mundo-pe' },
        h('div', { class: 'mundo-mesa', 'aria-hidden': 'true' }, h('img', { class: 'mesa-postits', src: 'img/arte/postits.webp', alt: '', width: 160, height: 150 }), h('img', { class: 'mesa-bia', src: 'img/arte/bia.webp', alt: '', width: 360, height: 211 }), h('img', { class: 'mesa-lapis', src: 'img/arte/lapis.webp', alt: '', width: 250, height: 50 })),
        h('section', { class: 'mundo-sabe papel' }, h('h2', {}, t('vaiSaber')), rico(m.sabe),
          h('p', { class: 'small' }, h('a', { href: `#/diagnostico/${m.numero}` }, L('Já sei um pouco deste mundo: fazer o teste de 3 perguntas', 'I know a bit about this world: take the 3-question quiz')))))),
    rodape()));
  raiz.querySelector('h1').focus();
}

// ---------- caderno de conceitos: as palavras e a regra de cada missão concluída, por mundo ----------
function telaDiario() {
  const feitas = C.ordem.filter(id => E.estado().missoes[id]?.concluida);
  limpar(raiz).append(h('div', { class: 'volume' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('article', { class: 'diario' }, h('h1', { tabindex: '-1' }, t('diario')),
      h('p', { class: 'sub' }, L('Cada missão concluída deixa aqui a sua regra e as palavras do caso.', 'Each mission you complete leaves its rule and its words here.')),
      feitas.length ? h('div', { class: 'placas' }, C.mundos.filter(m => m.missoes.some(id => feitas.includes(id))).map(m => h('section', { class: 'placa papel quadriculado' },
        h('h2', {}, h('span', { class: 'placa-n' }, String(m.numero).padStart(2, '0')), ' ', nomeMundo(m.numero), h('small', {}, tx(m.tema))),
        h('ul', {}, m.missoes.filter(id => feitas.includes(id)).map(id => h('li', {}, h('b', {}, tx(C.missoes[id].titulo)), rico(C.missoes[id].regra, 'span'),
          h('dl', { class: 'placa-termos' }, (C.missoes[id].termos || []).map(x => h('div', {}, h('dt', {}, tx(x.t)), h('dd', {}, rico(x.d, 'span')))))))))))
        : h('div', { class: 'vazio papel' }, h('img', { src: 'img/bichos/retrato-chameleon.webp', alt: '', width: 88, height: 88 }),
          h('p', {}, L('O caderno ainda está vazio. Cada missão concluída deixa aqui a sua regra.', 'The notebook is still empty. Each mission you complete leaves its rule here.')))),
    rodape()));
  raiz.querySelector('h1').focus();
}

// ---------- selos: carimbos no papel; ficam fortes quando você ganha ----------
function telaConquistas() {
  const lista = calcularConquistas(C, E.estado());
  const n = lista.filter(c => c.ganha).length;
  limpar(raiz).append(h('div', { class: 'volume' },
    h('a', { class: 'voltar', href: '#/' }, '‹ ', t('voltarEstante')),
    h('article', { class: 'selos-pag' },
      h('div', { class: 'selos-cab' },
        h('div', {}, h('h1', { tabindex: '-1' }, t('conquistas')),
          h('p', { class: 'sub' }, L('Selos por competências que o jogo consegue ver você usar. Não liberam nada: XP marca atividade, não aprendizagem.', 'Badges for skills the game can see you use. They unlock nothing: XP marks activity, not learning.'))),
        h('p', { class: 'selos-conta' }, h('b', {}, `${n}/${lista.length}`), h('span', {}, L('selos ganhos', 'badges earned')))),
      h('ul', { class: 'selos' }, lista.map(c => h('li', { class: `papel${c.ganha ? ' ganho' : ''}` }, selo(c, c.ganha),
        h('p', { class: 'selo-nome' }, L(c.nome.pt, c.nome.en)), h('p', { class: 'small' }, L(c.desc.pt, c.desc.en)),
        h('p', { class: 'selo-prog' }, c.ganha ? L('Ganho', 'Earned') : `${c.a}/${c.b}`))))),
    rodape()));
  raiz.querySelector('h1').focus();
}

// ---------- roteador ----------
function rota() {
  if (!C) return;
  document.querySelectorAll('dialog[open]').forEach(d => { if (!d.classList.contains('ajustes')) return; });
  const [, tela, arg] = (location.hash || '#/').replace(/^#/, '').split('/');
  fecharFoco();
  montarTopo();
  document.title = t('titulo');
  if (tela === 'missao') telaMissao(C, raiz, arg);
  else if (tela === 'mundo') telaMundo(+arg);
  else if (tela === 'revisao') telaRevisao(C, raiz);
  else if (tela === 'diagnostico') telaDiagnostico(C, raiz, arg ? +arg : null);
  else if (tela === 'projeto') telaProjeto(C, raiz);
  else if (tela === 'diario') telaDiario();
  else if (tela === 'conquistas') telaConquistas();
  else if (tela === 'certificado') { limpar(raiz); telaCertificado(C, raiz); raiz.querySelector('h1')?.focus(); }
  else { telaInicio(); if (rota.vezes++) raiz.querySelector('h1')?.focus(); else scrollTo(0, 0); }
}
rota.vezes = 0;

async function iniciar() {
  E.carregar();
  setLang(idiomaInicial());
  aplicarAjustes();
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', aplicarAjustes);
  try {
    const r = await fetch('conteudo/jogo.json?v=1');
    C = await r.json();
  } catch {
    limpar(raiz).append(h('p', { class: 'erro-carga' }, t('erroCarregar')));
    return;
  }
  addEventListener('hashchange', rota);
  iniciarMetricas();
  rota();
  if (!E.armazenamentoOk()) anunciar(t('semArmazenamento'));
  iniciarConta(() => { if (!document.body.classList.contains('em-foco')) rota(); else montarTopo(); });
}
iniciar();
