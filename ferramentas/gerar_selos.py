"""Chameleon.product: gera os selos de competência (img/selos/<id>.svg) e os ícones dos mundos (img/mundo-NN.svg).

Selos: carimbo de borracha em tinta roxa ou verde sobre o papel, borda serrilhada, anel duplo e um desenho só dele,
com tinta falhada e um giro próprio. Ícones dos mundos: um quadrado de papel colorido recortado (borda tremida, sombra
curta e dura) com o traço do ícone da ementa (conteudo/icones.json) em tinta. Sem palavras: valem em PT e EN.
Uso: python3 ferramentas/gerar_selos.py [--conferir]"""
import math
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DEST = RAIZ / "img" / "selos"
AZUL, TIJOLO, OCRE = "#45256a", "#2b6e3c", "#d9a441"  # roxo (decidir), verde (explorar), fita

# desenho de cada selo, em traço, numa caixa de 64 x 64 centrada em (32, 32)
DESENHOS = {
    # problema antes da solução: o alvo com o ponto no meio
    "primeira": '<circle cx="32" cy="32" r="20"/><circle cx="32" cy="32" r="11"/><circle cx="32" cy="32" r="3.5" class="cheio"/>',
    # ato 1, leitura de mercado: a lupa sobre três pessoas
    "ato-1": '<circle cx="27" cy="27" r="15"/><path d="M38 38 L52 52"/><circle cx="21" cy="25" r="3"/><circle cx="31" cy="25" r="3"/><path d="M16 34 q5 -5 10 0 M26 34 q5 -5 10 0"/>',
    # ato 2, do dado à prioridade: barras em fila decrescente
    "ato-2": '<path d="M12 52 H54"/><path d="M16 48 V16 M27 48 V24 M38 48 V32 M49 48 V40"/>',
    # ato 3, decisão com incerteza: a balança com o intervalo
    "ato-3": '<path d="M32 10 V52 M20 52 H44 M12 20 H52"/><path d="M12 20 L6 34 H18Z M52 20 L46 34 H58Z"/>',
    # ato 4, decisão defendida: o escudo com o visto
    "ato-4": '<path d="M32 8 L52 15 V31 Q52 48 32 57 Q12 48 12 31 V15Z"/><path d="M22 32 L29 39 L43 24"/>',
    # contas na mesa: o funil
    "quadros": '<path d="M10 12 H54 L40 30 V48 L24 54 V30Z"/><path d="M17 20 H47"/>',
    # caso novo sem ajuda: o cartão que vira outro
    "transferir": '<rect x="9" y="14" width="24" height="30" rx="2"/><path d="M15 22 H27 M15 29 H27 M15 36 H23"/>'
                  '<path d="M34 40 Q46 40 48 26"/><path d="M42 30 L48 24 L54 31"/>',
    # certeza calibrada: o mostrador com o ponteiro no meio
    "calibrado": '<path d="M10 42 A22 22 0 0 1 54 42"/><path d="M32 42 L41 25"/><circle cx="32" cy="42" r="3.5" class="cheio"/>'
                 '<path d="M14 33 l4 2 M22 24 l3 4 M32 20 v5 M42 24 l-3 4 M50 33 l-4 2"/>',
    # revisão em dia: o relógio com a seta de volta
    "revisao": '<circle cx="32" cy="34" r="18"/><path d="M32 24 V34 L40 39"/><path d="M14 22 L14 12 M14 22 L24 22"/>',
    # três dias de estúdio: o calendário com três marcas
    "sequencia": '<rect x="10" y="14" width="44" height="38" rx="3"/><path d="M10 24 H54 M20 9 V18 M44 9 V18"/>'
                 '<path d="M17 38 l4 5 l6 -9 M29 38 l4 5 l6 -9 M41 38 l4 5 l6 -9"/>',
    # decisão aprovada: o memo com o visto
    "projeto": '<path d="M14 8 H42 L50 16 V56 H14Z"/><path d="M42 8 V16 H50"/><path d="M21 26 H40 M21 33 H36"/><path d="M23 45 L29 50 L42 38"/>',
}
TINTA = {"primeira": AZUL, "ato-1": TIJOLO, "ato-2": AZUL, "ato-3": TIJOLO, "ato-4": AZUL, "quadros": TIJOLO,
         "transferir": AZUL, "calibrado": TIJOLO, "revisao": AZUL, "sequencia": TIJOLO, "projeto": AZUL}

