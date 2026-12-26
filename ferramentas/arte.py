"""Gera a arte de tela do jogo (WebP em img/arte/ e img/bichos/, js/jogo/arte.js) a partir do código do designer.
O gerador de papel recortado fica na pasta da arte (codigo/). Para trocar a arte, ajuste o código lá e rode
    python3 ferramentas/arte.py [/caminho/da/arte/]
São três passos: gerar_web.py escreve os SVG de cada pose e peça, render_lote.js desenha todos num navegador só
(precisa do playwright do repositório) e web_final.py corta, reduz e grava os WebP e as âncoras (boca e olho)."""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

ORIGEM = Path(sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/chameleon-product/arte/")
RAIZ = Path(__file__).resolve().parent.parent
COD = ORIGEM / "codigo"
with tempfile.TemporaryDirectory() as tmp:
    web = Path(tmp) / "web"
    os.symlink(ORIGEM / "fontes", Path(tmp) / "fontes")  # render_lote.js desenha ao lado de fontes/
    env = {**os.environ, "NODE_PATH": str(RAIZ / "node_modules")}
    subprocess.run([sys.executable, "gerar_web.py", str(web)], cwd=COD, check=True)
    subprocess.run(["node", "render_lote.js", str(web)], cwd=COD, check=True, env=env)
    subprocess.run([sys.executable, "web_final.py", str(web), str(RAIZ / "img" / "arte"), str(RAIZ / "js" / "jogo" / "arte.js")], cwd=COD, check=True)
print("arte de tela gravada em img/arte/, img/bichos/ e js/jogo/arte.js")
