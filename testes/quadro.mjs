// Testes das regras dos quadros de mesa (sem navegador): para cada quadro do conteúdo e do projeto final,
// o gabarito passa, o estado inicial não passa, cada engano conhecido (erros) é recusado e mostra a sua mensagem,
// e a leitura de números aceita o jeito brasileiro (vírgula, R$, %, p.p., "mil"). Uso: node testes/quadro.mjs
import { C } from './ajudante.mjs';
import { conferirQuadro, gabarito, inicial, lerNumero, pontuacao } from '../js/jogo/quadro-regras.js';

let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) oks++; else { falhas++; console.log('  FALHOU:', m); } };

// leitura de números
const casos = [['15', 15], ['15,5', 15.5], ['1.234,5', 1234.5], ['1.234', 1234, 1234], ['R$ 1.200', 1200, 1200], ['12%', 12], ['-3,4 p.p.', -3.4],
  ['1,2 mil', 1200], ['0,25', 0.25], ['  7 ', 7], ['30.400', 30400, 30400], ['1.234', 1.234]];
for (const [t, v, esp] of casos) ok(Math.abs(lerNumero(t, esp) - v) < 1e-9, `lerNumero("${t}") = ${v} (deu ${lerNumero(t)})`);
ok(Math.abs(lerNumero('1,234', 1234) - 1234) < 1e-9, 'lerNumero("1,234") com resposta esperada 1234 lê milhar');
ok(Number.isNaN(lerNumero('abc')), 'lerNumero("abc") é inválido');

// todos os quadros
const quadros = [];
for (const [id, m] of Object.entries(C.missoes)) for (const [k, ex] of [...m.etapas, m.transf].entries()) if (ex.tipo === 'quadro') quadros.push([`${id}#${k + 1}`, ex]);
for (const d of C.projeto.decisoes) if (d.quadro) quadros.push([`projeto:${d.tema.pt}`, d.quadro]);
ok(C.projeto.decisoes.filter(d => d.quadro).map(d => d.quadro.ferramenta).join() === 'rice,conta,economia', 'projeto final com os quadros de RICE, amostra e economia da unidade');
ok(quadros.length >= 24, `pelo menos dois quadros por mundo em média (${quadros.length})`);
const mundosComQuadro = new Set(quadros.filter(([n]) => n.startsWith('m')).map(([n]) => n.slice(1, 3)));
ok(mundosComQuadro.size === 12, `todo mundo tem pelo menos um quadro (${mundosComQuadro.size})`);
for (const [nome, ex] of quadros) {
  const g = conferirQuadro(ex, gabarito(ex));
  ok(g.ok === true, `${nome} (${ex.ferramenta}): o gabarito passa ${JSON.stringify(g.msgs || g.vazio || '')}`);
  const i = conferirQuadro(ex, inicial(ex));
  ok(!i.ok, `${nome}: o estado inicial não passa`);
  for (const c of ex.campos || []) {
    for (const e of c.erros || []) {
      const R = gabarito(ex); R.campos[c.id] = String(e.v).replace('.', ',');
      const r = conferirQuadro(ex, R);
      ok(!r.ok && (r.msgs || []).some(m => m.pt === e.msg.pt), `${nome}: o engano ${e.v} em "${c.id}" é recusado com a mensagem certa`);
    }
    // o número escrito com duas casas e vírgula (como a explicação mostra) é aceito
    const R = gabarito(ex); R.campos[c.id] = c.resp.toFixed(2).replace('.', ',');
    ok(conferirQuadro(ex, R).ok, `${nome}: "${c.id}" aceita ${R.campos[c.id]}`);
  }
  if (ex.decisao) {
    const R = gabarito(ex); R.decisao = ex.decisao.opcoes.findIndex(o => !o.certa);
    const r = conferirQuadro(ex, R);
    ok(!r.ok && r.porque, `${nome}: decisão errada é recusada com o porquê`);
  }
  if (ex.ferramenta === 'rice' || ex.ferramenta === 'ice') {
    // a ordem do gabarito é a decrescente das pontuações
    const ps = ex.itens.map(it => pontuacao(ex.ferramenta, it.v));
    ok(ex.ordem.every((k, j) => j === 0 || ps[ex.ordem[j - 1]] > ps[k]), `${nome}: ordem do gabarito segue as pontuações`);
    const R = gabarito(ex); [R.posicoes[ex.ordem[0]], R.posicoes[ex.ordem[1]]] = [R.posicoes[ex.ordem[1]], R.posicoes[ex.ordem[0]]];
    ok(!conferirQuadro(ex, R).ok, `${nome}: trocar os dois primeiros da fila não passa`);
  }
  if (['arvore', 'roadmap', 'encaixe', 'kano'].includes(ex.ferramenta)) {
    const R = gabarito(ex); R.cartoes[0] = ex.vagas.find(v => !ex.cartoes[0].aceita.includes(v.id)).id;
    ok(conferirQuadro(ex, R).quase === true, `${nome}: um cartão fora do lugar é "quase"`);
  }
  if (ex.ferramenta === 'entrevista') {
    const R = gabarito(ex); const boa = ex.perguntas.findIndex(p => !p.induz); R.marcadas[boa] = true;
    ok(!conferirQuadro(ex, R).ok, `${nome}: marcar uma pergunta boa como indutora não passa`);
  }
}
console.log(`quadros: ${oks} verificações certas, ${falhas} falhas`);
process.exit(falhas ? 1 : 0);
