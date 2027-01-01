// Chameleon.product: abertura do jogo, rotas e telas do Estúdio Furta-Cor (início, quadro do estúdio, mundo, diário, selos).
// Rotas: #/  #/mundo/N  #/missao/ID  #/revisao  #/diagnostico[/N]  #/projeto  #/diario  #/conquistas  #/certificado
import { t, tx, L, getLang, setLang, idiomaInicial, nomeMundo } from './i18n.js';
import { h, s as svgEl, rico, anunciar, limpar, rodape } from './ui.js';
import * as E from './estado.js';
import { camaleaoVivo, botaoPausa } from './mascote.js';
import { icone } from './icones.js';
import { ligarSons, vozLigada, vozDoBicho } from './sons.js';
import { andarNoMapa } from './caminho.js';
import { telaMissao } from './missao.js';
import { telaRevisao, itensDevidos } from './revisao.js';
import { telaDiagnostico } from './diagnostico.js';
import { telaProjeto } from './projeto.js';
import { telaCertificado } from './certificado.js';
import { calcularConquistas, selo } from './conquistas.js';
import { fecharFoco } from './foco.js';
import { situacao, mundoLiberado, feitasNoMundo, proximaMissao, totalFeitas, dominio } from './progresso.js';
import { iniciarMetricas } from './metricas.js';
import { iniciarConta, botaoConta, usuario, telaDeConsulta } from './conta.js';

const raiz = document.getElementById('app');
const topo = document.getElementById('topo');
let C = null;

// clicar no bicho, em qualquer tela: ele dá um pulinho e fala
document.addEventListener('click', e => {
  const b = e.target.closest?.('.cam-vivo');
  if (!b) return;
  if (!document.documentElement.classList.contains('sem-movimento')) b.animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(-7%)' }, { transform: 'translateY(0)' }], { duration: 420, easing: 'ease-out', composite: 'add' });
  vozDoBicho();
});

// ---------- ajustes visuais ----------
function aplicarAjustes() {
  const a = E.estado().ajustes;
  ligarSons(a.sons !== false, a.somBicho ?? a.sons !== false); // quem já jogava sem som continua sem som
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
    const c = h('input', { type: 'checkbox', id, role: 'switch', onchange: () => { if (chave === 'sons') E.ajustar('somBicho', vozLigada()); E.ajustar(chave, c.checked); aplicarAjustes(); if (chave === 'somBicho') vozDoBicho(); } });
    c.checked = chave === 'animacoes' ? !document.documentElement.classList.contains('sem-movimento') : chave === 'somBicho' ? vozLigada() : a[chave] !== false && !!a[chave];
    // rodada 8: a chave mostra as duas palavras (não · sim) e a posição escolhida fica carimbada em tinta
    return h('div', { class: 'aj-linha' }, h('label', { for: id }, rot),
      h('span', { class: 'aj-chave' }, c, h('span', { class: 'aj-nao', 'aria-hidden': 'true' }, L('não', 'no')), h('span', { class: 'aj-sim', 'aria-hidden': 'true' }, L('sim', 'yes'))),
      desc ? h('p', { class: 'small' }, desc) : null);
  };
  let confirmar = false;
  const apagar = h('button', { type: 'button', class: 'btn perigo', onclick: () => {
    if (!confirmar) { confirmar = true; apagar.textContent = t('apagarQ'); return; }
    E.limparProgresso(usuario()?.id); anunciar(t('apagado')); fechar(); rota();
  } }, usuario() ? L('Apagar meu progresso neste aparelho e na conta', 'Delete my progress on this device and in the account') : t('apagar'));
  const dlg = h('dialog', { class: 'ajustes', 'aria-labelledby': 'aj-t' },
    h('div', { class: 'aj-cab' }, h('img', { class: 'aj-retrato', src: 'img/bichos/retrato-chameleon.webp', alt: '', width: 56, height: 56 }),
      h('div', { class: 'aj-tit' }, h('p', { class: 'kicker' }, L('A gaveta do estúdio', 'The studio drawer')), h('h2', { id: 'aj-t' }, t('ajustes'))),
      h('button', { type: 'button', class: 'botao-icone', 'aria-label': t('fechar'), onclick: fechar }, '✕')),
    // rodada 8: o estúdio dentro dos ajustes: o Seu Joaquim espia do alto e a Bia guarda a gaveta do "apagar"
    h('img', { class: 'aj-joaquim', src: 'img/arte/joaquim-aponta.webp', alt: '', width: 300, height: 346 }),
    h('div', { class: 'aj-linha' }, h('span', { id: 'aj-idioma' }, t('idioma')),
      h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'aj-idioma' }, ['pt', 'en'].map(l => h('button', { type: 'button', 'aria-pressed': String(getLang() === l), onclick: () => { trocarIdioma(l); fechar(); } }, l === 'pt' ? 'Português' : 'English')))),
    alternar('textoMaior', t('textoMaior')), alternar('contraste', t('contraste')), alternar('animacoes', t('animacoes')), alternar('sons', L('Sons do jogo', 'Game sounds')), alternar('somBicho', L('Som do bicho', 'Animal sounds')),
    alternar('metricas', t('metricas'), t('metricasTx')), h('div', { class: 'aj-apagar' }, h('img', { class: 'aj-bia', src: 'img/arte/bia-ops.webp', alt: '', width: 392, height: 210 }), apagar));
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
// No celular: [‹ Code Fauna] [PT|EN] [⚙] [Entrar] (a marca sai para caber); no computador a marca fica no meio.
function montarTopo() {
  limpar(topo).append(h('div', { class: 'topo-in' },
    h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': t('voltarCf') }, h('span', { class: 'vt-seta', 'aria-hidden': 'true' }, '‹'), h('span', { class: 'vt', 'aria-hidden': 'true' }, 'Code Fauna')),
    h('a', { class: 'marca', href: '#/' }, 'Chameleon', h('b', {}, '.product')),
    h('nav', { class: 'topo-acoes', 'aria-label': L('Atalhos', 'Shortcuts') },
      h('div', { class: 'lang', role: 'group', 'aria-label': L('Idioma', 'Language') }, ['pt', 'en'].map(l => h('button', { type: 'button', lang: l, 'aria-pressed': String(getLang() === l), 'aria-label': l === 'pt' ? 'PT, Português' : 'EN, English', onclick: () => { if (getLang() !== l) trocarIdioma(l); } }, l.toUpperCase()))),
      botaoPausa('no-topo'),
      h('button', { type: 'button', class: 'botao-icone', 'aria-label': t('ajustes'), onclick: abrirAjustes }, icone('engrenagem')),
      botaoConta())));
}

