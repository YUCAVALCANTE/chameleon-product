// Ajudante dos testes: responde cada tipo de exercício pela interface, usando a resposta certa do conteúdo.
// As opções são achadas pelos atributos data-* (data-op, data-cat, data-campo…), nunca pela posição na tela.
// Os quadros são preenchidos com o gabarito calculado pelo mesmo módulo de regras que o jogo usa.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { gabarito } from '../js/jogo/quadro-regras.js';
export const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const C = JSON.parse(fs.readFileSync(path.join(RAIZ, 'conteudo/jogo.json'), 'utf8'));
const tx = (o, l = 'pt') => typeof o === 'string' ? o : o[l];
const limpa = s => s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();

// preenche um quadro com as respostas R (formato de gabarito()); certo=false erra a primeira casa de propósito
export async function preencherQuadro(raiz, ex, certo = true) {
  const R = gabarito(ex);
  const f = ex.ferramenta;
  if (R.campos) {
    let primeiro = true;
    for (const [id, v] of Object.entries(R.campos)) {
      await raiz.locator(`input[data-campo="${id}"]`).fill(!certo && primeiro ? '999999' : v);
      primeiro = false;
    }
  }
  if (R.valores) {
    for (const [k, vals] of R.valores.entries()) {
      for (const [l, v] of Object.entries(vals)) {
        const ctl = raiz.locator(`[data-item="${k}"][data-letra="${l}"]`);
        if (await ctl.evaluate(e => e.tagName) === 'SELECT') await ctl.selectOption(v);
        else await ctl.fill(!certo && k === 0 && l === (f === 'ice' ? 'i' : 'r') ? '1' : v); // no ICE não há alcance: erra o impacto
      }
    }
    for (const [k, v] of R.posicoes.entries()) await raiz.locator(`select[data-pos="${k}"]`).selectOption(v);
  }
  if (R.decisao != null) await raiz.locator(`.q-decisao label[data-op="${R.decisao}"]`).click();
  if (R.cartoes) {
    for (const [k, v] of R.cartoes.entries()) {
      const errado = !certo && k === 0 ? ex.vagas.find(x => !ex.cartoes[0].aceita.includes(x.id)).id : v;
      await raiz.locator(`select[data-cartao="${k}"]`).selectOption(errado);
    }
  }
  if (R.lacunas) {
    for (const [k, v] of R.lacunas.entries()) {
      const lac = ex.partes.filter(p => p.lacuna)[k].lacuna;
      const errado = lac.opcoes.findIndex(o => !o.certa);
      await raiz.locator(`select[data-lacuna="${k}"]`).selectOption(String(!certo && k === 0 ? errado : v));
    }
  }
  if (R.marcadas) {
    // cada caixa fica no estado pedido (marca ou desmarca), para o teste poder errar e depois acertar na mesma tela
    // clica na etiqueta "Induz a resposta" (o alvo que a pessoa usa) só quando o estado precisa mudar
    for (const [k, m] of R.marcadas.entries()) {
      const chk = raiz.locator(`input[data-induz="${k}"]`);
      if ((await chk.isChecked()) !== (certo || k > 0 ? m : !m)) await raiz.locator(`label.q-induz:has(input[data-induz="${k}"])`).click();
    }
    for (const [k, v] of R.trocas.entries()) if (v != null && (certo || k > 0) && R.marcadas[k]) await raiz.locator(`select[data-troca="${k}"]`).selectOption(String(v));
  }
  return f;
}

