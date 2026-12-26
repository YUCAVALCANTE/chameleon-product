// Chameleon.product: o lugar ao lado da folha, nas telas focadas (missão, projeto, revisão, "Já sei um pouco").
// No computador é a coluna da direita: as palavras do caso presas na parede, o Chameleon no galho preso com fita,
// e a Bia e o Seu Joaquim de pé na mesa (a barra de botões é a mesa). No celular vira uma faixa no alto da tela:
// Bia, Chameleon e Seu Joaquim lado a lado, numa prateleira, com o balão em cima.
// Um balão só por estado: quem fala é um dos três (falar('bia', …) move o balão para cima da Bia); os outros
// só reagem com a pose.
import { h, rico, limpar } from './ui.js';
import { L } from './i18n.js';
import { camaleaoVivo } from './mascote.js';
import { bichoVivo, confete } from './turma.js';

export function montarCena(F, { estado = 'explorar', bia = 'neutra', joaquim = 'neutro' } = {}) {
  const largo = matchMedia('(min-width: 1021px)');
  // no computador ele olha para a folha (à esquerda); no celular, para a frente
  const vivo = camaleaoVivo({ classe: 'no-palco', estado, espelho: largo.matches });
  largo.addEventListener?.('change', e => vivo.orientar(e.matches));
  const B = bichoVivo('bia', bia), J = bichoVivo('joaquim', joaquim);
  const balao = h('div', { class: 'balao', role: 'status' });
  const slotCam = h('div', { class: 'cena-slot slot-cam' }, balao);
  const slotTurma = h('div', { class: 'cena-slot slot-turma' });
  const etiquetas = h('div', { class: 'etiquetas' });
  const camCaixa = h('div', { class: 'cena-cam' }, vivo.el);
  const fila = h('div', { class: 'cena-turma' }, B.el, J.el);
  const palco = h('div', { class: 'cena', 'data-quem': 'chameleon' }, slotCam, camCaixa, slotTurma, fila);
  F.lado.append(etiquetas, palco);
  const bocaNoBalao = () => { const b = vivo.boca(); if (b) palco.style.setProperty('--boca-x', `${b[0]}%`); };
  vivo.el.addEventListener('pose', bocaNoBalao); bocaNoBalao();
  vivo.el.addEventListener('click', () => balao.classList.remove('recolhido'));
  const api = {
    vivo, bia: B, joaquim: J, balao, etiquetas, palco,
    // quem: chameleon | bia | joaquim
    falar(quem, txt, { dica = false, titulo = null } = {}) {
      (quem === 'chameleon' ? slotCam : slotTurma).append(balao);
      palco.dataset.quem = quem;
      balao.dataset.quem = quem;
      balao.classList.toggle('dica', dica);
      palco.classList.remove('sem-fala');
      const nome = quem === 'bia' ? 'Bia' : quem === 'joaquim' ? 'Seu Joaquim' : null;
      limpar(balao).append(
        dica ? h('p', { class: 'balao-tit' }, titulo || L('Dica do Chameleon', 'Chameleon\'s hint')) : nome ? h('p', { class: 'balao-quem' }, nome) : null,
        typeof txt === 'string' ? h('p', {}, txt) : rico(txt));
    },
    calar() { limpar(balao); palco.classList.add('sem-fala'); },
    // poses de uma vez: { cam: 'testar' | reação, bia, joaquim }
    // arranjo (rodada 8): os bichos mudam de lugar conforme o momento (leitura, pergunta, quadro, dica, fim)
    poses({ etapa, cam, bia: pb, joaquim: pj, arranjo } = {}) {
      if (arranjo) palco.dataset.arranjo = arranjo;
      if (etapa) vivo.estado(etapa);
      if (cam !== undefined) vivo.reagir(cam);
      if (pb) B.pose(pb);
      if (pj) J.pose(pj);
    },
    festa(n) { confete(palco, n); },
  };
  return api;
}

// falas da turma por estado, em listas: a vez de cada uma gira, para não repetir a mesma fala entre telas
const VEZ = {};
export function linha(lista, chave) {
  const i = (VEZ[chave] = ((VEZ[chave] ?? -1) + 1)) % lista.length;
  return L(...lista[i]);
}
