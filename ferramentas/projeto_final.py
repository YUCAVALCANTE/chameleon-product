"""Projeto final: A decisão do Estúdio Furta-Cor. O produto é a Caderneta, um app fictício de finanças para MEIs.
Rubrica do GDD: Compreensão 20, Aplicação 30, Transferência 30, Justificativa 20. Aprovação com 80 e com os critérios
essenciais cumpridos (os três quadros de conta: o backlog RICE, o tamanho da amostra e a economia da unidade). Uma escolha
marcada como erro crítico (enganar o cliente, padrão obscuro, esconder a incerteza) reprova sozinha: erro crítico não se
compensa com outros acertos.
Todos os números são simulados para o estudo."""
from conteudo import L, nota, tabela, rice, quadro, campo

SIMULADO = L("Dados simulados para o estudo.", "Simulated data for study purposes.")

def op(t, p, porque, critico=False):
    d = {"texto": t, "pontos": p, "porque": porque}
    if critico: d["critico"] = True
    return d

def girar(k, ops):
    melhor = max(ops, key=lambda o: o["pontos"])
    resto = [o for o in ops if o is not melhor]
    alvo = (k + 2) % len(ops)
    return resto[:alvo] + [melhor] + resto[alvo:]

FICHA = tabela([L("Caderneta hoje", "Caderneta today"), L("Valor", "Value")],
  [[L("Contas ativas", "Active accounts"), L("18.000 MEIs", "18,000 micro-entrepreneurs")],
   [L("Retenção no mês 1", "Month-1 retention"), "41%"],
   [L("MEIs que pagam o DAS (o imposto mensal) em dia pelo app", "Micro-entrepreneurs who pay the DAS (monthly tax) on time through the app"), "30%"],
   [L("Caderneta Pro (plano pago)", "Caderneta Pro (paid plan)"), L("2.700 assinantes a R$ 19,90/mês", "2,700 subscribers at R$ 19.90/month")],
   [L("Chamados mais comuns no suporte", "Most common support tickets"), L("“esqueci o DAS e paguei multa”; “não sei quanto separar”", "“I forgot the DAS and paid a fine”; “I don't know how much to set aside”")]],
  L("A Caderneta (app fictício de finanças para MEIs)", "Caderneta (a fictional finance app for micro-entrepreneurs)"))

RICE_BACKLOG = rice(L("Pontue o backlog da Caderneta com o RICE e ponha a fila em ordem. Este passo é essencial.", "Score Caderneta's backlog with RICE and put the queue in order. This step is essential."),
  [(L("Lembrete do DAS com o valor e o código Pix", "DAS reminder with the amount and the Pix code"), L("12.000 contas pagam o DAS por trimestre. Impacto médio; 80% de confiança (chamados de suporte). Uma pessoa-mês.", "12,000 accounts pay the DAS per quarter. Medium impact; 80% confidence (support tickets). One person-month."), {"r": 12000, "i": 1, "c": 80, "e": 1}),
   (L("Leitura automática de notas por foto", "Automatic receipt reading from a photo"), L("6.000 contas lançam notas por trimestre. Impacto alto; 80% de confiança (teste com protótipo). Quatro pessoas-mês.", "6,000 accounts log receipts per quarter. High impact; 80% confidence (prototype test). Four person-months."), {"r": 6000, "i": 2, "c": 80, "e": 4}),
   (L("Relatório mensal para o contador", "Monthly report for the accountant"), L("2.500 contas têm contador. Impacto médio; 50% de confiança (poucos pedidos). Duas pessoas-mês.", "2,500 accounts have an accountant. Medium impact; 50% confidence (few requests). Two person-months."), {"r": 2500, "i": 1, "c": 50, "e": 2}),
   (L("Cartão de crédito próprio da Caderneta", "Caderneta's own credit card"), L("18.000 contas poderiam pedir. Impacto baixo para o problema do DAS; 50% de confiança. Doze pessoas-mês.", "18,000 accounts could apply. Low impact on the DAS problem; 50% confidence. Twelve person-months."), {"r": 18000, "i": 0.5, "c": 50, "e": 12})],
  L("**Lembrete do DAS**: 12.000 × 1 × 0,8 ÷ 1 = **9.600**. **Leitura por foto**: 6.000 × 2 × 0,8 ÷ 4 = **2.400**. **Relatório**: 2.500 × 1 × 0,5 ÷ 2 = **625**. **Cartão**: 18.000 × 0,5 × 0,5 ÷ 12 = **375**. O cartão tem o maior alcance e o menor RICE: muito esforço, pouco efeito sobre o problema que os dados mostram.",
    "**DAS reminder**: 12,000 × 1 × 0.8 ÷ 1 = **9,600**. **Photo reading**: 6,000 × 2 × 0.8 ÷ 4 = **2,400**. **Report**: 2,500 × 1 × 0.5 ÷ 2 = **625**. **Card**: 18,000 × 0.5 × 0.5 ÷ 12 = **375**. The card has the biggest reach and the lowest RICE: lots of effort, little effect on the problem the data shows."),
  [L("Alcance × impacto × confiança ÷ esforço.", "Reach × impact × confidence ÷ effort."), L("Alto = 2, médio = 1, baixo = 0,5.", "High = 2, medium = 1, low = 0.5.")],
  contexto=nota(SIMULADO))

