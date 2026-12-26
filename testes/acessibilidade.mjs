// Auditoria de acessibilidade do jogo: axe-core (WCAG 2.0, 2.1 e 2.2, A e AA, mais boas práticas) em todas as telas,
// (no celular a largura da janela cresce junto com o que vaza; por isso a conta usa a largura da tela, screen.width)
// no computador (1280 × 900), no iPhone 13 e em 320 px, em português e inglês; também confere rolagem lateral,
// alvos de toque de pelo menos 24 px, foco visível e o modo sem movimento. O jogo só entra com zero problemas.
// Uso: node testes/acessibilidade.mjs http://localhost:8765/
import fs from 'fs';
import { createRequire } from 'module';
import { C, responder, botao, jogarMissao, fazerProjeto } from './ajudante.mjs';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');

// progresso semeado: tudo concluído há dois dias (a revisão tem fichas e todas as telas abrem)
const dia = 86400000;
const SEMENTE = { v: 1, ajustes: { textoMaior: false, contraste: false, animacoes: null, sons: false, metricas: true }, licoes: {}, dias: [], meta: { porSemana: 3 },
  revisao: {}, revisoes: [], antesVisto: true, diagnostico: false, xp: 400,
  missoes: Object.fromEntries(C.ordem.map(id => [id, { etapas: { 0: { pista: 0, demo: false } }, transf: null, concluida: true, concluidaEm: Date.now() - 2 * dia, passo: 0, previsoes: {}, erros: [] }])) };

// uma missão por tipo de exercício, para auditar cada tela de pergunta
const alvos = [];
for (const tipo of ['escolha', 'multipla', 'classificar', 'ordenar', 'numero']) {
  for (const id of C.ordem) {
    const k = C.missoes[id].etapas.findIndex(e => e.tipo === tipo);
    if (k >= 0) { alvos.push({ tipo, id, k }); break; }
  }
}
// e um quadro de cada ferramenta (funil, coorte, TAM, RICE, ICE, experimento, SRM, árvore, roadmap…)
const vistas = new Set();
for (const id of C.ordem) {
  for (const [k, e] of C.missoes[id].etapas.entries()) {
    if (e.tipo === 'quadro' && !vistas.has(e.ferramenta)) { vistas.add(e.ferramenta); alvos.push({ tipo: `quadro ${e.ferramenta}`, id, k }); }
  }
}