const nn2 = n => String(n).padStart(2, '0');

// ---------- início: a capa (a cena do estúdio é o lugar), o quadro do estúdio, o placar e as gavetas ----------
function telaInicio() {
  const st = E.estado();
  const prox = proximaMissao(C);
  const nv = E.nivel();
  const novo = !Object.keys(st.missoes).length;
  const proxDef = prox && C.missoes[prox];
  const mProx = proxDef ? C.mundos[proxDef.mundo - 1] : null;
  // o camaleão vivo da capa é um recorte da própria cena, por cima do desenho: passa pelas três etapas devagar
  // (explorar, testar, decidir); parado com "reduzir movimento" ou com o botão de pausa
  const vivo = camaleaoVivo({ classe: 'na-entrada', cena: 'pc' });
  const vivoCel = camaleaoVivo({ classe: 'na-entrada-cel', cena: 'cel' });
  vivo.ciclar(); vivoCel.ciclar();
  // o botão principal: no celular vira a barra fixa embaixo, larga ("Continuar · Mundo 05"), e vale também no mapa
  const acao = proxDef ? h('a', { class: 'btn ouro grande acao-capa', href: `#/missao/${prox}` }, novo ? t('comecar') : t('continuar'), novo ? null : h('span', { class: 'acao-mundo' }, ` · ${t('mundo', { n: nn2(mProx.numero) })}`))
    : C.projeto && !st.missoes[C.projeto.id]?.concluida ? h('a', { class: 'btn ouro grande acao-capa', href: '#/projeto' }, t('projeto'))
      : h('a', { class: 'btn ouro grande acao-capa', href: '#/certificado' }, t('certificado'));
  const entrada = h('section', { class: 'entrada', 'aria-labelledby': 'titulo' },
    h('div', { class: 'entrada-cena' }, h('div', { class: 'cena-dentro' },
      h('picture', {}, h('source', { media: '(max-width: 760px)', srcset: 'img/arte/cena-celular.webp', width: 780, height: 1108 }),
        h('img', { class: 'cena-img', src: 'img/arte/cena.webp', width: 1600, height: 1000, alt: L('O Estúdio Furta-Cor em papel recortado: na parede de papelão, o quadro de hipóteses com post-its e um funil de 1.000 visitas; o camaleão Chameleon num galho, a sapinha Bia na mesa e o tucano Seu Joaquim sobre uma pilha de livros.', 'Studio Furta-Cor in cut paper: on the cardboard wall, the hypothesis board with post-its and a funnel of 1,000 visits; Chameleon the chameleon on a branch, Bia the frog on the desk and Seu Joaquim the toucan on a pile of books.') })),
      vivo.el, vivoCel.el), botaoPausa('na-cena')),
    h('div', { class: 'entrada-cartao' },
      // rodada 8: no celular, o ▶ da animação mora no cartão, ao lado do kicker (antes ficava solto na cena, colado no título)
      botaoPausa('no-cartao'),
      h('p', { class: 'kicker' }, L('Gestão de produto · curso grátis', 'Product management · free course')),
      h('h1', { id: 'titulo', tabindex: '-1' }, 'Chameleon', h('span', {}, '.product')),
      h('p', { class: 'lead' }, t('leadCurto')),
      proxDef && !novo ? h('p', { class: 'proxima-missao' }, h('span', { class: 'pm-rot' }, t('proximaMissao')), ' ',
        h('b', {}, `${t('mundo', { n: nn2(mProx.numero) })} · ${nomeMundo(mProx.numero)}`), h('span', { class: 'pm-tit' }, ` — ${tx(proxDef.titulo)}`)) : null,
      novo ? h('p', { class: 'small primeira' }, t('primeiraVez')) : null,
      acao));
  const meta = st.meta?.porSemana || 0;
  const nivelFrac = nv.prox ? Math.max(0, Math.min(1, ((st.xp || 0) - nv.atual) / (nv.prox - nv.atual))) : 1;
  const nivelBarra = h('i');
  nivelBarra.style.width = `${(nivelFrac * 100).toFixed(0)}%`;
  if (nivelFrac <= 0) nivelBarra.classList.add('vazia');
  const placar = h('section', { class: 'placar', 'aria-label': L('Seu placar', 'Your score') },
    h('dl', {},
      h('div', {}, h('dt', {}, t('xp')), h('dd', {}, String(st.xp || 0))),
      h('div', {}, h('dt', {}, t('nivel')), h('dd', {}, `${nv.n}`, h('small', {}, t(`nivelNome${nv.n}`)))),
      h('div', {}, h('dt', {}, t('sequencia')), h('dd', {}, String(E.sequencia())))),
    h('div', { class: 'regua-bloco' },
      h('p', { class: 'regua-rot', id: 'regua-rot' }, nv.prox ? L(`${(st.xp || 0) - nv.atual}/${nv.prox - nv.atual} XP · faltam ${nv.prox - (st.xp || 0)} para o nível ${nv.n + 1}`, `${(st.xp || 0) - nv.atual}/${nv.prox - nv.atual} XP · ${nv.prox - (st.xp || 0)} to level ${nv.n + 1}`) : L('Nível máximo', 'Top level')),
      h('div', { class: 'regua-nivel', role: 'progressbar', 'aria-labelledby': 'regua-rot', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(nivelFrac * 100)) }, nivelBarra)),
    h('div', { class: 'meta' }, h('span', { id: 'meta-rot' }, L('Meta da semana: quantos dias de estudo?', 'Weekly goal: how many study days?')),
      h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'meta-rot' }, [2, 3, 5].map(n => h('button', { type: 'button', 'aria-pressed': String(meta === n), onclick: () => { E.definirMeta(meta === n ? 0 : n); rota(); } }, L(`${n} dias`, `${n} days`)))),
      h('p', { class: 'small' }, meta ? t('metaDias', { a: Math.min(E.diasNaSemana(), meta), b: meta }) : L('A sequência nunca pune: um dia sem estudar não apaga nada.', 'The streak never punishes: a day off erases nothing.'))));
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
  document.body.classList.add('com-barra-cta');
  ligarBarbante();
  const vez = proximaMissao(C);
  andarNoMapa(raiz.querySelector('.cam-vivo.no-mapa'), [...raiz.querySelectorAll('[data-mundo]')].map(el => ({ id: el.dataset.mundo, el })), String(vez ? C.missoes[vez].mundo : ''));
}