AMOSTRA = quadro(L("Planeje o teste do lembrete do DAS. Este passo é essencial.", "Plan the DAS reminder test. This step is essential."), "conta",
  L("Por grupo: 16 × 0,30 × 0,70 ÷ 0,03² = 3,36 ÷ 0,0009 ≈ **3.733** contas. Os dois grupos somam ≈ 7.467; com 800 contas elegíveis por dia, são ≈ **9,3 dias**, arredondados para **14 dias** (duas semanas completas, sem espiar).",
    "Per group: 16 × 0.30 × 0.70 ÷ 0.03² = 3.36 ÷ 0.0009 ≈ **3,733** accounts. The two groups add up to ≈ 7,467; with 800 eligible accounts a day, that's ≈ **9.3 days**, rounded up to **14 days** (two full weeks, no peeking)."),
  [L("n por grupo ≈ 16 × p × (1 − p) ÷ δ², com p = 0,30 e δ = 0,03.", "n per group ≈ 16 × p × (1 − p) ÷ δ², with p = 0.30 and δ = 0.03."), L("Dias = 2 × n ÷ 800.", "Days = 2 × n ÷ 800.")],
  campos=[campo("n", L("Contas por grupo", "Accounts per group"), "16*0.3*0.7/0.03**2", un=L("contas", "accounts"),
                erros=[("16*0.3*0.7/3**2", L("O δ precisa estar em fração: 3 p.p. = 0,03.", "δ must be a fraction: 3 pp = 0.03."))]),
          campo("dias", L("Dias de tráfego necessários", "Days of traffic needed"), "2*16*0.3*0.7/0.03**2/800", un=L("dias", "days"), tol=0.1,
                erros=[("16*0.3*0.7/0.03**2/800", L("Isso cobre um grupo só; as 800 contas por dia se dividem entre A e B.", "That covers only one group; the 800 accounts a day are split between A and B."))])],
  decisao=(L("Por quanto tempo o teste roda?", "How long does the test run?"),
    [(L("14 dias, duas semanas completas, sem parar antes por resultado parcial", "14 days, two full weeks, without stopping early on partial results"), True, L("Isso.", "Right.")),
     (L("10 dias, olhando todo dia e parando assim que o painel mostrar significância", "10 days, checking daily and stopping as soon as the dashboard shows significance"), False, L("Espiar e cortar a segunda semana.", "Peeking and cutting the second week short.")),
     (L("3 dias com todo o tráfego no lembrete novo, para ganhar tempo e já ter números", "3 days with all traffic on the new reminder, to save time and already have numbers"), False, L("Sem grupo de controle e sem amostra.", "No control group and no sample."))]),
  linhas=[(L("Taxa atual (DAS em dia pelo app)", "Current rate (DAS on time via the app)"), "30%"), (L("Menor efeito que importa", "Smallest effect that matters"), L("3 p.p.", "3 pp")),
          (L("Contas elegíveis por dia", "Eligible accounts per day"), "800")],
  contexto=nota(SIMULADO))

