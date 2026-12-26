"""Copia a arte do designer (PNG com fundo transparente) para img/, em WebP e no tamanho de tela.
Para trocar a arte: grave os PNG novos na pasta da amostra e rode
    python3 ferramentas/arte.py [/caminho/da/arte/]
Os nomes de destino não mudam, então o jogo não precisa de nenhuma outra mudança."""
import sys
from pathlib import Path
from PIL import Image

ORIGEM = Path(sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/chameleon-product/arte/")
IMG = Path(__file__).resolve().parent.parent / "img"
# origem -> (destino, largura máxima)
MAPA = {
    "chameleon.png": ("bichos/chameleon-verde.webp", 760),
    "chameleon-turquesa.png": ("bichos/chameleon-turquesa.webp", 760),
    "chameleon-violeta.png": ("bichos/chameleon-violeta.webp", 760),
    "bia.png": ("bichos/bia.webp", 420),
    "joaquim.png": ("bichos/joaquim.webp", 380),
    "cena.png": ("cena/cena.webp", 1600),
    "cena-celular.png": ("cena/cena-celular.webp", 780),
}
# os três estados do camaleão usam o mesmo recorte: trocar de cor não pode mudar o tamanho nem o lugar do bicho
CAM = [n for n in MAPA if n.startswith("chameleon")]
caixas = [Image.open(ORIGEM / n).convert("RGBA").getchannel("A").getbbox() for n in CAM]
UNIAO = (min(c[0] for c in caixas), min(c[1] for c in caixas), max(c[2] for c in caixas), max(c[3] for c in caixas))
for nome, (dest, larg) in MAPA.items():
    im = Image.open(ORIGEM / nome)
    im = im.convert("RGBA")
    bbox = UNIAO if nome in CAM else (im.getchannel("A").getbbox() if "cena" not in nome else None)
    if bbox:
        im = im.crop(bbox)  # tira a margem transparente: o CSS posiciona o bicho pela caixa dele
    if im.width > larg:
        im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    alvo = IMG / dest
    alvo.parent.mkdir(parents=True, exist_ok=True)
    im.save(alvo, "WEBP", quality=86, method=6)
    print(f"{dest}: {im.width}×{im.height}, {alvo.stat().st_size // 1024} KB")

# retratos para as falas: um recorte da cabeça de cada bicho (frações da imagem já recortada)
RETRATOS = {"chameleon": ("bichos/chameleon-verde.webp", (0.60, 0.0, 0.92, 0.56)),
            "bia": ("bichos/bia.webp", (0.0, 0.0, 1.0, 1.0)),
            "joaquim": ("bichos/joaquim.webp", (0.0, 0.0, 0.78, 0.45))}
for quem, (arq, (x0, y0, x1, y1)) in RETRATOS.items():
    im = Image.open(IMG / arq)
    w, hh = im.size
    im = im.crop((round(x0 * w), round(y0 * hh), round(x1 * w), round(y1 * hh)))
    lado = max(im.size)
    quadro = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
    quadro.paste(im, ((lado - im.width) // 2, (lado - im.height) // 2))
    quadro = quadro.resize((176, 176), Image.LANCZOS)
    quadro.save(IMG / f"bichos/retrato-{quem}.webp", "WEBP", quality=88, method=6)
    print(f"bichos/retrato-{quem}.webp")
