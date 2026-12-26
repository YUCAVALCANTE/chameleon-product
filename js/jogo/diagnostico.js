// Chameleon.product: "Já sei um pouco". Três perguntas de um mundo (uma de cada missão); acertando as três, as missões
// do mundo ficam liberadas e o próximo mundo abre (não contam como concluídas: o certificado continua pedindo cada missão).
// Também serve de diagnóstico inicial opcional: a lista mostra todos os mundos, sem bloquear nada.
import { t, tx, L, nomeMundo } from './i18n.js';
import { h, rico, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { abrirFoco, filaFichas } from './foco.js';
import { montarExercicio } from './exercicios.js';
import { montarCena } from './cena.js';
import { som } from './sons.js';
import { ev } from './metricas.js';
import { mundoLiberado } from './progresso.js';
import { etapaSelo } from './missao.js';

export function telaDiagnostico(C, raiz, n) {
  const F = abrirFoco(raiz, { rotuloFechar: L('Fechar o teste', 'Close the quiz') });
  const cena = montarCena(F, { estado: 'testar', bia: 'neutra', joaquim: 'pensa' });
  const dizer = (txt, quem = 'chameleon') => cena.falar(quem, txt);
  const mundo = n ? C.mundos[n - 1] : null;
  if (!mundo) {
    // a gaveta de fichas: cada mundo é um cartãozinho com o ícone; tocar abre as três perguntas dele
    F.progresso(0, { atual: 0, total: 3 });
    // rodada 9: o Chameleon de pé, apontando para a gaveta (pose própria desta tela)
    cena.poses({ etapa: 'explorar', cam: 'aponta', bia: 'le', joaquim: 'aponta', arranjo: 'leitura' });
    const sugerido = C.mundos.find(m => !mundoLiberado(C, m));
    const ROM = ['I', 'II', 'III', 'IV'];
    limpar(F.corpo).append(h('div', { class: 'cab-folha' }, h('p', { class: 'kicker kicker-missao' }, t('jaSei')), etapaSelo('explorar')), h('h1', { tabindex: '-1' }, L('Em que mundo você já se sente em casa?', 'Which world do you already feel at home in?')),
      h('ol', { class: 'como-funciona' },
        h('li', {}, h('b', {}, '1'), L('Escolha um mundo', 'Pick a world')),
        h('li', {}, h('b', {}, '2'), L('Três perguntas, sem dica', 'Three questions, no hints')),
        h('li', {}, h('b', {}, '3'), L('Três certas: o mundo e o seguinte abrem', 'All three right: the world and the next one open'))),
      // a gaveta de fichas, separada por ato: cada ato tem a sua fita e o seu papel, como no quadro do estúdio
      h('div', { class: 'gaveta-atos' }, C.atos.map((a, k) => h('section', { class: `gaveta-ato ato-${k + 1}`, 'aria-labelledby': `ga-${k + 1}` },
        h('h2', { class: 'fita-ato', id: `ga-${k + 1}` }, h('span', { class: 'fa-rom' }, `${L('Ato', 'Act')} ${ROM[k]}`), h('span', { class: 'fa-nome' }, tx(a.nome))),
        h('ul', { class: 'gaveta-mundos' }, C.mundos.filter(m => m.ato === k + 1).map(m => { const nn = String(m.numero).padStart(2, '0'); return h('li', {}, h('a', { class: `mini-mundo${m === sugerido ? ' sugerido' : ''}`, href: `#/diagnostico/${m.numero}` },
          h('span', { class: 'mm-tacha', 'aria-hidden': 'true' }), h('img', { src: `img/mundo-${nn}.svg`, alt: '', width: 40, height: 40 }), h('span', { class: 'mm-n' }, nn), h('span', { class: nomeMundo(m.numero).length > 12 ? 'mm-nome longo' : 'mm-nome' }, nomeMundo(m.numero)),
          // rodada 10: quanto do mundo já foi jogado (preenche a ficha e ajuda a escolher)
          ((f) => h('span', { class: 'mm-est' }, f === m.missoes.length ? L('feito', 'done') : f ? L(`${f} de ${m.missoes.length} missões`, `${f} of ${m.missoes.length} missions`) : L('não jogado', 'not played')))(m.missoes.filter(id => E.estado().missoes[id]?.concluida).length),
          // rodada 9: o mundo do botão "Testar · Mundo NN" fica marcado na gaveta
          m === sugerido ? h('span', { class: 'mm-sugerido' }, L('Sugerido', 'Suggested')) : null)); }))))));
    dizer(L('Ninguém recomeça do zero. Escolha um mundo.', 'Nobody starts from scratch. Pick a world.'));
    // rodada 8: a ação principal sugere o primeiro mundo ainda fechado (é para isso que o teste serve); voltar é secundário
    limpar(F.botoes).append(h('a', { class: 'btn couro', href: '#/' }, t('paraEstante')),
      sugerido ? h('a', { class: 'btn ouro', href: `#/diagnostico/${sugerido.numero}` }, L('Testar', 'Try'), h('span', { class: 'acao-mundo' }, ` · ${t('mundo', { n: String(sugerido.numero).padStart(2, '0') })}`)) : null);
    F.corpo.querySelector('h1').focus();
    return;
  }
  const fila = mundo.missoes.map(id => ({ id, ex: C.missoes[id].revisao[0] }));
  let i = 0, certas = 0;
  function mostrar() {
    F.progresso(i / fila.length, { atual: i + 1, total: fila.length });
    // rodada 9: aqui o Chameleon caminha (explorar), sem a tira A|B das missões
    cena.poses({ etapa: 'explorar', cam: null, bia: 'neutra', joaquim: 'pensa', arranjo: 'pergunta' });
    const it = fila[i], x = montarExercicio(it.ex);
    limpar(F.corpo).append(h('div', { class: 'cab-folha' }, h('p', { class: 'kicker kicker-missao' }, h('span', { class: 'kk' }, `${t('jaSei')} · ${t('mundo', { n: String(mundo.numero).padStart(2, '0') })}`), h('span', { class: 'kk-tit' }, '\u00a0·\u00a0', nomeMundo(mundo.numero))), etapaSelo('explorar')), rico(it.ex.enunciado, 'h1', { tabindex: '-1' }), x.el,
      filaFichas(i, fila.map(f => tx(C.missoes[f.id].titulo)), L(`Pergunta ${i + 1} de ${fila.length} · uma de cada missão do\u00a0mundo`, `Question ${i + 1} of ${fila.length} · one from each mission in the\u00a0world`)));
    // rodada 9: o que está em jogo vai para o alto da coluna dos bichos (no computador ela tinha um vazio no topo)
    const seg = C.mundos[mundo.numero];
    limpar(cena.etiquetas).append(h('section', { class: 'nota-pista nota-premio', 'aria-label': L('Com as três certas', 'With all three right') },
      h('p', { class: 'nota-tit' }, L('Com as três certas', 'With all three right')),
      h('div', { class: 'np-ficha' }, h('img', { src: `img/mundo-${String(mundo.numero).padStart(2, '0')}.svg`, alt: '', width: 48, height: 48 }),
        h('p', {}, h('b', {}, seg ? L(`${nomeMundo(mundo.numero)} e ${nomeMundo(seg.numero)} abrem`, `${nomeMundo(mundo.numero)} and ${nomeMundo(seg.numero)} open`) : L(`${nomeMundo(mundo.numero)} abre`, `${nomeMundo(mundo.numero)} opens`)),
          h('span', {}, L('As missões ficam liberadas; o certificado continua pedindo cada uma.', 'The missions unlock; the certificate still asks for each one.'))))));
    dizer(i === 0 ? L('Responda o que você acha. Aqui não há dica.', 'Answer what you think. No hints here.') : i === 1 ? L('Sem pressa. A próxima é de outra missão.', 'No rush. The next one is from another mission.') : L('Última do mundo.', 'Last one for this world.'));
    // rodada 10: o mesmo par de botões das missões e da revisão: "Verificar" mostra o retorno, "Seguir" passa
    // (aqui vale a primeira resposta: depois de verificar, a ficha trava)
    const bSeg = h('button', { type: 'button', class: 'btn ouro', onclick: () => {
      const r = x.conferir();
      if (r.vazio) { anunciar(r.vazio); dizer(r.vazio); return; }
      if (r.ok) certas++;
      x.travar?.();
      const ret = r.ok
        ? h('div', { class: 'retorno ok', role: 'status' }, h('p', { class: 'retorno-tit' }, h('span', { class: 'carimbo-ok', 'aria-hidden': 'true' }, '✓'), t('certo')), it.ex.explica ? h('div', { class: 'retorno-tx' }, rico(it.ex.explica)) : null)
        : h('div', { class: 'retorno nao', role: 'alert' }, h('p', { class: 'retorno-tit' }, h('span', { class: 'carimbo-nao', 'aria-hidden': 'true' }, '?'), t('ainda')), h('div', { class: 'retorno-tx' }, r.porque ? rico(r.porque) : null, h('p', {}, L('Aqui vale a primeira resposta. Esta missão fica para você jogar.', 'Here the first answer counts. This mission stays for you to play.'))));
      limpar(F.retorno).append(ret); F.piso.classList.add('com-retorno');
      cena.poses(r.ok ? { cam: 'acerto', bia: 'feliz' } : { cam: 'erro', bia: 'ops' });
      r.ok ? som.certo() : som.erro();
      anunciar(ret.textContent);
      limpar(F.botoes).append(h('button', { type: 'button', class: 'btn ouro', onclick: () => { limpar(F.retorno); F.piso.classList.remove('com-retorno'); i++; i < fila.length ? mostrar() : fim(); } }, t('seguir')));
      F.botoes.querySelector('button').focus();
    } }, t('verificar'));
    limpar(F.botoes).append(bSeg);
    F.corpo.querySelector('h1').focus();
  }
  function fim() {
    F.progresso(1, { atual: fila.length, total: fila.length, fim: true });
    limpar(cena.etiquetas);
    const passou = certas === fila.length;
    ev('resposta', { licao: `diag-${mundo.numero}`, acertou: passou, detalhe: `${certas}/${fila.length}` });
    if (passou) mundo.missoes.forEach(id => { if (!E.estado().missoes[id]?.concluida) E.marcarPulada(id); });
    E.registrarAtividade(); E.salvar();
    if (passou) { som.fim(); cena.poses({ cam: 'festa', bia: 'feliz', joaquim: 'aprova' }); cena.festa(24); } else cena.poses({ cam: 'erro', bia: 'neutra', joaquim: 'pensa' });
    limpar(F.corpo).append(h('div', { class: 'fim' }, h('p', { class: 'kicker' }, `${t('jaSei')} · ${nomeMundo(mundo.numero)}`), h('h1', { tabindex: '-1' }, L(`${certas} de ${fila.length} certas`, `${certas} of ${fila.length} right`)),
      h('p', { class: 'fim-prox' }, passou ? L('As missões deste mundo estão abertas, e o próximo mundo também. Vá direto ao que parecer novo.', 'This world\'s missions are open, and so is the next world. Go straight to whatever looks new.')
        : L('Melhor fazer as missões deste mundo na ordem; a primeira é curta.', 'Better to play this world\'s missions in order; the first one is short.'))));
    dizer(passou ? L('Pode pular o que já sabe.', 'Skip what you already know.') : L('Sem problema. Vamos juntos.', 'No problem. We\'ll go together.'));
    limpar(F.botoes).append(h('a', { class: 'btn ouro', href: '#/' }, t('paraEstante')));
    F.corpo.querySelector('h1').focus();
  }
  mostrar();
}