// ---------- o quadro do estúdio: um painel de cortiça com os 12 cartões ligados por um barbante, na ordem ----------
// Cada ato tem o seu papel (amarelo, azul-claro, pêssego, kraft); o mundo atual é maior e tem o Chameleon em cima;
// os fechados ficam virados (o verso kraft, com um cadeado). No celular: os mesmos cartões de cortiça, dois por linha,
// com tacha e barbante (nada de lista sanfonada).
const ROMANO = ['I', 'II', 'III', 'IV'];
function mapa() {
  const projetoFeito = C.projeto && E.estado().missoes[C.projeto.id]?.concluida;
  const tudo = totalFeitas(C) >= C.ordem.length;
  const atual = C.mundos.find(m => mundoLiberado(C, m) && feitasNoMundo(m) < m.missoes.length);
  const vivo = camaleaoVivo({ classe: 'no-mapa', estado: 'explorar' });
  const cartao = m => {
    const lib = mundoLiberado(C, m);
    const f = feitasNoMundo(m), n = m.missoes.length;
    const estado = !lib ? 'fechado' : f === n ? 'carimbado' : f ? 'andamento' : 'aberto';
    const nn = nn2(m.numero);
    const corpo = [
      h('span', { class: 'cm-n', 'aria-hidden': 'true' }, nn),
      lib ? h('img', { class: 'cm-icone', src: `img/mundo-${nn}.svg`, alt: '', width: 64, height: 64 }) : h('span', { class: 'cm-cadeado', 'aria-hidden': 'true' }, icone('cadeado')),
      h('span', { class: 'cm-nome' }, nomeMundo(m.numero)),
      lib ? h('span', { class: 'cm-tema' }, tx(m.tema)) : null,
      lib ? h('span', { class: 'cm-pontos', 'aria-hidden': 'true' }, m.missoes.map(id => h('i', { class: E.estado().missoes[id]?.concluida ? 'feito' : '' }))) : null,
      estado === 'carimbado' ? h('span', { class: 'cm-carimbo', 'aria-hidden': 'true' }, L('decidido', 'decided')) : null,
      m === atual ? h('span', { class: 'cm-aqui', 'aria-hidden': 'true' }, L('Você está aqui', 'You are here')) : null,
      m === atual ? h('span', { class: 'cm-tx-ir', 'aria-hidden': 'true' }, L('Abrir o mundo →', 'Open the world →')) : null,
      h('span', { class: 'visualmente-oculto' }, `. ${lib ? t('missoesDe', { a: f, b: n }) : t('travado', { n: nn2(m.numero - 1) })}`)];
    const li = h('li', { class: `cartao-mundo ${estado}${m === atual ? ' atual' : ''}`, 'data-mundo': m.numero },
      h('span', { class: 'cm-tacha', 'aria-hidden': 'true' }));
    li.append(lib ? h('a', { href: `#/mundo/${m.numero}` }, h('span', { class: 'visualmente-oculto' }, `${t('mundo', { n: nn })}: `), corpo)
      : h('span', { class: 'cm-in', 'aria-disabled': 'true' }, h('span', { class: 'visualmente-oculto' }, `${t('mundo', { n: nn })}: `), corpo));
    if (m === atual) li.append(vivo.el);
    return li;
  };
  const faixas = C.atos.map((a, i) => {
    const ms = C.mundos.filter(m => m.ato === i + 1);
    const feito = ms.every(m => feitasNoMundo(m) === m.missoes.length);
    const titulo = [h('span', { class: 'fa-rom' }, `${L('Ato', 'Act')} ${ROMANO[i]}`), h('span', { class: 'fa-nome' }, tx(a.nome)),
      feito ? h('span', { class: 'fa-feito' }, h('span', { 'aria-hidden': 'true' }, '✓ '), L('3 de 3 mundos', '3 of 3 worlds')) : null];
    const lista = h('ol', { class: 'cartoes' }, ms.map(cartao));
    // rodada 8: o mundo atual ocupa duas colunas; o buraco que sobra na grade vira um bilhete do estúdio (a Bia com a
    // conta do que falta para fechar o ato), não cortiça vazia
    if (ms.includes(atual)) {
      const falta = ms.reduce((n, m) => n + m.missoes.length - feitasNoMundo(m), 0);
      lista.append(h('li', { class: 'cartao-extra', 'aria-hidden': 'true' },
        h('img', { src: 'img/arte/bia-le.webp', alt: '', width: 392, height: 210 }),
        h('p', {}, h('span', { class: 'ce-rot' }, L(`Ato ${ROMANO[i]}`, `Act ${ROMANO[i]}`)), L(`Faltam ${falta} ${falta === 1 ? 'missão' : 'missões'} para fechar o ato.`, `${falta} ${falta === 1 ? 'mission' : 'missions'} left to close the act.`))));
    }
    return h('section', { class: `faixa-ato ato-${i + 1}${feito ? ' ato-feito' : ''}`, 'aria-labelledby': `ato-${i + 1}` }, h('h3', { class: 'fita-ato', id: `ato-${i + 1}` }, titulo), lista);
  });
  const faltam = C.ordem.length - totalFeitas(C);
  const projeto = C.projeto ? h('div', { class: `envelope-projeto${tudo ? '' : ' travado'}${projetoFeito ? ' completo' : ''}` },
    h('div', { class: 'ep-tx' },
      h('p', { class: 'kicker' }, t('projeto')), h('p', { class: 'ep-tit' }, tx(C.projeto.titulo)),
      h('p', { class: 'small' }, tudo ? L('Os 12 mundos estão completos: o envelope está aberto.', 'All 12 worlds are complete: the envelope is open.')
        : L(`Abre com as ${C.ordem.length} missões concluídas. Faltam ${faltam}.`, `Opens with all ${C.ordem.length} missions complete. ${faltam} to go.`))),
    tudo ? h('a', { class: 'btn ouro', href: '#/projeto' }, projetoFeito ? t('jogarDeNovo') : t('comecarMissao'))
      : h('a', { class: 'link-seta', href: '#/projeto' }, L('Ver o que vem', 'See what\'s coming'), h('span', { 'aria-hidden': 'true' }, ' →'))) : null;
  return h('section', { class: 'mapa-sec', 'aria-labelledby': 'mapa-t' },
    h('div', { class: 'mapa-cab' }, h('h2', { id: 'mapa-t' }, t('estante')), h('p', { class: 'sub' }, t('estanteCurto'))),
    h('div', { class: 'quadro-estudio' }, svgEl('svg', { class: 'barbante', 'aria-hidden': 'true', focusable: 'false' }), faixas,
      projeto ? h('div', { class: 'projeto-linha' }, projeto, h('img', { class: 'joaquim-envelope', src: 'img/arte/joaquim-aponta.webp', alt: '', width: 300, height: 346 })) : null));
}

