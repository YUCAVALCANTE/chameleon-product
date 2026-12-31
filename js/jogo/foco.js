// Chameleon.product: tela focada das missões, da revisão e do teste "Já sei um pouco" (o mesmo jeito do Coral.py e do Silk.web):
// topo com "‹ Code Fauna", a marca, a barra de progresso e o ✕; conteúdo no centro; botões fixos na barra de papelão, embaixo.
import { oiDaTela } from './espera.js';
import { L } from './i18n.js';
import { h, limpar } from './ui.js';
import { botaoPausa } from './mascote.js';

export function abrirFoco(raiz, { fechar = '#/', rotuloFechar, mundo = null } = {}) {
  document.body.classList.add('em-foco');
  // um só indicador de progresso: a régua de passos com o rótulo "PASSO n/N" (ou a fita contínua, quando não há passos)
  const barra = h('i');
  const rotulo = h('span', { class: 'fb-rot', 'aria-hidden': 'true' });
  const trilho = h('span', { class: 'fb-trilho' }, barra);
  const caixa = h('div', { class: 'foco-barra', role: 'progressbar', 'aria-label': L('Progresso da missão', 'Mission progress'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, rotulo, trilho);
  const corpo = h('div', { class: 'foco-corpo' });
  const lado = h('aside', { class: 'foco-lado', 'aria-label': L('Chameleon e as palavras do caso', 'Chameleon and the words of the case') });
  const botoes = h('div', { class: 'piso-botoes' });
  const piso = h('div', { class: 'piso-dentro' }, botoes);
  // sair no meio da missão pede confirmação num diálogo próprio (nada de window.confirm); o progresso fica salvo
  const sair = h('button', { type: 'button', class: 'btn couro' }, '');
  const ficar = h('button', { type: 'button', class: 'btn ouro' }, L('Continuar na missão', 'Keep going'));
  const dialogo = h('dialog', { class: 'sair-dialogo', 'aria-labelledby': 'sair-t' },
    h('h2', { id: 'sair-t' }, L('Sair da missão?', 'Leave the mission?')),
    h('p', {}, L('O que você já fez fica salvo. Quando voltar, a missão continua do mesmo passo.', 'What you have done is saved. When you come back, the mission resumes at the same step.')),
    h('div', { class: 'sair-botoes' }, sair, ficar));
  let destino = fechar;
  ficar.addEventListener('click', () => dialogo.close());
  sair.addEventListener('click', () => { dialogo.close(); if (/^#/.test(destino)) location.hash = destino; else location.href = destino; });
  const confirmar = (rotulo) => ev => {
    if (!document.body.classList.contains('em-foco') || !document.body.classList.contains('pede-confirmacao')) return;
    ev.preventDefault();
    destino = ev.currentTarget.getAttribute('href');
    sair.textContent = rotulo;
    dialogo.showModal();
    ficar.focus();
  };
  const cf = h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': L('Voltar para a Code Fauna', 'Back to Code Fauna') }, h('span', { 'aria-hidden': 'true' }, '‹'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna'));
  const x = h('a', { class: 'foco-fechar', href: fechar, 'aria-label': rotuloFechar || L('Fechar e voltar ao quadro', 'Close and go back to the board') }, h('span', { 'aria-hidden': 'true' }, '✕'));
  cf.addEventListener('click', confirmar(L('Sair para a Code Fauna', 'Go to Code Fauna')));
  x.addEventListener('click', confirmar(L('Sair para o quadro', 'Go to the board')));
  // o retorno (acerto, erro, aviso) sobe da mesa como um bilhete, logo acima dos botões: inteiro e à vista
  // pode rolar quando o retorno é longo: então é uma região focável pelo teclado
  const retorno = h('div', { class: 'piso-retorno', tabindex: '0', role: 'region', 'aria-label': L('Retorno da resposta', 'Answer feedback') });
  piso.prepend(retorno);
  limpar(raiz).append(h('div', { class: 'foco' },
    h('header', { class: 'foco-topo' },
      cf,
      h('span', { class: 'marca' }, 'Chameleon', h('b', {}, '.product')),
      caixa,
      botaoPausa('no-topo'),
      x),
    // a parede do estúdio: a folha da etapa à esquerda; à direita (no celular, no alto) o lugar com os três bichos
    h('div', { class: `palco${mundo ? ` mundo-${mundo % 3}` : ''}` }, corpo, lado),
    h('div', { class: 'piso' }, piso), dialogo));
  // a altura da mesa (com o bilhete de retorno) vira folga embaixo da folha: nada fica escondido atrás dela
  const medir = () => {
    document.documentElement.style.setProperty('--piso-h', `${Math.ceil(piso.getBoundingClientRect().height)}px`);
    // a altura da madeira (só a faixa dos botões, sem o bilhete de retorno)
    const b = botoes.getBoundingClientRect(), p = piso.getBoundingClientRect();
    const mesa = `${Math.ceil(p.bottom - b.top + (parseFloat(getComputedStyle(botoes).paddingTop) > 20 ? 0 : 14))}px`;
    piso.style.setProperty('--mesa-h', mesa);
    // a coluna dos bichos (computador) desconta só a madeira: o bilhete de retorno fica na coluna da folha
    const av = piso.querySelector('.aviso-rolar:not([hidden])');
    document.documentElement.style.setProperty('--madeira-h', av ? `${Math.ceil(p.bottom - av.getBoundingClientRect().top + 14)}px` : mesa);
  };
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => { medir(); requestAnimationFrame(() => conferirRolar()); }); ro.observe(piso); ro.observe(botoes); ro.observe(corpo); }
  medir();
  // "↓ role para responder": quando o primeiro campo da folha fica abaixo da dobra (atrás da mesa), um bilhete aponta
  // para ele; tocar leva até lá. Some assim que o campo aparece.
  // rodada 9: um bloco marcado com data-aviso-rolar (o pedido e o parecer, na abertura do projeto) também ganha o
  // aviso, com o rótulo do próprio bloco
  const rotRolar = h('span', {}, L('Role para responder', 'Scroll to answer'));
  const rolar = h('button', { type: 'button', class: 'aviso-rolar', hidden: true }, h('span', { 'aria-hidden': 'true' }, '↓ '), rotRolar);
  // (só no computador: no celular a mesa cresceria por cima dos bichos do quadro)
  const marcado = () => (matchMedia('(min-width: 761px)').matches ? corpo.querySelector('[data-aviso-rolar]') : null);
  const alvoRolar = () => marcado() || corpo.querySelector('.quadro input:not(.visualmente-oculto), .quadro select, .fichas, .q-num');
  const ultimoCampo = () => marcado() ? null : [...corpo.querySelectorAll('.quadro input:not(.visualmente-oculto), .quadro select, .fichas > :last-child')].pop();
  const conferirRolar = () => {
    if (!rolar.isConnected) return;
    const a = alvoRolar();
    rotRolar.textContent = marcado()?.dataset.avisoRolar || L('Role para responder', 'Scroll to answer');
    rolar.classList.toggle('pequeno', !marcado());
    const limite = innerHeight - piso.getBoundingClientRect().height;
    const u = ultimoCampo();
    // aparece quando o primeiro campo está abaixo da dobra, ou quando o último ainda está escondido atrás da mesa
    // o bloco marcado: o aviso aparece enquanto menos de 120 px dele estão à vista
    const escondido = a && (marcado() ? a.getBoundingClientRect().top > limite - 120 : (a.getBoundingClientRect().top > limite - 40 || (u && u.getBoundingClientRect().bottom > limite + 16)));
    rolar.hidden = !escondido || piso.querySelector('.piso-retorno')?.childElementCount > 0;
    // rodada 11: o degradê acima da mesa só cobre a coluna da folha (os bichos ao lado nunca desbotam), some quando
    // a folha já chegou ao fim (nada mais entra atrás da mesa) e quando um bicho ou a faixa da certeza passaria por ele
    const pr = piso.getBoundingClientRect(), cr = corpo.getBoundingClientRect();
    piso.style.setProperty('--degrade-esq', `${Math.max(0, Math.round(cr.left - pr.left))}px`);
    piso.style.setProperty('--degrade-dir', `${Math.max(0, Math.round(pr.right - cr.right))}px`);
    const fim = Math.max(0, ...[...corpo.children].map(c => c.getBoundingClientRect().bottom)) <= limite + 2;
    const naFaixa = [...corpo.querySelectorAll('.certeza, img[src*="arte/"]')].some(e => { const r = e.getBoundingClientRect(); return r.height && r.top < limite && r.bottom > limite - 40; });
    piso.classList.toggle('sem-degrade', !!(fim || naFaixa));
  };
  rolar.addEventListener('click', () => { const a0 = alvoRolar(), lim = innerHeight - piso.getBoundingClientRect().height; const a = a0 && a0.getBoundingClientRect().top > lim - 40 ? a0 : ultimoCampo() || a0; if (!a) return; a.scrollIntoView({ block: marcado() ? 'start' : 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); (a.matches('input, select') ? a : a.querySelector('input'))?.focus({ preventScroll: true }); });
  piso.append(rolar);
  addEventListener('scroll', conferirRolar, { passive: true });
  addEventListener('resize', conferirRolar);
  new MutationObserver(() => requestAnimationFrame(conferirRolar)).observe(corpo, { childList: true, subtree: true });
  requestAnimationFrame(conferirRolar);
  // com a pessoa parada, o bicho à vista dá um oi (o gesto é a classe `acena`, que não mexe na expressão dele)
  const tela = raiz.querySelector('.foco');
  oiDaTela(tela, () => [...tela.querySelectorAll('.no-palco'), ...tela.querySelectorAll('.retrato, .fala img, .guia-ret, .otter-cabeca')], () => {});
  return {
    corpo, lado, botoes, piso, retorno,
    // a missão liga a confirmação de saída depois da abertura (na tela de abertura e no fim, sair é livre)
    pedirConfirmacao(sim) { document.body.classList.toggle('pede-confirmacao', !!sim); },
    progresso(frac, passos) {
      const p = Math.max(0.03, Math.min(1, frac)); // uma ponta de fita já no começo: a barra nunca parece um campo vazio
      caixa.setAttribute('aria-valuenow', String(Math.round(p * 100)));
      if (passos && passos.total) {
        // régua dividida em passos: os feitos e o atual em tijolo, o atual sublinhado
        const { atual, total, fim } = passos;
        caixa.classList.add('por-passos');
        caixa.classList.toggle('concluida', !!fim);
        const palavra = fim ? L('Concluída', 'Complete') : L('Passo', 'Step');
        caixa.classList.toggle('no-zero', atual === 0);
        rotulo.replaceChildren(h('span', { class: 'fb-palavra' }, `${palavra}${fim ? '\u00a0·\u00a0' : '\u00a0'}`), `${fim ? '✓\u00a0' : ''}${atual}/${total}`);
        caixa.setAttribute('aria-valuetext', fim ? `${palavra}, ${total}/${total}` : `${palavra} ${atual} ${L('de', 'of')} ${total}`);
        trilho.replaceChildren(...Array.from({ length: total }, (_, k) => h('span', { class: `fb-passo${fim || k + 1 < atual ? ' feito' : k + 1 === atual ? ' atual' : ''}` }, String(k + 1))), barra);
        // rodada 8: muitos passos (o projeto tem 11): no celular a régua vira uma fita contínua, sem segmentos minúsculos
        caixa.classList.toggle('muitos', total > 6);
        barra.style.width = `${(fim ? 100 : Math.max(3, (atual - (atual ? .5 : 0)) / total * 100)).toFixed(1)}%`;
        return;
      }
      caixa.classList.remove('por-passos', 'concluida', 'muitos');
      rotulo.textContent = '';
      caixa.removeAttribute('aria-valuetext');
      if (!trilho.contains(barra)) trilho.replaceChildren(barra);
      barra.style.width = `${(p * 100).toFixed(1)}%`;
    },
  };
}
export function fecharFoco() { document.body.classList.remove('em-foco', 'pede-confirmacao'); }

// a fila de fichas embaixo das opções (revisão e "Já sei um pouco"): as fichas já vistas viradas, a atual em pé e as
// próximas empilhadas, cada uma com o nome da missão de onde veio. Preenche a mesa e mostra quanto falta.
export function filaFichas(atual, nomes, rotulo) {
  return h('figure', { class: 'fila-fichas' },
    // rodada 8: o rótulo quebra no "·" (no celular, a segunda parte desce inteira; nada de palavra órfã)
    h('figcaption', {}, ...(([a, ...b]) => [h('span', { class: 'fc-a' }, a), b.length ? h('span', { class: 'fc-ponto' }, ' · ') : null, b.length ? h('span', { class: 'fc-b' }, b.join(' · ')) : null])(rotulo.split(' · '))),
    h('ol', { tabindex: '0', 'aria-label': rotulo }, nomes.map((nm, k) => h('li', { class: k < atual ? 'vista' : k === atual ? 'atual' : 'proxima' },
      h('span', { class: 'ff-n', 'aria-hidden': 'true' }, k < atual ? '✓' : String(k + 1)),
      h('span', { class: 'ff-nome' }, nm),
      h('span', { class: 'visualmente-oculto' }, k < atual ? L(' (feita)', ' (done)') : k === atual ? L(' (agora)', ' (now)') : '')))));
}
