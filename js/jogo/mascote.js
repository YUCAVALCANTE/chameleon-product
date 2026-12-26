// Chameleon.product: o camaleão vivo, em papel recortado. Três peles do mesmo recorte empilhadas (verde = explorar,
// turquesa = testar, roxo = decidir); o CSS troca a pele com um esmaecido curto, faz a respiração e o piscar.
// Reações: 'feliz' (acerto: vira roxo e ergue o corpo), 'pensa' (erro: volta ao verde e inclina a cabeça),
// 'fala' (dica: turquesa, um balanço curto), 'festa' (fim: roxo e um pulinho). Com "reduzir movimento" só troca a pele.
import { h } from './ui.js';

const PELES = { explorar: 'verde', testar: 'turquesa', decidir: 'violeta' };
const REACOES = ['feliz', 'pensa', 'fala', 'festa'];

export function camaleaoVivo({ classe = '', estado = 'explorar' } = {}) {
  const pele = n => h('img', { class: `cam-pele cam-${n}`, src: `img/bichos/chameleon-${PELES[n]}.webp`, alt: '', width: 760, height: 310, decoding: 'async' });
  const el = h('div', { class: `cam-vivo ${classe} ${estado}`, 'aria-hidden': 'true' },
    h('div', { class: 'cam-respira' }, Object.keys(PELES).map(pele), h('span', { class: 'cam-palpebra' })));
  let tempo = null, vez = 0;
  el.classList.add('cam-esperando');
  Promise.all([...el.querySelectorAll('img')].map(i => (i.decode ? i.decode() : Promise.resolve()).catch(() => {}))).then(() => el.classList.remove('cam-esperando'));
  const api = {
    el,
    // a etapa da decisão muda a pele: explorar (ler o caso), testar (responder), decidir (acertou)
    estado(e) { el.classList.remove(...Object.keys(PELES)); el.classList.add(e in PELES ? e : 'explorar'); },
    reagir(tipo) {
      const minha = ++vez;
      el.classList.remove(...REACOES);
      if (!tipo || minha !== vez) return;
      if (tipo === 'feliz' || tipo === 'festa') api.estado('decidir');
      else if (tipo === 'pensa' || tipo === 'murcha') { api.estado('explorar'); tipo = 'pensa'; }
      else if (tipo === 'fala') api.estado('testar');
      void el.offsetWidth; // reinicia a animação curta
      el.classList.add(tipo);
      clearTimeout(tempo);
      if (tipo !== 'feliz' && tipo !== 'festa') tempo = setTimeout(() => el.classList.remove(tipo), 2400);
    },
  };
  return api;
}
