// Chameleon.product: a Bia (sapo-ponta-de-flecha) e o Seu Joaquim (tucano-toco) de corpo inteiro, em cena.
// Cada um tem uma reação própria por estado (as poses têm o mesmo enquadramento: a troca não pula):
//   Bia:     neutra · le (um bilhete na mão) · feliz (mãos para cima) · ops (erro: mão na nuca, gota de suor) · festa (bandeirinha)
//   Joaquim: neutro · aponta (pergunta) · aprova (asa aberta) · pensa (bico para cima) · festa (confete)
// E o confete de papel das comemorações (some com "reduzir movimento").
import { h } from './ui.js';

const POSES = { bia: ['neutra', 'le', 'feliz', 'ops', 'festa'], joaquim: ['neutro', 'aponta', 'aprova', 'pensa', 'festa'] };
const TAM = { bia: [392, 210], joaquim: [300, 346] };

export function bichoVivo(quem, pose) {
  const imgs = new Map();
  const el = h('div', { class: `bicho bicho-${quem}`, 'aria-hidden': 'true' });
  const api = {
    el,
    pose(p) {
      if (!POSES[quem].includes(p)) p = POSES[quem][0];
      const nome = p === POSES[quem][0] ? quem : `${quem}-${p}`;
      let img = imgs.get(nome);
      if (!img) {
        img = h('img', { src: `img/arte/${nome}.webp`, alt: '', width: TAM[quem][0], height: TAM[quem][1], decoding: 'async', draggable: 'false' });
        imgs.set(nome, img); el.append(img);
      }
      const trocar = () => { for (const [n, i] of imgs) i.classList.toggle('ativa', n === nome); };
      if (img.complete) trocar(); else { img.addEventListener('load', trocar, { once: true }); img.addEventListener('error', trocar, { once: true }); }
      if (el.dataset.pose && el.dataset.pose !== p) { el.classList.remove('reage'); void el.offsetWidth; el.classList.add('reage'); }
      el.dataset.pose = p;
      return api;
    },
  };
  return api.pose(pose);
}

// confete: tiras e quadradinhos de papel nas cores da coleção, caindo uma vez sobre o lugar
const CORES = ['#f4c95a', '#2348c8', '#ee7d24', '#f6cfc0', '#cde1f5', '#fbf7ec', '#d4502a'];
export function confete(onde, n = 22) {
  if (!onde || document.documentElement.classList.contains('sem-movimento')) return;
  const caixa = h('div', { class: 'confete', 'aria-hidden': 'true' });
  for (let i = 0; i < n; i++) {
    const p = h('i');
    p.style.setProperty('--x', `${Math.round(Math.random() * 100)}%`);
    p.style.setProperty('--d', `${(Math.random() * .5).toFixed(2)}s`);
    p.style.setProperty('--r', `${Math.round(Math.random() * 720 - 360)}deg`);
    p.style.setProperty('--dx', `${Math.round(Math.random() * 80 - 40)}px`);
    p.style.background = CORES[i % CORES.length];
    if (i % 3 === 0) p.classList.add('tira');
    caixa.append(p);
  }
  onde.append(caixa);
  setTimeout(() => caixa.remove(), 2400);
}