// o barbante: passa pela tacha de cada cartão aberto, na ordem dos mundos (desenhado depois do layout, e de novo ao redimensionar)
let obsBarbante = null;
function ligarBarbante() {
  const q = raiz.querySelector('.quadro-estudio');
  const svg = q?.querySelector('.barbante');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const desenhar = () => {
    const base = q.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${Math.round(base.width)} ${Math.round(base.height)}`);
    const cartoes = [...q.querySelectorAll('.cartao-mundo')];
    const ate = cartoes.findIndex(c => c.classList.contains('fechado'));
    const pts = cartoes.slice(0, ate < 0 ? cartoes.length : ate + 1).map(c => [c, c.querySelector('.cm-tacha')]).filter(([, el]) => el && el.offsetParent)
      .map(([c, el]) => { const r = el.getBoundingClientRect(), q = c.getBoundingClientRect(); return [r.left + r.width / 2 - base.left, r.top + r.height / 2 - base.top - 3, q.left - base.left, q.right - base.left]; });
    svg.replaceChildren();
    if (pts.length < 2) return;
    // o barbante passa POR CIMA dos cartões, só pela borda de cima (acima dos títulos), de tacha em tacha.
    // Rodada 8: cada fileira tem UM fio, da primeira tacha até a calha da direita, e as fileiras se ligam por UMA descida
    // na calha. Nada de fio de volta correndo paralelo ao da fileira seguinte (antes ficava duplicado).
    const W = base.width, estreito = W < 500;
    const calha = W - (estreito ? 7 : 17);
    const fileiras = [];
    for (const p of pts) { const f = fileiras[fileiras.length - 1]; if (f && Math.abs(f.y - p[1]) < 6) f.xs.push(p[0]); else fileiras.push({ y: p[1], xs: [p[0]] }); }
    const curvas = [];
    let d = '';
    fileiras.forEach((f, k) => {
      // a fileira inteira: da primeira tacha até a calha (o fio chega pela calha e corre por cima das tachas)
      const ini = Math.min(...f.xs), fim = fileiras.length > 1 ? calha : Math.max(...f.xs);
      d += `M${ini.toFixed(1)} ${f.y.toFixed(1)} L${fim.toFixed(1)} ${f.y.toFixed(1)} `;
      if (k < fileiras.length - 1) {
        d += `M${calha.toFixed(1)} ${f.y.toFixed(1)} L${calha.toFixed(1)} ${fileiras[k + 1].y.toFixed(1)} `;
        curvas.push([calha, f.y], [calha, fileiras[k + 1].y]);
      }
    });
    const sombra = document.createElementNS(NS, 'path'); sombra.setAttribute('d', d); sombra.setAttribute('class', 'bb-sombra');
    const fio = document.createElementNS(NS, 'path'); fio.setAttribute('d', d); fio.setAttribute('class', 'bb-fio');
    svg.append(sombra, fio);
    for (const [x, y] of curvas) { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', '4.5'); c.setAttribute('class', 'bb-tachinha'); svg.append(c); }
  };
  obsBarbante?.disconnect();
  if (window.ResizeObserver) { obsBarbante = new ResizeObserver(() => requestAnimationFrame(desenhar)); obsBarbante.observe(q); }
  q.addEventListener('toggle', () => requestAnimationFrame(desenhar), true);
  requestAnimationFrame(desenhar);
}

// ---------- um mundo: o cartão aberto na mesa, com as três missões em tiras ----------
function telaMundo(n) {
  const m = C.mundos[n - 1];
  if (!m || !mundoLiberado(C, m)) { location.hash = '#/'; return; }
  const ato = C.atos[m.ato - 1];
  const nn = nn2(m.numero);
  const vivoMundo = camaleaoVivo({ classe: 'no-mundo', estado: 'explorar', espelho: true });
  // a próxima missão a jogar é o botão principal (no celular, fixo embaixo); as outras ficam discretas
  const proxId = m.missoes.find(id => situacao(C, id) === 'emAndamento') || m.missoes.find(id => !['concluida', 'travada'].includes(situacao(C, id)));
  limpar(raiz).append(h('div', { class: 'volume volume-mundo' },
    h('a', { class: 'voltar', href: '#/' }, h('span', { 'aria-hidden': 'true' }, '‹ '), t('voltarEstante')),
    h('div', { class: 'mundo-aberto' },
      h('section', { class: 'mundo-cab' },
        h('span', { class: 'mundo-num', 'aria-hidden': 'true' }, nn),
        h('img', { class: 'mundo-icone', src: `img/mundo-${nn}.svg`, alt: '', width: 64, height: 64 }),
        h('div', { class: 'mundo-tit' },
          h('p', { class: 'kicker' }, `${t('ato', { n: ROMANO[m.ato - 1] })} · ${tx(ato.nome)}`),
          h('h1', { tabindex: '-1' }, h('span', { class: 'visualmente-oculto' }, `${t('mundo', { n: nn })}: `), nomeMundo(m.numero), h('small', {}, tx(m.tema))),
          (() => { const ld = rico(m.missao, 'p', { class: 'lead' }); ld.prepend(h('b', {}, L('Missão prática: ', 'Hands-on mission: '))); return ld; })()),
        ),
      // a prateleira do estúdio: os três bichos em pé sobre a tábua, com os post-its do mundo
      h('div', { class: 'mundo-prateleira', 'aria-hidden': 'true' },
        h('img', { class: 'prat-bia', src: 'img/arte/bia-le.webp', alt: '', width: 392, height: 210 }),
        vivoMundo.el,
        h('img', { class: 'prat-joaquim', src: 'img/arte/joaquim-aponta.webp', alt: '', width: 300, height: 346 }),
        h('img', { class: 'prat-postits', src: 'img/arte/postits.webp', alt: '', width: 160, height: 150 }),
        h('span', { class: 'prat-tabua' })),
      h('section', { class: 'mundo-missoes', 'aria-labelledby': 'sum-t' },
        palcoMundo(m, proxId),
        h('h2', { id: 'sum-t', class: 'visualmente-oculto' }, t('sumario')),
        h('ol', { class: 'sumario' }, m.missoes.map((id, i) => {
          const mi = C.missoes[id], sit = situacao(C, id);
          const d = dominio(C, id);
          const eProx = id === proxId;
          const rot = t(sit === 'concluida' ? 'jogarDeNovo' : sit === 'emAndamento' ? 'retomar' : 'jogar');
          return h('li', { class: `cap tira ${sit}${eProx ? ' proxima' : ''}` },
            h('span', { class: 'cap-n', 'aria-hidden': 'true' }, sit === 'concluida' ? '✓' : String(i + 1)),
            h('div', { class: 'cap-tx' },
              h('p', { class: 'cap-tit' }, tx(mi.titulo), mi.desafio ? h('span', { class: 'tag' }, t('desafioAto')) : null),
              h('p', { class: 'cap-sit' }, t(sit === 'travada' ? 'nova' : sit),
                d ? h('span', { class: 'cap-dom' }, ' · ', h('span', { 'aria-hidden': 'true' }, '★'.repeat(d) + '☆'.repeat(3 - d)), h('span', { class: 'visualmente-oculto' }, L(`marca da missão ${d} de 3`, `mission mark ${d} of 3`))) : null)),
            sit === 'travada' ? h('span', { class: 'cap-trava' }, icone('cadeado'), h('span', {}, L('Depois da anterior', 'After the previous one')))
              : sit === 'concluida' && !eProx ? h('a', { class: 'refazer', href: `#/missao/${id}`, 'aria-label': `${rot}: ${tx(mi.titulo)}` }, h('span', { class: 'refazer-ic', 'aria-hidden': 'true' }, '↻'), h('span', {}, rot))
              : h('a', { class: `btn ${eProx ? 'ouro cta-mundo' : 'couro'} ${eProx ? '' : 'mini'}`, href: `#/missao/${id}`, 'aria-label': `${rot}: ${tx(mi.titulo)}` }, rot, eProx ? h('span', { class: 'cta-qual', 'aria-hidden': 'true' }, ` · ${L('missão', 'mission')} ${i + 1}`) : null));
        }))),
      h('div', { class: 'mundo-pe' },
        h('section', { class: 'mundo-sabe' }, h('h2', {}, t('vaiSaber')), rico(m.sabe),
          h('p', { class: 'small' }, h('a', { href: `#/diagnostico/${m.numero}` }, L('Já sei um pouco: teste de 3 perguntas', 'I know a bit: 3-question quiz')))))),
    rodape()));
  if (proxId) document.body.classList.add('com-barra-cta');
  raiz.querySelector('h1').focus();
}

