// Chameleon.product: as regras dos quadros, sem tela (o jogo e os testes usam as mesmas).
// Um quadro é uma ferramenta de mesa do Estúdio Furta-Cor: a pessoa calcula taxas de um funil, lê uma coorte, monta o
// TAM de baixo para cima, preenche um RICE, decide um teste A/B, encaixa métricas numa árvore, posiciona um roadmap,
// monta uma hipótese ou corrige um roteiro de entrevista. Tudo é conferido aqui, de forma determinística, com tolerância.

export const IMPACTO = [3, 2, 1, 0.5, 0.25];
export const CONFIANCA = [100, 80, 50];
export const CONTAS = ['funil', 'coorte', 'tam', 'experimento', 'srm', 'economia', 'conta'];

// Lê um número escrito por gente: "15", "15,5", "15.5", "15%", "R$ 1.234,50", "1.234", "1,2 mil", "-3,4 p.p."
export function lerNumero(texto, esperado = 0) {
  if (texto == null) return NaN;
  let s = String(texto).trim().toLowerCase().replace(/\u00a0/g, ' ');
  if (!s) return NaN;
  let mult = 1;
  if (/\bmil\b/.test(s)) { mult = 1000; s = s.replace(/\bmil\b/, ''); }
  if (/\bmi(lh(ão|ões|ao|oes))?\b/.test(s)) { mult = 1e6; s = s.replace(/\bmi(lh(ão|ões|ao|oes))?\b/, ''); }
  s = s.replace(/r\$|us\$|%|p\.?\s?p\.?|pp|x|\s/g, '');
  s = s.replace(/^\+/, '').replace(/[−–]/g, '-');
  if (!/^-?[\d.,]+$/.test(s)) return NaN;
  const temPonto = s.includes('.'), temVirg = s.includes(',');
  if (temPonto && temVirg) {
    // o último separador é o decimal: 1.234,5 (BR) ou 1,234.5 (EN)
    s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  } else if (temVirg) {
    // 1,5 é decimal; 12,000 só é milhar quando a resposta é grande
    s = /^-?\d{1,3}(,\d{3})+$/.test(s) && Math.abs(esperado) >= 1000 ? s.replace(/,/g, '') : s.replace(',', '.');
  } else if (temPonto) {
    if (/^-?\d{1,3}(\.\d{3})+$/.test(s) && Math.abs(esperado) >= 1000) s = s.replace(/\./g, '');
    else if ((s.match(/\./g) || []).length > 1) return NaN;
  }
  const v = parseFloat(s);
  return isFinite(v) ? v * mult : NaN;
}

export function conferirCampo(c, texto) {
  const v = lerNumero(texto, c.resp);
  if (!isFinite(v)) return { vazio: !String(texto ?? '').trim(), ok: false, invalido: !!String(texto ?? '').trim() };
  if (Math.abs(v - c.resp) <= c.tol) return { ok: true, v };
  const engano = (c.erros || []).find(e => Math.abs(v - e.v) <= Math.max(c.tol, Math.abs(e.v) * 0.004));
  return { ok: false, v, msg: engano ? engano.msg : null };
}

export function pontuacao(ferr, v) {
  if (ferr === 'rice') return v.r * v.i * (v.c / 100) / v.e;
  return v.i * v.c * v.f;
}
export const letrasDe = ferr => (ferr === 'rice' ? ['r', 'i', 'c', 'e'] : ['i', 'c', 'f']);

