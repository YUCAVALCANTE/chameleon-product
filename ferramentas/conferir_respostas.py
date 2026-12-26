"""Confere se a resposta certa não denuncia a si mesma pela posição, pelo tamanho ou por palavras absolutas.

Vale para as perguntas de escolha única (etapas, transferência e revisão), para as decisões
e lacunas dos quadros e para as decisões do projeto final. Roda no CI: se alguém escrever perguntas novas com a certa
sempre em A ou sempre a mais longa, o teste falha.
"""
import json, re, sys
from collections import Counter
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
MIN_POSICAO = 0.25   # cada posição recebe pelo menos 25% das certas
MAX_MAIS_LONGA = 0.40  # a certa é a opção mais longa em no máximo 40% das perguntas
# palavras absolutas (“sempre”, “nunca”, “qualquer”…) não podem denunciar a errada: a parte das erradas que as usa
# fica no máximo 10 pontos acima da parte das certas
ABSOLUTAS = re.compile(r"\b(sempre|nunca|nenhum|nenhuma|nada|todos|todas|tudo|qualquer|obrigatoriamente|exatamente|garantid\w*|proib\w*|só|jamais|automaticamente)\b", re.I)
MAX_DIF_ABSOLUTAS = 0.10


def perguntas(c):
    for mid, m in c["missoes"].items():
        etapas = list(m.get("etapas", [])) + [m.get("transf")] + list(m.get("revisao", []))
        for e in etapas:
            if e and e.get("tipo") == "escolha":
                yield mid, [o["texto"] for o in e["opcoes"]], [o["certa"] for o in e["opcoes"]].index(True)
            # quadros: a decisão que os números pedem e as lacunas da hipótese também não podem se denunciar
            if e and e.get("tipo") == "quadro":
                grupos = ([e["decisao"]["opcoes"]] if e.get("decisao") else []) + [p["lacuna"]["opcoes"] for p in e.get("partes", []) if "lacuna" in p]
                for ops in grupos:
                    yield mid, [o["texto"] for o in ops], [o["certa"] for o in ops].index(True)
    for d in c.get("projeto", {}).get("decisoes", []):
        if "opcoes" not in d:  # passo de quadro (RICE, amostra): é conferido pelo testes/quadro.mjs
            continue
        pts = [o["pontos"] for o in d["opcoes"]]
        yield "projeto", [o["texto"] for o in d["opcoes"]], pts.index(max(pts))


def medir(c):
    lista = list(perguntas(c))
    pos = Counter(i for _, _, i in lista)
    longa = {}
    for lg in ("pt", "en"):
        longa[lg] = sum(1 for _, ops, i in lista
                        if len(ops[i][lg]) == max(len(o[lg]) for o in ops)
                        and sum(len(o[lg]) == len(ops[i][lg]) for o in ops) == 1)
    abs_certa = sum(1 for _, ops, i in lista if ABSOLUTAS.search(ops[i]["pt"])) / len(lista)
    erradas = [o for _, ops, i in lista for k, o in enumerate(ops) if k != i]
    abs_errada = sum(1 for o in erradas if ABSOLUTAS.search(o["pt"])) / len(erradas)
    return len(lista), pos, longa, (abs_certa, abs_errada)


def main():
    c = json.loads((RAIZ / "conteudo" / "jogo.json").read_text(encoding="utf-8"))
    n, pos, longa, (abs_certa, abs_errada) = medir(c)
    falhas = []
    letras = "ABCD"
    print(f"{n} perguntas de escolha única")
    for k in range(3):
        parte = pos.get(k, 0) / n
        print(f"  certa em {letras[k]}: {pos.get(k, 0)} ({parte:.0%})")
        if parte < MIN_POSICAO:
            falhas.append(f"poucas certas em {letras[k]} ({parte:.0%} < {MIN_POSICAO:.0%})")
    for lg, q in longa.items():
        parte = q / n
        print(f"  certa é a mais longa ({lg}): {q} ({parte:.0%})")
        if parte > MAX_MAIS_LONGA:
            falhas.append(f"a certa é a mais longa em {parte:.0%} das perguntas ({lg}); limite {MAX_MAIS_LONGA:.0%}")
    print(f"  palavras absolutas (sempre, nunca, qualquer…): certas {abs_certa:.0%}, erradas {abs_errada:.0%}")
    if abs_errada - abs_certa > MAX_DIF_ABSOLUTAS:
        falhas.append(f"palavras absolutas denunciam as erradas ({abs_errada:.0%} contra {abs_certa:.0%} nas certas)")
    if falhas:
        print("FALHOU:\n  " + "\n  ".join(falhas))
        sys.exit(1)
    print("ok: a posição, o tamanho e as palavras absolutas não entregam a resposta")


if __name__ == "__main__":
    main()