// rodada 8: no computador, os três bichos ficam na borda de baixo do quadro de missões, e o Chameleon fica embaixo
// da missão atual apontando para ela; a Bia e o Seu Joaquim ocupam as outras colunas, virados para ele
function palcoMundo(m, proxId) {
  const c = Math.max(1, m.missoes.indexOf(proxId) + 1 || m.missoes.length);
  const outras = [1, 2, 3].filter(k => k !== c);
  const [sb, sj] = outras;
  const vira = (el, sim) => { if (sim) el.classList.add('virado'); return el; };
  const pos = (el, k) => { el.style.setProperty('--slot', String(k)); return el; };
  return h('div', { class: 'mundo-palco', 'aria-hidden': 'true' },
    pos(vira(h('img', { class: 'mp-bia', src: `img/arte/${sb < c ? 'bia-le' : 'bia-feliz'}.webp`, alt: '', width: 392, height: 210 }), sb > c), sb),
    // o dedo erguido fica embaixo do meio do cartão: na primeira coluna ele vira para a direita (espelhado)
    pos(h('img', { class: `mp-cam${c === 1 ? ' e' : ''}`, src: `img/arte/cam-aponta-verde${c === 1 ? '-e' : ''}.webp`, alt: '', width: 760, height: 352 }), c),
    pos(vira(h('img', { class: 'mp-joaquim', src: 'img/arte/joaquim-aponta.webp', alt: '', width: 300, height: 346 }), sj < c), sj));
}

