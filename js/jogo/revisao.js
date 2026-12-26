// Chameleon.product: revisão espaçada (caixas de Leitner) com os cartões das missões já concluídas.
// Acertar de primeira empurra o cartão para mais longe (1, 3, 7, 16 e 35 dias); errar a traz de volta para amanhã.
import { t, tx, L, nomeMundo } from './i18n.js';
import { h, rico, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { abrirFoco, filaFichas } from './foco.js';
import { montarExercicio, contexto } from './exercicios.js';
import { montarCena } from './cena.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { etapaSelo } from './missao.js';

export const INTERV = [1, 1, 3, 7, 16, 35];
const POR_SESSAO = 5;
const diaDe = ms => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60000) / 86400000);

// Fichas de revisão: as perguntas de revisão de cada missão e as etapas de escolha única
export function itensDisponiveis(C) {
  const st = E.estado(), itens = [];
  for (const mid of C.ordem) {
    const def = C.missoes[mid], reg = st.missoes[mid];
    if (!reg?.concluida) continue;
    const desde = reg.concluidaEm ? diaDe(reg.concluidaEm) : E.hoje() - 1;
    (def.revisao || []).forEach((ex, k) => itens.push({ id: `rev:${mid}:${k}`, mid, desde, ex }));
    def.etapas.forEach((ex, k) => { if (ex.tipo === 'escolha') itens.push({ id: `et:${mid}:${k}`, mid, desde, ex }); });
  }
  return itens;
}
export function itensDevidos(C) {
  const d = E.hoje(), rev = E.estado().revisao || {};
  return itensDisponiveis(C).filter(i => { const r = rev[i.id]; return r ? d - r.t >= INTERV[r.b] : d - i.desde >= 1; })
    .sort((a, b) => (rev[a.id]?.b ?? -1) - (rev[b.id]?.b ?? -1));
}