let problemas = 0;
async function auditar(p, nome) {
  await p.waitForTimeout(250);
  await p.addScriptTag({ content: AXE });
  const r = await p.evaluate(() => axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
  const extra = await p.evaluate(() => {
    const out = [];
    if (document.documentElement.scrollWidth > Math.min(innerWidth, screen.width) + 1) out.push(`rolagem lateral (${document.documentElement.scrollWidth}px)`);
    document.querySelectorAll('a, button, select, input:not(.visualmente-oculto), label.ficha, label.gaveta-op, label.regra, label.cz').forEach(el => {
      const q = el.getBoundingClientRect(), cs = getComputedStyle(el);
      if (!q.width || !q.height || cs.visibility === 'hidden' || el.closest('p, li.cap-tit, dd, .cert-verifique')) return;
      if (q.width < 24 || q.height < 24) out.push(`alvo pequeno (${Math.round(q.width)}×${Math.round(q.height)}): ${(el.textContent || el.getAttribute('aria-label') || el.className).trim().slice(0, 40)}`);
    });
    return out;
  });
  for (const v of r.violations) { problemas++; console.log(`✗ ${nome}: ${v.id} (${v.impact}) → ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`); }
  for (const x of extra) { problemas++; console.log(`✗ ${nome}: ${x}`); }
  if (!r.violations.length && !extra.length) console.log(`✓ ${nome}`);
}

const b = await chromium.launch();
const telas = [['computador', { viewport: { width: 1280, height: 900 } }], ['iPhone 13', devices['iPhone 13']], ['320 px', { viewport: { width: 320, height: 640 } }]];
for (const [rot, disp] of telas) {
  for (const lang of ['pt', 'en']) {
    const ctx = await b.newContext({ ...disp, bypassCSP: true, locale: lang === 'pt' ? 'pt-BR' : 'en-GB', reducedMotion: lang === 'pt' ? 'reduce' : 'no-preference' });
    // a 404 usa caminhos absolutos (/chameleon-product/...), como no GitHub Pages; aqui o servidor serve o repositório na raiz
    await ctx.route(/\/chameleon-product\//, r => r.continue({ url: r.request().url().replace('/chameleon-product/', '/') }));
    const p = await ctx.newPage();
    await p.addInitScript(([s, l]) => { if (!localStorage.getItem('chameleon-product:v1')) { localStorage.setItem('chameleon-product:v1', s); localStorage.setItem('code-fauna-idioma', l); } }, [JSON.stringify(SEMENTE), lang]);
    const n = t => `${rot} ${lang} · ${t}`;
    let vez = 0;
    const ir = async hash => { const m = hash.match(/missao\/(\w+)/); if (m) await p.evaluate(id => { const e = JSON.parse(localStorage.getItem('chameleon-product:v1')); if (e?.missoes?.[id]) { e.missoes[id].passo = 0; localStorage.setItem('chameleon-product:v1', JSON.stringify(e)); } }, m[1]).catch(() => {}); await p.goto(`${BASE}?a=${++vez}${hash}`); await p.locator('main h1, .foco-corpo h1').first().waitFor(); };
    await ir('#/'); await auditar(p, n('início'));
    await p.locator('.topo-acoes .botao-icone[aria-label="Ajustes"], .topo-acoes .botao-icone[aria-label="Settings"]').click(); await p.locator('dialog.ajustes').waitFor(); await auditar(p, n('ajustes')); await p.keyboard.press('Escape');
    await ir('#/mundo/7'); await auditar(p, n('volume aberto'));
    await ir('#/diario'); await auditar(p, n('diário'));
    await ir('#/conquistas'); await auditar(p, n('selos'));
    await ir('#/certificado'); await auditar(p, n('certificado (projeto por fazer)'));
    // com o projeto aprovado: primeiro o passo do nome, depois o certificado
    await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('chameleon-product:v1')); e.missoes['projeto-final'] = { concluida: true, nota: 90, concluidaEm: Date.now() }; delete e.ajustes.nome; localStorage.setItem('chameleon-product:v1', JSON.stringify(e)); });
    await ir('#/certificado'); await p.locator('#cert-nome-1').waitFor(); await auditar(p, n('certificado: o nome'));
    await p.fill('#cert-nome-1', 'Ana Teste'); await p.locator('.cert-pede-nome .btn').click(); await p.locator('.certificado').waitFor(); await auditar(p, n('certificado'));
    await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('chameleon-product:v1')); delete e.ajustes.nome; delete e.missoes['projeto-final']; localStorage.setItem('chameleon-product:v1', JSON.stringify(e)); });
    await ir('#/revisao'); await auditar(p, n('revisão'));
    await ir('#/diagnostico'); await auditar(p, n('já sei um pouco'));
    await ir('#/projeto'); await auditar(p, n('projeto final'));
    // o dossiê fechado (projeto ainda travado): tira uma missão do estado e volta com ela depois
    await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('chameleon-product:v1')); e.missoes.m12b.concluida = false; localStorage.setItem('chameleon-product:v1', JSON.stringify(e)); });
    await ir('#/projeto'); await auditar(p, n('dossiê fechado'));
    await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('chameleon-product:v1')); e.missoes.m12b.concluida = true; localStorage.setItem('chameleon-product:v1', JSON.stringify(e)); });
    if (lang === 'pt') {
      // páginas estáticas: ementa, aulas e 404 (leitura sem JavaScript, SEO)
      for (const [cam, nome] of [['ementa/', 'ementa'], ['aulas/', 'índice das aulas'], ['aulas/proposito/', 'aula do mundo 1'], ['aulas/experimentos/', 'aula do mundo 8'], ['aulas/responsabilidade/', 'aula do mundo 12'], ['404.html', 'página 404']]) {
        await p.goto(BASE + cam); await p.locator('h1').first().waitFor(); await auditar(p, n(nome));
      }
      await ir('#/missao/m01a'); await auditar(p, n('abertura da missão'));
      for (const a of alvos) {
        const mi = C.missoes[a.id];
        await ir(`#/missao/${a.id}`);
        await p.locator('.piso-botoes .btn').last().click();
        for (let k = 0; k < a.k; k++) { await responder(p, mi.etapas[k]); await botao(p, 'Verificar').click(); await p.locator('.retorno.ok').waitFor({ timeout: 4000 }).catch(() => { throw new Error(`${a.id} etapa ${k + 1}`); }); await botao(p, 'Seguir').click(); }
        await auditar(p, n(`pergunta (${a.tipo})`));
        // nas perguntas de escolher, "Verificar" fica apagado até a escolha; nos quadros, verificar vazio mostra o aviso
        if (await botao(p, 'Verificar').isEnabled()) await botao(p, 'Verificar').click();
        await auditar(p, n(`aviso (${a.tipo})`));
        if (a.tipo.startsWith('quadro')) {
          // um quadro com uma casa errada: o retorno de erro aponta a casa
          await responder(p, mi.etapas[a.k], false); await botao(p, 'Verificar').click(); await p.locator('.retorno').waitFor(); await auditar(p, n(`erro (${a.tipo})`));
        }
        await p.locator('.piso-botoes .dica-btn').click();
        await responder(p, mi.etapas[a.k]); await botao(p, 'Verificar').click(); await p.locator('.retorno.ok').waitFor();
        await auditar(p, n(`acerto (${a.tipo})`));
      }
      // erro, regra para o diário e fim
      await ir('#/missao/m01a'); await p.locator('.piso-botoes .btn').last().click();
      await responder(p, C.missoes.m01a.etapas[0], false); await botao(p, 'Verificar').click(); await auditar(p, n('erro'));
      // fim de missão e fim de mundo (a última missão do mundo 1)
      await jogarMissao(p, BASE, 'm01c'); await auditar(p, n('fim de missão e de mundo'));
      // projeto final: um passo de quadro e o parecer
      await p.goto(`${BASE}?pj=1#/projeto`); await botao(p, 'Começar a decisão').click();
      for (const d of C.projeto.decisoes) {
        await p.locator('.foco-corpo h1').waitFor();
        if (d.quadro) { await auditar(p, n('projeto: quadro')); break; }
        await p.locator(`.foco-corpo .fichas label[data-op="${d.opcoes.reduce((m, o, i) => o.pontos > d.opcoes[m].pontos ? i : m, 0)}"]`).click();
        await botao(p, 'Registrar a decisão').click();
      }
      await fazerProjeto(p, BASE); await auditar(p, n('projeto: parecer'));
    }
    await ctx.close();
  }
}
await b.close();
console.log(problemas ? `\n${problemas} problema(s).` : '\nNenhum problema encontrado.');
process.exit(problemas ? 1 : 0);