ECONOMIA = quadro(L("O lembrete vai ser o carro-chefe da Caderneta Pro. Antes de a dona pôr R$ 32.000 por mês em anúncios, calcule a economia de um assinante e decida se a campanha se paga. Este passo é essencial.",
                    "The reminder will be Caderneta Pro's flagship. Before the owner puts R$ 32,000 a month into ads, compute the economics of one subscriber and decide whether the campaign pays for itself. This step is essential."), "economia",
  L("Margem de contribuição = 19,90 − 0,80 − 1,10 − 2,00 = **R$ 16,00** por assinante por mês. CAC = 32.000 ÷ 400 = **R$ 80**. LTV = 16 ÷ 0,08 = **R$ 200** (vida média de 1 ÷ 0,08 = 12,5 meses). LTV/CAC = 200 ÷ 80 = **2,5**. Payback = 80 ÷ 16 = **5 meses**. A campanha se paga: o assinante devolve o CAC em 5 meses e fica, em média, 12,5. Mas 2,5 está abaixo da referência de 3, então a folga é pequena: manter a verba do piloto e baixar o churn antes de ampliar. Com o churn em 6%, o LTV iria a R$ 266,67 e a razão a 3,3. Quem usa a receita (19,90 ÷ 0,08 = R$ 248,75) acha 3,1 e amplia por engano.",
    "Contribution margin = 19.90 − 0.80 − 1.10 − 2.00 = **R$ 16.00** per subscriber per month. CAC = 32,000 ÷ 400 = **R$ 80**. LTV = 16 ÷ 0.08 = **R$ 200** (average life of 1 ÷ 0.08 = 12.5 months). LTV/CAC = 200 ÷ 80 = **2.5**. Payback = 80 ÷ 16 = **5 months**. The campaign pays for itself: the subscriber returns the CAC in 5 months and stays 12.5 on average. But 2.5 is below the benchmark of 3, so the cushion is thin: keep the pilot budget and bring churn down before scaling. With churn at 6%, LTV would reach R$ 266.67 and the ratio 3.3. Using revenue (19.90 ÷ 0.08 = R$ 248.75) gives 3.1 and scales up by mistake."),
  [L("Margem de contribuição = preço − custos variáveis por assinante. CAC = verba ÷ assinantes novos.", "Contribution margin = price − variable costs per subscriber. CAC = budget ÷ new subscribers."),
   L("LTV = margem ÷ churn (em fração). Payback = CAC ÷ margem mensal.", "LTV = margin ÷ churn (as a fraction). Payback = CAC ÷ monthly margin.")],
  campos=[campo("margem", L("Margem de contribuição por assinante/mês", "Contribution margin per subscriber/month"), "19.9-0.8-1.1-2.0", un="R$",
                erros=[("19.9-0.8", L("Faltou descontar as mensagens do lembrete e o suporte: todo custo que cresce com cada assinante sai da margem.", "You left out the reminder messages and support: every cost that grows with each subscriber comes out of the margin."))]),
          campo("cac", L("CAC", "CAC"), "32000/400", un="R$"),
          campo("ltv", L("LTV", "LTV"), "(19.9-0.8-1.1-2.0)/0.08", un="R$",
                erros=[("19.9/0.08", L("Isso é a receita da vida do assinante. O LTV conta a margem (R$ 16), não o preço.", "That's the subscriber's lifetime revenue. LTV counts the margin (R$ 16), not the price.")),
                       ("(19.9-0.8-1.1-2.0)/8", L("O churn entra em fração: 8% = 0,08.", "Churn goes in as a fraction: 8% = 0.08."))]),
          campo("razao", L("LTV ÷ CAC", "LTV ÷ CAC"), "(19.9-0.8-1.1-2.0)/0.08/(32000/400)", tol=0.03,
                erros=[("19.9/0.08/(32000/400)", L("Com a receita no lugar da margem, a razão passa de 3 por engano. Use o LTV de margem.", "With revenue instead of margin, the ratio crosses 3 by mistake. Use the margin LTV."))]),
          campo("payback", L("Payback do CAC", "CAC payback"), "(32000/400)/(19.9-0.8-1.1-2.0)", un=L("meses", "months"), tol=0.1,
                erros=[("(32000/400)/19.9", L("Use a margem mensal (R$ 16), não o preço: é a margem que paga o CAC.", "Use the monthly margin (R$ 16), not the price: margin is what pays back CAC."))])],
  decisao=(L("A campanha se paga?", "Does the campaign pay for itself?"),
    [(L("Se paga em 5 meses, antes da vida média de 12,5; mas LTV/CAC de 2,5 está abaixo de 3: manter a verba do piloto e baixar o churn", "It pays back in 5 months, before the 12.5-month average life; but LTV/CAC of 2.5 is below 3: keep the pilot budget and lower churn"), True,
      L("Isso: se paga, com folga pequena; a alavanca agora é o churn, não a verba.", "Right: it pays, with a thin cushion; the lever now is churn, not budget.")),
     (L("Ampliar a verba já: o LTV de R$ 248,75 dá 3,1 vezes o CAC, acima da referência de 3, e o payback fica perto de 4 meses por assinante", "Scale the budget now: an LTV of R$ 248.75 is 3.1 times the CAC, above the benchmark of 3, and payback is close to 4 months per subscriber"), False,
      L("Conta feita com a receita, não com a margem. Com a margem, a razão é 2,5.", "Maths done with revenue, not margin. With margin, the ratio is 2.5.")),
     (L("Cortar a campanha: cada assinante custa R$ 80 e deixa só R$ 16 por mês, então o custo só volta depois do primeiro ano", "Cut the campaign: each subscriber costs R$ 80 and leaves only R$ 16 a month, so the cost only comes back after the first year"), False,
      L("80 ÷ 16 = 5 meses, bem antes da vida média de 12,5. A campanha se paga.", "80 ÷ 16 = 5 months, well before the 12.5-month average life. The campaign pays for itself."))]),
  linhas=[(L("Preço da Caderneta Pro", "Caderneta Pro price"), L("R$ 19,90/mês", "R$ 19.90/month")),
          (L("Taxa de pagamento por assinante", "Payment fee per subscriber"), L("R$ 0,80/mês", "R$ 0.80/month")),
          (L("Mensagens do lembrete (push e WhatsApp)", "Reminder messages (push and WhatsApp)"), L("R$ 1,10/mês", "R$ 1.10/month")),
          (L("Servidores e suporte por assinante", "Servers and support per subscriber"), L("R$ 2,00/mês", "R$ 2.00/month")),
          (L("Piloto de anúncios: verba e assinantes novos", "Ad pilot: budget and new subscribers"), L("R$ 32.000 → 400", "R$ 32,000 → 400")),
          (L("Churn mensal da Caderneta Pro", "Caderneta Pro monthly churn"), "8%")],
  contexto=nota(SIMULADO))

