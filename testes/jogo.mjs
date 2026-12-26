// Joga o Chameleon.product inteiro pela interface, no Chromium: as 36 missões em ordem (com cada tipo de exercício e cada
// quadro de mesa preenchido pela tela), erra de propósito para ver o retorno, usa as dicas, confere o quadro do estúdio, caderno, selos, revisão, "Já sei um pouco",
// projeto final e certificado; também PT/EN e celular. Uso: node testes/jogo.mjs http://localhost:8765/
import { createRequire } from 'module';
import { C, jogarMissao, fazerProjeto, responder, botao } from './ajudante.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8765/').replace(/\/?$/, '/');
let falhas = 0, oks = 0;
const ok = (c, m) => { if (c) oks++; else { falhas++; console.log('  FALHOU:', m); } };

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR' });
const p = await ctx.newPage();
const erros = [];
p.on('pageerror', e => erros.push(e.message));
p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) erros.push(m.text()); });

// início
await p.goto(BASE);
await p.locator('.entrada h1').waitFor();
ok(await p.locator('.cartao-mundo[data-mundo]').count() === 12, 'quadro do estúdio com 12 cartões');
ok(await p.locator('.cartao-mundo.fechado[data-mundo]').count() === 11, 'só o primeiro mundo aberto no começo');
ok(await p.locator('.envelope-projeto.travado').count() === 1, 'projeto final no quadro, fechado');
ok(await p.locator('.cam-vivo.na-entrada').count() === 1, 'o camaleão vivo está na entrada');
await p.goto(`${BASE}#/projeto`);
await p.locator('.envelope-grande h1').waitFor();
ok((await p.locator('.envelope-grande').textContent()).includes('36'), 'o envelope fechado diz quanto falta');
await p.goto(`${BASE}#/`);
await p.locator('.entrada h1').waitFor();
ok(await p.locator('.voltar-cf[href="/code-fauna/"]').count() === 1, 'botão de voltar à Code Fauna no topo');
ok(await p.locator('a[href="/code-fauna/privacidade/"]').count() === 1, 'link de privacidade no rodapé');