// ---------- caderno de casos: a mesa da Bia, com o caderno aberto; cada mundo é uma página com aba ----------
function telaDiario() {
  const feitas = C.ordem.filter(id => E.estado().missoes[id]?.concluida);
  limpar(raiz).append(h('div', { class: 'volume volume-caderno' },
    h('a', { class: 'voltar', href: '#/' }, h('span', { 'aria-hidden': 'true' }, '‹ '), t('voltarEstante')),
    h('article', { class: 'diario' },
      h('header', { class: 'lugar-cab' },
        h('div', {}, h('p', { class: 'kicker' }, L('A mesa da Bia', 'Bia\'s desk')), h('h1', { tabindex: '-1' }, t('diario')),
          h('p', { class: 'sub' }, L(`${feitas.length} regras anotadas. Cada missão deixa aqui a sua regra e as palavras do caso.`, `${feitas.length} rules written down. Each mission leaves its rule and its words here.`))),
        h('img', { class: 'lugar-bicho', src: 'img/arte/bia-le.webp', alt: '', width: 392, height: 210 })),
      feitas.length ? h('div', { class: 'caderno-aberto' }, C.mundos.filter(m => m.missoes.some(id => feitas.includes(id))).map(m => h('section', { class: `placa pagina-caderno ato-${m.ato}` },
        h('h2', {}, h('span', { class: 'placa-n' }, nn2(m.numero)), ' ', nomeMundo(m.numero), h('small', {}, tx(m.tema))),
        // rodada 8: a Bia anota e carimba cada mundo do caderno (o carimbo dela na margem da página)
        h('span', { class: 'pc-carimbo', 'aria-hidden': 'true' }, h('img', { src: 'img/arte/bia.webp', alt: '', width: 816, height: 438 }), h('span', {}, L('anotado', 'noted'))),
        h('ul', {}, m.missoes.filter(id => feitas.includes(id)).map(id => h('li', {}, h('b', {}, tx(C.missoes[id].titulo)), rico(C.missoes[id].regra, 'span', { class: 'regra-tx' }),
          (C.missoes[id].termos || []).length ? h('details', { class: 'placa-termos' }, h('summary', {}, L(`${C.missoes[id].termos.length} palavras`, `${C.missoes[id].termos.length} words`)),
            h('dl', {}, C.missoes[id].termos.map(x => h('div', {}, h('dt', {}, tx(x.t)), h('dd', {}, rico(x.d, 'span')))))) : null))))))
        : h('div', { class: 'vazio' }, h('img', { src: 'img/bichos/retrato-chameleon.webp', alt: '', width: 88, height: 88 }),
          h('p', {}, L('O caderno ainda está vazio. Cada missão concluída deixa aqui a sua regra.', 'The notebook is still empty. Each mission you complete leaves its rule here.')))),
    rodape()));
  raiz.querySelector('h1').focus();
}