# ---------- ícones dos mundos ----------
import json
ICONES = json.loads((RAIZ / "conteudo" / "icones.json").read_text(encoding="utf-8"))
MUNDOS = ["alvo", "lupa", "agrupa", "bifurca", "arvore", "lista", "lampada", "balanca", "mapa", "pacote", "dinheiro", "escudo-ok"]
# papéis da colagem: verde, turquesa, roxo e ocre se alternam pelos atos
PAPEIS = ["#8fc79a", "#7fc4c0", "#b9a2dc", "#e8c27a"]


def icone_mundo(n, chave):
    papel = PAPEIS[(n - 1) // 3]
    giro = [-3, 2, -1.5, 3, -2.5, 1.5, -3.5, 2.5, -1, 3, -2, 1][n - 1]
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
<defs><filter id="r{n}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".18" numOctaves="2" seed="{n * 5}" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter></defs>
<g transform="rotate({giro} 32 32)">
<rect x="7" y="8" width="50" height="50" rx="2" fill="#1f1a24" opacity=".28" filter="url(#r{n})"/>
<rect x="5" y="5" width="50" height="50" rx="2" fill="#fbf7ec" filter="url(#r{n})"/>
<rect x="7" y="7" width="46" height="46" rx="1.5" fill="{papel}" filter="url(#r{n})"/>
<g transform="translate(8 8)" fill="none" stroke="#1f1a24" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">{ICONES[chave].replace("'", '"')}</g>
</g>
</svg>
'''


def serrilha(cx, cy, r, dentes=36, prof=3.2):
    pts = []
    for i in range(dentes * 2):
        a = math.pi * 2 * i / (dentes * 2)
        rr = r if i % 2 == 0 else r - prof
        pts.append(f"{cx + rr * math.cos(a):.2f} {cy + rr * math.sin(a):.2f}")
    return "M" + " L".join(pts) + "Z"


def carimbo(sid, n):
    tinta = TINTA[sid]
    giro = [-9, 6, -4, 8, -7, 5, -10, 7, -5, 9][n % 10]
    semente = 11 + n * 7
    desenho = DESENHOS[sid]
    corpo = (f'<path d="{serrilha(60, 60, 54)}" fill="none" stroke-width="2.6"/>'
             f'<circle cx="60" cy="60" r="46" fill="none" stroke-width="3.6"/>'
             f'<circle cx="60" cy="60" r="41.5" fill="none" stroke-width="1.6"/>'
             f'<g transform="translate(23.2 23.2) scale(1.15)" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">{desenho}</g>')
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
<defs>
  <filter id="t{n}" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="{semente}" result="grao"/>
    <feDisplacementMap in="SourceGraphic" in2="grao" scale="1.3" xChannelSelector="R" yChannelSelector="G" result="tremido"/>
    <feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="{semente + 3}" result="manchas"/>
    <feColorMatrix in="manchas" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 2.05" result="falhas"/>
    <feComposite in="tremido" in2="falhas" operator="in" result="falhado"/>
    <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="{semente + 5}" result="fino"/>
    <feColorMatrix in="fino" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.75" result="poros"/>
    <feComposite in="falhado" in2="poros" operator="in"/>
  </filter>
</defs>
<style>.cheio{{fill:currentColor}}</style>
<g transform="rotate({giro} 60 60)">
  <g color="{OCRE}" stroke="{OCRE}" opacity=".55" transform="translate(2.4 1.8)" filter="url(#t{n})">{corpo}</g>
  <g color="{tinta}" stroke="{tinta}" filter="url(#t{n})">{corpo}</g>
</g>
</svg>
'''


def main():
    conferir = "--conferir" in sys.argv
    DEST.mkdir(parents=True, exist_ok=True)
    diferentes = []
    pecas = [(DEST / f"{sid}.svg", carimbo(sid, n)) for n, sid in enumerate(DESENHOS)]
    pecas += [(RAIZ / "img" / f"mundo-{n:02d}.svg", icone_mundo(n, k)) for n, k in enumerate(MUNDOS, 1)]
    for alvo, novo in pecas:
        if conferir:
            if not alvo.exists() or alvo.read_text() != novo:
                diferentes.append(alvo.name)
        else:
            alvo.write_text(novo)
    if conferir:
        if diferentes:
            sys.exit(f"selos ou ícones desatualizados: {', '.join(diferentes)} (rode python3 ferramentas/gerar_selos.py)")
        print("img/selos e ícones dos mundos em dia.")
    else:
        print(f"{len(DESENHOS)} selos em img/selos/ e {len(MUNDOS)} ícones de mundo em img/.")


if __name__ == "__main__":
    main()
