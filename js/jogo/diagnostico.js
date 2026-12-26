// Chameleon.product: "Já sei um pouco". Três perguntas de um mundo (uma de cada missão); acertando as três, as missões
// do mundo ficam liberadas e o próximo mundo abre (não contam como concluídas: o certificado continua pedindo cada missão).
// Também serve de diagnóstico inicial opcional: a lista mostra todos os mundos, sem bloquear nada.
import { t, tx, L, nomeMundo } from './i18n.js';
import { h, rico, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { abrirFoco } from './foco.js';
import { montarExercicio } from './exercicios.js';
import { camaleaoVivo } from './mascote.js';
import { som } from './sons.js';
import { ev } from './metricas.js';

export function telaDiagnostico(C, raiz, n) {
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o teste', 'Close the quiz') });
  const vivo = camaleaoVivo({ classe: 'no-palco' });
  const balao = h('div', { class: 'balao', role: 'status' });
  F.lado.append(h('div', { class: 'lado-base' }, balao, vivo.el));
  const dizer = txt => limpar(balao).append(h('p', {}, txt));
  const mundo = n ? C.mundos[n - 1] : null;
  if (!mundo) {
    limpar(F.corpo).append(h('p', { class: 'kicker' }, t('jaSei')), h('h1', { tabindex: '-1' }, L('Em que mundo você já se sente em casa?', 'Which world do you already feel at home in?')),
      h('p', { class: 'sub' }, L('Três perguntas do mundo, sem dica. Acertando as três, as missões dele ficam abertas e o mundo seguinte também. O certificado continua pedindo cada missão.', 'Three questions from the world, no hints. Get all three right and its missions open, and so does the next world. The certificate still asks for every mission.')),
      h('ul', { class: 'lista-atos' }, C.mundos.map(m => h('li', {}, h('a', { class: 'btn couro largo', href: `#/diagnostico/${m.numero}` }, `${String(m.numero).padStart(2, '0')} · ${nomeMundo(m.numero)}`)))));
    dizer(L('Ninguém precisa recomeçar do zero. Escolha um mundo.', 'Nobody needs to start from scratch. Pick a world.'));
    F.corpo.querySelector('h1').focus();
    return;
  }
  const fila = mundo.missoes.map(id => ({ id, ex: C.missoes[id].revisao[0] }));
  let i = 0, certas = 0;
  function mostrar() {
    F.progresso(i / fila.length);
    vivo.estado('testar');
    const it = fila[i], x = montarExercicio(it.ex);
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('jaSei')} · ${t('mundo', { n: String(mundo.numero).padStart(2, '0') })} · ${nomeMundo(mundo.numero)} · ${i + 1}/${fila.length}`), rico(it.ex.enunciado, 'h1', { tabindex: '-1' }), x.el);
    dizer(L('Responda o que você acha. Aqui não há dica.', 'Answer what you think. No hints here.'));
    limpar(F.botoes).append(h('button', { type: 'button', class: 'btn ouro', onclick: () => {
      const r = x.conferir();
      if (r.vazio) { anunciar(r.vazio); dizer(r.vazio); return; }
      if (r.ok) certas++;
      i++; i < fila.length ? mostrar() : fim();
    } }, t('seguir')));
    F.corpo.querySelector('h1').focus();
  }
  function fim() {
    F.progresso(1);
    const passou = certas === fila.length;
    ev('resposta', { licao: `diag-${mundo.numero}`, acertou: passou, detalhe: `${certas}/${fila.length}` });
    if (passou) mundo.missoes.forEach(id => { if (!E.estado().missoes[id]?.concluida) E.marcarPulada(id); });
    E.registrarAtividade(); E.salvar();
    passou ? (som.fim(), vivo.reagir('feliz')) : vivo.reagir('pensa');
    limpar(F.corpo).append(h('p', { class: 'kicker' }, `${t('jaSei')} · ${nomeMundo(mundo.numero)}`), h('h1', { tabindex: '-1' }, L(`${certas} de ${fila.length} certas`, `${certas} of ${fila.length} right`)),
      h('p', { class: 'sub' }, passou ? L('As missões deste mundo estão abertas, e o próximo mundo também. Vá direto ao que parecer novo.', 'This world\'s missions are open, and so is the next world. Go straight to whatever looks new.')
        : L('Melhor fazer as missões deste mundo na ordem; a primeira é curta.', 'Better to play this world\'s missions in order; the first one is short.')));
    dizer(passou ? L('Pode pular o que já sabe.', 'Skip what you already know.') : L('Sem problema. Vamos juntos.', 'No problem. We\'ll go together.'));
    limpar(F.botoes).append(h('a', { class: 'btn ouro', href: '#/' }, t('paraEstante')));
    F.corpo.querySelector('h1').focus();
  }
  mostrar();
}
