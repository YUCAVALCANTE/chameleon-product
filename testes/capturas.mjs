// Capturas das telas principais (computador 1280x900 e celular 390x844 em 2x), para revisão visual.
// Uso: node testes/capturas.mjs http://localhost:8765/ pasta-de-saida [desktop|mobile]
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { C, responder, botao, preencherQuadro } from './ajudante.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
const OUT = process.argv[3] || 'capturas';
const SO = process.argv[4];
fs.mkdirSync(OUT, { recursive: true });
const CHAVE = 'chameleon-product:v1';

// estado com as missões até `ate` (exclusive) concluídas
function estadoAte(ate, projeto = false) {
  const missoes = {};
  for (const id of C.ordem) {
    if (id === ate) break;
    const mi = C.missoes[id];
    missoes[id] = { concluida: true, concluidaEm: Date.now() - 86400000, passo: 0, etapas: Object.fromEntries(mi.etapas.map((_, i) => [i, { pista: 0, demo: false }])), transf: { pista: 0, demo: false } };
  }
  if (projeto && C.projeto) missoes[C.projeto.id] = { concluida: true, nota: 94, concluidaEm: Date.now() };
  return { v: 1, ajustes: { textoMaior: false, contraste: false, animacoes: false, sons: false, metricas: false }, missoes, licoes: {}, dias: [], meta: { porSemana: 3 }, revisao: {}, revisoes: [], antesVisto: true, diagnostico: false, xp: 820 };
}

const b = await chromium.launch();
const telas = [['desktop', { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 }], ['mobile', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]];
for (const [nome, opc] of telas) {
  if (SO && SO !== nome) continue;
  const ctx = await b.newContext({ ...opc, locale: 'pt-BR', reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const erros = [];
  p.on('pageerror', e => erros.push(e.message));
  const foto = async (arq) => { await p.waitForTimeout(450); await p.screenshot({ path: path.join(OUT, `${arq}-${nome}.png`) }); };
  const comEstado = async (st) => { await p.goto(`${BASE}#/ajustes-vazio`); await p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [CHAVE, st]); await p.goto('about:blank'); };

  await comEstado(estadoAte('m05c'));
  await p.goto(`${BASE}#/`); await p.locator('.entrada h1').waitFor(); await p.evaluate(() => scrollTo(0, 0));
  await foto('01-capa');
  await p.locator('.mapa-sec').evaluate(e => e.scrollIntoView({ block: 'start' }));
  await foto('02-mapa');
  await p.goto(`${BASE}#/mundo/5`); await p.locator('h1').first().waitFor(); await p.evaluate(() => scrollTo(0, 0));
  await foto('03-mundo');
  await p.goto(`${BASE}#/missao/m05c`); await p.locator('.foco-corpo h1').waitFor();
  await foto('04-licao');
  const mi = C.missoes.m05c;
  await botao(p, 'Começar a missão').click(); await p.locator('.foco-corpo h1').waitFor();
  await foto('05-quadro');
  await responder(p, mi.etapas[0]); await botao(p, 'Verificar').click(); await p.locator('.retorno.ok').waitFor();
  await botao(p, 'Seguir').click(); await p.locator('.foco-corpo h1').waitFor();
  const ex = mi.etapas[1];
  const errada = ex.opcoes.findIndex(o => !o.certa), certa = ex.opcoes.findIndex(o => o.certa);
  await p.locator(`.fichas label[data-op="${errada}"]`).click();
  await p.evaluate(() => scrollTo(0, 0));
  await foto('06-pergunta');
  await p.locator('.piso-botoes .dica-btn').click();
  await foto('07-pergunta-dica');
  await botao(p, 'Verificar').click(); await p.locator('.retorno.nao').waitFor();
  await foto('08-erro');
  await p.locator(`.fichas label[data-op="${certa}"]`).click();
  await botao(p, 'Verificar').click(); await p.locator('.retorno.ok').waitFor();
  await foto('09-acerto');
  await botao(p, 'Seguir').click(); await p.locator('.foco-corpo h1').waitFor();
  await responder(p, mi.transf); await botao(p, 'Verificar').click(); await p.locator('.retorno.ok').waitFor();
  await botao(p, 'Seguir').click();
  await botao(p, 'Anotar e concluir').click(); await p.locator('.fim').waitFor(); await p.evaluate(() => scrollTo(0, 0));
  await foto('10-fim-de-mundo');

  await comEstado(estadoAte(null));
  await p.goto(`${BASE}#/projeto`); await p.locator('.foco-corpo h1').waitFor();
  await foto('11-projeto');
  await botao(p, 'Começar a decisão').click(); await p.locator('.foco-corpo h1').waitFor();
  const d0 = C.projeto.decisoes[0];
  if (!d0.quadro) await p.locator('.foco-corpo .fichas label[data-op="0"]').click();
  await p.evaluate(() => scrollTo(0, 0));
  await foto('11b-projeto-passo');
  await comEstado(estadoAte(null, true));
  await p.goto(`${BASE}#/certificado`); await p.locator('.cert-pede-nome').waitFor(); await p.evaluate(() => scrollTo(0, 0));
  await foto('12a-certificado-nome');
  await p.fill('#cert-nome-1', 'Ana Beatriz Souza'); await p.locator('.cert-pede-nome .btn').click(); await p.locator('.certificado').waitFor(); await p.evaluate(() => scrollTo(0, 0));
  await foto('12-certificado');
  // os lugares de fora da lista principal: caderno, selos, revisão, "Já sei um pouco" e ajustes
  await p.goto(`${BASE}#/diario`); await p.locator('.diario h1').waitFor(); await p.evaluate(() => scrollTo(0, 0));
  await foto('13-caderno');
  await p.goto(`${BASE}#/conquistas`); await p.locator('.selos-pag h1').waitFor(); await p.evaluate(() => scrollTo(0, 0));
  await foto('14-selos');
  await comEstado(estadoAte('m05c'));
  await p.goto(`${BASE}#/revisao`); await p.locator('.foco-corpo h1').waitFor();
  await foto('15-revisao');
  await p.goto(`${BASE}#/diagnostico`); await p.locator('.foco-corpo h1').waitFor();
  await foto('16-diagnostico');
  await p.goto(`${BASE}#/diagnostico/6`); await p.locator('.foco-corpo h1').waitFor();
  await foto('16b-diagnostico-pergunta');
  await p.goto(`${BASE}#/`); await p.locator('.entrada h1').waitFor();
  await p.locator('.topo-acoes .botao-icone[aria-label="Ajustes"]').click(); await p.locator('dialog.ajustes').waitFor();
  await p.locator('#aj-sons').check(); // uma chave ligada, para ver o contraste entre "sim" e "não"
  await foto('17-ajustes');
  if (erros.length) console.log(nome, 'erros:', erros);
  await ctx.close();
}
await b.close();
console.log('ok', OUT);