const M = {
  vazioCampos: { pt: 'Preencha todas as casas do quadro.', en: 'Fill in every box on the board.' },
  invalido: { pt: 'Há uma casa com algo que não é número. Use algo como 12 ou 12,5.', en: 'One box has something that is not a number. Use something like 12 or 12.5.' },
  escolhaDecisao: { pt: 'Falta a decisão no fim do quadro.', en: 'The decision at the end of the board is missing.' },
  vazioPos: { pt: 'Dê uma posição na fila para cada item.', en: 'Give every item a place in the queue.' },
  posRepetida: { pt: 'Duas linhas estão na mesma posição. Cada posição só pode ser usada uma vez.', en: 'Two rows share a position. Each position can be used only once.' },
  vazioCartoes: { pt: 'Ponha cada cartão num lugar do quadro.', en: 'Put every card somewhere on the board.' },
  vazioLacunas: { pt: 'Preencha todas as lacunas da frase.', en: 'Fill every gap in the sentence.' },
  vazioTrocas: { pt: 'Para cada pergunta marcada, escolha a troca.', en: 'For each marked question, choose the replacement.' },
};
const plural = (n, pt1, ptN, en1, enN) => ({ pt: n === 1 ? pt1 : ptN.replace('{n}', n), en: n === 1 ? en1 : enN.replace('{n}', n) });

