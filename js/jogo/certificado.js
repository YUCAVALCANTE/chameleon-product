// Chameleon.product: certificado do curso (todas as missões jogáveis), com código de validação e QR pela base comum do hub
// (docs/certificados.md da Code Fauna: sigla CHM, emissão só para quem entrou e concluiu, conferida no banco).
// Sem conta, o certificado aparece sem código, com o aviso de que só o emitido pela conta é validável.
import { t, tx, L, getLang, nomeMundo } from './i18n.js';
import { h, anunciar, limpar } from './ui.js';
import * as E from './estado.js';
import { usuario, nomeUsuario, abrirConta, emitirCertificado, carregarAjudanteCert } from './conta.js';
import { calcularConquistas, selo } from './conquistas.js';
import { confete } from './turma.js';

// O curso fecha com todas as missões e, se o conteúdo tiver projeto final, com ele aprovado (missoes['projeto-final'])
export const cursoCompleto = C => C.ordem.every(id => E.estado().missoes[id]?.concluida) && (!C.projeto || !!E.estado().missoes[C.projeto.id]?.concluida);
const dataLonga = ms => new Intl.DateTimeFormat(getLang() === 'en' ? 'en-GB' : 'pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ms));

const MOTIVOS = {
  precisa_entrar: () => L('Entre com a sua conta Code Fauna para emitir o certificado com código de validação.', 'Sign in with your Code Fauna account to issue the certificate with a verification code.'),
  curso_incompleto: e => { const n = Math.max(1, (e.minimo || 0) - (e.feitos || 0)); return L(`A conta ainda mostra ${n} ${n === 1 ? 'missão' : 'missões'} por concluir. Se você acabou de terminar, espere alguns segundos e tente de novo.`, `Your account still shows ${n} ${n === 1 ? 'mission' : 'missions'} left. If you just finished, wait a few seconds and try again.`); },
  nome_invalido: () => L('O nome precisa ter de 2 a 80 caracteres.', 'The name must be 2 to 80 characters long.'),
  rede: () => L('Não deu para emitir agora. Tente de novo em instantes.', 'Could not issue it right now. Try again in a moment.'),
};

export function telaCertificado(C, raiz) {
  const st = E.estado();
  const total = C.ordem.length;
  const feitas = C.ordem.filter(id => st.missoes[id]?.concluida).length;
  const voltar = h('a', { class: 'voltar', href: '#/' }, '← ', t('voltarEstante'));
  const titulo = L('Certificado', 'Certificate');

  const projetoFalta = C.projeto && !st.missoes[C.projeto.id]?.concluida;
  if (feitas === total && projetoFalta) {
    limpar(raiz).append(h('article', { class: 'pagina-cert envelope' }, voltar,
      h('p', { class: 'sobre' }, 'Chameleon.product'), h('h1', { tabindex: '-1' }, titulo),
      h('p', { class: 'lead' }, L(`Você concluiu as ${total} missões. Falta o projeto final, aprovado com ${C.projeto.minimo} de 100 pontos.`, `You've completed all ${total} missions. The final project is left, passed with ${C.projeto.minimo} out of 100 points.`)),
      h('div', { class: 'acoes esq' }, h('a', { class: 'btn ouro', href: '#/projeto' }, L('Fazer o projeto final', 'Do the final project')))));
    return;
  }
  if (feitas < total) {
    limpar(raiz).append(h('article', { class: 'pagina-cert envelope' }, voltar,
      h('p', { class: 'sobre' }, 'Chameleon.product'), h('h1', { tabindex: '-1' }, titulo),
      h('p', { class: 'lead' }, L(`Você concluiu ${feitas} de ${total} missões. O certificado sai quando as ${total} estiverem concluídas${C.projeto ? ' e o projeto final for aprovado' : ''}.`, `You have completed ${feitas} of ${total} missions. The certificate is available once all ${total} are complete${C.projeto ? ' and the final project is passed' : ''}.`)),
      h('p', { class: 'small' }, L('Com a conta Code Fauna, ele vem com um código e um QR code que qualquer pessoa pode conferir.', 'With a Code Fauna account, it comes with a code and a QR code anyone can verify.')),
      h('div', { class: 'acoes esq' }, h('a', { class: 'btn ouro', href: '#/' }, L('Seguir a jornada', 'Continue the journey')))));
    return;
  }

  // o nome vem antes: o certificado nunca aparece com um espaço vazio ou "(seu nome)"
  if (!st.certificado?.nome && !(st.ajustes.nome?.trim() || nomeUsuario() || '').trim()) { pedirNome(C, raiz, voltar, total); return; }

  const quando = Math.max(...[...C.ordem, ...(C.projeto ? [C.projeto.id] : [])].map(id => st.missoes[id].concluidaEm || Date.now()));
  const notaProjeto = C.projeto ? st.missoes[C.projeto.id]?.nota : null;
  const nomeTxt = h('span', { class: 'cert-nome' });
  const nomeAtual = () => (st.ajustes.nome?.trim() || nomeUsuario() || '').slice(0, 80);
  const pintarNome = () => { nomeTxt.textContent = st.certificado?.nome || nomeAtual(); };
  const campo = h('input', { id: 'cert-nome', type: 'text', maxlength: '80', autocomplete: 'name', value: nomeAtual() });
  campo.addEventListener('input', () => { if (campo.value.trim().length < 2) return; E.ajustar('nome', campo.value.slice(0, 80)); if (!st.certificado) pintarNome(); });
  const validacao = h('div', { class: 'cert-validacao', hidden: true });
  const status = h('div', { class: 'cert-status', 'aria-live': 'polite' });
  // carga horária estimada (36 missões de uns 25 min, mais o projeto final): 16 horas; o ajudante do hub, se responder, manda
  const CARGA = 16;
  const carga = h('p', { class: 'cert-carga' }, L(`Carga horária: ${CARGA} horas`, `Workload: ${CARGA} hours`));

  function mostrarCodigo(cert) {
    limpar(validacao);
    const qr = h('div', { class: 'cert-qr' });
    if (cert.qr) {
      const doc = new DOMParser().parseFromString(cert.qr, 'image/svg+xml');
      if (doc.documentElement?.nodeName === 'svg') qr.append(document.importNode(doc.documentElement, true));
    }
    const url = cert.url || `https://yucavalcante.com/code-fauna/validar/?c=${encodeURIComponent(cert.codigo)}`;
    validacao.append(qr, h('div', {},
      h('p', { class: 'cert-codigo-rot' }, L('Código de validação', 'Verification code')),
      h('p', { class: 'cert-codigo' }, cert.codigo),
      h('p', { class: 'cert-verifique' }, L('Confira a autenticidade em', 'Verify at'), ' ', h('a', { href: url }, 'yucavalcante.com/code-fauna/validar/'))));
    validacao.hidden = false;
    pintarNome();
  }

  const emitir = h('button', { class: 'btn ouro', type: 'button', onclick: async () => {
    emitir.disabled = true;
    limpar(status).append(h('p', {}, L('Emitindo…', 'Issuing…')));
    try {
      const cert = await emitirCertificado(campo.value.trim() || nomeAtual());
      st.certificado = { codigo: cert.codigo, nome: cert.nome, url: cert.url, qr: cert.qr, em: cert.emitido_em };
      E.salvar();
      mostrarCodigo(st.certificado);
      const ok = L('Certificado emitido.', 'Certificate issued.');
      limpar(status).append(h('p', { class: 'ok' }, ok));
      anunciar(`${ok} ${cert.codigo}`);
    } catch (e) {
      limpar(status).append(h('p', { class: 'erro' }, e.texto || (MOTIVOS[e.motivo] || MOTIVOS.rede)(e)),
        e.motivo === 'precisa_entrar' ? h('button', { class: 'btn couro mini', type: 'button', onclick: () => abrirConta() }, L('Entrar', 'Sign in')) : null);
    } finally { emitir.disabled = false; }
  } }, st.certificado?.codigo ? L('Emitir de novo (o código continua o mesmo)', 'Issue again (same code)') : L('Emitir com código', 'Issue with code'));

  // a emissão (entrar, nome, código) é um passo depois da comemoração: abre num diálogo de papel, não na frente do certificado
  const corpoEmitir = usuario()
    ? h('div', {},
        h('p', {}, L(`O banco confere na sua conta as ${total} missões${C.projeto ? ' e o projeto final' : ''} e gera um código único, com QR code.`, `The database checks your account for all ${total} missions${C.projeto ? ' and the final project' : ''} and generates a unique code, with a QR code.`)),
        h('p', { class: 'cert-campo' }, h('label', { for: 'cert-nome' }, L('Nome no certificado', 'Name on the certificate')), campo,
          h('small', {}, L('Emitir de novo corrige o nome até 2 vezes, nos 7 dias depois da emissão, e mantém o código.', 'Issuing again fixes the name up to 2 times, within 7 days of issue, and keeps the code.'))),
        h('div', { class: 'dialogo-botoes' }, emitir), status)
    : h('div', {},
        h('p', {}, MOTIVOS.precisa_entrar()),
        h('p', { class: 'cert-campo' }, h('label', { for: 'cert-nome' }, L('Nome no certificado', 'Name on the certificate')), campo),
        h('div', { class: 'dialogo-botoes' }, h('button', { class: 'btn ouro', type: 'button', onclick: () => abrirConta() }, L('Entrar', 'Sign in'))),
        h('p', { class: 'small' }, L('Sem conta, dá para imprimir, mas sem código: só o emitido pela conta pode ser validado.', 'Without an account you can print it, but with no code: only one issued by the account can be verified.')));
  const dlg = h('dialog', { class: 'dialogo-papel cert-dialogo', 'aria-labelledby': 'cert-dlg-t' },
    h('h2', { id: 'cert-dlg-t' }, L('Emitir com código de validação', 'Issue with a verification code')), corpoEmitir,
    h('button', { type: 'button', class: 'dialogo-fechar', 'aria-label': L('Fechar', 'Close'), onclick: () => dlg.close() }, h('span', { 'aria-hidden': 'true' }, '✕')));
  const abrirEmitir = () => { dlg.showModal(); (usuario() ? campo : dlg.querySelector('.btn'))?.focus(); };

  const conquistas = calcularConquistas(C, st).filter(c => c.ganha);
  const certificado = h('section', { class: 'certificado', 'aria-labelledby': 'cert-h' },
    // rodada 8: no papel, o camaleão vira um carimbo serrilhado (o camaleão inteiro já está na festa, logo acima)
    h('span', { class: 'cert-carimbo', 'aria-hidden': 'true' }, h('img', { src: 'img/arte/selo-chameleon.webp', alt: '', width: 300, height: 116 }), h('span', { class: 'cc-tx' }, 'Chameleon · Code Fauna')),
    h('p', { class: 'cert-marca' }, 'Code Fauna · Chameleon.product'),
    h('h2', { id: 'cert-h' }, L('Certificado de conclusão', 'Certificate of completion')),
    h('p', { class: 'cert-texto' }, L('Certificamos que', 'This certifies that'), ' ', nomeTxt, ' ',
      L(`concluiu as ${total} missões dos ${C.mundos.length} mundos de Chameleon.product · Gestão de produto digital.`, `completed all ${total} missions across the ${C.mundos.length} worlds of Chameleon.product · Digital product management.`)),
    C.projeto ? h('p', { class: 'cert-texto cert-texto-2' }, L(`Teve aprovado o projeto final: uma decisão de produto completa, defendida em memorando${notaProjeto ? ` (${notaProjeto} de 100 pontos)` : ''}.`, `Had the final project approved: a complete product decision, defended in a memo${notaProjeto ? ` (${notaProjeto} out of 100 points)` : ''}.`)) : null,
    h('p', { class: 'cert-labs-tit' }, L('O que cada mundo treinou', 'What each world trained')),
    h('ul', { class: 'cert-labs' }, C.mundos.map(m => h('li', {}, h('b', {}, L(`Mundo ${String(m.numero).padStart(2, "0")}`, `World ${String(m.numero).padStart(2, "0")}`)), ` · ${nomeMundo(m.numero)} · ${tx(m.tema)}`))),
    carga,
    conquistas.length ? h('div', { class: 'cert-selos' }, conquistas.map(c => h('span', { class: 'selo' }, selo(c, true), h('small', {}, L(c.nome.pt, c.nome.en))))) : null,
    h('p', { class: 'cert-data' }, dataLonga(quando)),
    validacao,
    h('p', { class: 'cert-nota' }, L('Chameleon.product é um jogo gratuito e de código aberto da Code Fauna. Este certificado registra a conclusão das atividades; não é um diploma nem acreditação profissional.', 'Chameleon.product is a free, open-source Code Fauna game. This certificate records completion of the activities; it is not a diploma or professional accreditation.')));

  pintarNome();
  if (st.certificado?.codigo) mostrarCodigo(st.certificado);
  // carga horária: a mesma tabela de todos os jogos, no ajudante do hub (só aparece se ele responder)
  carregarAjudanteCert().then(CF => {
    const hrs = CF?.cargaHoraria?.('product');
    if (hrs) carga.textContent = L(`Carga horária: ${hrs} horas`, `Workload: ${hrs} hours`);
  }).catch(() => {});

  // a festa primeiro: o certificado ilustrado preso na parede, os três bichos comemorando e confete de papel
  const turma = festa();
  const pagina = h('article', { class: 'pagina-cert' }, voltar,
    h('header', { class: 'cert-cab' }, h('p', { class: 'kicker' }, L(`${total} missões · projeto aprovado`, `${total} missions · project approved`)), h('h1', { tabindex: '-1' }, L('Você fechou o\u00a0estúdio!', 'You closed the\u00a0studio!'))),
    h('div', { class: 'cert-quadro' }, turma, certificado),
    dlg,
    h('div', { class: 'barra-cta' }, h('div', { class: 'barra-cta-dentro' },
      h('button', { class: 'btn couro', type: 'button', onclick: () => print() }, L('Imprimir', 'Print')),
      h('button', { class: 'btn ouro', type: 'button', onclick: abrirEmitir }, st.certificado?.codigo ? L('Ver o código', 'See the code') : L('Emitir certificado', 'Issue certificate')))));
  limpar(raiz).append(pagina);
  document.body.classList.add('com-barra-cta');
  confete(pagina.querySelector('.cert-quadro'), 46);
}

// os três bichos comemorando, com confete de papel colado no quadro (fica à vista também sem animação)
function festa() {
  return h('div', { class: 'cert-festa', 'aria-hidden': 'true' },
    h('span', { class: 'confete-fixo' }, Array.from({ length: 16 }, () => h('i'))),
    h('img', { class: 'cf-bia', src: 'img/arte/bia-festa.webp', alt: '', width: 392, height: 210 }),
    h('img', { class: 'cf-cam', src: 'img/arte/cam-festa-roxo.webp', alt: '', width: 760, height: 352 }),
    h('img', { class: 'cf-joaquim', src: 'img/arte/joaquim-festa.webp', alt: '', width: 300, height: 346 }));
}

// o passo do nome (rodada 8): o clímax já começa aqui. O quadro de cortiça com os três bichos em festa e confete, e a
// etiqueta do nome presa nele, com rótulo "Seu nome", exemplo e o foco bem marcado na linha de lápis
function pedirNome(C, raiz, voltar, total) {
  const campo = h('input', { id: 'cert-nome-1', type: 'text', maxlength: '80', autocomplete: 'name', required: true, 'aria-describedby': 'cert-nome-dica', placeholder: L('Ex.: Ana Beatriz Souza', 'E.g. Ana Beatriz Souza') });
  const erro = h('p', { class: 'erro', 'aria-live': 'polite' });
  const enviar = ev => {
    ev.preventDefault();
    const nome = campo.value.trim().slice(0, 80);
    if (nome.length < 2) { erro.textContent = MOTIVOS.nome_invalido(); campo.focus(); return; }
    E.ajustar('nome', nome);
    telaCertificado(C, raiz);
  };
  limpar(raiz).append(h('article', { class: 'pagina-cert pede-nome' }, voltar,
    h('header', { class: 'cert-cab' }, h('p', { class: 'kicker' }, L(`${total} missões · projeto aprovado`, `${total} missions · project approved`)), h('h1', { tabindex: '-1' }, L('Você fechou o\u00a0estúdio!', 'You closed the\u00a0studio!'))),
    h('div', { class: 'cert-quadro quadro-nome' }, festa(),
      h('form', { class: 'cert-pede-nome', onsubmit: enviar, novalidate: true },
        h('p', { class: 'cpn-tit' }, L('Antes de pendurar o certificado na parede…', 'Before the certificate goes on the wall…')),
        h('p', { class: 'cpn-pergunta' }, L('Como o seu nome deve aparecer nele?', 'How should your name appear on it?')),
        h('label', { for: 'cert-nome-1', class: 'cpn-rot' }, L('Seu nome', 'Your name')),
        campo,
        h('small', { id: 'cert-nome-dica' }, L('Dá para corrigir depois, na hora de emitir.', 'You can fix it later, when issuing.')),
        erro,
        h('div', { class: 'barra-cta' }, h('div', { class: 'barra-cta-dentro' }, h('button', { class: 'btn ouro', type: 'submit' }, L('Ver meu certificado', 'See my certificate'))))))));
  document.body.classList.add('com-barra-cta');
  campo.focus();
}