export function telaRevisao(C, raiz) {
  const dev = itensDevidos(C);
  const treino = !dev.length;
  const fila = (treino ? itensDisponiveis(C).sort(() => Math.random() - 0.5) : dev).slice(0, POR_SESSAO);
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar a revisão', 'Close the review') });
  // a revisão é na mesa da Bia: o caderno de casos aberto, o Chameleon puxa as perguntas
  const cena = montarCena(F, { estado: 'testar', bia: 'le', joaquim: 'neutro' });
  const dizer = (txt, quem = 'chameleon') => cena.falar(quem, txt);
  const abrirRet = el => { limpar(F.retorno).append(el); F.piso.classList.add('com-retorno'); };
  const fecharRet = () => { limpar(F.retorno); F.piso.classList.remove('com-retorno'); };
  if (!fila.length) {
    limpar(F.corpo).append(h('div', { class: 'cab-folha' }, h('p', { class: 'kicker kicker-missao' }, t('revisao'))), h('h1', { tabindex: '-1' }, L('Ainda não há perguntas de revisão', 'No review questions yet')),
      h('p', { class: 'sub' }, L('As perguntas de revisão aparecem no dia seguinte ao fim de cada missão.', 'Review questions show up the day after you finish each mission.')));
    dizer(L('Conclua uma missão e volte amanhã.', 'Finish a mission and come back tomorrow.'));
    limpar(F.botoes).append(h('a', { class: 'btn ouro', href: '#/' }, t('paraEstante')));
    F.corpo.querySelector('h1').focus();
    return;
  }
  let i = 0, acertos = 0;
  function mostrar() {
    F.progresso(i / fila.length, { atual: i + 1, total: fila.length });
    fecharRet();
    // rodada 9: na revisão o Chameleon aponta para a ficha (pose própria, não a mesma tira A|B das missões)
    cena.poses({ cam: 'dica', bia: 'neutra', joaquim: 'aponta', arranjo: 'pergunta' });
    const it = fila[i];
    // no alto da coluna (computador): de onde vem a ficha e quando ela volta
    const mo = C.missoes[it.mid];
    limpar(cena.etiquetas).append(h('section', { class: 'nota-pista nota-origem', 'aria-label': L('De onde vem esta ficha', 'Where this card comes from') },
      h('p', { class: 'nota-tit' }, L('De onde vem esta ficha', 'Where this card comes from')),
      h('div', { class: 'np-ficha' }, h('img', { src: `img/mundo-${String(mo.mundo).padStart(2, '0')}.svg`, alt: '', width: 48, height: 48 }),
        h('p', {}, h('b', {}, tx(mo.titulo)), h('span', {}, `${t('mundo', { n: String(mo.mundo).padStart(2, '0') })} · ${nomeMundo(mo.mundo)}`))),
      h('p', { class: 'np-regra' }, treino ? L('Treino livre: a resposta não muda a agenda das fichas.', 'Free practice: your answer does not change the card schedule.')
        : L('Acertou de primeira: ela volta mais tarde. Errou: volta amanhã.', 'Right first time: it comes back later. Wrong: it comes back tomorrow.'))));
    const x = montarExercicio(it.ex);
    const ret = h('div', { class: 'retorno' });
    let tentou = false;
    limpar(F.corpo).append(
      h('div', { class: 'cab-folha' }, h('p', { class: 'kicker kicker-missao' }, h('span', { class: 'kk' }, `${t('revisao')}${treino ? L(' · treino livre', ' · free practice') : ''}`), h('span', { class: 'kk-tit' }, '\u00a0·\u00a0', tx(C.missoes[it.mid].titulo))), etapaSelo('testar')),
      rico(it.ex.enunciado, 'h1', { tabindex: '-1' }), (it.ex.contexto || []).map(contexto), x.el,
      filaFichas(i, fila.map(f => tx(C.missoes[f.mid].titulo)), L(`Ficha ${i + 1} de ${fila.length} · de onde vem cada uma`, `Card ${i + 1} of ${fila.length} · where each one comes from`)));
    dizer(i === 0 ? L('Puxe pela memória. Sem pressa.', 'Dig into your memory. No rush.') : L('Próxima ficha do caderno.', 'Next card from the notebook.'));
    x.el.addEventListener('change', () => { if (!x.el.querySelector('[disabled]')) fecharRet(); });
    const b = h('button', { type: 'button', class: 'btn ouro', onclick: () => {
      const r = x.conferir();
      if (r.vazio) { ret.className = 'retorno aviso'; limpar(ret).append(h('p', { class: 'retorno-tit' }, r.vazio)); abrirRet(ret); return; }
      if (!treino && !tentou) E.responderRevisao(it.id, !!r.ok);
      ev('treino', { licao: it.mid, exercicio: it.id.slice(0, 20), acertou: !!r.ok });
      if (r.ok) {
        if (!tentou) acertos++;
        x.travar();
        ret.className = 'retorno ok'; ret.setAttribute('role', 'status');
        limpar(ret).append(h('p', { class: 'retorno-tit' }, h('span', { class: 'carimbo-ok', 'aria-hidden': 'true' }, '✓'), t('certo')), h('div', { class: 'retorno-tx' }, rico(it.ex.explica)));
        abrirRet(ret);
        cena.poses({ cam: 'acerto', bia: 'feliz' }); cena.festa(12); som.certo();
        limpar(F.botoes).append(h('button', { type: 'button', class: 'btn ouro', onclick: () => { i++; i < fila.length ? mostrar() : fim(); } }, t('seguir')));
        F.botoes.querySelector('button').focus();
      } else {
        ret.className = 'retorno nao'; ret.setAttribute('role', 'alert');
        limpar(ret).append(h('p', { class: 'retorno-tit' }, h('span', { class: 'carimbo-nao', 'aria-hidden': 'true' }, '?'), t('ainda')), h('div', { class: 'retorno-tx' }, r.porque ? rico(r.porque) : null, r.msg ? h('p', {}, r.msg) : null));
        abrirRet(ret);
        cena.poses({ cam: 'erro', bia: 'ops' }); som.erro();
        if (!tentou) dizer(L('Essa volta amanhã. Tente outra vez agora.', 'This one comes back tomorrow. Try again now.'), 'bia');
      }
      tentou = true;
      anunciar(ret.textContent);
    } }, t('verificar'));
    // como no "Já sei um pouco": "Verificar" só acende depois de escolher
    if (['escolha', 'multipla'].includes(it.ex.tipo)) { b.disabled = true; x.el.addEventListener('change', () => { if (!b.isConnected) return; b.disabled = !x.el.querySelector('input:checked'); }); }
    limpar(F.botoes).append(b);
    F.corpo.querySelector('h1').focus();
  }
  function fim() {
    F.progresso(1, { atual: fila.length, total: fila.length, fim: true });
    fecharRet();
    limpar(cena.etiquetas);
    if (!treino) E.concluirRevisao(); else E.registrarAtividade();
    som.fim();
    limpar(F.corpo).append(h('div', { class: 'fim' }, h('p', { class: 'kicker' }, t('revisao')), h('h1', { tabindex: '-1' }, L('Revisão feita', 'Review done')),
      h('div', { class: 'fim-mesa' }, h('div', { class: 'fim-recibo' }, h('p', { class: 'fim-recibo-tit' }, L('Caixas do caderno', 'Notebook boxes')),
        h('p', { class: 'fim-xp' }, L(`${acertos} de ${fila.length} de primeira`, `${acertos} of ${fila.length} on the first try`)),
        h('p', { class: 'fim-nivel' }, L('As que você errou voltam amanhã; as certas, daqui a mais tempo.', 'The ones you missed come back tomorrow; the right ones, later on.'))))));
    cena.poses({ cam: 'festa', bia: 'feliz', joaquim: 'aprova' }); cena.festa(20);
    dizer(L('Revisar é como medir de novo uma coorte: mostra o que ficou.', 'Reviewing is like re-measuring a cohort: it shows what stuck.'));
    limpar(F.botoes).append(h('a', { class: 'btn ouro', href: '#/' }, t('paraEstante')));
    F.corpo.querySelector('h1').focus();
  }
  mostrar();
}