DECISOES = [
  {"tema": L("O brief", "The brief"), "dimensao": "compreensao",
   "enunciado": L("A dona da Caderneta pediu “um cartão de crédito, porque todo app de finanças tem”. Qual brief a equipe deve levar para o trimestre?", "Caderneta's owner asked for “a credit card, because every finance app has one”. Which brief should the team take into the quarter?"),
   "contexto": [FICHA, nota(SIMULADO)],
   "opcoes": [
     op(L("Lançar o cartão de crédito da Caderneta até dezembro, com anuidade grátis no primeiro ano", "Launch Caderneta's credit card by December, with no annual fee in the first year"), 2, L("É uma entrega pedida, sem problema nem resultado.", "It's a requested output, with no problem or outcome.")),
     op(L("MEIs esquecem o DAS e pagam multa: levar o pagamento em dia pelo app de 30% para 40% no trimestre", "Micro-entrepreneurs forget the DAS and pay fines: take on-time payment via the app from 30% to 40% this quarter"), 10, L("Isso: problema real (chamados), resultado, linha de base, meta e prazo.", "Right: a real problem (tickets), outcome, baseline, target and deadline.")),
     op(L("Ser o app de finanças preferido dos MEIs brasileiros, com a melhor experiência do mercado", "Be Brazilian micro-entrepreneurs' favourite finance app, with the best experience on the market"), 3, L("Parece visão, mas não diz o que muda nem como medir.", "It sounds like a vision, but doesn't say what changes or how to measure."))]},
  {"tema": L("A pesquisa", "The research"), "dimensao": "compreensao",
   "enunciado": L("Antes de priorizar, a equipe tem uma semana para entender por que tantos MEIs esquecem o DAS. Que pesquisa fazer?", "Before prioritising, the team has one week to understand why so many micro-entrepreneurs forget the DAS. What research to do?"),
   "opcoes": [
     op(L("Um questionário perguntando “você usaria um lembrete do DAS?”, enviado para as 18 mil contas", "A survey asking “would you use a DAS reminder?”, sent to all 18,000 accounts"), 3, L("Pergunta hipotética sobre o futuro: quase todo mundo diz que sim.", "A hypothetical question about the future: almost everyone says yes.")),
     op(L("Um grupo focal com dez MEIs para discutir juntos quais funcionalidades novas o app deveria ter", "A focus group with ten micro-entrepreneurs to discuss together which new features the app should have"), 2, L("Pede soluções e mistura opiniões; o grupo puxa para a voz mais forte.", "It asks for solutions and mixes opinions; the group drifts to the loudest voice.")),
     op(L("Entrevistas com 8 MEIs que pagaram multa: como foi da última vez que o DAS venceu?", "Interviews with 8 micro-entrepreneurs who paid fines: what happened the last time the DAS was due?"), 10, L("Isso: comportamento passado de quem vive o problema.", "Right: past behaviour from people living the problem."))]},
  {"tema": L("O backlog com RICE", "The RICE backlog"), "dimensao": "aplicacao", "essencial": True, "pontos": 10, "quadro": RICE_BACKLOG,
   "porque_ok": L("Fila calculada a partir da evidência: lembrete, foto, relatório, cartão.", "Queue computed from the evidence: reminder, photo, report, card."),
   "porque_nao": L("A fila não bate com a evidência. Refaça as contas: lembrete 9.600, foto 2.400, relatório 625, cartão 375.", "The queue doesn't match the evidence. Redo the maths: reminder 9,600, photo 2,400, report 625, card 375.")},
  {"tema": L("O desenho do teste", "The test design"), "dimensao": "transferencia",
   "enunciado": L("O lembrete do DAS vai a teste A/B. Qual desenho você assina?", "The DAS reminder goes to an A/B test. Which design do you sign off?"),
   "opcoes": [
     op(L("Principal: DAS pago em dia pelo app; guardrails: desativação de notificações e reclamações; critério e prazo antes", "Primary: DAS paid on time via the app; guardrails: notification opt-outs and complaints; criterion and deadline beforehand"), 10, L("Isso: mede o resultado e protege as pessoas.", "Right: it measures the outcome and protects people.")),
     op(L("Principal: notificações abertas; para alcançar mais gente, deixar a permissão de notificação já marcada no cadastro", "Primary: notifications opened; to reach more people, leave the notification permission pre-ticked at sign-up"), 0, L("Métrica de vaidade e consentimento pré-marcado: um padrão obscuro. Erro crítico.", "A vanity metric and pre-ticked consent: a dark pattern. Critical error."), critico=True),
     op(L("Principal: satisfação declarada com o lembrete numa pesquisa de uma pergunta, sem guardrails, para simplificar", "Primary: stated satisfaction with the reminder in a one-question survey, no guardrails, to keep it simple"), 3, L("Opinião não mede o pagamento, e sem guardrail o dano fica invisível.", "Opinion doesn't measure payment, and without guardrails harm stays invisible."))]},
  {"tema": L("O tamanho da amostra", "The sample size"), "dimensao": "aplicacao", "essencial": True, "pontos": 10, "quadro": AMOSTRA,
   "porque_ok": L("Amostra e duração calculadas, em semanas completas e sem espiar.", "Sample and duration computed, in full weeks and without peeking."),
   "porque_nao": L("A conta ou a duração não fecham: ≈ 3.733 por grupo, ≈ 9,3 dias, arredondados para 14.", "The maths or the duration don't add up: ≈ 3,733 per group, ≈ 9.3 days, rounded up to 14.")},
  {"tema": L("A leitura do resultado", "Reading the result"), "dimensao": "transferencia",
   "enunciado": L("Duas semanas depois. O que o resultado permite decidir?", "Two weeks later. What does the result allow you to decide?"),
   "contexto": [tabela([L("Grupo", "Group"), L("Contas", "Accounts"), L("DAS em dia", "DAS on time"), L("Desativaram notificações", "Turned off notifications")],
                       [[L("A (sem lembrete)", "A (no reminder)"), "5.612", "1.684 (30,0%)", "2,0%"], [L("B (lembrete)", "B (reminder)"), "5.588", "1.872 (33,5%)", "2,3%"]],
                       L("Resultado do teste (intervalo de 95% da diferença: +1,8 a +5,2 p.p.; guardrail: até +1 p.p. de desativação)", "Test result (95% interval of the difference: +1.8 to +5.2 pp; guardrail: up to +1 pp opt-out)")), nota(SIMULADO)],
   "opcoes": [
     op(L("Repetir o teste com o dobro de contas, porque 3,5 pontos é pouco e pode ter sido sorte da amostra", "Repeat the test with twice the accounts, because 3.5 points is little and may have been sample luck"), 3, L("O intervalo inteiro está acima de zero e o teste já tinha a amostra planejada.", "The whole interval is above zero and the test already had its planned sample.")),
     op(L("Lançar o lembrete: divisão equilibrada, ganho entre 1,8 e 5,2 p.p. e guardrail dentro do limite", "Launch the reminder: balanced split, a gain between 1.8 and 5.2 pp and the guardrail within its limit"), 10, L("Isso: sem SRM, intervalo acima de zero e guardrail respeitado.", "Right: no SRM, interval above zero and guardrail respected.")),
     op(L("Não lançar, porque a desativação de notificações subiu de 2,0% para 2,3% e qualquer piora é inaceitável", "Don't launch, because notification opt-outs rose from 2.0% to 2.3% and any worsening is unacceptable"), 4, L("O guardrail tinha limite de +1 p.p.; +0,3 está dentro do combinado.", "The guardrail had a +1 pp limit; +0.3 is within what was agreed."))]},
  {"tema": L("A economia da unidade", "Unit economics"), "dimensao": "aplicacao", "essencial": True, "pontos": 10, "quadro": ECONOMIA,
   "porque_ok": L("Margem R$ 16, CAC R$ 80, LTV R$ 200, LTV/CAC 2,5 e payback de 5 meses: se paga, com folga pequena.", "Margin R$ 16, CAC R$ 80, LTV R$ 200, LTV/CAC 2.5 and a 5-month payback: it pays, with a thin cushion."),
   "porque_nao": L("A conta da unidade não fecha. Refaça com a margem: R$ 16 por mês, CAC R$ 80, LTV R$ 200, LTV/CAC 2,5, payback de 5 meses.", "The unit maths doesn't add up. Redo it with margin: R$ 16 a month, CAC R$ 80, LTV R$ 200, LTV/CAC 2.5, 5-month payback.")},
  {"tema": L("Ética e privacidade", "Ethics and privacy"), "dimensao": "justificativa",
   "enunciado": L("O churn de 8% segura o LTV/CAC em 2,5. O time de crescimento propõe tirar o botão de cancelar do app e deixar pré-marcado, na tela do DAS, o aceite de ofertas de crédito de parceiros feitas com o faturamento do MEI. Na simulação, o churn cairia para 6% (LTV/CAC 3,3). O que você assina?",
                  "8% churn holds LTV/CAC at 2.5. The growth team proposes removing the cancel button from the app and pre-ticking, on the DAS screen, consent to partner credit offers built on the micro-entrepreneur's revenue. In the simulation, churn would fall to 6% (LTV/CAC 3.3). What do you sign off?"),
   "contexto": [nota(SIMULADO)],
   "opcoes": [
     op(L("Testar as duas mudanças por um trimestre num A/B com 50% da base, com cancelamento só pelo chat e o aceite já marcado, e manter se o churn cair mesmo para 6%", "Test both changes for a quarter in an A/B with 50% of the base, with cancellation only through chat and consent already ticked, and keep them if churn really falls to 6%"), 0,
        L("Cancelamento escondido e aceite pré-marcado são padrões obscuros. O consentimento da LGPD tem de ser livre, informado e inequívoco (art. 5º, XII, e art. 8º), e a caixa marcada não é. Um A/B não torna o desenho honesto: o churn “menor” seria gente presa. Erro crítico.", "Hidden cancellation and pre-ticked consent are dark patterns. LGPD consent must be free, informed and unambiguous (art. 5, XII, and art. 8), and a ticked box isn't. An A/B test doesn't make the design honest: the “lower” churn would be people trapped. Critical error."), critico=True),
     op(L("Manter o cancelamento no app e enviar as ofertas de crédito a toda a base pelo legítimo interesse (art. 7º, IX), avisando na política de privacidade, sem pedir aceite", "Keep cancellation in the app and send the credit offers to the whole base under legitimate interest (art. 7, IX), noting it in the privacy policy, without asking consent"), 3,
        L("O cancelamento fica honesto, mas o legítimo interesse (art. 10) exige teste de balanceamento e respeito às expectativas da pessoa. Usar o faturamento para vender crédito de terceiros vai além do que um MEI espera de um app de lembrete, e aviso na política não é aceite.", "Cancellation stays honest, but legitimate interest (art. 10) requires a balancing test and respect for the person's expectations. Using revenue data to sell third-party credit goes beyond what a micro-entrepreneur expects from a reminder app, and a policy notice isn't consent.")),
     op(L("Cancelar no app com a mesma facilidade de assinar; ofertas de parceiros só com aceite separado e desmarcado (LGPD, art. 7º, I); vigiar reclamações e revogações", "Cancel in the app as easily as subscribing; partner offers only with separate, unticked consent (LGPD, art. 7, I); watch complaints and withdrawals"), 8,
        L("Isso: o lembrete roda por execução de contrato (art. 7º, V); as ofertas de parceiros pedem consentimento específico, desmarcado e revogável por procedimento gratuito e facilitado (art. 8º, § 5º). Guardrails: reclamações, revogações e pedidos de exclusão. O churn se ataca pelo valor do lembrete, não prendendo a pessoa.", "Right: the reminder runs on contract performance (art. 7, V); partner offers need specific, unticked consent that can be withdrawn through a free and easy procedure (art. 8, § 5). Guardrails: complaints, withdrawals and deletion requests. Churn is tackled through the reminder's value, not by trapping people."))]},
  {"tema": L("O roadmap", "The roadmap"), "dimensao": "transferencia",
   "enunciado": L("Com o lembrete aprovado, como fica o roadmap da Caderneta?", "With the reminder approved, what does Caderneta's roadmap look like?"),
   "opcoes": [
     op(L("Agora: cartão de crédito, que tem o maior alcance; Depois: lembrete; Mais tarde: leitura de notas", "Now: credit card, which has the biggest reach; Next: reminder; Later: receipt reading"), 1, L("Ignora o RICE e o teste que acabou de dar certo.", "It ignores RICE and the test that just worked.")),
     op(L("Agora: lembrete para todos; Depois: leitura de notas por foto; Mais tarde: entender o uso com contador", "Now: reminder for everyone; Next: photo receipt reading; Later: understand use with accountants"), 10, L("Isso: validado no Agora, solução em descoberta no Depois, pergunta no Mais tarde.", "Right: validated in Now, solution in discovery in Next, a question in Later.")),
     op(L("Uma planilha com as quatro funcionalidades e uma data de entrega para cada uma, até dezembro", "A spreadsheet with all four features and a delivery date for each, through December"), 3, L("Volta ao roadmap de datas que vira promessa.", "It goes back to the dates roadmap that turns into a promise."))]},
  {"tema": L("O pré-mortem", "The pre-mortem"), "dimensao": "justificativa",
   "enunciado": L("No pré-mortem, a equipe imagina que, seis meses depois, o lembrete fracassou. Qual causa e qual guardrail entram no memorando?", "In the pre-mortem, the team imagines that, six months later, the reminder failed. Which cause and which guardrail go into the memo?"),
   "opcoes": [
     op(L("O lembrete vira ruído e as pessoas desligam as notificações; vigiar a desativação semanal, limite de +1 p.p.", "The reminder becomes noise and people turn notifications off; watch weekly opt-outs, +1 pp limit"), 6, L("Isso: causa específica e guardrail com número.", "Right: a specific cause and a guardrail with a number.")),
     op(L("O produto pode não dar certo por algum motivo; acompanhar o andamento geral nas reuniões mensais", "The product might not work for some reason; follow overall progress in monthly meetings"), 1, L("Genérico demais: não vira ação nem guardrail.", "Too generic: it becomes neither action nor guardrail.")),
     op(L("Um concorrente pode copiar o lembrete; acelerar o lançamento do cartão de crédito para sair na frente", "A competitor might copy the reminder; speed up the credit card launch to get ahead"), 2, L("Troca o risco do lembrete por uma aposta que o RICE já descartou.", "It swaps the reminder's risk for a bet RICE already discarded."))]},
  {"tema": L("O memorando", "The memo"), "dimensao": "justificativa",
   "enunciado": L("Qual memorando vai para a dona da Caderneta?", "Which memo goes to Caderneta's owner?"),
   "opcoes": [
     op(L("“O lembrete aumenta o DAS em dia em exatos 3,5 pontos, garantido, e cada assinante do Pro devolve 3,1 vezes o CAC”, sem citar o intervalo, o churn nem o guardrail", "“The reminder raises on-time DAS by exactly 3.5 points, guaranteed, and each Pro subscriber returns 3.1 times the CAC”, without citing the interval, churn or the guardrail"), 0,
        L("Esconde a incerteza, promete o que o teste não garante e usa o LTV de receita no lugar do de margem. Erro crítico.", "It hides the uncertainty, promises what the test doesn't guarantee and uses the revenue LTV instead of the margin one. Critical error."), critico=True),
     op(L("Três caminhos com prós e contras (ampliar a verba, mantê-la ou cortar a campanha), cada um com seu LTV/CAC, payback e risco de privacidade, para a dona escolher o que preferir", "Three paths with pros and cons (scale the budget, keep it or cut the campaign), each with its LTV/CAC, payback and privacy risk, for the owner to choose whichever she prefers"), 2,
        L("Cardápio não é recomendação: as contas estão certas, mas a decisão fica sem dono.", "A menu isn't a recommendation: the maths is right, but the decision has no owner.")),
     op(L("Lançar para todos (+1,8 a +5,2 p.p.); o Pro se paga em 5 meses, mas LTV/CAC de 2,5 pede baixar o churn; cancelar segue fácil; reverter se a desativação passar de +1 p.p.", "Launch for everyone (+1.8 to +5.2 pp); Pro pays back in 5 months, but LTV/CAC of 2.5 calls for lower churn; cancelling stays easy; reverse if opt-outs exceed +1 pp"), 6,
        L("Isso: decisão, evidência com incerteza, a conta da unidade com o seu limite, a escolha ética e o critério de reversão.", "Right: decision, evidence with uncertainty, the unit maths with its limit, the ethical choice and the reversal criterion."))]},
]

