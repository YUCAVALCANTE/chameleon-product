// Chameleon.product: textos fixos da interface em PT e EN. tx() lê os textos {pt, en} do conteúdo.
const CHAVE_IDIOMA = 'code-fauna-idioma';
let lang = 'pt';
export const getLang = () => lang;
export function setLang(l, guardar = false) {
  lang = l === 'en' ? 'en' : 'pt';
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  if (guardar) { try { localStorage.setItem(CHAVE_IDIOMA, lang); } catch { /* sem armazenamento */ } }
}
// Idioma: ?lang= na URL, depois o escolhido em qualquer jogo da Code Fauna, depois o do navegador.
export function idiomaInicial() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'pt') return q;
  try { const g = localStorage.getItem(CHAVE_IDIOMA); if (g === 'en' || g === 'pt') return g; } catch { /* nada */ }
  return /^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en';
}
// rodada 8: o símbolo de moeda nunca se separa do valor (R$ 19,90 com espaço que não quebra)
// a moeda fica grudada no valor ("R$ 19,90") e o número curto no nome ("mês 3", "month 3"): nada de número sozinho na linha
const colarMoeda = v => typeof v === 'string' ? v.replace(/(R\$|US\$|€) (?=\d)/g, '$1\u00a0').replace(/\b(mês|meses|month|months|dia|dias|day|days|semana|week|passo|step|mundo|world|missão|mission|ato|act) (?=\d{1,3}\b)/gi, '$1\u00a0') : v;
export const tx = o => colarMoeda(o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.pt ?? ''));
export const L = (pt, en) => lang === 'en' ? en : pt;

