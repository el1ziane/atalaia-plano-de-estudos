Checkpoint! No fim desta semana, qualquer pessoa instala o Atalaia, escreve um YAML e recebe um relatório. É a primeira versão pública, e a primeira impressão é o relatório.

## Um resultado, três leitores

- 🎬 [Python no HTML com o Jinja2](https://www.youtube.com/watch?v=NylaWi4qkYM)
- 📄 [API do Jinja: autoescape](https://jinja.palletsprojects.com/en/stable/api/) (Jinja, em inglês) e [formato JUnit XML](https://github.com/testmoapp/junitxml) (em inglês)

| Formato | Quem lê | O que importa |
|---|---|---|
| HTML | Pessoas | Entender em 10 segundos |
| JSON | Outros programas | Formato estável, com número de versão |
| JUnit XML | GitHub Actions e parecidos | Seguir o formato que eles já conhecem |

Os três saem do **mesmo objeto** da semana 34. Se um relatório precisar calcular algo que os outros não têm, o cálculo está no lugar errado.

**O perigo do HTML.** A amostra mostra dados de verdade. E se um cliente se cadastrou com o nome `<script>…</script>`? O relatório executaria aquilo no navegador de quem abrir. No Jinja, a proteção vem **desligada**:

```python
from jinja2 import Environment

nome = "<script>alert('oi')</script>"
print(Environment().from_string("<td>{{ nome }}</td>").render(nome=nome))
# → <td><script>alert('oi')</script></td>
print(Environment(autoescape=True).from_string("<td>{{ nome }}</td>").render(nome=nome))
# → <td>&lt;script&gt;alert(&#39;oi&#39;)&lt;/script&gt;</td>
```

No SQL da semana 33, você não queria `autoescape`, porque ele estragaria os sinais `<` e `>`. Aqui é obrigatório. **São dois ambientes Jinja diferentes.**

**JUnit XML** nasceu para testes de programas. Cada teste de qualidade vira um `testcase`:

```python
import xml.etree.ElementTree as ET

suite = ET.Element("testsuite", name="pedidos", tests="2", failures="1", errors="0")
ET.SubElement(suite, "testcase", classname="pedidos.valor", name="not_null", time="0.012")
caso = ET.SubElement(suite, "testcase", classname="pedidos.uf", name="accepted_values", time="0.012")
ET.SubElement(caso, "failure", message="3 de 100 linhas fora da lista")
ET.indent(suite)
print(ET.tostring(suite, encoding="unicode"))
# → <testsuite name="pedidos" tests="2" failures="1" errors="0">
# →   <testcase classname="pedidos.valor" name="not_null" time="0.012" />
# →   <testcase classname="pedidos.uf" name="accepted_values" time="0.012">
# →     <failure message="3 de 100 linhas fora da lista" />
# →   </testcase>
# → </testsuite>
```

Repare em `failures` e `errors`: o formato já separa "os dados estão ruins" de "o teste nem rodou". É a quarta situação da semana 31. E o **aviso** não existe no JUnit. Você decide onde ele entra, e escreve.

O GitHub não mostra o XML sozinho; é preciso uma action que o leia. O jeito mais simples de ter algo visível é escrever Markdown no arquivo indicado por [`GITHUB_STEP_SUMMARY`](https://docs.github.com/pt/actions/reference/workflows-and-actions/workflow-commands#adding-a-job-summary).

## O histórico em um SQLite

- 🎬 [Introdução a bancos de dados SQLite com Python](https://www.youtube.com/watch?v=GZGPf1LrLdg)
- 📄 [sqlite3](https://docs.python.org/pt-br/3/library/sqlite3.html) (documentação do Python)

"Falhou" é uma foto. "Está piorando há três semanas" é um filme, e o filme precisa de histórico.

Por que SQLite, e não DuckDB? São usos opostos. O histórico recebe **poucas linhas de cada vez**, muitas vezes ao dia. É o trabalho de um banco de linhas, da semana 25. E ele já vem com o Python.

Um exemplo com um diário de corrida:

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("PRAGMA foreign_keys = ON")
con.executescript("""
    CREATE TABLE treinos (id INTEGER PRIMARY KEY, quando TEXT NOT NULL);
    CREATE TABLE voltas (
        treino_id INTEGER NOT NULL REFERENCES treinos (id),
        numero INTEGER NOT NULL,
        segundos REAL NOT NULL,
        PRIMARY KEY (treino_id, numero)
    );
""")

try:
    with con:
        cur = con.execute("INSERT INTO treinos (quando) VALUES (?)", ("2026-12-28T09:00:00Z",))
        voltas = [(cur.lastrowid, 1, 92.5), (cur.lastrowid, 2, None)]
        con.executemany("INSERT INTO voltas VALUES (?, ?, ?)", voltas)
except sqlite3.IntegrityError as erro:
    print(erro)
# → NOT NULL constraint failed: voltas.segundos

print(con.execute("SELECT count(*) FROM treinos").fetchone())
# → (0,)
```

Três detalhes que evitam dor:

- O `with con:` é uma **transação**: ou tudo é gravado, ou nada. A volta 2 falhou, então o treino também sumiu. Uma execução gravada pela metade seria pior do que nenhuma. Ele **não** fecha a conexão; isso é com você.
- `PRAGMA foreign_keys = ON`: no SQLite as chaves estrangeiras vêm desligadas, e isso vale por conexão.
- Datas em UTC, no formato `2026-12-28T09:00:00Z`. Como texto, elas já ficam na ordem certa.

**O formato vai mudar.** Na versão 0.2 você vai querer uma coluna nova, e o arquivo das pessoas já existe. O SQLite guarda um número para isso, o `PRAGMA user_version`. Grave 1 hoje, e a próxima versão sabe o que precisa atualizar.

**Experimente:** guarde a severidade e a tolerância junto do resultado, ou só a ligação com o teste?

??? tip "Resposta"
    Junto. Se amanhã a tolerância mudar de 1% para 5%, o histórico precisa mostrar a regra que valia **naquele dia**. É a mesma ideia do preço no item do pedido, da modelagem da semana 23.

## O número da versão é uma promessa

- 🎬 [Versionamento semântico (SemVer)](https://www.youtube.com/watch?v=i8cLHU0pNcM)
- 📄 [Versionamento Semântico 2.0.0](https://semver.org/lang/pt-BR/) e [Mantenha um Changelog](https://keepachangelog.com/pt-BR/1.1.0/)

`MAIOR.MENOR.CORREÇÃO`, como em `2.4.1`:

| Mudou | Quando | Quem usa pode atualizar sem medo? |
|---|---|---|
| Correção | Consertou um bug | Sim |
| Menor | Coisa nova, sem quebrar o que existia | Sim |
| Maior | Quebrou algo | Não, precisa ler antes |

Enquanto começa com `0.`, **tudo pode mudar**. É a forma educada de dizer "ainda estou experimentando".

A promessa vale para o que é **público**. No Atalaia, público não é só a função Python. É também o formato do YAML, o JSON do relatório, os nomes dos comandos e o **código de saída** deles. Alguém vai escrever um script que depende de cada um.

O código de saída merece uma decisão agora: `0` quando tudo passou, outro número quando há falha nos dados, e **um diferente** quando o Atalaia não conseguiu rodar. Quem agenda o trabalho reage de formas diferentes aos dois.

O **changelog** conta as mudanças para gente, e não para o Git. "refactor: ajusta runner" não interessa a quem usa. "Corrigido: a tolerância em porcentagem reprovava o valor exato do limite" interessa. Os grupos são: Adicionado, Modificado, Obsoleto, Removido, Corrigido e Segurança.

## Instalação do zero

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Building and publishing a package](https://docs.astral.sh/uv/guides/package/) (uv, em inglês)

No seu computador, tudo funciona, porque tudo já está lá. O erro clássico da primeira versão: os modelos `.sql.j2` e `.html.j2` não entraram no pacote. Teste como uma pessoa nova:

```bash
uv build
unzip -l dist/*.whl
cd "$(mktemp -d)"
uv venv && uv pip install /caminho/para/dist/atalaia-0.1.0-py3-none-any.whl
uv run --no-project atalaia --version
```

Abra a lista do `unzip` e procure os modelos. Depois siga o seu `quickstart.md` **copiando e colando**, sem consertar nada de cabeça.

## Leitura paralela G10: data mesh e produtos de dados

- 🎬 [Data mesh: dados como produto](https://www.youtube.com/watch?v=iUPNT2VSEzk)
- 📄 [Data Mesh Principles and Logical Architecture](https://martinfowler.com/articles/data-mesh-principles.html) (Zhamak Dehghani, em inglês, de quem criou a ideia)

Em empresa grande, um time central de dados vira fila. O **data mesh** propõe dividir, com quatro princípios:

1. **Domínios donos dos dados**: quem entende de vendas cuida dos dados de vendas.
2. **Dado como produto**: com dono, documentação e qualidade prometida para quem usa.
3. **Plataforma self-service**: ferramentas prontas, para cada time não reinventar tudo.
4. **Governança federada**: regras comuns, decididas em conjunto e conferidas por programas.

É uma mudança de **organização**, mais do que de tecnologia. Para uma empresa pequena, costuma ser peso sem retorno.

**Ligue com o Atalaia:** o "contrato" de um produto de dados, da nota G2, pode ser um `checks.yml` publicado junto com a tabela. Escreva a nota `G10`: em qual princípio o Atalaia ajuda mais?

## 🧪 Laboratório: `atalaia-report-html`

Tempo estimado: 3 horas.

1. Crie com `uv init --package --name atalaia-report-html`, `uv add jinja2` e `uv add --dev pytest`.
2. Escreva à mão um `exemplos/resultado.json` com um teste de cada situação: passou, aviso, falhou e erro.
3. Desenhe no papel antes. Em cima, **a resposta**: está tudo bem? Quantas falhas? Depois as falhas, da mais grave para a menos. O que passou fica no fim, recolhido em um `<details>`.
4. Os testes conferem o que não se vê:

    ```python title="tests/test_relatorio.py"
    from atalaia_report_html import gerar

    PERIGO = "<script>alert(1)</script>"


    def resultado(**mudancas):
        base = {"dataset": "pedidos", "teste": "not_null", "situacao": "falhou", "falhas": 1, "total": 10, "amostra": []}
        return base | mudancas


    def test_dado_perigoso_vira_texto():
        html = gerar([resultado(amostra=[{"nome": PERIGO}])])
        assert PERIGO not in html
        assert "&lt;script&gt;" in html


    def test_abre_sem_internet():
        html = gerar([resultado()])
        assert "http://" not in html and "https://" not in html


    def test_lista_vazia_nao_quebra():
        assert "<html" in gerar([])
    ```

    ??? tip "Pista: tema claro e escuro sem JavaScript"
        Defina as cores como variáveis de CSS e troque os valores dentro de `@media (prefers-color-scheme: dark)`. Para celular, não esqueça da `<meta name="viewport">`, e deixe só a tabela rolar para o lado.

    ??? tip "Pista: não use só a cor"
        Verde e vermelho são iguais para muita gente. Escreva a palavra e use um símbolo também.

5. Teste no celular. Tire a captura de tela para o README e publique a `v0.1.0`.

## 🗼 No `atalaia`: sua vez, até a `v0.1.0`

Trabalhe em `feat/semana-38`, um relatório por pull request.

1. JSON primeiro, porque é o mais simples e serve de base. Depois JUnit e HTML.
2. `store.py` com a versão do formato gravada. Teste: gravar, fechar, abrir de novo e ler.
3. `atalaia run checks.yml`, com os códigos de saída decididos e documentados.
4. `docs/quickstart.md` em 5 minutos, com um script que cria os dados de exemplo.
5. Instalação do zero, em uma pasta nova.
6. `CHANGELOG.md`, tag `v0.1.0` e a release no GitHub.
7. Peça para alguém instalar **sem a sua ajuda**. Fique ao lado, em silêncio, e anote onde a pessoa trava. Cada travada é uma issue.

**Antes de seguir para a próxima trilha**, responda sem olhar: por que YAML e não Python? O que se ganha com uma leitura só, e quanto você mediu? Como um plugin é encontrado?

E comemore. Você tem um produto seu, no ar, com versão. 🎉
