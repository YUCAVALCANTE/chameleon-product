// Chameleon.product: os quadros na tela. Cada ferramenta monta a sua mesa (funil, coorte, cartões A/B, livro de contas,
// backlog RICE, árvore de métricas, roadmap, hipótese, roteiro de entrevista); a conferência fica em quadro-regras.js.
// Entradas numéricas: rótulo de verdade, teclado numérico (inputmode decimal), vírgula ou ponto.
import { t, tx, L, getLang } from './i18n.js';
import { h, rico } from './ui.js';
import { conferirQuadro, conferirCampo, pontuacao, letrasDe, lerNumero, IMPACTO, CONFIANCA, CONTAS } from './quadro-regras.js';

let serie = 0;
const novoId = p => `${p}-${++serie}`;
const fmt = (n, casas = 2) => new Intl.NumberFormat(getLang() === 'en' ? 'en-GB' : 'pt-BR', { maximumFractionDigits: casas }).format(n);
const txt = o => tx(o).replace(/\*\*|`/g, '');

// ---------- a mesa: o material que a pessoa lê ----------
function mesaFunil(ex) {
  const max = Math.max(...ex.etapas.map(e => e[1]));
  return h('ol', { class: 'q-funil', 'aria-label': L('Funil', 'Funnel') }, ex.etapas.map(([nome, n], i) => {
    const li = h('li', { class: `q-etapa q-cor${i % 4}` }, h('span', { class: 'q-et-n' }, fmt(n, 0)), h('span', { class: 'q-et-nome' }, tx(nome)));
    li.style.setProperty('--larg', `${Math.max(34, Math.round((n / max) * 100))}%`);
    return li;
  }));
}
function mesaCoorte(ex) {
  const nivel = v => (typeof v !== 'number' ? '' : v >= 80 ? ' q-c5' : v >= 50 ? ' q-c4' : v >= 35 ? ' q-c3' : v >= 22 ? ' q-c2' : v >= 12 ? ' q-c1' : ' q-c0');
  return h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': tx(ex.legenda) || L('Tabela de coortes', 'Cohort table') },
    h('table', { class: 'q-coorte' }, ex.legenda ? h('caption', {}, tx(ex.legenda)) : null,
      h('thead', {}, h('tr', {}, ex.colunas.map(c => h('th', { scope: 'col' }, tx(c))))),
      h('tbody', {}, ex.linhas.map(l => h('tr', {}, l.map((v, j) => j === 0 ? h('th', { scope: 'row' }, tx(v))
        : h('td', { class: `num${nivel(v)}` }, v === '' || v == null ? '—' : typeof v === 'number' ? fmt(v, 1) : tx(v))))))));
}
function mesaGrupos(ex) {
  return h('div', { class: 'q-grupos' }, ex.grupos.map(([nome, n, conv], i) => h('div', { class: `q-grupo q-g${i}` },
    h('p', { class: 'q-g-nome' }, tx(nome)),
    h('dl', {}, h('div', {}, h('dt', {}, L('Pessoas', 'People')), h('dd', {}, fmt(n, 0))),
      conv != null ? h('div', {}, h('dt', {}, L('Converteram', 'Converted')), h('dd', {}, fmt(conv, 0))) : null))));
}
function mesaLinhas(ex) {
  return h('dl', { class: 'q-livro' }, ex.linhas.map(([rot, val]) => h('div', {}, h('dt', {}, rico(rot, 'span')), h('dd', {}, tx(val)))));
}

// ---------- casas numéricas ----------
function casasNumericas(ex) {
  const casas = ex.campos.map(c => {
    const id = novoId('qc');
    const msg = h('p', { class: 'q-msg', id: `${id}-m`, hidden: true });
    const inp = h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false', class: 'q-num', 'data-campo': c.id, 'aria-describedby': c.ajuda ? `${id}-a` : null });
    const linha = h('div', { class: 'q-casa' },
      h('label', { for: id }, rico(c.rot, 'span')),
      h('span', { class: 'q-caixa' }, inp, c.un ? h('span', { class: 'q-un' }, tx(c.un)) : null),
      c.ajuda ? h('p', { class: 'q-ajuda', id: `${id}-a` }, tx(c.ajuda)) : null, msg);
    return { c, inp, msg, linha };
  });
  // um contador a lápis no canto do bloco: quantas contas já têm número
  const feitas = h('span', { class: 'q-feitas' });
  const contar = () => { const n = casas.filter(x => x.inp.value.trim()).length; feitas.textContent = L(`${n} de ${casas.length} feitas`, `${n} of ${casas.length} done`); feitas.classList.toggle('todas', n === casas.length); };
  casas.forEach(x => x.inp.addEventListener('input', contar)); contar();
  return { casas, el: h('div', { class: 'q-contas' }, h('p', { class: 'q-contas-tit' }, h('span', {}, L('Suas contas', 'Your calculations')), feitas), casas.map(x => x.linha)) };
}

function decisaoEl(dec) {
  if (!dec) return { el: null, valor: () => null, travar() {} };
  const nome = novoId('qd');
  const inputs = [];
  const lista = h('div', { class: 'fichas q-decisao-op', role: 'radiogroup', 'aria-label': txt(dec.pergunta) }, dec.opcoes.map((o, i) => {
    const id = novoId('op');
    const inp = h('input', { type: 'radio', id, name: nome, value: String(i), class: 'visualmente-oculto' });
    inputs.push(inp);
    return h('label', { class: 'ficha ficha-radio', for: id, 'data-op': String(i) }, inp, h('span', { class: 'l', 'aria-hidden': 'true' }, 'ABCD'[i]), rico(o.texto, 'span', { class: 'ft' }),
      h('span', { class: 'ficha-lado', 'aria-hidden': 'true' }, h('span', { class: 'marc' }), h('span', { class: 'esc-tag' }, L('Escolhida', 'Chosen'))));
  }));
  // o bilhete da decisão: muda com a opção marcada (o quadro responde à escolha)
  const memo = h('p', { class: 'q-memo', 'aria-hidden': 'true' }, L('Decisão: ainda em branco', 'Decision: still blank'));
  lista.addEventListener('change', () => { const k = inputs.findIndex(x => x.checked); if (k < 0) return; memo.textContent = `${L('Decisão', 'Decision')} ${'ABCD'[k]}: ${txt(dec.opcoes[k].texto)}`; memo.classList.add('anotado'); });
  return {
    el: h('div', { class: 'q-decisao' }, rico(dec.pergunta, 'p', { class: 'q-dec-tit' }), lista, memo),
    valor: () => inputs.findIndex(x => x.checked),
    travar() { inputs.forEach(x => { x.disabled = true; }); },
  };
}

function marcar(el, errado, msg) {
  el.classList.toggle('q-errado', !!errado);
  const inp = el.querySelector('input, select');
  if (inp) { if (errado) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid'); }
  const m = el.querySelector('.q-msg');
  if (m) { m.hidden = !errado; m.textContent = errado ? (msg ? txt(msg) : L('Confira esta conta.', 'Check this calculation.')) : ''; }
}

// ---------- quadro de contas (funil, coorte, TAM, experimento, SRM, economia) ----------
function quadroContas(ex) {
  const mesas = { funil: mesaFunil, coorte: mesaCoorte, experimento: mesaGrupos, srm: mesaGrupos, tam: mesaLinhas, economia: mesaLinhas, conta: mesaLinhas };
  const tem = { funil: 'etapas', coorte: 'linhas', experimento: 'grupos', srm: 'grupos', tam: 'linhas', economia: 'linhas', conta: 'linhas' };
  const mesa = ex[tem[ex.ferramenta]] ? mesas[ex.ferramenta](ex) : null;
  const { casas, el: contas } = casasNumericas(ex);
  const dec = decisaoEl(ex.decisao);
  const el = h('div', { class: `quadro q-${ex.ferramenta}` }, mesa ? h('div', { class: 'q-mesa' }, mesa) : null, contas, dec.el);
  return {
    el, focar: () => casas[0]?.inp,
    ler: () => ({ campos: Object.fromEntries(casas.map(x => [x.c.id, x.inp.value])), decisao: dec.valor() }),
    marcar(r) { casas.forEach(x => { const cr = conferirCampo(x.c, x.inp.value); marcar(x.linha, (r.erradas || []).includes(x.c.id), cr.msg); }); },
    travar() { casas.forEach(x => { x.inp.readOnly = true; marcar(x.linha, false); x.linha.classList.add('q-certo'); }); dec.travar(); },
  };
}

// ---------- backlog com RICE ou ICE ----------
const NOMES_IMPACTO = { 3: L('3 · enorme', '3 · massive'), 2: L('2 · alto', '2 · high'), 1: L('1 · médio', '1 · medium'), 0.5: L('0,5 · baixo', '0.5 · low'), 0.25: L('0,25 · mínimo', '0.25 · minimal') };
const NOMES_CONF = { 100: L('100% · alta', '100% · high'), 80: L('80% · média', '80% · medium'), 50: L('50% · baixa', '50% · low') };
function quadroRice(ex) {
  const f = ex.ferramenta, letras = letrasDe(f), fixos = new Set(ex.fixos || []);
  const ROT = f === 'rice'
    ? { r: L('Alcance', 'Reach'), i: L('Impacto', 'Impact'), c: L('Confiança', 'Confidence'), e: L('Esforço', 'Effort') }
    : { i: L('Impacto (1–10)', 'Impact (1–10)'), c: L('Confiança (1–10)', 'Confidence (1–10)'), f: L('Facilidade (1–10)', 'Ease (1–10)') };
  const UN = { r: L('pessoas/trim.', 'people/qtr'), e: L('pessoa-mês', 'person-months') };
  const n = ex.itens.length;
  const linhas = ex.itens.map((it, k) => {
    const campos = {};
    const pont = h('output', { class: 'q-pont', 'aria-live': 'off' }, '—');
    const celulas = letras.map(l => {
      const id = novoId('qr');
      let ctl;
      if (fixos.has(l)) ctl = h('span', { class: 'q-fixo', id }, l === 'i' && f === 'rice' ? tx(NOMES_IMPACTO[it.v.i]) : l === 'c' && f === 'rice' ? tx(NOMES_CONF[it.v.c]) : fmt(it.v[l]));
      else if (f === 'rice' && (l === 'i' || l === 'c')) {
        const escala = l === 'i' ? IMPACTO : CONFIANCA, nomes = l === 'i' ? NOMES_IMPACTO : NOMES_CONF;
        ctl = h('select', { id, class: 'q-sel', 'data-item': String(k), 'data-letra': l }, h('option', { value: '' }, L('escolha', 'choose')), escala.map(v => h('option', { value: String(v).replace('.', ',') }, tx(nomes[v]))));
      } else ctl = h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', class: 'q-num', 'data-item': String(k), 'data-letra': l });
      campos[l] = ctl;
      ctl.addEventListener?.('input', atualizar); ctl.addEventListener?.('change', atualizar);
      return h('div', { class: `q-r q-r-${l}` }, h('label', { for: id }, h('span', { class: 'visualmente-oculto' }, `${txt(it.nome)}: `), tx(ROT[l]), (UN[l] && f === 'rice') ? h('small', {}, ` (${tx(UN[l])})`) : null), ctl,
        h('p', { class: 'q-msg', hidden: true }));
    });
    const idp = novoId('qp');
    const pos = h('select', { id: idp, class: 'q-sel q-pos', 'data-pos': String(k) }, h('option', { value: '' }, '—'), Array.from({ length: n }, (_, i) => h('option', { value: String(i + 1) }, `${i + 1}º`)));
    function atualizar() {
      const v = {};
      for (const l of letras) v[l] = fixos.has(l) ? it.v[l] : lerNumero(campos[l].value, it.v[l]);
      const p = letras.every(l => isFinite(v[l])) && (f !== 'rice' || v.e > 0) ? pontuacao(f, v) : NaN;
      pont.textContent = isFinite(p) ? fmt(p, 1) : '—';
    }
    const cartao = h('li', { class: 'q-item' },
      h('div', { class: 'q-item-cab' }, h('p', { class: 'q-item-nome' }, tx(it.nome)), rico(it.evid, 'p', { class: 'q-evid' })),
      h('div', { class: 'q-item-casas' }, celulas,
        h('div', { class: 'q-r q-r-p' }, h('span', { class: 'q-rot' }, L('Pontuação', 'Score')), pont),
        h('div', { class: 'q-r q-r-pos' }, h('label', { for: idp }, h('span', { class: 'visualmente-oculto' }, `${txt(it.nome)}: `), L('Posição na fila', 'Place in queue')), pos)));
    return { cartao, campos, pos, celulas };
  });
  const dec = decisaoEl(ex.decisao);
  const formula = f === 'rice' ? L('Pontuação = alcance × impacto × confiança ÷ esforço', 'Score = reach × impact × confidence ÷ effort') : L('Pontuação = impacto × confiança × facilidade', 'Score = impact × confidence × ease');
  const el = h('div', { class: `quadro q-${f}` }, h('p', { class: 'q-formula' }, formula), h('ol', { class: 'q-backlog' }, linhas.map(x => x.cartao)), dec.el);
  return {
    el, focar: () => el.querySelector('input, select'),
    ler: () => ({ valores: linhas.map(x => Object.fromEntries(Object.entries(x.campos).filter(([, c]) => c.tagName !== 'SPAN').map(([l, c]) => [l, c.value]))), posicoes: linhas.map(x => x.pos.value), decisao: dec.valor() }),
    marcar(r) {
      const errs = new Set(r.erradas || []);
      linhas.forEach((x, k) => letras.forEach((l, j) => { if (!fixos.has(l)) marcar(x.celulas[j], errs.has(`${k}.${l}`)); }));
    },
    travar() { linhas.forEach(x => { Object.values(x.campos).forEach(c => { if (c.tagName === 'INPUT') c.readOnly = true; else if (c.tagName === 'SELECT') c.disabled = true; }); x.pos.disabled = true; x.celulas.forEach(c => marcar(c, false)); }); dec.travar(); },
  };
}

// ---------- encaixe: árvore de métricas, roadmap Agora/Depois/Mais tarde, Kano ----------
function quadroEncaixe(ex) {
  const zonas = {};
  const colunas = ex.vagas.map(v => {
    const lista = h('ul', { class: 'q-zona-lista' });
    zonas[v.id] = lista;
    return h('section', { class: `q-zona q-zona-${v.id}` }, h('h2', { class: 'q-zona-tit' }, tx(v.nome)), v.desc ? h('p', { class: 'q-zona-desc' }, tx(v.desc)) : null, lista);
  });
  const monte = h('ul', { class: 'q-monte' });
  const cartoes = ex.cartoes.map((c, k) => {
    const id = novoId('qe');
    const sel = h('select', { id, class: 'q-sel', 'data-cartao': String(k) }, h('option', { value: '' }, L('Onde fica?', 'Where does it go?')), ex.vagas.map(v => h('option', { value: v.id }, txt(v.nome))));
    const li = h('li', { class: 'q-cartao' }, rico(c.texto, 'p', { class: 'q-cartao-tx', id: `${id}-t` }),
      h('label', { class: 'visualmente-oculto', for: id }, `${L('Lugar de', 'Place for')}: ${txt(c.texto)}`), sel);
    sel.addEventListener('change', () => {
      const alvo = sel.value ? zonas[sel.value] : monte;
      alvo.append(li);
      sel.focus();
      monteVazio.hidden = monte.children.length > 0;
    });
    monte.append(li);
    return { li, sel };
  });
  const monteVazio = h('p', { class: 'q-monte-vazio', hidden: true }, L('Todos os cartões estão no quadro. Dá para trocar qualquer um de lugar.', 'Every card is on the board. You can still move any of them.'));
  const topo = ex.topo ? h('div', { class: 'q-topo' }, h('p', { class: 'q-topo-rot' }, ex.ferramenta === 'arvore' ? 'North Star' : L('Objetivo', 'Goal')), rico(ex.topo, 'p', { class: 'q-topo-tx' })) : null;
  const el = h('div', { class: `quadro q-encaixe q-${ex.ferramenta}` },
    h('div', { class: 'q-mesa-encaixe' }, topo, h('div', { class: `q-zonas q-n${ex.vagas.length}` }, colunas)),
    h('div', { class: 'q-monte-caixa' }, h('p', { class: 'q-contas-tit' }, L('Cartões na mesa', 'Cards on the table')), monte, monteVazio));
  return {
    el, focar: () => cartoes[0].sel,
    ler: () => ({ cartoes: cartoes.map(x => x.sel.value) }),
    marcar(r) { const e = new Set(r.erradas || []); cartoes.forEach((x, k) => { x.li.classList.toggle('q-errado', e.has(k)); if (e.has(k)) x.sel.setAttribute('aria-invalid', 'true'); else x.sel.removeAttribute('aria-invalid'); }); },
    travar() { cartoes.forEach(x => { x.sel.disabled = true; x.li.classList.remove('q-errado'); }); },
  };
}

// ---------- hipótese montada com peças ----------
function quadroHipotese(ex) {
  const sels = [];
  const frase = h('p', { class: 'q-frase' }, ex.partes.map(p => {
    if (p.texto) return rico(p.texto, 'span');
    const k = sels.length, id = novoId('qh');
    const sel = h('select', { id, class: 'q-sel q-lacuna', 'data-lacuna': String(k), 'aria-label': txt(p.lacuna.rot) }, h('option', { value: '' }, `[ ${txt(p.lacuna.rot)} ]`), p.lacuna.opcoes.map((o, i) => h('option', { value: String(i) }, txt(o.texto))));
    sels.push(sel);
    return h('span', { class: 'q-lac' }, sel);
  }));
  const el = h('div', { class: 'quadro q-hipotese' }, h('div', { class: 'q-cartao-hip' }, h('p', { class: 'q-contas-tit' }, L('Cartão de hipótese', 'Hypothesis card')), frase));
  return {
    el, focar: () => sels[0],
    ler: () => ({ lacunas: sels.map(s => (s.value === '' ? null : +s.value)) }),
    marcar(r) { const e = new Set(r.erradas || []); sels.forEach((s, k) => { s.parentNode.classList.toggle('q-errado', e.has(k)); if (e.has(k)) s.setAttribute('aria-invalid', 'true'); else s.removeAttribute('aria-invalid'); }); },
    travar() { sels.forEach(s => { s.disabled = true; s.parentNode.classList.remove('q-errado'); }); },
  };
}

// ---------- roteiro de entrevista ----------
function quadroEntrevista(ex) {
  const itens = ex.perguntas.map((p, k) => {
    const idc = novoId('qi'), ids = novoId('qt');
    const chk = h('input', { type: 'checkbox', id: idc, class: 'q-chk', 'data-induz': String(k) });
    const sel = p.induz ? h('select', { id: ids, class: 'q-sel', 'data-troca': String(k) }, h('option', { value: '' }, L('Trocar por…', 'Replace with…')),
      p.trocas.map((o, i) => h('option', { value: String(i) }, txt(o.texto)))) : null;
    // pergunta boa marcada por engano: não há troca a escolher, só a marca que o retorno vai apontar
    const troca = h('div', { class: 'q-troca', hidden: true }, sel ? [h('label', { for: ids }, L('Trocar por', 'Replace with')), sel]
      : h('p', { class: 'small' }, L('Sem troca sugerida para esta.', 'No replacement suggested for this one.')));
    const li = h('li', { class: 'q-pergunta' }, rico(p.texto, 'p', { class: 'q-perg-tx' }),
      h('label', { class: 'q-induz', for: idc }, chk, h('span', {}, L('Induz a resposta', 'Leads the answer'))), troca);
    chk.addEventListener('change', () => { troca.hidden = !chk.checked; li.classList.toggle('q-marcada', chk.checked); });
    return { li, chk, sel };
  });
  const el = h('div', { class: 'quadro q-entrevista' }, h('p', { class: 'q-contas-tit' }, L('Roteiro da entrevista', 'Interview script')), h('ol', { class: 'q-roteiro' }, itens.map(x => x.li)));
  return {
    el, focar: () => itens[0].chk,
    ler: () => ({ marcadas: itens.map(x => x.chk.checked), trocas: itens.map(x => (x.sel && x.sel.value !== '' ? +x.sel.value : null)) }),
    marcar(r) { const e = new Set(r.erradas || []); itens.forEach((x, k) => x.li.classList.toggle('q-errado', e.has(k))); },
    travar() { itens.forEach(x => { x.chk.disabled = true; if (x.sel) x.sel.disabled = true; x.li.classList.remove('q-errado'); }); },
  };
}

export function montarQuadro(ex) {
  const f = ex.ferramenta;
  const q = CONTAS.includes(f) ? quadroContas(ex) : (f === 'rice' || f === 'ice') ? quadroRice(ex)
    : ['arvore', 'roadmap', 'encaixe', 'kano'].includes(f) ? quadroEncaixe(ex) : f === 'hipotese' ? quadroHipotese(ex) : quadroEntrevista(ex);
  return {
    el: q.el, focar: q.focar,
    conferir() {
      const r = conferirQuadro(ex, q.ler());
      if (r.vazio) return { vazio: tx(r.vazio) };
      q.marcar(r);
      if (r.ok) return { ok: true, detalhe: r.detalhe };
      return { ok: false, quase: r.quase, msg: (r.msgs || []).map(tx).join(' '), porque: r.porque, detalhe: r.detalhe };
    },
    travar: q.travar,
  };
}