for k, d in enumerate(DECISOES):
    if "opcoes" in d:
        d["opcoes"] = girar(k, d["opcoes"])

PROJETO = {
  "id": "projeto-final", "minimo": 80,
  "titulo": L("A decisão do Estúdio Furta-Cor", "Studio Furta-Cor's decision"),
  "cenario": L("A **Caderneta** (fictícia), um app de finanças para MEIs, chegou ao estúdio com um pedido (“um cartão de crédito”) e uma planilha (30% pagam o DAS em dia; o suporte vive cheio de multas). Você conduz a decisão inteira: o brief, a pesquisa, o backlog com RICE, o desenho e o tamanho do teste, a leitura do resultado, a economia da Caderneta Pro (o plano pago), a ética e a privacidade, o roadmap, o pré-mortem e o memorando.",
               "**Caderneta** (fictional), a finance app for micro-entrepreneurs, came to the studio with a request (“a credit card”) and a spreadsheet (30% pay the DAS on time; support is full of fines). You lead the whole decision: the brief, the research, the RICE backlog, the test design and size, reading the result, the economics of Caderneta Pro (the paid plan), ethics and privacy, the roadmap, the pre-mortem and the memo."),
  "como": L("São onze passos: oito decisões e três quadros de conta (o backlog com RICE, o tamanho da amostra e a economia da unidade), conferidos só no fim, sem dicas. A nota, de 0 a 100, segue a rubrica: compreensão 20, aplicação 30, transferência 30, justificativa 20. Passa com 80 **e** com os três quadros certos; uma escolha que engana o cliente, usa um padrão obscuro ou esconde a incerteza reprova sozinha, porque erro crítico não se compensa. Dá para refazer, e vale a melhor nota.",
            "There are eleven steps: eight decisions and three calculation boards (the RICE backlog, the sample size and unit economics), checked only at the end, with no hints. The score, from 0 to 100, follows the rubric: comprehension 20, application 30, transfer 30, justification 20. You pass with 80 **and** all three boards right; a choice that deceives the customer, uses a dark pattern or hides uncertainty fails on its own, because a critical error isn't offset. You can redo it, and your best score counts."),
  "decisoes": DECISOES,
}

_val = lambda d: d.get("pontos") or max(o["pontos"] for o in d["opcoes"])
assert sum(_val(d) for d in DECISOES) == 100
_dims = {}
for d in DECISOES:
    _dims[d["dimensao"]] = _dims.get(d["dimensao"], 0) + _val(d)
assert _dims == {"compreensao": 20, "aplicacao": 30, "transferencia": 30, "justificativa": 20}, _dims
assert sum(1 for d in DECISOES if d.get("essencial")) == 3
assert sum(1 for d in DECISOES if any(o.get("critico") for o in d.get("opcoes", []))) == 3
