"""Transforma o arquivo único do plano nas páginas do site.

O MkDocs chama este arquivo sozinho (veja "hooks" no mkdocs.yml):
  1. on_config lê o plano e as aulas, separa em páginas e monta o menu;
  2. on_files entrega essas páginas ao MkDocs.

Para mudar o plano, edite plano/plano-de-estudos-atalaia.md.
Para mudar uma aula, edite aulas/semana-NNN.md.
"""

import hashlib
import json
import re
import unicodedata
from pathlib import Path

from mkdocs.exceptions import PluginError
from mkdocs.structure.files import File

RAIZ = Path(__file__).resolve().parent.parent
PLANO = RAIZ / "plano" / "plano-de-estudos-atalaia.md"
AULAS = RAIZ / "aulas"

FASES = [
    ("Fase 1: motor e desktop", 0, 12),
    ("Fase 2: servidor", 13, 20),
    ("Fase 3: avançado (opcional)", 21, 22),
    ("Fase 4: sênior", 23, 27),
]
TRILHAS_OPCIONAIS = {"T21", "T22"}

# Como as 10 horas de uma semana se dividem, em minutos (veja "Como ler este plano").
MINUTOS = {"topicos": 120, "exercicios": 300, "projeto": 120, "revisao": 60}
MINUTOS_PARALELA = 120

BLOCOS = {
    "**Tópicos de estudo**": "## 📚 Tópicos de estudo { #topicos }",
    "**Exercícios**": "## ✍️ Exercícios { #exercicios }",
    "**Projeto no Git**": "## 🚀 Projeto no Git { #projeto }",
    "**Perguntas para se testar**": "## 🤔 Perguntas para se testar { #perguntas }",
}

# Textos como "seção 1.1" viram links para a página certa.
REFERENCIAS = {
    r"[Ss]eção 1\.1": "comece/guia-git.md",
    r"[Ss]eção 1\.2": "comece/preparar-computador.md",
    r"[Ss]eção 1\.3": "comece/pacote-de-estudante.md",
    r"[Ss]eção 3\.1": "trilhas/paralelas.md",
    r"[Ss]eção 3\.2": "comece/blog-e-carreira.md",
    r"Apêndice A": "apoio/semana-31.md",
    r"Apêndice B": "apoio/conectores.md",
    r"Apêndice C": "apoio/glossario.md",
    r"Apêndice D": "apoio/colas.md",
}

paginas: dict[str, str] = {}
aulas: dict[str, dict] = {}
revisao: dict[str, dict] = {}
perguntas: dict[int, list] = {}
pratica: dict[int, list] = {}


# ---------- Ajudantes de texto ----------

def dividir(texto, nivel):
    """Separa o texto nos títulos de um nível (2 = ##), ignorando blocos de código."""
    partes, titulo, linhas, cerca = [], None, [], None
    marca = "#" * nivel + " "
    for linha in texto.splitlines():
        abre = re.match(r"\s*(`{3,})", linha)
        if abre:
            if cerca is None:
                cerca = abre[1]
            elif linha.strip() == cerca:
                cerca = None
        if cerca is None and linha.startswith(marca):
            partes.append((titulo, "\n".join(linhas)))
            titulo, linhas = linha[len(marca):].strip(), []
        else:
            linhas.append(linha)
    partes.append((titulo, "\n".join(linhas)))
    return partes


