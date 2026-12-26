"""Chameleon.product: peças para escrever o conteúdo das missões em Python (PT e EN lado a lado).
Os arquivos ato1.py … ato4.py usam estas funções; gerar_conteudo.py junta tudo em conteudo/jogo.json.
Todo número que a pessoa calcula num quadro sai de uma conta escrita aqui (campo(..., conta="...")): o gerador faz a conta,
então o gabarito nunca fica diferente da explicação por erro de digitação."""
import math

def L(pt, en):
    return {"pt": pt, "en": en}

# ---------- contextos (o material do caso, antes da pergunta) ----------
def tabela(colunas, linhas, legenda=None):
    return {"tipo": "tabela", "colunas": colunas, "linhas": linhas, **({"legenda": legenda} if legenda else {})}
def nota(texto, titulo=None):
    return {"tipo": "nota", "texto": texto, **({"titulo": titulo} if titulo else {})}
def ficha(titulo, *linhas):
    return {"tipo": "ficha", "titulo": titulo, "linhas": [list(x) for x in linhas]}
def postit(quem, texto):
    """Um post-it de alguém do estúdio (Bia, Seu Joaquim, cliente) com uma fala que entra no caso."""
    return {"tipo": "postit", "quem": quem, "texto": texto}

# ---------- exercícios ----------
def _base(tipo, enunciado, explica, pistas, contexto=None, **extra):
    assert len(pistas) == 2, enunciado
    d = {"tipo": tipo, "enunciado": enunciado, "explica": explica, "pistas": pistas}
    if contexto: d["contexto"] = contexto if isinstance(contexto, list) else [contexto]
    d.update({k: v for k, v in extra.items() if v is not None})
    return d

_giro = [0]

def _girar(opcoes):
    """Põe a certa numa posição que gira (A, B, C, A...), mantendo a ordem das erradas."""
    certa = next(o for o in opcoes if o[1])
    erradas = [o for o in opcoes if not o[1]]
    alvo = _giro[0] % len(opcoes)
    _giro[0] += 1
    return erradas[:alvo] + [certa] + erradas[alvo:]