export async function responder(p, ex, certo = true) {
  const corpo = p.locator('.foco-corpo');
  if (ex.tipo === 'escolha') {
    const i = ex.opcoes.findIndex(o => o.certa === certo);
    await corpo.locator(`.fichas label[data-op="${i}"]`).click();
  } else if (ex.tipo === 'multipla') {
    for (const [i, o] of ex.opcoes.entries()) if (o.certa === certo || (!certo && i === 0)) await corpo.locator(`.fichas label[data-op="${i}"]`).click();
  } else if (ex.tipo === 'classificar') {
    for (const [i, it] of ex.itens.entries()) {
      let cat = it.cat;
      if (!certo && i === 0) cat = ex.categorias.find(c => c.id !== it.cat).id; // erra de propósito o primeiro item
      await corpo.locator(`fieldset.item-cl[data-item="${i}"] label[data-cat="${cat}"]`).click();
    }
  } else if (ex.tipo === 'ordenar') {
    const certos = ex.itens.map(o => limpa(tx(o)));
    for (let pos = 0; pos < certos.length; pos++) {
      for (let g = 0; g < 20; g++) {
        const atuais = (await corpo.locator('.ord-item .ft').allTextContents()).map(limpa);
        const onde = atuais.indexOf(certos[pos]);
        if (onde === pos) break;
        await corpo.locator('.ord-item').nth(onde).locator('.ord-btn').first().click();
      }
    }
  } else if (ex.tipo === 'quadro') {
    await preencherQuadro(corpo, ex, certo);
  } else if (ex.tipo === 'numero') {
    await corpo.locator('input.num-campo').fill(certo ? String(ex.resposta).replace('.', ',') : '999999');
  } else throw new Error('tipo ' + ex.tipo);
}

export const botao = (p, nome) => p.locator('.piso-botoes .btn', { hasText: nome });

// Joga uma missão inteira; devolve a página na tela de fim
export async function jogarMissao(p, base, id, { aoExercicio } = {}) {
  const mi = C.missoes[id];
  await p.evaluate(m => { try { const e = JSON.parse(localStorage.getItem('chameleon-product:v1')); if (e?.missoes?.[m]) { e.missoes[m].passo = 0; localStorage.setItem('chameleon-product:v1', JSON.stringify(e)); } } catch { /* nada */ } }, id).catch(() => {});
  await p.goto(`${base}?m=${id}#/missao/${id}`);
  await botao(p, 'Começar a missão').click();
  for (const [k, ex] of [...mi.etapas, mi.transf].entries()) {
    await p.locator('.foco-corpo h1').waitFor();
    if (aoExercicio) await aoExercicio(ex, k);
    await responder(p, ex);
    await botao(p, 'Verificar').click();
    await p.locator('.retorno.ok').waitFor({ timeout: 3000 }).catch(async () => {
      throw new Error(`${id} exercício ${k + 1} (${ex.tipo}${ex.ferramenta ? ' ' + ex.ferramenta : ''}) não ficou certo: ${await p.locator('.retorno').textContent().catch(() => '')}`);
    });
    await botao(p, 'Seguir').click();
  }
  await botao(p, 'Anotar e concluir').click();
  await p.locator('.fim').waitFor();
}

// Faz o projeto final com as melhores escolhas (ou com uma escolha crítica, se pedir)
// critico: true escolhe todas as opções críticas; um tema (texto PT) escolhe só a crítica daquele passo
export async function fazerProjeto(p, base, { critico = false } = {}) {
  await p.goto(`${base}#/`);
  await p.goto(`${base}#/projeto`);
  await botao(p, 'Começar a decisão').click();
  for (const d of C.projeto.decisoes) {
    await p.locator('.foco-corpo h1').waitFor();
    if (d.quadro) {
      await preencherQuadro(p.locator('.foco-corpo'), d.quadro);
      await botao(p, 'Registrar o quadro').click();
      continue;
    }
    let alvo = d.opcoes.reduce((m, o, i) => o.pontos > d.opcoes[m].pontos ? i : m, 0);
    if ((critico === true || critico === d.tema.pt) && d.opcoes.some(o => o.critico)) alvo = d.opcoes.findIndex(o => o.critico);
    await p.locator(`.foco-corpo .fichas label[data-op="${alvo}"]`).click();
    await botao(p, 'Registrar a decisão').click();
  }
  await p.locator('.parecer').waitFor();
}
