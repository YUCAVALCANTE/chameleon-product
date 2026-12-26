// Chameleon.product: o camaleão vivo, em papel recortado (a arte da coleção, arte/jogo/).
// A POSE muda com o estado: explorar, testar e decidir seguem a etapa da missão (e a pele: verde, turquesa, roxo);
// a reação muda só a postura, nunca a cor da etapa: dica (aponta), erro (encolhido, olho girando),
// acerto (pula com a cauda enrolada) e festa (fim de mundo e certificado, de pé com a pata erguida).
// Ele respira e pisca; com "reduzir movimento" (do sistema ou dos ajustes) ou com o botão de pausa, fica parado.
// Na capa, o camaleão é um recorte da própria cena (cena: 'pc' ou 'cel'), por cima do desenho, sem costura.
import { h } from './ui.js';
import { L } from './i18n.js';
import * as E from './estado.js';
import { ANCORAS, RECORTE } from './arte.js';

const PELE = { explorar: 'verde', testar: 'turquesa', decidir: 'roxo' };
const COR_CABECA = { verde: '#a9cf54', turquesa: '#7fd2bf', roxo: '#bd99e0' };
const ETAPAS = Object.keys(PELE);
export { RECORTE };

export const parado = () => document.documentElement.classList.contains('sem-movimento');

// botão de pausa das animações (vale para o jogo todo; fica guardado nos ajustes)
export function botaoPausa(classe = '') {
  const b = h('button', { type: 'button', class: `cam-pausa ${classe}` });
  const pintar = () => {
    if (!b.isConnected && b.dataset.pronto) { document.removeEventListener('movimento', pintar); return; }
    b.dataset.pronto = '1';
    const p = parado();
    b.setAttribute('aria-pressed', String(p));
    b.setAttribute('aria-label', p ? L('Retomar a animação do Chameleon', 'Resume Chameleon\'s animation') : L('Pausar a animação do Chameleon', 'Pause Chameleon\'s animation'));
    b.replaceChildren(h('span', { 'aria-hidden': 'true', class: p ? 'ic-play' : 'ic-pausa' }));
  };
  b.addEventListener('click', () => {
    const p = !parado();
    E.ajustar('animacoes', !p);
    document.documentElement.classList.toggle('sem-movimento', p);
    document.dispatchEvent(new CustomEvent('movimento'));
  });
  document.addEventListener('movimento', pintar);
  pintar();
  return b;
}

export function camaleaoVivo({ classe = '', estado = 'explorar', espelho = false, cena = null } = {}) {
  let etapa = ETAPAS.includes(estado) ? estado : 'explorar', reacao = null, vez = 0, tempo = null;
  const imgs = new Map();
  const respira = h('div', { class: 'cam-respira' });
  const palpebra = h('span', { class: 'cam-palpebra' });
  const el = h('div', { class: `cam-vivo ${classe}${cena ? ` cam-cena cam-cena-${cena}` : ''}${espelho ? ' espelho' : ''}`, 'aria-hidden': 'true' }, respira);
  respira.append(palpebra);
  const nomeAtual = () => {
    if (cena) return `${cena === 'cel' ? 'cenacel' : 'cena'}-cam-${etapa}`;
    return `cam-${reacao || etapa}-${PELE[etapa]}${espelho ? '-e' : ''}`;
  };
  function mostrar() {
    const nome = nomeAtual();
    let img = imgs.get(nome);
    if (!img) {
      img = h('img', { class: 'cam-pose', src: `img/arte/${nome}.webp`, alt: '', decoding: 'async', draggable: 'false' });
      imgs.set(nome, img);
      respira.insertBefore(img, palpebra);
    }
    const trocar = () => { for (const [n, i] of imgs) i.classList.toggle('ativa', n === nome); };
    if (img.complete) trocar(); else { img.addEventListener('load', trocar, { once: true }); img.addEventListener('error', trocar, { once: true }); }
    const a = ANCORAS[nome] || ANCORAS[`cam-${etapa}-${PELE[etapa]}`];
    el.style.setProperty('--olho-x', `${a.olho[0]}%`); el.style.setProperty('--olho-y', `${a.olho[1]}%`);
    el.style.setProperty('--boca-x', `${a.boca[0]}%`); el.style.setProperty('--boca-y', `${a.boca[1]}%`);
    el.style.setProperty('--palpebra', COR_CABECA[PELE[etapa]]);
    el.classList.toggle('olho-fechado', reacao === 'acerto' || reacao === 'festa' || reacao === 'erro');
    el.classList.remove(...ETAPAS); el.classList.add(etapa);
    el.dataset.pose = reacao || etapa;
    el.dispatchEvent(new CustomEvent('pose'));
  }
  // na capa ele passa pelas três etapas devagar (parado quando o movimento está desligado)
  let ciclo = null;
  const api = {
    el,
    boca: () => (ANCORAS[nomeAtual()] || {}).boca,
    orientar(e) { if (cena || espelho === !!e) return; espelho = !!e; el.classList.toggle('espelho', espelho); mostrar(); },
    estado(e) { etapa = ETAPAS.includes(e) ? e : 'explorar'; mostrar(); },
    reagir(tipo) {
      const minha = ++vez;
      el.classList.remove('pula', 'fala', 'balanca');
      clearTimeout(tempo);
      if (tipo === 'festa') reacao = 'festa';
      else if (tipo === 'feliz' || tipo === 'acerto') reacao = 'acerto';
      else if (tipo === 'pensa' || tipo === 'murcha' || tipo === 'erro') reacao = 'erro';
      else if (tipo === 'dica') reacao = 'dica';
      else if (tipo === 'aponta') reacao = PELE[etapa] === 'verde' ? 'aponta' : 'dica';
      else if (!tipo) reacao = null;
      mostrar();
      if (!tipo || minha !== vez) return;
      void el.offsetWidth; // reinicia a animação curta
      el.classList.add(tipo === 'fala' || tipo === 'dica' ? 'fala' : reacao === 'erro' ? 'balanca' : 'pula');
      if (tipo === 'festa') el.classList.add('festa');
      tempo = setTimeout(() => el.classList.remove('pula', 'fala', 'balanca'), 1600);
    },
    ciclar() {
      clearInterval(ciclo);
      ciclo = setInterval(() => {
        if (!el.isConnected) { clearInterval(ciclo); return; }
        if (parado() || document.hidden) return;
        api.estado(ETAPAS[(ETAPAS.indexOf(etapa) + 1) % 3]);
      }, 3800);
    },
  };
  mostrar();
  return api;
}