def escolha(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa, porque)]: exatamente uma certa; o porquê aparece quando a pessoa escolhe aquela tira."""
    assert sum(1 for o in opcoes if o[1]) == 1, enunciado
    assert all(o[2] for o in opcoes), enunciado
    opcoes = _girar(opcoes)
    return _base("escolha", enunciado, explica, pistas, contexto, apoio=apoio,
                 opcoes=[{"texto": t, "certa": c, "porque": p} for t, c, p in opcoes])

def multipla(enunciado, opcoes, explica, pistas, contexto=None, apoio=None):
    """opcoes = [(texto, certa)]"""
    assert any(c for _, c in opcoes) and not all(c for _, c in opcoes), enunciado
    return _base("multipla", enunciado, explica, pistas, contexto, apoio=apoio, opcoes=[{"texto": t, "certa": c} for t, c in opcoes])

def classificar(enunciado, categorias, itens, explica, pistas, contexto=None, apoio=None):
    """categorias = [(id, nome)]; itens = [(texto, id)]"""
    ids = {c[0] for c in categorias}
    assert all(i[1] in ids for i in itens), enunciado
    return _base("classificar", enunciado, explica, pistas, contexto, apoio=apoio,
                 categorias=[{"id": i, "nome": n} for i, n in categorias], itens=[{"texto": t, "cat": c} for t, c in itens])

def ordenar(enunciado, itens, explica, pistas, contexto=None, apoio=None):
    """itens já na ordem certa; o jogo embaralha"""
    return _base("ordenar", enunciado, explica, pistas, contexto, apoio=apoio, itens=itens)

def numero(enunciado, explica, pistas, conta=None, resposta=None, contexto=None, unidade=None, tolerancia=None, rotulo=None, dica_erro=None, apoio=None):
    if conta is not None:
        v = _conta(conta)
        assert resposta is None or abs(resposta - v) < 1e-6, (enunciado, conta, v)
        resposta = v
    tol = tolerancia if tolerancia is not None else max(0.06, abs(resposta) * 0.006)
    return _base("numero", enunciado, explica, pistas, contexto, apoio=apoio, resposta=resposta, unidade=unidade, tolerancia=tol,
                 rotulo=rotulo, dicaErro=dica_erro)

def termo(t, d):
    return {"t": t, "d": d}

# ---------- quadros: as ferramentas de mesa do estúdio ----------
_SEGURO = {"__builtins__": {}, "sqrt": math.sqrt, "ln": math.log, "round": round, "min": min, "max": max, "abs": abs}

def _conta(expr):
    v = eval(expr, _SEGURO)
    return round(float(v), 4)

def campo(id, rot, conta, un=None, tol=None, erros=None, ajuda=None):
    """Uma casa do quadro que a pessoa preenche com um número.
    conta: a expressão (Python) que dá a resposta; erros: [(conta_errada, mensagem)] dos enganos comuns,
    reconhecidos pelo valor (ex.: dividir pelo denominador errado) para o retorno dizer exatamente o que houve."""
    resp = _conta(conta)
    t = tol if tol is not None else max(0.06, abs(resp) * 0.006)
    d = {"id": id, "rot": rot, "resp": resp, "tol": t, "conta": conta}
    if un: d["un"] = un
    if ajuda: d["ajuda"] = ajuda
    if erros:
        d["erros"] = []
        for ce, msg in erros:
            ve = _conta(ce) if isinstance(ce, str) else float(ce)
            assert abs(ve - resp) > t, (id, ce, "o engano cai dentro da tolerância da certa")
            d["erros"].append({"v": ve, "msg": msg})
    return d

FERRAMENTAS = {"funil", "coorte", "tam", "experimento", "srm", "economia", "conta", "rice", "ice", "arvore", "roadmap", "encaixe",
               "hipotese", "entrevista", "kano"}

def quadro(enunciado, ferramenta, explica, pistas, campos=None, decisao=None, contexto=None, apoio=None, **visual):
    """Quadro de contas: a pessoa preenche casas numéricas (campos) e, se houver, toma a decisão que os números pedem.
    visual (o que aparece na mesa, conforme a ferramenta):
      funil: etapas=[(nome, n)]          coorte: colunas, linhas (retenção em %), legenda
      experimento/srm: grupos=[(nome, usuarios, conversoes ou None)]
      tam/economia/conta: linhas=[(rótulo, valor em texto)]"""
    assert ferramenta in ("funil", "coorte", "tam", "experimento", "srm", "economia", "conta"), ferramenta
    assert campos or decisao, enunciado
    ids = [c["id"] for c in campos or []]
    assert len(ids) == len(set(ids)), enunciado
    d = {"ferramenta": ferramenta, "campos": campos or []}
    if decisao:
        assert sum(1 for o in decisao[1] if o[1]) == 1, enunciado
        d["decisao"] = {"pergunta": decisao[0], "opcoes": [{"texto": t, "certa": c, "porque": p} for t, c, p in _girar(decisao[1])]}
    d.update({k: v for k, v in visual.items() if v is not None})
    return _base("quadro", enunciado, explica, pistas, contexto, apoio=apoio, **d)

IMPACTO = [3, 2, 1, 0.5, 0.25]          # escala de impacto do RICE (Intercom): enorme, alto, médio, baixo, mínimo
CONFIANCA = [100, 80, 50]               # alta, média, baixa (abaixo de 50% é chute: volta para a descoberta)

def rice(enunciado, itens, explica, pistas, formula="rice", fixos=(), contexto=None, apoio=None, decisao=None):
    """Backlog com RICE (alcance × impacto × confiança ÷ esforço) ou ICE (impacto × confiança × facilidade, de 1 a 10).
    itens = [(nome, evidência, {'r':…, 'i':…, 'c':…, 'e':…})] (ICE: {'i','c','f'}); fixos = letras que já vêm preenchidas.
    A pessoa preenche as casas, o quadro calcula a pontuação na hora e a pessoa põe a fila em ordem."""
    letras = "rice" if formula == "rice" else "icf"
    out = []
    for nome, evid, v in itens:
        assert set(v) == set(letras), (nome, v)
        if formula == "rice":
            assert v["i"] in IMPACTO and v["c"] in CONFIANCA, nome
            pont = v["r"] * v["i"] * v["c"] / 100 / v["e"]
        else:
            assert all(1 <= v[k] <= 10 for k in letras), nome
            pont = v["i"] * v["c"] * v["f"]
        out.append({"nome": nome, "evid": evid, "v": v, "pont": round(pont, 4)})
    ps = sorted(x["pont"] for x in out)
    assert all(b - a > 1e-6 for a, b in zip(ps, ps[1:])), (enunciado, "empate na pontuação: a ordem ficaria ambígua")
    ordem = sorted(range(len(out)), key=lambda k: -out[k]["pont"])
    d = {"ferramenta": formula, "itens": out, "fixos": list(fixos), "ordem": ordem}
    if decisao:
        d["decisao"] = {"pergunta": decisao[0], "opcoes": [{"texto": t, "certa": c, "porque": p} for t, c, p in _girar(decisao[1])]}
    return _base("quadro", enunciado, explica, pistas, contexto, apoio=apoio, **d)

def encaixe(enunciado, ferramenta, vagas, cartoes, explica, pistas, topo=None, contexto=None, apoio=None):
    """Cartões que a pessoa encaixa em vagas da mesa: árvore de métricas (vagas = ramos sob a North Star),
    roadmap Agora/Depois/Mais tarde, Kano. vagas = [(id, nome, descrição ou None)];
    cartoes = [(texto, id ou [ids aceitos])]."""
    assert ferramenta in ("arvore", "roadmap", "encaixe", "kano"), ferramenta
    ids = {v[0] for v in vagas}
    cs = []
    for txt, alvo in cartoes:
        aceitos = alvo if isinstance(alvo, list) else [alvo]
        assert set(aceitos) <= ids, (enunciado, aceitos)
        cs.append({"texto": txt, "aceita": aceitos})
    return _base("quadro", enunciado, explica, pistas, contexto, apoio=apoio, ferramenta=ferramenta, topo=topo,
                 vagas=[{"id": i, "nome": n, **({"desc": ds} if ds else {})} for i, n, ds in vagas], cartoes=cs)

def lacuna(rot, opcoes):
    """Uma lacuna da hipótese: opcoes = [(texto, certa, porque)]"""
    assert sum(1 for o in opcoes if o[1]) == 1, rot
    return {"rot": rot, "opcoes": [{"texto": t, "certa": c, "porque": p} for t, c, p in _girar(opcoes)]}

def hipotese(enunciado, partes, explica, pistas, contexto=None, apoio=None):
    """Monta uma frase a partir de peças: partes = [texto, lacuna(...), texto, ...]."""
    ps = [{"lacuna": p} if "opcoes" in p else {"texto": p} for p in partes]
    assert any("lacuna" in p for p in ps), enunciado
    return _base("quadro", enunciado, explica, pistas, contexto, apoio=apoio, ferramenta="hipotese", partes=ps)

def entrevista(enunciado, perguntas, explica, pistas, contexto=None, apoio=None):
    """Roteiro de entrevista: perguntas = [(texto, None)] para as boas e (texto, [(troca, certa)]) para as que induzem.
    A pessoa marca as que induzem e escolhe, para cada uma, a troca por uma pergunta sobre o passado."""
    ps = []
    for txt, trocas in perguntas:
        if trocas:
            assert sum(1 for _, c in trocas if c) == 1, txt
            ps.append({"texto": txt, "induz": True, "trocas": [{"texto": t, "certa": c} for t, c in trocas]})
        else:
            ps.append({"texto": txt, "induz": False})
    assert any(p["induz"] for p in ps) and not all(p["induz"] for p in ps), enunciado
    return _base("quadro", enunciado, explica, pistas, contexto, apoio=apoio, ferramenta="entrevista", perguntas=ps)

QUEM = ("chameleon", "bia", "joaquim")

def missao(id, mundo, titulo, quem, abertura, ideia, termos, etapas, transf, regra, revisao, resumo=None, desafio=False, aparte=None, fontes=None):
    assert quem in QUEM, id
    assert all(r["tipo"] == "escolha" for r in revisao) and revisao, id
    assert fontes, (id, "toda missão cita de onde vem a ideia")
    d = {"id": id, "mundo": mundo, "titulo": titulo, "quem": quem, "abertura": abertura, "ideia": ideia, "termos": termos,
         "etapas": etapas, "transf": transf, "regra": regra, "revisao": revisao, "fontes": fontes}
    if resumo: d["resumo"] = resumo
    if desafio: d["desafio"] = True
    if aparte:
        assert aparte[0] in QUEM and aparte[0] != quem, id
        d["aparte"] = {"quem": aparte[0], "texto": aparte[1]}
    return d

# ---------- mundos e atos (a ordem e os atos vêm do GDD e de conteudo/site.json) ----------
ATOS = [
    {"nome": L("Reconhecer e interpretar", "Recognise and interpret")},
    {"nome": L("Aplicar e construir", "Apply and build")},
    {"nome": L("Comparar e diagnosticar", "Compare and diagnose")},
    {"nome": L("Integrar e defender", "Integrate and defend")},
]
MUNDOS = [
    (1, "Purpose", "alvo", L("Problema, visão, missão e oportunidade", "Problem, vision, mission and opportunity")),
    (2, "Discovery", "lupa", L("Entrevistas, evidências e hipóteses", "Interviews, evidence and hypotheses")),
    (3, "Market", "agrupa", L("Segmentação, concorrência e proposta de valor", "Segmentation, competition and value proposition")),
    (4, "Strategy", "bifurca", L("Objetivos, posicionamento e trade-offs", "Goals, positioning and trade-offs")),
    (5, "Metrics", "arvore", L("North Star, funil, coortes e guardrails", "North Star, funnel, cohorts and guardrails")),
    (6, "Prioritize", "lista", L("Impacto, esforço, risco e dependências", "Impact, effort, risk and dependencies")),
    (7, "MVP", "lampada", L("Escopo, protótipo e critérios de sucesso", "Scope, prototype and success criteria")),
    (8, "Experiments", "balanca", L("Testes A/B, vieses e tamanho do efeito", "A/B tests, biases and effect size")),
    (9, "Roadmap", "mapa", L("Resultados, fases e dependências", "Outcomes, phases and dependencies")),
    (10, "Delivery", "pacote", L("Colaboração, qualidade e lançamento", "Collaboration, quality and launch")),
    (11, "Economics", "dinheiro", L("Unit economics, preço e sustentabilidade", "Unit economics, pricing and sustainability")),
    (12, "Stewardship", "escudo-ok", L("Ética, stakeholders e decisões", "Ethics, stakeholders and decisions")),
]