const T = {
  pt: {
    titulo: 'Curso de gestão de produto grátis, jogando · Chameleon.product',
    voltarCf: 'Voltar para a Code Fauna', ajustes: 'Ajustes', fechar: 'Fechar', idioma: 'Idioma', inicio: 'Início',
    lead: 'No Estúdio Furta-Cor chegam produtos com orçamento curto e pedidos que brigam entre si. Com o camaleão Chameleon, você descobre o problema antes da solução, mede o que importa, prioriza com conta, testa com honestidade e defende a decisão, de um botão pedido às pressas até o memo para a diretoria.',
    comecar: 'Começar a jornada', continuar: 'Continuar', continuarMissao: 'Continuar: {m}', proximaMissao: 'Próxima missão:', primeiraVez: 'A primeira missão leva um minuto.',
    xp: 'XP', nivel: 'Nível', sequencia: 'Dias seguidos', meta: 'Meta da semana', metaDias: '{a} de {b} dias', semMeta: 'Definir meta',
    estante: 'O quadro do estúdio', estanteTx: 'Cada mundo é um cartão preso no quadro de papelão. Os 12 cartões formam 4 atos de 3 mundos; a última missão de cada ato é um desafio. Cada mundo tem três missões, e a terceira é sempre um caso de verdade, com o quadro de mesa do mundo.', leadCurto: 'Descubra o problema, meça o que importa, priorize com conta e defenda a decisão.', estanteCurto: 'Cada cartão é um mundo com três missões. Siga de cima para baixo.',
    ato: 'Ato {n}', mundo: 'Mundo {n}', missoesDe: '{a} de {b} missões', travado: 'Conclua o mundo {n} para abrir', aberto: 'Aberto', completo: 'Completo',
    gavetas: 'Gavetas do estúdio', revisao: 'Revisão', revisaoTx: '{n} perguntas para hoje', revisaoNada: 'Nada para hoje', diario: 'Caderno de conceitos', diarioTx: '{n} conceitos anotados',
    conquistas: 'Selos', conquistasTx: '{a} de {b} selos', certificado: 'Certificado', certificadoTx: '{a}/{b} missões + projeto final', jaSei: 'Já sei um pouco', jaSeiTx: 'Teste rápido por mundo',
    projeto: 'Projeto final', projetoTx: 'A decisão do Estúdio Furta-Cor',
    sumario: 'Sumário', vaiSaber: 'Ao fim deste mundo você sabe', desafioAto: 'Desafio do ato', nova: 'Nova', emAndamento: 'Em andamento', concluida: 'Concluída', pulada: 'Liberada pelo teste',
    jogar: 'Jogar', jogarDeNovo: 'Jogar de novo', retomar: 'Retomar', voltarEstante: 'Voltar ao quadro',
    passo: 'Passo {a} de {b}', verificar: 'Verificar', seguir: 'Seguir', pedirDica: 'Pedir dica', dicaN: 'Dica {a} de {b}', exemplo: 'Ver o raciocínio', comecarMissao: 'Começar a missão',
    certo: 'Certo!', quase: 'Quase', ainda: 'Ainda não', escolhaUma: 'Escolha uma opção antes de verificar.', escolhaAlgo: 'Marque pelo menos uma opção.', classifiqueTodos: 'Escolha um grupo para cada item.', preenchaTudo: 'Preencha todas as casas.', digiteNumero: 'Escreva um número, como 12 ou 12,5.',
    certeza: 'Antes de verificar: quanta certeza você tem?', certeza1: 'Chute', certeza2: 'Acho que sim', certeza3: 'Tenho certeza',
    calibrou: 'Você tinha certeza e acertou: confiança bem calibrada.', surpresa: 'Você tinha certeza e não era isso. Ótimo: é a surpresa que mais ensina.',
    casoNovo: 'Caso novo', casoNovoTx: 'Agora sem a lição: use o que a missão mostrou.', regraDiario: 'Para o caderno', ideia: 'A ideia', termos: 'Palavras do caso',
    fimTitulo: 'Missão concluída', fimXp: '+{n} XP', fimNivel: '{n}', nivel1: 'Você seguiu o raciocínio pronto.', nivel2: 'Você fez as etapas sem ajuda.', nivel3: 'Você levou a ideia a um caso\u00a0novo.',
    nivelExp1: 'Você usou o raciocínio pronto em alguma etapa. Volte depois e resolva sem ele para subir a marca (1 de 3).', nivelExp2: 'Resolveu as etapas sem ajuda. Acerte o caso novo sem ajuda para chegar a “Levou para um caso novo” (2 de 3).', nivelExp3: 'Marca 3 de 3: resolveu tudo e usou o que aprendeu num caso novo, sem ajuda.',
    proxima: 'Próxima missão', paraEstante: 'Voltar ao quadro', retomando: 'Você parou aqui da última vez.',
    ordemCima: 'Subir', ordemBaixo: 'Descer', posicao: 'posição {a} de {b}',
    textoMaior: 'Texto maior', contraste: 'Mais contraste', animacoes: 'Animações', sons: 'Sons', metricas: 'Métricas anônimas', metricasTx: 'Ajudam a descobrir onde as pessoas travam. Nada que você digita sai do aparelho.',
    apagar: 'Apagar meu progresso neste aparelho', apagarQ: 'Tem certeza? Clique de novo para apagar.', apagado: 'Progresso apagado.', sim: 'Ligado', nao: 'Desligado', auto: 'Seguir o sistema',
    quemChameleon: 'Chameleon, líder de produto', quemBia: 'Bia, PM júnior', quemJoaquim: 'Seu Joaquim, fundador e mentor',
    rodape: 'Chameleon.product faz parte da Code Fauna. Gratuito e de código aberto. Produtos, empresas e números dos casos são fictícios.', privacidade: 'Privacidade', termosUso: 'Termos de uso', ementa: 'Ementa', codigo: 'Código no GitHub',
    erroCarregar: 'Não deu para abrir o jogo. Tente atualizar a página.', semArmazenamento: 'Este navegador não deixa guardar o progresso. Dá para jogar, mas ele some ao fechar.',
    nivelNome1: 'Ideia no post-it', nivelNome2: 'Hipótese', nivelNome3: 'Protótipo de papel', nivelNome4: 'MVP no ar', nivelNome5: 'Produto que retém', nivelNome6: 'Produto que se paga', nivelNome7: 'Furta-Cor', nivelNome8: 'Dono do problema', nivelNome9: 'Estratégia furta-cor', nivelNome10: 'Lenda do estúdio',
  },
  en: {
    titulo: 'Free product management course, as a game · Chameleon.product',
    voltarCf: 'Back to Code Fauna', ajustes: 'Settings', fechar: 'Close', idioma: 'Language', inicio: 'Home',
    lead: 'Products reach Studio Furta-Cor with tight budgets and requests that clash. With Chameleon the chameleon, you find the problem before the solution, measure what matters, prioritise with real numbers, test honestly and defend the decision, from a rushed button request to the memo for the board.',
    comecar: 'Start the journey', continuar: 'Continue', continuarMissao: 'Continue: {m}', proximaMissao: 'Next mission:', primeiraVez: 'The first mission takes one minute.',
    xp: 'XP', nivel: 'Level', sequencia: 'Day streak', meta: 'Weekly goal', metaDias: '{a} of {b} days', semMeta: 'Set a goal',
    estante: 'The studio board', estanteTx: 'Each world is a card pinned to the cardboard board. The 12 cards form 4 acts of 3 worlds; the last mission of each act is a challenge. Each world has three missions, and the third is always a real case, with the world\'s desk tool.', leadCurto: 'Find the problem, measure what matters, prioritise with numbers and defend the decision.', estanteCurto: 'Each card is a world with three missions. Go from top to bottom.',
    ato: 'Act {n}', mundo: 'World {n}', missoesDe: '{a} of {b} missions', travado: 'Finish world {n} to open', aberto: 'Open', completo: 'Complete',
    gavetas: 'Studio drawers', revisao: 'Review', revisaoTx: '{n} questions for today', revisaoNada: 'Nothing for today', diario: 'Concept notebook', diarioTx: '{n} concepts noted',
    conquistas: 'Badges', conquistasTx: '{a} of {b} badges', certificado: 'Certificate', certificadoTx: '{a}/{b} missions + final project', jaSei: 'I know a bit', jaSeiTx: 'Quick test per world',
    projeto: 'Final project', projetoTx: 'The Studio Furta-Cor decision',
    sumario: 'Contents', vaiSaber: 'By the end of this world you can', desafioAto: 'Act challenge', nova: 'New', emAndamento: 'In progress', concluida: 'Completed', pulada: 'Unlocked by the quiz',
    jogar: 'Play', jogarDeNovo: 'Play again', retomar: 'Resume', voltarEstante: 'Back to the board',
    passo: 'Step {a} of {b}', verificar: 'Check', seguir: 'Continue', pedirDica: 'Get a hint', dicaN: 'Hint {a} of {b}', exemplo: 'See the reasoning', comecarMissao: 'Start the mission',
    certo: 'Right!', quase: 'Almost', ainda: 'Not yet', escolhaUma: 'Pick an option before checking.', escolhaAlgo: 'Mark at least one option.', classifiqueTodos: 'Pick a group for each item.', preenchaTudo: 'Fill in every box.', digiteNumero: 'Type a number, such as 12 or 12.5.',
    certeza: 'Before checking: how sure are you?', certeza1: 'Guess', certeza2: 'I think so', certeza3: 'I\'m sure',
    calibrou: 'You were sure and you were right: well-calibrated confidence.', surpresa: 'You were sure and it wasn\'t that. Great: this is the surprise that teaches most.',
    casoNovo: 'New case', casoNovoTx: 'Now without the lesson: use what the mission showed.', regraDiario: 'For the notebook', ideia: 'The idea', termos: 'Words in this case',
    fimTitulo: 'Mission complete', fimXp: '+{n} XP', fimNivel: '{n}', nivel1: 'You followed the ready-made reasoning.', nivel2: 'You did the steps without help.', nivel3: 'You took the idea to a new\u00a0case.',
    nivelExp1: 'You used the ready-made reasoning in some step. Come back later and solve it without it to raise the mark (1 of 3).', nivelExp2: 'You solved the steps on your own. Get the new case right without help to reach “Took it to a new case” (2 of 3).', nivelExp3: 'Mark 3 of 3: you solved everything and used what you learned in a new case, without help.',
    proxima: 'Next mission', paraEstante: 'Back to the board', retomando: 'You stopped here last time.',
    ordemCima: 'Move up', ordemBaixo: 'Move down', posicao: 'position {a} of {b}',
    textoMaior: 'Larger text', contraste: 'More contrast', animacoes: 'Animations', sons: 'Sounds', metricas: 'Anonymous metrics', metricasTx: 'They help find where people get stuck. Nothing you type leaves your device.',
    apagar: 'Delete my progress on this device', apagarQ: 'Are you sure? Click again to delete.', apagado: 'Progress deleted.', sim: 'On', nao: 'Off', auto: 'Follow the system',
    quemChameleon: 'Chameleon, product lead', quemBia: 'Bia, junior PM', quemJoaquim: 'Seu Joaquim, founder and mentor',
    rodape: 'Chameleon.product is part of Code Fauna. Free and open source. The products, companies and numbers in the cases are fictional.', privacidade: 'Privacy', termosUso: 'Terms of use', ementa: 'Syllabus', codigo: 'Code on GitHub',
    erroCarregar: 'Could not open the game. Try reloading the page.', semArmazenamento: 'This browser won\'t let us save progress. You can play, but it is lost when you close it.',
    nivelNome1: 'Idea on a post-it', nivelNome2: 'Hypothesis', nivelNome3: 'Paper prototype', nivelNome4: 'MVP live', nivelNome5: 'Product that retains', nivelNome6: 'Product that pays its way', nivelNome7: 'Furta-Cor', nivelNome8: 'Owner of the problem', nivelNome9: 'Iridescent strategy', nivelNome10: 'Studio legend',
  },
};

export function t(chave, vars) {
  let s = T[lang][chave] ?? T.pt[chave] ?? chave;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}

// nomes dos mundos em português (os do GDD seguem em inglês, mostrados como subtítulo)
export const NOME_MUNDO = [
  ['Propósito', 'Purpose'], ['Descoberta', 'Discovery'], ['Mercado', 'Market'], ['Estratégia', 'Strategy'], ['Métricas', 'Metrics'], ['Priorizar', 'Prioritise'],
  ['MVP', 'MVP'], ['Experimentos', 'Experiments'], ['Roadmap', 'Roadmap'], ['Entrega', 'Delivery'], ['Economia', 'Economics'], ['Responsabilidade', 'Stewardship']];
export const nomeMundo = n => L(...NOME_MUNDO[n - 1]);