// R = respostas lidas da tela (ou do gabarito, nos testes). Devolve { ok, vazio, erradas, msgs, detalhe }.
export function conferirQuadro(ex, R) {
  const f = ex.ferramenta;
  if (CONTAS.includes(f)) {
    const res = {};
    for (const c of ex.campos) res[c.id] = conferirCampo(c, R.campos?.[c.id]);
    if (Object.values(res).some(r => r.vazio)) return { vazio: M.vazioCampos };
    if (Object.values(res).some(r => r.invalido)) return { vazio: M.invalido };
    if (ex.decisao && (R.decisao == null || R.decisao < 0)) return { vazio: M.escolhaDecisao };
    const erradas = ex.campos.filter(c => !res[c.id].ok).map(c => c.id);
    const decOk = !ex.decisao || !!ex.decisao.opcoes[R.decisao]?.certa;
    const msgs = ex.campos.filter(c => !res[c.id].ok && res[c.id].msg).map(c => res[c.id].msg);
    if (!erradas.length && decOk) return { ok: true, detalhe: `${f} ok` };
    if (erradas.length) msgs.unshift(plural(erradas.length, 'Uma conta ainda não bate (marcada no quadro).', '{n} contas ainda não batem (marcadas no quadro).', 'One calculation doesn\'t add up yet (marked on the board).', '{n} calculations don\'t add up yet (marked on the board).'));
    const porque = !decOk && !erradas.length ? ex.decisao.opcoes[R.decisao]?.porque : null;
    return { ok: false, erradas, decisaoErrada: !decOk, msgs, porque, quase: erradas.length + (decOk ? 0 : 1) === 1, detalhe: `${f} contas:${erradas.join(',') || '-'} decisao:${decOk ? 'ok' : 'nao'}` };
  }
  if (f === 'rice' || f === 'ice') {
    const letras = letrasDe(f), fixos = new Set(ex.fixos || []);
    const vals = [], erradas = [];
    for (const [k, it] of ex.itens.entries()) {
      const v = {};
      for (const l of letras) {
        if (fixos.has(l)) { v[l] = it.v[l]; continue; }
        const x = lerNumero(R.valores?.[k]?.[l], it.v[l]);
        if (!String(R.valores?.[k]?.[l] ?? '').trim()) return { vazio: M.vazioCampos };
        if (!isFinite(x)) return { vazio: M.invalido };
        v[l] = x;
        const tol = l === 'r' ? Math.max(0.5, Math.abs(it.v[l]) * 0.005) : 0.01;
        if (Math.abs(x - it.v[l]) > tol) erradas.push(`${k}.${l}`);
      }
      vals.push(v);
    }
    const pos = ex.itens.map((_, k) => parseInt(R.posicoes?.[k], 10));
    if (pos.some(p => !(p >= 1))) return { vazio: M.vazioPos };
    if (new Set(pos).size !== pos.length) return { vazio: M.posRepetida };
    if (ex.decisao && (R.decisao == null || R.decisao < 0)) return { vazio: M.escolhaDecisao };
    // a ordem certa é a do gabarito; se as casas estiverem certas, ela coincide com a ordem das pontuações
    const forDaOrdem = ex.ordem.filter((k, i) => pos[k] !== i + 1).length;
    const decOk = !ex.decisao || !!ex.decisao.opcoes[R.decisao]?.certa;
    if (!erradas.length && !forDaOrdem && decOk) return { ok: true, detalhe: `${f} ok` };
    const msgs = [];
    if (erradas.length) msgs.push(plural(erradas.length, 'Uma casa do quadro não bate com a evidência (marcada).', '{n} casas do quadro não batem com a evidência (marcadas).', 'One box doesn\'t match the evidence (marked).', '{n} boxes don\'t match the evidence (marked).'));
    if (forDaOrdem) {
      // a ordem que a pessoa deu é coerente com as pontuações que ela mesma calculou?
      const suaOrdem = vals.map((v, k) => [k, pontuacao(f, v)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
      const coerente = suaOrdem.every((k, i) => pos[k] === i + 1);
      msgs.push(coerente && erradas.length
        ? { pt: 'A fila segue as suas pontuações, mas as pontuações partem de casas erradas.', en: 'The queue follows your scores, but the scores come from wrong boxes.' }
        : { pt: 'A fila não está em ordem decrescente de pontuação.', en: 'The queue is not in descending score order.' });
    }
    const porque = !decOk && !erradas.length && !forDaOrdem ? ex.decisao.opcoes[R.decisao]?.porque : null;
    return { ok: false, erradas, msgs, porque, quase: erradas.length + (forDaOrdem ? 1 : 0) + (decOk ? 0 : 1) === 1, detalhe: `${f} casas:${erradas.length} ordem:${forDaOrdem} decisao:${decOk ? 'ok' : 'nao'}` };
  }
  if (['arvore', 'roadmap', 'encaixe', 'kano'].includes(f)) {
    const esc = ex.cartoes.map((_, k) => R.cartoes?.[k] || '');
    if (esc.some(v => !v)) return { vazio: M.vazioCartoes };
    const erradas = ex.cartoes.map((c, k) => (c.aceita.includes(esc[k]) ? null : k)).filter(k => k != null);
    if (!erradas.length) return { ok: true, detalhe: `${f} ok` };
    return { ok: false, erradas, quase: erradas.length === 1, msgs: [plural(erradas.length, 'Um cartão está no lugar errado (marcado).', '{n} cartões estão no lugar errado (marcados).', 'One card is in the wrong place (marked).', '{n} cards are in the wrong place (marked).')], detalhe: `${f} errados:${erradas.length}` };
  }
  if (f === 'hipotese') {
    const lac = ex.partes.filter(p => p.lacuna).map(p => p.lacuna);
    const esc = lac.map((_, k) => R.lacunas?.[k]);
    if (esc.some(v => v == null || v < 0)) return { vazio: M.vazioLacunas };
    const erradas = lac.map((l, k) => (l.opcoes[esc[k]]?.certa ? null : k)).filter(k => k != null);
    if (!erradas.length) return { ok: true, detalhe: 'hipotese ok' };
    const msgs = erradas.map(k => lac[k].opcoes[esc[k]]?.porque).filter(Boolean);
    msgs.unshift(plural(erradas.length, 'Uma lacuna ainda enfraquece a hipótese (marcada).', '{n} lacunas ainda enfraquecem a hipótese (marcadas).', 'One gap still weakens the hypothesis (marked).', '{n} gaps still weaken the hypothesis (marked).'));
    return { ok: false, erradas, msgs, quase: erradas.length === 1, detalhe: `hipotese errados:${erradas.join(',')}` };
  }
  if (f === 'entrevista') {
    const marc = ex.perguntas.map((_, k) => !!R.marcadas?.[k]);
    if (!marc.some(Boolean)) return { vazio: { pt: 'Marque as perguntas que induzem a resposta.', en: 'Mark the questions that lead the answer.' } };
    if (ex.perguntas.some((p, k) => marc[k] && p.induz && (R.trocas?.[k] == null || R.trocas[k] < 0))) return { vazio: M.vazioTrocas };
    const faltam = ex.perguntas.filter((p, k) => p.induz && !marc[k]).length;
    const sobram = ex.perguntas.filter((p, k) => !p.induz && marc[k]).length;
    const trocasErradas = ex.perguntas.map((p, k) => (p.induz && marc[k] && !p.trocas[R.trocas[k]]?.certa ? k : null)).filter(k => k != null);
    if (!faltam && !sobram && !trocasErradas.length) return { ok: true, detalhe: 'entrevista ok' };
    const msgs = [];
    if (faltam) msgs.push(plural(faltam, 'Ainda falta marcar uma pergunta que induz a resposta.', 'Ainda faltam {n} perguntas que induzem a resposta.', 'One leading question is still unmarked.', '{n} leading questions are still unmarked.'));
    if (sobram) msgs.push(plural(sobram, 'Uma pergunta marcada é boa: ela pergunta sobre fatos do passado.', '{n} perguntas marcadas são boas: perguntam sobre fatos do passado.', 'One marked question is fine: it asks about past facts.', '{n} marked questions are fine: they ask about past facts.'));
    if (trocasErradas.length) msgs.push(plural(trocasErradas.length, 'Uma troca ainda induz ou pergunta sobre o futuro (marcada).', '{n} trocas ainda induzem ou perguntam sobre o futuro (marcadas).', 'One replacement still leads or asks about the future (marked).', '{n} replacements still lead or ask about the future (marked).'));
    return { ok: false, erradas: trocasErradas, msgs, quase: faltam + sobram + trocasErradas.length === 1, detalhe: `entrevista faltam:${faltam} sobram:${sobram} trocas:${trocasErradas.length}` };
  }
  throw new Error(`ferramenta desconhecida: ${f}`);
}

// As respostas certas de um quadro, no mesmo formato que a tela lê (os testes preenchem a tela com elas).
export function gabarito(ex) {
  const f = ex.ferramenta;
  const virg = n => String(n).replace('.', ',');
  const dec = ex.decisao ? ex.decisao.opcoes.findIndex(o => o.certa) : null;
  if (CONTAS.includes(f)) return { campos: Object.fromEntries(ex.campos.map(c => [c.id, virg(c.resp)])), decisao: dec };
  if (f === 'rice' || f === 'ice') {
    const fixos = new Set(ex.fixos || []);
    return {
      valores: ex.itens.map(it => Object.fromEntries(letrasDe(f).filter(l => !fixos.has(l)).map(l => [l, virg(it.v[l])]))),
      posicoes: ex.itens.map((_, k) => String(ex.ordem.indexOf(k) + 1)), decisao: dec,
    };
  }
  if (['arvore', 'roadmap', 'encaixe', 'kano'].includes(f)) return { cartoes: ex.cartoes.map(c => c.aceita[0]) };
  if (f === 'hipotese') return { lacunas: ex.partes.filter(p => p.lacuna).map(p => p.lacuna.opcoes.findIndex(o => o.certa)) };
  if (f === 'entrevista') return { marcadas: ex.perguntas.map(p => p.induz), trocas: ex.perguntas.map(p => (p.induz ? p.trocas.findIndex(t => t.certa) : null)) };
  throw new Error(`ferramenta desconhecida: ${f}`);
}

// Um estado de partida que NÃO pode passar (os testes conferem que o quadro não se resolve sozinho).
export function inicial(ex) {
  const f = ex.ferramenta;
  if (CONTAS.includes(f)) return { campos: {}, decisao: null };
  if (f === 'rice' || f === 'ice') return { valores: ex.itens.map(() => ({})), posicoes: [] };
  if (['arvore', 'roadmap', 'encaixe', 'kano'].includes(f)) return { cartoes: [] };
  if (f === 'hipotese') return { lacunas: [] };
  return { marcadas: [], trocas: [] };
}