def ajustar_listas(texto):
    """O MkDocs pede linha em branco antes de listas e 4 espaços por nível."""
    saida, cerca = [], None
    item = re.compile(r"^(\s*)([-*]|\d+\.) ")
    for linha in texto.splitlines():
        abre = re.match(r"\s*(`{3,})", linha)
        if abre:
            if cerca is None:
                cerca = abre[1]
            elif linha.strip() == cerca:
                cerca = None
        elif cerca is None:
            achou = item.match(linha)
            if achou:
                anterior = saida[-1] if saida else ""
                if anterior.strip() and not item.match(anterior) and not anterior.startswith(" "):
                    saida.append("")
                linha = "    " * (len(achou[1]) // 2) + linha.lstrip()
        saida.append(linha)
    return "\n".join(saida)


def ligar_referencias(texto, pagina):
    """Cria links nas referências, sem tocar em código, títulos ou links prontos."""
    subir = "../" * pagina.count("/")
    saida, cerca = [], None
    for linha in texto.splitlines():
        abre = re.match(r"\s*(`{3,})", linha)
        if abre:
            cerca = abre[1] if cerca is None else (None if linha.strip() == cerca else cerca)
        elif cerca is None and not linha.startswith("#"):
            pedacos = re.split(r"(`[^`]*`|\[[^\]]*\]\([^)]*\))", linha)
            for i in range(0, len(pedacos), 2):
                for padrao, destino in REFERENCIAS.items():
                    if destino != pagina:
                        pedacos[i] = re.sub(
                            rf"({padrao})(?![\d.]*\d)", rf"[\1]({subir}{destino})", pedacos[i]
                        )
            linha = "".join(pedacos)
        saida.append(linha)
    return "\n".join(saida)


def limpar(texto):
    """Remove a linha horizontal que separava as seções no arquivo único."""
    return re.sub(r"(\n\s*---\s*)+$", "", texto.strip()).strip()


def subir_titulos(texto):
    """### vira ##, para cada página ter uma hierarquia correta de títulos."""
    partes = dividir(texto, 3)
    corpo = partes[0][1]
    for titulo, conteudo in partes[1:]:
        corpo += f"\n\n## {titulo}\n{conteudo}"
    return corpo


def criar(caminho, titulo, corpo, descricao="", topo=""):
    corpo = ligar_referencias(ajustar_listas(limpar(corpo)), caminho)
    cabecalho = "---\n"
    if descricao:
        cabecalho += f"description: {json.dumps(descricao, ensure_ascii=False)}\n"
    cabecalho += "---\n" if descricao else ""
    paginas[caminho] = (cabecalho if descricao else "") + f"# {titulo}\n\n{topo}{corpo}\n"
    return caminho


# ---------- Aulas opcionais ----------

VIDEO = re.compile(r"\[[^\]]+\]\(https://www\.youtube\.com/watch\?v=([\w-]{11})(?:&t=(\d+)s)?\)")
ANO_RECENTE = 2022


def contar(numero, nome):
    """12345 vira '12 mil visualizações'; números pequenos ficam como estão."""
    if numero >= 1_000_000:
        return f"{numero / 1_000_000:.1f} milhões de {nome}".replace(".", ",")
    return f"{numero // 1000} mil {nome}" if numero >= 1000 else f"{numero} {nome}"


def com_dados_do_video(linha, videos, curto=False):
    """Acrescenta canal, ano, público e idioma depois de cada link de vídeo."""
    motivos = []

    def trocar(m):
        v = videos.get(m[1])
        if not v:
            raise PluginError(f"Vídeo fora de aulas/videos.json: {m[0]}")
        if v["ano"] < ANO_RECENTE:
            if "motivo" not in v:
                raise PluginError(f"Vídeo de {v['ano']} sem motivo em aulas/videos.json: {m[0]}")
            motivos.append(v["motivo"])
        if curto:
            return f"{m[0]} ({v['ano']})"
        dados = [v["canal"], str(v["ano"]), contar(v["visualizacoes"], "visualizações")]
        if v["curtidas"]:
            dados.append(contar(v["curtidas"], "curtidas"))
        if v.get("idioma") == "en":
            dados.append("em inglês")
        if m[2]:
            horas, resto = divmod(int(m[2]), 3600)
            minutos, segundos = divmod(resto, 60)
            dados.append(f"começa em {horas}:{minutos:02}:{segundos:02}" if horas else f"começa em {minutos}:{segundos:02}")
        return f"{m[0]} ({', '.join(dados)})"

    linha = VIDEO.sub(trocar, linha)
    if curto or not motivos:
        return linha
    return linha + "".join(f"<br>*Por que um vídeo mais antigo:* {motivo}." for motivo in motivos)


def ler_aula(nome):
    """Lê aulas/<nome>.md e separa os links 🎬 e 📄 de cada assunto."""
    arquivo = AULAS / f"{nome}.md"
    if not arquivo.exists():
        return None
    assuntos, corpo, praticou = [], "", False
    semana = int(nome.split("-")[1])
    videos_conferidos = json.loads((AULAS / "videos.json").read_text(encoding="utf-8"))
    for titulo, texto in dividir(com_exemplos_que_rodam(arquivo.read_text(encoding="utf-8")), 2):
        if titulo is None:
            corpo = texto
            continue
        videos = re.findall(r"(?m)^- 🎬 (.*)$", texto)
        if any(not v.strip() or v.strip() == "VIDEO" for v in videos):
            raise PluginError(f"{arquivo.name}: vídeo por escolher em '{titulo}'")
        leituras = re.findall(r"(?m)^- 📄 (.*)$", texto)
        if "Laboratório" in titulo or titulo.startswith("🗼"):
            ancora = "sua-vez" if titulo.startswith("🗼") else "laboratorio"
            if not praticou:
                corpo += bloco_de_pratica(nome, pratica.get(semana, []))
                praticou = True
        else:
            ancora = f"assunto-{len(assuntos) + 1}"
            if not videos or not leituras:
                raise PluginError(f"{arquivo.name}: falta vídeo ou leitura em '{titulo}'")
            assuntos.append({
                "titulo": titulo, "ancora": ancora, "leituras": leituras,
                "videos": [com_dados_do_video(v, videos_conferidos, curto=True) for v in videos],
            })
            texto = re.sub(r"(?m)^- 🎬 .*$", lambda m: com_dados_do_video(m[0], videos_conferidos), texto)
        corpo += f"\n\n## {titulo} {{ #{ancora} }}\n{texto}"
    return {"assuntos": assuntos, "corpo": corpo}


# ---------- Referências de cada aula ----------

LINK = re.compile(r"\[((?:[^\[\]]|\[[^\]]*\])+)\]\((https?://(?:[^()\s]|\([^()\s]*\))+)\)")
# Começos de título que só repetem quem publicou, quando o nome não é igual ao do autor.
REPETIDOS = {"AWS", "Google SRE", "Google SRE Book", "Google SRE Workbook", "GitHub Docs", "Microsoft Learn", "MDN", "Martin Fowler"}


def ler_fontes():
    fontes = json.loads((AULAS / "fontes.json").read_text(encoding="utf-8"))
    fontes["acesso"] = {int(s): mes for s, mes in fontes["acesso"].items()}
    return fontes


def sem_formato(texto):
    """Título limpo: sem crases nem emojis, e com os sinais do Markdown e do HTML neutralizados."""
    texto = "".join(c for c in texto.replace("`", "") if unicodedata.category(c) not in ("So", "Cf", "Mn", "Sk", "Co"))
    texto = re.sub(r"[&*_\[\]<>|#$~\\{}]", lambda m: f"&#{ord(m[0])};", texto)
    return re.sub(r"\s+", " ", texto).strip()


def pontuar(partes):
    """Junta as partes com ponto. Parte que já termina em ponto, ? ou ! não ganha outro."""
    return " ".join(p if re.search(r"[.?!…]\**$", p) else f"{p}." for p in partes)


def referencia(titulo, url, fontes, acesso):
    """Uma leitura no formato AUTOR. **Título**. Local, ano. Disponível em... Acesso em..."""
    endereco = url.split("://", 1)[1]
    donos = [d for d in fontes["autores"] if endereco.startswith(d)]
    dados = {"autor": fontes["autores"][max(donos, key=len)]} if donos else {}
    for comeco in sorted((c for c in fontes["obras"] if url.startswith(c)), key=len):
        dados |= fontes["obras"][comeco]
    if "autor" not in dados:
        raise PluginError(f"Leitura sem autor em aulas/fontes.json: {url}")
    autor = dados["autor"]
    if "titulo" not in dados:
        antes, dois_pontos, depois = titulo.replace("`", "").partition(": ")
        if dois_pontos and (antes in REPETIDOS or antes.lower() in autor.lower()):
            titulo = depois
        titulo = titulo.replace("`", "")
        # Nomes de módulos e funções (asyncio, st.file_uploader) ficam como são.
        if re.match(r"(?!(?:dbt|kubectl|src|data-diff) )[a-zà-ú]+ ", titulo):
            titulo = titulo[0].upper() + titulo[1:]
    titulo = sem_formato(dados.get("titulo", titulo))
    autor = autor if "," in autor else autor.upper()
    # Projeto que é autor de si mesmo (PyOD, Gitleaks) entra só pelo título.
    texto = [] if sem_formato(autor).lower() == titulo.lower() else [sem_formato(autor)]
    texto += [titulo, f"*In*: **{sem_formato(dados['obra'])}**"] if "obra" in dados else [f"**{titulo}**"]
    local = ", ".join(str(dados[c]) for c in ("local", "ano") if c in dados)
    if local:
        texto.append(local)
    site = endereco.split("/")[0].removeprefix("www.")
    texto += [f"Disponível em: [{site}]({url})", f"Acesso em: {acesso}"]
    return pontuar(texto)


def bloco_de_referencias(aula, semana):
    """Lista, no fim da aula, tudo o que ela indica em 📄 e 🎬."""
    fontes = ler_fontes()
    videos = json.loads((AULAS / "videos.json").read_text(encoding="utf-8"))
    acesso = fontes["acesso"][max(s for s in fontes["acesso"] if s <= semana)]
    leituras, filmes = {}, {}
    for assunto in aula["assuntos"]:
        for titulo, url in LINK.findall("\n".join(assunto["leituras"])):
            leituras.setdefault(url, referencia(titulo, url, fontes, acesso))
        for titulo, url in LINK.findall("\n".join(assunto["videos"])):
            codigo = re.search(r"v=([\w-]{11})", url)[1]
            v = videos[codigo]
            filmes.setdefault(codigo, pontuar([
                sem_formato(v["canal"].upper()), f"**{sem_formato(v.get('titulo', titulo))}**", f"YouTube, {v['ano']}",
                f"Disponível em: [youtube.com](https://www.youtube.com/watch?v={codigo})", f"Acesso em: {acesso}",
            ]))

    def lista(itens):
        return "\n".join(f"- {i}" for i in sorted(itens.values(), key=str.casefold))

    return (
        "\n\n## 📚 Referências { #referencias }\n\n"
        "As explicações desta aula se baseiam nas leituras abaixo. Os vídeos são material de apoio.\n\n"
        f"**Leituras**\n\n{lista(leituras)}\n\n**Vídeos**\n\n{lista(filmes)}\n"
    )


# ---------- Prática no navegador ----------

# Exemplo de aula com o botão "Editar e rodar": um comentário na linha de cima.
EXEMPLO = re.compile(r"(?ms)^( *)<!-- rodar -->\n\1```(python|sql)[^\n]*\n(.*?)^\1```$")


def com_exemplos_que_rodam(texto):
    """Troca o comentário <!-- rodar --> por uma classe no bloco de código."""
    return re.sub(r"(?m)^( *)<!-- rodar -->\n\1```(python|sql)(.*)$", r"\1```{ .\2 .rodar .em-\2\3 }", texto)


def ler_pratica():
    """Lê aulas/pratica.md e devolve {semana: [exercício]}."""
    saida = {}
    for titulo, corpo in dividir((AULAS / "pratica.md").read_text(encoding="utf-8"), 2)[1:]:
        semana, lista = int(titulo.removeprefix("Semana ")), []
        for nome, texto in dividir(corpo, 3)[1:]:
            blocos = {
                (m[2].split() or ["inicio"])[0]: (m[1], m[2], m[3])
                for m in re.finditer(r"(?ms)^```(python|sql)([^\n]*)\n(.*?)^```$", texto)
            }
            linguagem = blocos["inicio"][0] if "inicio" in blocos else None
            if linguagem is None or not {"solucao", *(["testes"] if linguagem == "python" else [])} <= blocos.keys():
                raise PluginError(f"pratica.md, semana {semana}: falta um bloco em '{nome}'")
            e = {"titulo": nome, "linguagem": linguagem, "enunciado": texto[: texto.index("```")].strip()}
            e |= {chave: conteudo for chave, (_, _, conteudo) in blocos.items()}
            e["ordem"] = "ordem" in blocos["solucao"][1]
            e["nomes"] = re.findall(r"(?m)^-- (.+)$", e.get("conferir", ""))
            e["nomes"] = [n[0].upper() + n[1:] for n in e["nomes"]]
            if len(e["nomes"]) != e.get("conferir", "").count(";"):
                raise PluginError(f"pratica.md, semana {semana}: cada comando de 'conferir' precisa de um comentário em '{nome}'")
            lista.append(e)
        saida[semana] = lista
    return saida


def id_da_pratica(nome, exercicio):
    return f"pratica:{nome}:{hashlib.sha1(exercicio['titulo'].encode()).hexdigest()[:8]}"


TABELAS = """??? note "Tabelas que já estão prontas"
    Cada vez que você roda, o banco começa do zero com estas tabelas, todas inventadas. Para espiar uma, rode `FROM pedidos LIMIT 5;`.

    | Tabela | Colunas |
    |---|---|
    | `clientes` | `id`, `nome`, `cidade` |
    | `pedidos` | `id`, `cliente_id`, `dia`, `valor`, `cupom` |
    | `vendas` (10 mil linhas) | `id`, `dia`, `cidade`, `produto`, `quantidade`, `preco` |
    | `pagamentos` | `pedido_id`, `pago` |
    | `cadastro` | `id`, `email`, `atualizado` |
    | `vendas_ruins` | `id`, `cliente_id`, `email`, `valor`, `dia` |

"""


def bloco_de_pratica(nome, exercicios):
    if not exercicios:
        return ""
    sql = exercicios[0]["linguagem"] == "sql"
    motor = "DuckDB (cerca de 9 MB)" if sql else "Python (cerca de 7 MB)"
    texto = (
        "\n\n## ⌨️ Pratique aqui { #pratique }\n\n"
        "Escreva e rode o código nesta página. **Conferir** corrige na hora e diz o que falta. "
        f"No primeiro clique, o navegador baixa o {motor}; depois ele fica guardado. "
        "O seu código em andamento fica salvo neste navegador.\n\n"
        "É um aquecimento: o laboratório e o projeto continuam no VS Code.\n\n"
    ) + (TABELAS if sql else "")
    for numero, e in enumerate(exercicios, start=1):
        solucao = "\n".join("    " + linha if linha else "" for linha in e["solucao"].rstrip().splitlines())
        texto += (
            f"### {numero}. {e['titulo']} {{ #pratica-{numero} }}\n\n{e['enunciado']}\n\n"
            f'<div class="pratica" data-id="{id_da_pratica(nome, e)}" data-linguagem="{e["linguagem"]}" '
            f'data-titulo="{e["titulo"]}" markdown>\n\n'
            f"```{e['linguagem']}\n{e['inicio']}```\n\n</div>\n\n"
            f'??? success "Uma solução (abra só depois de tentar)"\n    ```{e["linguagem"]}\n{solucao}\n    ```\n\n'
        )
    return texto


def correcoes(trilhas):
    """O que o navegador precisa para corrigir, usado por docs/assets/js/pratica.js."""
    saida, nomes = {}, {s["inicio"]: s["id"] for t in trilhas for s in t["semanas"]}
    for semana, exercicios in pratica.items():
        if nomes.get(semana) not in aulas:
            raise PluginError(f"pratica.md: a semana {semana} não tem aula")
        for e in exercicios:
            campos = ("testes",) if e["linguagem"] == "python" else ("solucao", "conferir", "ordem", "nomes")
            saida[id_da_pratica(nomes[semana], e)] = {c: e[c] for c in campos if c in e}
    return saida


def tabela_de_estudo(aula, endereco):
    """Tabela com vídeo e leitura de cada assunto, mostrada na página da semana."""
    # Só os links entram na tabela; os comentários ficam na aula.
    so_links = lambda itens: "<br>".join(
        link for item in itens for link in re.findall(r"\[[^\]]+\]\([^)]+\)(?: \(\d{4}\))?", item)
    ) or "Sem vídeo só sobre este assunto"
    linhas = [
        f"| [{a['titulo']}]({endereco}#{a['ancora']}) | {so_links(a['videos'])} | {so_links(a['leituras'])} |"
        for a in aula["assuntos"]
    ]
    return (
        "\n\n### 🎬 Ver e ler, por assunto { #ver-e-ler }\n\n"
        "Escolha o caminho que preferir. Clicar no assunto abre a explicação da "
        f"[aula opcional]({endereco}), que também tem um [laboratório passo a passo]({endereco}#laboratorio).\n\n"
        "| Assunto | 🎬 Vídeo | 📄 Leitura |\n|---|---|---|\n" + "\n".join(linhas) + "\n\n"
    )


def paginas_do_curso(trilhas):
    """Cria a página inicial do curso e uma página por aula."""
    menu, tabela = ["curso/index.md", pagina_de_certificados(trilhas)], "| Semana | Aula | Laboratório |\n|---|---|---|\n"
    for trilha in trilhas:
        filhos = []
        for s in trilha["semanas"]:
            if s["id"] not in aulas:
                continue
            numero = s["inicio"]
            caminho = f"curso/aula-{numero:03d}.md"
            semana = f"../{s['url'][:-1]}.md"
            topo = (
                f'<p class="ficha" markdown><span>Leitura opcional</span>'
                f"<span markdown>[Exercícios e projeto da semana {numero}]({semana})</span></p>\n\n"
            )
            fim = f"\n\n[Voltar à semana {numero} e marcar o que concluí]({semana}){{ .md-button .md-button--primary }}"
            criar(caminho, f"Aula {numero}: {s['tema']}", aulas[s["id"]]["corpo"] + bloco_de_certificados(numero, s["fim"])
                  + bloco_de_referencias(aulas[s["id"]], numero) + fim,
                  f"Aula opcional da semana {numero}: {s['tema']}.", topo)
            tabela += f"| {numero} | [{s['tema']}](aula-{numero:03d}.md) | [Abrir](aula-{numero:03d}.md#laboratorio) |\n"
            filhos.append({f"{numero}. {s['tema']}": caminho})
        if filhos:
            menu.append({f"{trilha['codigo']}: {trilha['nome']}": filhos})
    abertura = (AULAS / "index.md").read_text(encoding="utf-8").replace("[[AULAS]]", tabela)
    criar("curso/index.md", "Curso Atalaia", abertura, "Aulas opcionais com explicações, vídeos, leituras e laboratórios.")
    return menu


# ---------- Cursos com certificado ----------

PACOTE = "Incluído nos 3 meses do pacote de estudante"


def ler_certificados():
    """Lê aulas/certificados.json e confere os campos obrigatórios."""
    dados = json.loads((AULAS / "certificados.json").read_text(encoding="utf-8"))
    for c in dados["cursos"]:
        for campo in ("nome", "quem", "url", "preco", "idioma", "prova", "semanas"):
            if not c.get(campo):
                raise PluginError(f"certificados.json: falta '{campo}' em {c.get('nome', '?')}")
        if not c["url"].startswith("https://") or any(a > b for a, b in c["semanas"]):
            raise PluginError(f"certificados.json: endereço ou semanas erradas em {c['nome']}")
    return dados


def cursos_da_semana(inicio, fim):
    cursos = [c for c in ler_certificados()["cursos"] if any(a <= fim and b >= inicio for a, b in c["semanas"])]
    # Primeiro os gratuitos, depois os do pacote de estudante e os pagos; em cada grupo, português antes.
    ordem = {"Gratuito": 0, PACOTE: 1}
    return sorted(cursos, key=lambda c: (ordem.get(c["preco"], 2), c["idioma"] != "português"))


def lista_de_cursos(cursos):
    linhas = []
    for c in cursos:
        dados = ", ".join(x for x in (c["quem"], f"em {c['idioma']}", c.get("horas")) if x)
        nota = f" {c['nota']}" if c.get("nota") else ""
        linhas.append(f"- {'🎟️' if c['preco'] == PACOTE else '🎓'} [{c['nome']}]({c['url']}) ({dados})<br>**{c['preco']}**, com {c['prova']}.{nota}")
    return "\n".join(linhas)


def bloco_de_certificados(inicio, fim):
    cursos = cursos_da_semana(inicio, fim)
    if not cursos:
        return ""
    return (
        "\n\n## 🎓 Cursos com certificado { #certificados }\n\n"
        "São opcionais. Se quiser um certificado sobre o assunto desta aula, escolha **um**. "
        "Preços e regras mudam: confira no site antes de começar."
        + (" O 🎟️ marca os cursos do DataCamp, incluídos no [pacote de estudante](../comece/pacote-de-estudante.md)."
           if any(c["preco"] == PACOTE for c in cursos) else "")
        + "\n\n"
        + lista_de_cursos(cursos)
        + "\n\n[Ver todos os cursos com certificado](certificados.md)\n"
    )


def pagina_de_certificados(trilhas):
    dados = ler_certificados()
    dia = "/".join(reversed(dados["conferido_em"].split("-")))
    texto = (AULAS / "certificados.md").read_text(encoding="utf-8").replace("[[DIA]]", dia)
    listas = ""
    for t in trilhas:
        cursos = cursos_da_semana(t["inicio"], t["fim"])
        if cursos:
            listas += f"\n\n### {t['codigo']}: {t['nome']}\n\n" + lista_de_cursos(cursos)
    criar("curso/certificados.md", "Cursos com certificado", texto.replace("[[CURSOS]]", listas),
          "Cursos gratuitos ou baratos, com certificado, para cada trilha do plano.")
    return "curso/certificados.md"


# ---------- Revisão espaçada ----------

def ler_perguntas():
    """Lê aulas/revisao.md e devolve {semana: [(começo do tópico, pergunta, resposta)]}."""
    texto = (AULAS / "revisao.md").read_text(encoding="utf-8")
    saida = {}
    for titulo, corpo in dividir(texto, 2)[1:]:
        saida[int(titulo.removeprefix("Semana "))] = [
            (topico, re.search(r"(?m)^P: (.+)$", c)[1], re.search(r"(?m)^R: (.+)$", c)[1])
            for topico, c in dividir(corpo, 3)[1:]
        ]
    return saida


def ler_flashcards():
    """Lê aulas/flashcards.md e devolve {semana: [{p, r}]}."""
    saida = {}
    for titulo, corpo in dividir((AULAS / "flashcards.md").read_text(encoding="utf-8"), 2)[1:]:
        cartoes = []
        for linha in filter(None, corpo.splitlines()):
            achou = re.fullmatch(r"- (.+?) :: (.+)", linha)
            if not achou:
                raise PluginError(f"flashcards.md, {titulo}: linha fora do formato: {linha}")
            cartoes.append({"p": achou[1], "r": achou[2]})
        saida[int(titulo.removeprefix("Semana "))] = cartoes
    return saida


def baralhos(trilhas):
    """Junta as perguntas da revisão e os cartões curtos em um baralho por semana."""
    curtos, saida = ler_flashcards(), {}
    semanas = [s for t in trilhas for s in t["semanas"]]
    perdidas = curtos.keys() - {s["inicio"] for s in semanas}
    if perdidas:
        raise PluginError(f"flashcards.md: semanas que não existem no plano: {sorted(perdidas)}")
    for s in semanas:
        cartoes = curtos.get(s["inicio"], []) + [{"p": p, "r": r} for _, p, r in perguntas.get(s["inicio"], [])]
        for c in cartoes:
            c["id"] = hashlib.sha1((s["id"] + c["p"]).encode()).hexdigest()[:8]
        if cartoes:
            saida[s["id"]] = cartoes
    return saida


def cartoes_da_semana(topicos, escritas, numero, url):
    """Um cartão de revisão por tópico, com a pergunta escrita ou uma geral."""
    sobras = list(escritas)
    for chave, texto in topicos.items():
        cartao = {"topico": re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", texto).replace("**", ""), "semana": numero, "url": url}
        for item in sobras:
            if texto.startswith(item[0]):
                cartao |= {"pergunta": item[1], "resposta": item[2]}
                sobras.remove(item)
                break
        revisao[chave] = cartao
    if sobras:
        raise PluginError(f"revisao.md, semana {numero}: tópico não encontrado no plano: {sobras[0][0]}")


# ---------- Itens que dá para marcar ----------

def repartir(total, partes):
    """Divide minutos em partes inteiras, sem perder nenhum."""
    base, sobra = divmod(total, partes)
    return [base + (i < sobra) for i in range(partes)]


def marcar_itens(corpo, nome, semanas):
    """Põe uma caixa em cada tópico e exercício. Devolve o texto e os minutos por item."""
    itens, topicos, textos = {}, {}, {}

    def caixa(texto, minutos):
        codigo = hashlib.sha1(texto.encode()).hexdigest()[:8]
        chave = f"{nome}:{codigo}"
        if chave in itens:
            raise PluginError(f"Item repetido em {nome}: {texto}")
        itens[chave] = minutos
        rotulo = re.sub(r"[*`\"<>&]", "", re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", texto))[:90]
        textos[chave] = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", texto).replace("**", "")
        return f'<input type="checkbox" class="feito" id="item-{codigo}" data-item="{chave}" aria-label="Concluído: {rotulo}"> {texto}'

    def bloco(texto, ancora, padrao, minutos):
        inicio = texto.index(f"{{ #{ancora} }}")
        proximo = re.search(r"(?m)^## ", texto[inicio:])
        fim = inicio + proximo.start() if proximo else len(texto)
        trecho = texto[inicio:fim]
        achados = re.findall(padrao, trecho)
        normais = [t for _, t in achados if "paralela" not in t]
        tempos = iter(repartir(minutos * semanas, len(normais)) if normais else [])

        def trocar(m):
            tempo = MINUTOS_PARALELA if "paralela" in m[2] else next(tempos)
            texto_marcado = caixa(m[2], tempo)
            if ancora == "topicos":
                topicos[next(reversed(itens))] = m[2]
            return m[1] + texto_marcado

        return texto[:inicio] + re.sub(padrao, trocar, trecho) + texto[fim:]

    corpo = bloco(corpo, "topicos", r"(?m)^(- )(.+)$", MINUTOS["topicos"])
    corpo = bloco(corpo, "exercicios", r"(?m)^(\d+\. )(.+)$", MINUTOS["exercicios"])
    fechamento = (
        "\n\n## ✅ Fechamento da semana { #fechamento }\n\n"
        f"- {caixa('Publiquei o projeto no Git', MINUTOS['projeto'] * semanas)}\n"
        f"- {caixa('Escrevi no diário de estudos e revisei a semana', MINUTOS['revisao'] * semanas)}\n"
    )
    return corpo, itens, fechamento, topicos, textos


# ---------- Páginas de trilhas e semanas ----------

def pagina_da_semana(titulo, corpo, trilha):
    achou = re.match(r"Semanas? (\d+)(?:–(\d+))?: (.*)", titulo)
    inicio, fim, tema = int(achou[1]), int(achou[2] or achou[1]), achou[3]
    checkpoint = "(checkpoint)" in tema
    tema = tema.replace("(checkpoint)", "").strip()
    nome = f"semana-{inicio:03d}" + (f"-{fim:03d}" if fim != inicio else "")
    rotulo = f"Semana {inicio}" if inicio == fim else f"Semanas {inicio} e {fim}"

    simples = re.search(r"\*\*Em palavras simples:\*\* (.*)", corpo)
    if not simples:
        raise PluginError(f"Falta a linha 'Em palavras simples' em: {titulo}")
    corpo = corpo.replace(
        simples[0], f'!!! quero "Em palavras simples"\n    {simples[1]}', 1
    )
    for antes, depois in BLOCOS.items():
        corpo = re.sub(rf"(?m)^{re.escape(antes)}$", f"{depois}\n", corpo)
    corpo = re.sub(r"(?m)^\*\*Pacote de estudante:\*\* (.*)$", lambda m: f'!!! tip "Pacote de estudante"\n    {m[1][0].upper()}{m[1][1:]}', corpo)
    corpo = re.sub(r"(?m)^\*\*Checkpoint:\*\* (.*)$", r'!!! success "Checkpoint da trilha"\n    \1', corpo)
    corpo = re.sub(r"(?m)^\*\*Post no blog:\*\* (.*)$", r'!!! note "Post no blog"\n    \1', corpo)

    corpo, itens, fechamento, topicos, textos = marcar_itens(corpo, nome, fim - inicio + 1)
    aula = ler_aula(nome)
    if aula:
        aulas[nome] = aula
        endereco = f"../../curso/aula-{inicio:03d}.md"
        estudo = tabela_de_estudo(aula, endereco)
        if cursos_da_semana(inicio, fim):
            estudo += f"🎓 Quer um certificado sobre este assunto? Veja os [cursos sugeridos]({endereco}#certificados).\n\n"
        if inicio in pratica:
            estudo += f"⌨️ Quer treinar antes dos exercícios? [Pratique no navegador]({endereco}#pratique), com correção na hora.\n\n"
        corpo = corpo.replace("## ✍️ Exercícios", estudo + "## ✍️ Exercícios", 1)

    codigo, nome_trilha = trilha["codigo"], trilha["nome"]
    horas = f"{sum(itens.values()) // 60} h"
    topo = (
        f'<p class="ficha"><a href="../">{codigo}: {nome_trilha}</a>'
        f"<span>{horas} de estudo</span>"
        + ("<span>Fim da trilha</span>" if checkpoint else "")
        + "</p>\n\n"
    )
    corpo = limpar(corpo) + fechamento + f'\n\n<div class="concluir" data-semana="{nome}"></div>'
    caminho = f"trilhas/{codigo.lower()}/{nome}.md"
    criar(caminho, f"{rotulo}: {tema}", corpo, simples[1], topo)
    cartoes_da_semana(topicos, perguntas.get(inicio, []), inicio, caminho[:-3] + "/")
    trilha["semanas"].append(
        {"id": nome, "rotulo": rotulo, "tema": tema, "url": caminho[:-3] + "/", "inicio": inicio, "fim": fim, "itens": itens, "topicos": list(topicos)}
    )
    # Usado pelo painel "Hoje": um arquivo pequeno por semana, para a capa abrir rápido.
    tipos = lambda chave, i: "Estudar" if chave in topicos else "Fechar a semana" if i >= len(itens) - 2 else "Fazer o exercício"
    paginas[f"assets/semanas/{nome}.json"] = json.dumps({
        "itens": [{"id": c, "tipo": tipos(c, i), "texto": textos[c]} for i, c in enumerate(itens)],
        "aula": f"curso/aula-{inicio:03d}/",
        "praticas": [id_da_pratica(nome, e) for e in pratica.get(inicio, [])],
    }, ensure_ascii=False)
    return {f"{inicio}. {tema}" if inicio == fim else f"{inicio}–{fim}. {tema}": caminho}


def pagina_da_trilha(titulo, corpo):
    achou = re.match(r"(T\d+): (.*?) \(semanas? (\d+)(?:–(\d+))?\)", titulo)
    codigo, nome, inicio, fim = achou.groups()
    fim = fim or inicio
    periodo = f"semana {inicio}" if inicio == fim else f"semanas {inicio} a {fim}"
    trilha = {"codigo": codigo, "opcional": codigo in TRILHAS_OPCIONAIS, "nome": nome, "inicio": int(inicio), "fim": int(fim), "semanas": []}
    blocos = dividir(corpo, 4)
    filhos = [pagina_da_semana(t, c, trilha) for t, c in blocos[1:]]

    abertura = blocos[0][1].replace(
        "**Recursos sugeridos** (legenda no início desta seção):",
        "## 🎒 Recursos sugeridos { #recursos }\n\n[O que significam os símbolos](../index.md#como-ler-os-recursos)\n",
    )
    # A tabela-resumo do arquivo ganha links para cada semana.
    projetos = {
        int(m[1]): m[2].strip()
        for m in re.finditer(r"(?m)^\| (\d+)[^|]*\|[^|]*\|([^|]*)\|$", abertura)
    }
    abertura = re.sub(r"(?m)^\| Semanas?.*\n(?:\|.*\n?)+", "", abertura)
    tabela = "## 🗓️ Semanas { #semanas }\n\n| Semana | Tema | Projeto no Git |\n|---|---|---|\n"
    if not projetos:
        tabela = "## 🗓️ Semanas { #semanas }\n\n| Semana | Tema |\n|---|---|\n"
    for s in trilha["semanas"]:
        numero = str(s["inicio"]) if s["inicio"] == s["fim"] else f"{s['inicio']}–{s['fim']}"
        tabela += f"| {numero} | [{s['tema']}]({s['id']}.md) |"
        tabela += f" {projetos.get(s['inicio'], '')} |\n" if projetos else "\n"
    topo = (
        f'<p class="ficha"><span>{periodo.capitalize()}</span></p>\n\n'
        f'<div class="barra-trilha" data-trilha="{codigo}"></div>\n\n'
    )
    caminho = f"trilhas/{codigo.lower()}/index.md"
    criar(caminho, f"{codigo}: {nome}", tabela + "\n\n" + limpar(abertura), f"Trilha {codigo}: {nome}, {periodo}.", topo)
    return trilha, {f"{codigo}: {nome}": [caminho, *filhos]}


# ---------- Montagem ----------

def montar():
    paginas.clear()
    aulas.clear()
    revisao.clear()
    perguntas.clear()
    perguntas.update(ler_perguntas())
    pratica.clear()
    pratica.update(ler_pratica())
    secoes = {t: c for t, c in dividir(PLANO.read_text(encoding="utf-8"), 2) if t}

    def pegar(comeco):
        for titulo, corpo in secoes.items():
            if titulo.startswith(comeco):
                return corpo
        raise PluginError(f"Seção não encontrada no plano: {comeco}")

    # Comece aqui
    criar("comece/como-ler.md", "Como usar este plano", pegar("Como ler este plano") + "\n\n## Rotina e obstáculos\n\n" + limpar(pegar("6. Rotina")))
    criar("comece/regras.md", "Regras do jogo", subir_titulos(pegar("1. Regras")))
    criar("comece/preparar-computador.md", "Preparando o computador", subir_titulos(pegar("1.2 Preparando")))
    criar("comece/pacote-de-estudante.md", "Pacote de estudante do GitHub", subir_titulos(pegar("1.3 Pacote")))
    criar("comece/guia-git.md", "Guia de publicação no Git", subir_titulos(pegar("1.1 Guia")))

    # Mapa e seções transversais
    mapa = dividir(pegar("3. Mapa"), 3)
    paralelas = next(c for t, c in mapa if t and t.startswith("3.1"))
    blog = next(c for t, c in mapa if t and t.startswith("3.2"))
    criar("trilhas/paralelas.md", "Trilhas paralelas", paralelas)
    criar("comece/blog-e-carreira.md", "Blog e carreira", blog)

    trilhas, menu_trilhas = [], []
    partes = dividir(pegar("4. Trilhas"), 3)
    for titulo, corpo in partes[1:]:
        trilha, item = pagina_da_trilha(titulo, corpo)
        trilhas.append(trilha)
        menu_trilhas.append(item)

    tabela = mapa[0][1].replace("#### Mapa até", "## Mapa até")
    for t in trilhas:
        tabela = tabela.replace(f"| {t['codigo']} |", f"| [{t['codigo']}]({t['codigo'].lower()}/index.md) |")
    criar("trilhas/index.md", "Mapa das trilhas", limpar(tabela) + "\n\n## Como ler os recursos\n\n" + limpar(partes[0][1]))

    # Projeto (decisões de tecnologia), uma página por assunto
    decisoes = dividir(pegar("2. Decisões"), 3)
    nomes = ["react", "ferramentas", "execucao", "servidor", "openmetadata-dbt", "java", "benchmark", "performance"]
    if len(nomes) != len(decisoes) - 1:
        raise PluginError("A seção 2 mudou: atualize a lista 'nomes' em ganchos/plano.py")
    menu_projeto = ["projeto/index.md"]
    criar("projeto/index.md", "Decisões de tecnologia", decisoes[0][1])
    for nome, (titulo, corpo) in zip(nomes, decisoes[1:]):
        menu_projeto.append(criar(f"projeto/{nome}.md", titulo, corpo))
    menu_projeto.append(criar("projeto/marcos.md", "Marcos do produto", pegar("5. Marcos")))
    menu_projeto.append(criar("projeto/riscos.md", "Riscos e como evitá-los", pegar("7. Riscos")))

    # Apoio
    criar("apoio/glossario.md", "Glossário para quem está começando", subir_titulos(pegar("Apêndice C")))
    criar("apoio/colas.md", "Colas rápidas", re.sub(r"(?m)^## D\.\d ", "## ", subir_titulos(pegar("Apêndice D"))))
    criar("apoio/semana-31.md", "Semana 31 em detalhe", re.sub(r"(?m)^## A\.\d ", "## ", subir_titulos(pegar("Apêndice A"))))
    criar("apoio/conectores.md", "Lista de conectores", subir_titulos(pegar("Apêndice B")))

    # Usado pela barra de progresso (docs/assets/js/progresso.js)
    paginas["assets/revisao.json"] = json.dumps(revisao, ensure_ascii=False)
    paginas["assets/pratica.json"] = json.dumps(correcoes(trilhas), ensure_ascii=False)
    paginas["assets/flashcards.json"] = json.dumps(baralhos(trilhas), ensure_ascii=False)
    paginas["assets/trilhas.json"] = json.dumps(trilhas, ensure_ascii=False)

    menu_fases = [{nome: menu_trilhas[a : b + 1]} for nome, a, b in FASES]
    return [
        {"Início": "index.md"},
        {"Comece aqui": ["comece/como-ler.md", "comece/preparar-computador.md", "comece/regras.md", "comece/guia-git.md", "comece/pacote-de-estudante.md", "comece/blog-e-carreira.md"]},
        {"Trilhas": ["trilhas/index.md", *menu_fases, "trilhas/paralelas.md"]},
        {"Curso": paginas_do_curso(trilhas)},
        {"Revisão": ["revisao.md", "flashcards.md"]},
        {"Meu progresso": "progresso.md"},
        {"O projeto": menu_projeto},
        {"Apoio": ["apoio/glossario.md", "apoio/colas.md", "apoio/semana-31.md", "apoio/conectores.md"]},
    ]


def versao_dos_arquivos():
    """Muda quando um estilo, um script ou a prática muda."""
    soma = hashlib.sha1((AULAS / "pratica.md").read_bytes())
    for arquivo in sorted((RAIZ / "docs" / "assets").rglob("*")):
        if arquivo.is_file():
            soma.update(arquivo.read_bytes())
    return soma.hexdigest()[:8]


def on_config(config):
    config.nav = montar()
    # Com "?v=..." no endereço, o navegador não mistura o visual antigo com a página nova.
    versao = versao_dos_arquivos()
    config.extra_css = [f"{c.split('?')[0]}?v={versao}" for c in config.extra_css]
    config.extra_javascript = [f"{str(j).split('?')[0]}?v={versao}" for j in config.extra_javascript]
    return config


def on_files(files, config):
    for caminho, conteudo in paginas.items():
        files.append(File.generated(config, caminho, content=conteudo))
    return files
