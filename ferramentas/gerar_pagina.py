"""Gera o index.html do jogo: a casca que o JavaScript preenche, com texto estático para busca (a lista dos 12 mundos
e das 36 missões), JSON-LD de curso e CSP sem script inline. Uso: python3 ferramentas/gerar_pagina.py [--conferir]"""
import html, json, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
C = json.loads((RAIZ / "conteudo" / "jogo.json").read_text(encoding="utf-8"))
e = lambda s: html.escape(str(s), quote=False)
URL = "https://yucavalcante.com/chameleon-product/"
DESC = ("Curso de gestão de produto grátis, jogando: descoberta com clientes, entrevistas que não induzem, tamanho de mercado, estratégia, "
        "métricas e North Star, priorização com RICE, MVP, testes A/B com tamanho de amostra, roadmap, entrega, unit economics e ética de produto. "
        "Casos com números de verdade, em português e inglês. Primeira missão sem conta.")
ld = {"@context": "https://schema.org", "@type": "Course", "name": "Chameleon.product · Curso de gestão de produto grátis",
      "description": "Gestão de produto digital do zero ao nível de quem já trabalha como PM, jogando: propósito e resultado, descoberta contínua, entrevistas e Jobs to be Done, mercado e posicionamento, estratégia e OKRs, métricas, North Star e coortes, priorização (RICE, Kano, custo do atraso), MVP, experimentos A/B (intervalo de confiança, tamanho de amostra, SRM), roadmap por resultado, entrega com feature flags e DORA, unit economics (CAC, LTV, payback) e ética de produto (LGPD, dark patterns, acessibilidade). Gratuito, em português e inglês.",
      "inLanguage": ["pt-BR", "en"], "isAccessibleForFree": True, "url": URL, "image": URL + "img/og.jpg",
      "provider": {"@type": "Organization", "name": "Code Fauna", "url": "https://yucavalcante.com/code-fauna/"},
      "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "online", "courseWorkload": "PT16H"},
      "offers": {"@type": "Offer", "price": "0", "priceCurrency": "BRL", "category": "Free"},
      "syllabusSections": [{"@type": "Syllabus", "name": f"Mundo {m['numero']} · {m['nome']}", "description": m["tema"]["pt"]} for m in C["mundos"]]}
SLUG = ["proposito", "descoberta", "mercado", "estrategia", "metricas", "priorizar", "mvp", "experimentos", "roadmap", "entrega", "economia", "responsabilidade"]
lista = "\n".join(
    f'      <li><a href="aulas/{SLUG[m["numero"] - 1]}/">Mundo {m["numero"]} · <span lang="en">{e(m["nome"])}</span> · {e(m["tema"]["pt"])}</a>: '
    + "; ".join(e(C["missoes"][i]["titulo"]["pt"]) for i in m["missoes"]) + "</li>" for m in C["mundos"])
CSP = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://*.goatcounter.com; font-src 'self'; "
       "connect-src 'self' https://mssudkzjvzbbdnlwnxso.supabase.co https://*.goatcounter.com; object-src 'none'; base-uri 'self'; form-action 'none'")
pagina = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>Curso de gestão de produto grátis, jogando · Chameleon.product</title>
<meta name="description" content="{e(DESC)}">
<meta name="theme-color" content="#c49a62">
<link rel="canonical" href="{URL}">
<link rel="alternate" hreflang="pt-BR" href="{URL}">
<link rel="alternate" hreflang="en" href="{URL}?lang=en">
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<link rel="manifest" href="manifest.webmanifest">
<meta property="og:type" content="website">
<meta property="og:title" content="Chameleon.product · gestão de produto, jogando">
<meta property="og:description" content="Gestão de produto do zero, grátis: descubra o problema, meça o que importa, priorize com números e decida com evidência, com o camaleão Chameleon no Estúdio Furta-Cor.">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="{URL}img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<link rel="preload" href="fontes/BricolageGrotesque-Bold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fontes/atkinson-hyperlegible-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/jogo.css?v=16">
<link rel="modulepreload" href="js/jogo/app.js">
<script src="/code-fauna/js/medicao.js" defer></script>
</head>
<body>
<a class="pular" href="#app">Pular para o conteúdo / Skip to content</a>
<div class="filete" aria-hidden="true"></div>
<header id="topo" class="topo"></header>
<main id="app" tabindex="-1">
  <div class="carregando">
    <h1>Chameleon.product: curso de gestão de produto grátis, jogando</h1>
    <p>Aprenda gestão de produto digital no Estúdio Furta-Cor, com o camaleão Chameleon, a rã Bia e o tucano Seu Joaquim. Doze mundos, 36 missões com casos e números (funis, coortes, RICE, tamanho de amostra, unit economics) e um projeto final: a decisão de produto do estúdio, defendida num memorando. Prendendo os papéis no quadro…</p>
    <ol>
{lista}
    </ol>
    <noscript><p>O jogo precisa de JavaScript ligado. / The game needs JavaScript enabled. <a href="ementa/">Ver a ementa / See the syllabus</a> · <a href="aulas/">Ler as aulas / Read the lessons</a></p></noscript>
  </div>
</main>
<div id="anuncio" class="visualmente-oculto" aria-live="polite"></div>
<script type="module" src="js/jogo/app.js"></script>
</body>
</html>
'''
arq = RAIZ / "index.html"
if "--conferir" in sys.argv:
    if not arq.exists() or arq.read_text(encoding="utf-8") != pagina:
        sys.exit("index.html desatualizado: rode python3 ferramentas/gerar_pagina.py")
    print("index.html em dia.")
else:
    arq.write_text(pagina, encoding="utf-8")
    print("index.html gerado.")