// primeira missão: errar, pedir dica, depois acertar
const m1 = C.missoes.m01a;
await p.goto(`${BASE}#/missao/m01a`);
await botao(p, 'Começar a missão').click();
await botao(p, 'Verificar').click();
ok(await p.locator('.retorno.aviso').count() === 1, 'verificar sem escolher avisa');
await responder(p, m1.etapas[0], false);
await botao(p, 'Verificar').click();
ok(await p.locator('.retorno.nao').count() === 1, 'resposta errada mostra o retorno de erro');
ok(await p.locator('.cam-vivo.no-palco.testar[data-pose="erro"]').count() === 1, 'no erro, o camaleão faz a pose de erro e continua na pele da etapa (testar, turquesa)');
ok(await p.locator('.certeza').isHidden(), 'depois de verificar, o seletor de certeza sai');
ok((await p.locator('.balao').textContent()).length > 10, 'o Chameleon dá a primeira dica sozinho depois do erro');
await p.locator('.piso-botoes .btn').first().click();
await p.locator('.piso-botoes .btn').first().click();
ok(await p.locator('.balao .balao-tit').count() === 1, 'a última dica mostra o raciocínio');
// sair no meio da missão pede confirmação; "continuar" fica na missão
await p.locator('.foco-fechar').click();
ok(await p.locator('dialog.sair-dialogo[open]').count() === 1, 'o ✕ no meio da missão pede confirmação');
await p.locator('dialog.sair-dialogo button', { hasText: 'Continuar na missão' }).click();
ok(await p.locator('dialog.sair-dialogo[open]').count() === 0 && /#\/missao\/m01a/.test(p.url()), 'continuar fecha o diálogo e fica na missão');

// todas as missões, em ordem
const tipos = new Set(), ferramentas = new Set();
for (const id of C.ordem) {
  await jogarMissao(p, BASE, id, { aoExercicio: ex => { tipos.add(ex.tipo); if (ex.ferramenta) ferramentas.add(ex.ferramenta); } });
  const mu = C.mundos.find(m => m.missoes.includes(id));
  const esperado = mu.missoes.at(-1) === id ? `Mundo ${String(mu.numero).padStart(2, '0')} concluído` : 'Missão concluída';
  ok(await p.locator('.fim h1').textContent() === esperado, `${id} concluída (${esperado})`);
}
ok(['escolha', 'multipla', 'classificar', 'ordenar', 'quadro', 'numero'].every(t => tipos.has(t)), `todos os tipos jogados (${[...tipos].join(', ')})`);
ok(['funil', 'coorte', 'tam', 'experimento', 'srm', 'economia', 'conta', 'rice', 'arvore', 'roadmap', 'encaixe', 'kano', 'hipotese', 'entrevista'].every(f => ferramentas.has(f)), `todos os quadros jogados (${[...ferramentas].join(', ')})`);
// numa pergunta de escolher: "Verificar" apagado até a escolha; no erro, o principal vira "Tentar de novo"
{
  const mi = C.missoes.m05c;
  await p.goto(`${BASE}#/missao/m05c`);
  await botao(p, 'Começar a missão').click();
  await responder(p, mi.etapas[0]); await botao(p, 'Verificar').click(); await p.locator('.retorno.ok').waitFor();
  await botao(p, 'Seguir').click(); await p.locator('.foco-corpo h1').waitFor();
  ok(await botao(p, 'Verificar').isDisabled(), 'sem escolher, "Verificar" fica apagado');
  await responder(p, mi.etapas[1], false); await botao(p, 'Verificar').click();
  ok(await p.locator('.retorno.nao').count() === 1 && await botao(p, 'Tentar de novo').count() === 1, 'no erro, o botão principal vira "Tentar de novo"');
  ok(await p.locator('.ficha[data-res="nao"] .selo-res').isVisible() && !(await p.locator('.ficha[data-res="nao"] .esc-tag').isVisible()), '"Ainda não" substitui "Escolhida" no bilhete');
  await botao(p, 'Tentar de novo').click();
  ok(await p.locator('.retorno').count() === 0 && await botao(p, 'Verificar').isDisabled() && await p.locator('.certeza').isVisible(), '"Tentar de novo" limpa a escolha e o retorno');
}
// num quadro, errar de propósito primeiro (uma casa errada) e ver o retorno, antes de acertar
await p.goto(`${BASE}#/missao/m05a`);
await botao(p, 'Começar a missão').click();
{
  const ex = C.missoes.m05a.etapas[0];
  await responder(p, ex, false);
  await botao(p, 'Verificar').click();
  ok(await p.locator('.retorno.nao').count() === 1, 'quadro com casa errada mostra o retorno de erro');
  ok(await p.locator('.q-errado').count() >= 1, 'a casa errada fica marcada no quadro');
}
const st = await p.evaluate(() => JSON.parse(localStorage.getItem('chameleon-product:v1')));
ok(C.ordem.every(id => st.missoes[id]?.concluida), 'progresso salvo com as 36 missões');
ok(st.xp > 1000, `XP acumulado (${st.xp})`);

// estante completa, volume, diário, selos
await p.goto(BASE);
await p.locator('.entrada h1').waitFor();
ok(await p.locator('.cartao-mundo.carimbado[data-mundo]').count() === 12, 'os 12 cartões carimbados');
ok(await p.locator('.envelope-projeto:not(.travado) a[href="#/projeto"]').count() === 1, 'projeto final aberto');
await p.goto(`${BASE}#/mundo/5`);
await p.locator('.mundo-cab h1').waitFor();
ok(await p.locator('.cap.concluida').count() === 3, 'mundo 5 com as 3 missões concluídas');
await p.goto(`${BASE}#/diario`);
await p.locator('.placa').first().waitFor();
ok(await p.locator('.placa li').count() === 36, 'caderno com 36 regras');

// projeto final com uma escolha crítica: reprova mesmo com nota alta
await fazerProjeto(p, BASE, { critico: true });
ok((await p.locator('.foco-corpo h1').textContent()).includes('ajustes'), 'erro crítico reprova o projeto');
ok(await p.locator('.parecer li.critico').count() >= 1, 'o parecer aponta o erro crítico');
// só a escolha crítica de ética (cancelamento escondido e aceite pré-marcado), com todo o resto no melhor: reprova sozinha
await fazerProjeto(p, BASE, { critico: 'Ética e privacidade' });
ok((await p.locator('.foco-corpo h1').textContent()).includes('ajustes'), 'só o padrão obscuro na etapa de ética já reprova o projeto');
ok(await p.locator('.parecer li.critico').count() === 1 && (await p.locator('.parecer li.critico').textContent()).includes('Ética e privacidade'), 'o parecer aponta a etapa de ética como erro crítico');
ok((await p.locator('.fim-xp').textContent()).includes('92 de 100'), 'com a nota em 92, a escolha crítica reprova mesmo assim');
ok(C.projeto.decisoes.length === 11 && C.projeto.decisoes.filter(d => d.essencial).length === 3, 'projeto com 11 passos e 3 quadros essenciais (RICE, amostra, economia da unidade)');
ok(C.projeto.decisoes.some(d => d.quadro?.ferramenta === 'economia'), 'o projeto tem o quadro de economia da unidade');

// projeto final e certificado
await fazerProjeto(p, BASE);
ok((await p.locator('.foco-corpo h1').textContent()).includes('aprovada'), 'projeto final aprovado com as melhores decisões');
ok((await p.locator('.fim-xp').textContent()).includes('100 de 100'), 'nota 100 com as melhores decisões e os quadros certos');
ok(await p.locator('.parecer li.cheio').count() === 11, 'os 11 passos com nota cheia no parecer');
await p.goto(`${BASE}#/conquistas`);
ok(await p.locator('.selos li.ganho').count() >= 6, 'selos ganhos');
await p.goto(`${BASE}#/certificado`);
// o nome vem antes do certificado (nunca aparece "(seu nome)")
await p.locator('.cert-pede-nome').waitFor();
ok(!(await p.locator('body').textContent()).includes('(seu nome)'), 'o certificado pede o nome antes, sem "(seu nome)"');
await p.fill('#cert-nome-1', 'Ana Teste'); await p.locator('.cert-pede-nome .btn').click();
await p.locator('.certificado').waitFor();
ok((await p.locator('.cert-nome').textContent()) === 'Ana Teste', 'o nome escrito vai para o certificado');
ok((await p.locator('.cert-texto').first().textContent()).includes('36 missões'), 'certificado com as 36 missões');
ok((await p.locator('.cert-carga').textContent()).includes('16 horas'), 'certificado com a carga horária');

// revisão (fichas vencidas: volta a data de conclusão em 2 dias)
await p.evaluate(() => { const e = JSON.parse(localStorage.getItem('chameleon-product:v1')); for (const m of Object.values(e.missoes)) m.concluidaEm -= 2 * 86400000; localStorage.setItem('chameleon-product:v1', JSON.stringify(e)); });
await p.goto(`${BASE}#/revisao`); await p.reload();
await p.locator('.foco-corpo h1').waitFor();
ok(await p.locator('.foco-corpo .fichas label').count() >= 3, 'revisão mostra uma ficha');

// "Já sei um pouco" num navegador limpo: acertar as 3 perguntas do mundo 1 marca o mundo e abre o 2
const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', isMobile: true, hasTouch: true });
const q = await ctx2.newPage();
q.on('pageerror', e => erros.push(e.message));
await q.goto(`${BASE}#/diagnostico/1`);
for (const id of C.mundos[0].missoes) {
  const ex = C.missoes[id].revisao[0];
  await q.locator('.foco-corpo h1').waitFor();
  await q.locator(`.foco-corpo .fichas label[data-op="${ex.opcoes.findIndex(o => o.certa)}"]`).click();
  await q.locator('.piso-botoes .btn', { hasText: 'Verificar' }).click();
  await q.locator('.piso-retorno .retorno.ok').waitFor();
  await q.locator('.piso-botoes .btn', { hasText: 'Seguir' }).click();
}
await q.goto(BASE);
await q.locator('.entrada h1').waitFor();
ok(await q.locator('.cartao-mundo[data-mundo="2"] a[href="#/mundo/2"]').count() === 1, 'diagnóstico liberou o mundo 2');
ok(await q.evaluate(() => document.documentElement.scrollWidth <= Math.min(innerWidth, screen.width)), 'celular sem rolagem lateral');

// inglês
await q.goto(`${BASE}?lang=en`);
await q.locator('.entrada h1').waitFor();
ok(/Start|Continue/.test(await q.locator('.entrada .btn').textContent()), 'inglês pelo ?lang=en');
ok(await q.evaluate(() => document.documentElement.lang) === 'en', 'lang="en" no html');

ok(!erros.length, 'sem erros de JavaScript: ' + erros.join(' | '));
await b.close();
console.log(`jogo: ${oks} verificações certas, ${falhas} falhas`);
process.exit(falhas ? 1 : 0);
