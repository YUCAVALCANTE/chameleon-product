// Chameleon.product: carimbos. Celebram o que o próprio jogo consegue observar (fechar um ato, resolver casos novos
// sem ajuda, revisar, ter certeza e acertar). Não liberam nada: XP não substitui domínio (GDD).
import { L } from './i18n.js';
import { h } from './ui.js';

const feitas = (st, ids) => ids.filter(id => st.missoes[id]?.concluida).length;
const doAto = (n, nome, icon) => ({
  id: `ato-${n}`, icone: icon, nome,
  desc: { pt: `Concluir todas as missões do ato ${n}.`, en: `Complete every mission in act ${n}.` },
  medir: (C, st) => { const ids = C.mundos.filter(m => m.ato === n).flatMap(m => m.missoes); return [feitas(st, ids), ids.length]; },
});
// quadros resolvidos sem dica: etapas do tipo quadro registradas com pista 0 e sem o raciocínio pronto
const quadrosSemDica = (C, st) => Object.entries(st.missoes).reduce((n, [id, m]) => n + Object.entries(m.etapas || {})
  .filter(([k, e]) => C.missoes[id]?.etapas[k]?.tipo === 'quadro' && !e.demo && !e.pista).length, 0);
export const CONQUISTAS = [
  { id: 'primeira', icone: 'alvo', nome: { pt: 'Problema antes da solução', en: 'Problem before solution' }, desc: { pt: 'Concluir a primeira missão.', en: 'Complete the first mission.' },
    medir: (C, st) => [Math.min(1, feitas(st, C.ordem)), 1] },
  doAto(1, { pt: 'Leitura de mercado', en: 'Market reader' }, 'olho'),
  doAto(2, { pt: 'Do dado à prioridade', en: 'From data to priority' }, 'blocos'),
  doAto(3, { pt: 'Decisão com incerteza', en: 'Deciding under uncertainty' }, 'alvo'),
  doAto(4, { pt: 'Decisão defendida', en: 'Decision defended' }, 'escudo'),
  { id: 'quadros', icone: 'lupa', nome: { pt: 'Contas na mesa', en: 'Numbers on the desk' }, desc: { pt: 'Resolver 12 quadros de mesa sem pedir dica.', en: 'Solve 12 desk boards without a hint.' },
    medir: (C, st) => [Math.min(12, quadrosSemDica(C, st)), 12] },
  { id: 'transferir', icone: 'pena', nome: { pt: 'Caso novo, sem ajuda', en: 'New case, no help' }, desc: { pt: 'Resolver 8 casos novos sem pedir dica.', en: 'Solve 8 new cases without a hint.' },
    medir: (C, st) => [Math.min(8, Object.values(st.missoes).filter(m => m.transf && !m.transf.demo && !m.transf.pista).length), 8] },
  { id: 'calibrado', icone: 'alvo', nome: { pt: 'Certeza calibrada', en: 'Calibrated confidence' }, desc: { pt: 'Marcar “Tenho certeza” e acertar 5 vezes.', en: 'Pick “I\'m sure” and be right 5 times.' },
    medir: (C, st) => [Math.min(5, Object.values(st.missoes).flatMap(m => Object.values(m.previsoes || {})).filter(p => p?.certeza === 3 && p.acertou).length), 5] },
  { id: 'revisao', icone: 'relogio', nome: { pt: 'Revisão em dia', en: 'Review up to date' }, desc: { pt: 'Fazer a revisão em 5 dias diferentes.', en: 'Do the review on 5 different days.' },
    medir: (C, st) => [Math.min(5, (st.revisoes || []).length), 5] },
  { id: 'sequencia', icone: 'fogo', nome: { pt: 'Três dias de estúdio', en: 'Three studio days' }, desc: { pt: 'Jogar em 3 dias diferentes da mesma semana (sem perder nada se falhar um dia).', en: 'Play on 3 different days in the same week (nothing is lost if you miss a day).' },
    medir: (C, st) => { let m = 0; const porSemana = {}; for (const d of st.dias) { const s0 = d - ((d + 3) % 7); porSemana[s0] = (porSemana[s0] || 0) + 1; m = Math.max(m, porSemana[s0]); } return [Math.min(3, m), 3]; } },
  { id: 'projeto', icone: 'balanca', nome: { pt: 'Decisão aprovada', en: 'Decision approved' }, desc: { pt: 'Ter a decisão do Estúdio Furta-Cor aprovada no projeto final.', en: 'Get the Studio Furta-Cor decision approved in the final project.' },
    medir: (C, st) => [st.missoes['projeto-final']?.concluida ? 1 : 0, 1] },
];

export function calcularConquistas(C, st) {
  return CONQUISTAS.map(c => { const [a, b] = c.medir(C, st); return { ...c, a, b, ganha: b > 0 && a >= b }; });
}
export const idsGanhas = (C, st) => new Set(calcularConquistas(C, st).filter(c => c.ganha).map(c => c.id));
export const novasDesde = (C, st, antes) => calcularConquistas(C, st).filter(c => c.ganha && !antes.has(c.id));

// cada conquista tem o seu carimbo de borracha (img/selos, gerados por ferramentas/gerar_selos.py);
// o que ainda falta aparece como contorno fantasma, sem tinta
export function selo(c, ganha = true) {
  const el = h('span', { class: `selo${ganha ? ' ganho' : ''}`, 'aria-hidden': 'true' }, h('img', { src: `img/selos/${c.id}.svg`, alt: '', width: 120, height: 120 }));
  // selo ainda não ganho: impresso só no tambor azul, em retícula, com o contorno do carimbo (a máscara usa o próprio desenho)
  if (!ganha) el.style.setProperty('--m', `url("img/selos/${c.id}.svg")`);
  return el;
}
export function avisoNovas(novas) {
  if (!novas.length) return null;
  return h('div', { class: 'novas' }, h('p', { class: 'retorno-tit' }, L('Selo novo!', 'New badge!')),
    h('ul', {}, novas.map(c => h('li', {}, selo(c), h('span', {}, L(c.nome.pt, c.nome.en))))));
}