// ---------- selos: o mural de carimbos do Seu Joaquim; o ganho fica forte e inclinado, o que falta é só o contorno ----------
function telaConquistas() {
  const lista = calcularConquistas(C, E.estado());
  const n = lista.filter(c => c.ganha).length;
  limpar(raiz).append(h('div', { class: 'volume volume-selos' },
    h('a', { class: 'voltar', href: '#/' }, h('span', { 'aria-hidden': 'true' }, '‹ '), t('voltarEstante')),
    h('article', { class: 'selos-pag' },
      h('header', { class: 'lugar-cab' },
        h('div', {}, h('p', { class: 'kicker' }, L('O mural do Seu Joaquim', 'Seu Joaquim\'s wall')), h('h1', { tabindex: '-1' }, t('conquistas')),
          h('p', { class: 'sub' }, L('Selos de competências que o jogo vê você usar. Não liberam nada.', 'Badges for skills the game sees you use. They unlock nothing.'))),
        h('p', { class: 'selos-conta' }, h('b', {}, `${n}/${lista.length}`), h('span', {}, L('selos ganhos', 'badges earned'))),
        h('img', { class: 'lugar-bicho', src: n ? 'img/arte/joaquim-aprova.webp' : 'img/arte/joaquim-pensa.webp', alt: '', width: 300, height: 346 })),
      h('ul', { class: 'selos' }, lista.map((c, i) => h('li', { class: `${c.ganha ? 'ganho' : ''} sl-${i % 4}` }, selo(c, c.ganha),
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
  document.body.classList.remove('com-barra-cta');
  obsBarbante?.disconnect();
  montarTopo();
  document.title = t('titulo');
  if (tela === 'missao') telaMissao(C, raiz, arg);
  else if (tela === 'mundo') telaMundo(+arg);
  else if (tela === 'revisao') telaRevisao(C, raiz);
  else if (tela === 'diagnostico') telaDiagnostico(C, raiz, arg ? +arg : null);
  else if (tela === 'projeto') telaProjeto(C, raiz);
  else if (tela === 'diario') telaDiario();
  else if (tela === 'conquistas') telaConquistas();
  else if (tela === 'certificado') {
    limpar(raiz); telaCertificado(C, raiz);
    // rodada 8: no passo do nome, o foco vai para a linha do nome (no computador; no celular o teclado cobriria a festa)
    const nome = raiz.querySelector('.cert-pede-nome input');
    (nome && matchMedia('(min-width: 761px)').matches ? nome : raiz.querySelector('h1'))?.focus();
  }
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
  const aoMudarConta = () => { if (!document.body.classList.contains('em-foco')) rota(); else montarTopo(); };
  // Chegou progresso da conta ou de outra aba: a tela não é refeita por baixo de quem está respondendo, escrevendo ou navegando nela.
  let quem = usuario()?.id;
  const semAtrapalhar = () => {
    const trocou = quem !== usuario()?.id, foco = document.activeElement, campos = 'input, textarea, select, [contenteditable="true"]';
    quem = usuario()?.id;
    const ocupada = raiz.contains(foco) && (trocou ? foco.matches(campos) : foco !== raiz && !foco.matches('h1'));
    if (ocupada || (!trocou && (!telaDeConsulta() || raiz.querySelector('input[type="text"], textarea, [contenteditable="true"]')))) { montarTopo(); return; }
    const y = scrollY; aoMudarConta(); if (!trocou) scrollTo(0, y);
  };
  E.quandoVierDeFora(() => { aplicarAjustes(); semAtrapalhar(); });
  iniciarConta(semAtrapalhar);
}
iniciar();
