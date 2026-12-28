A especificação da semana passada é só um pedido. Esta semana você escreve o tradutor: entra a regra em YAML, sai um texto SQL pronto para rodar. Programa que traduz de uma linguagem para outra é um **compilador**.

O exemplo da aula é a regra `tamanho_minimo` ("o nome deve ter pelo menos 3 letras"). As cinco regras do plano são suas.

## Jinja: um texto com lacunas

- 🎬 [Jinja2 Templates for Beginners](https://www.youtube.com/watch?v=eghZ5Q0GPhs)
- 📄 [Template Designer Documentation](https://jinja.palletsprojects.com/en/stable/templates/) (Jinja, em inglês)

O **Jinja** preenche modelos de texto. `{{ }}` escreve um valor; `{% %}` é um comando, como `if` e `for`; `{# #}` é um comentário.

```python
from jinja2 import Environment, StrictUndefined

ambiente = Environment(undefined=StrictUndefined, trim_blocks=True, lstrip_blocks=True)
modelo = ambiente.from_string("""\
SELECT COUNT(*) AS falhas
FROM {{ tabela }}
WHERE length({{ coluna }}) < {{ minimo }}
{% if filtro %}
  AND {{ filtro }}
{% endif %}""")

print(modelo.render(tabela="clientes", coluna="nome", minimo=3, filtro=None))
# → SELECT COUNT(*) AS falhas
# → FROM clientes
# → WHERE length(nome) < 3
```

**Ligue sempre o `StrictUndefined`.** Sem ele, uma variável esquecida vira um texto vazio, e o SQL sai errado sem ninguém avisar:

```python
print(repr(Environment().from_string("WHERE x < {{ minino }}").render(minimo=3)))
# → 'WHERE x < '

try:
    ambiente.from_string("WHERE x < {{ minino }}").render(minimo=3)
except Exception as erro:
    print(erro)
# → 'minino' is undefined
```

O `minino` com a letra trocada passou direto no primeiro caso.

**Experimente:** com o modelo acima, uma pessoa com `nome` vazio (`NULL`) é contada como falha?

??? tip "Resposta"
    Não. `length(NULL)` é `NULL`, e `NULL < 3` não é verdadeiro. É a lógica de três valores da semana 20. Decida **de propósito**: na maioria das ferramentas, só o teste `not_null` reclama de vazio, e os outros ignoram. Assim um problema aparece uma vez só. Escreva a sua escolha na documentação.

## O nome da coluna é perigoso

- 🎬 [SQL Injection: o que é e como prevenir](https://www.youtube.com/watch?v=K3ZP1gAY7lg) (o mesmo da semana 26)
- 📄 [SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html) (OWASP, em inglês)

O modelo acima cola textos dentro do SQL. Você já sabe, da semana 26, onde isso acaba. Aqui há dois tipos de lacuna, com proteções diferentes:

| O que entra | Exemplo | Proteção |
|---|---|---|
| **Identificador**: nome de tabela ou coluna | `data de nascimento` | Aspas duplas, dobrando as de dentro |
| **Valor**: número, texto, data | `D'Ávila` | Parâmetro (`?`) ou aspas simples, dobrando as de dentro |

O SQLGlot, do próximo tópico, sabe fazer os dois:

```python
from sqlglot import exp

print(exp.to_identifier('nome "social"', quoted=True).sql("duckdb"))
# → "nome ""social"""

print(exp.Literal.string("D'Ávila").sql("duckdb"))
# → 'D''Ávila'
```

No Jinja, a proteção pode virar um filtro. Você cria a função e registra:

```python
ambiente.filters["coluna"] = lambda nome: exp.to_identifier(nome, quoted=True).sql("duckdb")
print(ambiente.from_string("length({{ nome | coluna }})").render(nome="nome completo"))
# → length("nome completo")
```

O problema do filtro é que dá para **esquecer** de usar. Por isso escreva um teste que passa uma coluna com aspas por **todos** os modelos, e não só por um.

## SQLGlot: entender o SQL

- 🎬 [What is SQLGlot? Quick Start Guide](https://www.youtube.com/watch?v=SDPtfY6fWmQ)
- 📄 [SQLGlot](https://github.com/tobymao/sqlglot) (README oficial, em inglês)

Para o Jinja, SQL é texto qualquer. O **SQLGlot** lê o SQL e monta uma **árvore**: isto é um `SELECT`, estas são as colunas, este é o filtro. Com a árvore ele consegue conferir a sintaxe e traduzir de um banco para outro (cada banco fala um **dialeto**).

```python
import sqlglot

origem = "SELECT COUNT(*) FILTER (WHERE NOT regexp_matches(cep, '^[0-9]{8}$')) FROM t"
print(sqlglot.transpile(origem, read="duckdb", write="postgres")[0])
# → SELECT COUNT(*) FILTER(WHERE NOT cep ~ '^[0-9]{8}$') FROM t
```

A função `regexp_matches` virou o operador `~`, que é como o PostgreSQL faz. Agora o lado que ninguém conta: **a tradução pode sair errada**.

```python
print(sqlglot.transpile("SELECT approx_count_distinct(id) FROM t", read="duckdb", write="postgres")[0])
# → SELECT APPROX_DISTINCT(id) FROM t
```

O PostgreSQL não tem nenhuma função `APPROX_DISTINCT`. O texto parece bom e só falha na hora de rodar. Para os casos que o SQLGlot **sabe** que não consegue, peça um erro em vez de um aviso:

```python
from sqlglot import ErrorLevel

try:
    sqlglot.transpile("SELECT TRY_CAST(x AS INTEGER) FROM t", read="duckdb", write="postgres",
                      unsupported_level=ErrorLevel.RAISE)
except sqlglot.errors.UnsupportedError as erro:
    print(erro)
# → TRY_CAST is unsupported. CAST may not return NULL on conversion failure.
```

Mesmo assim, o caso do `APPROX_DISTINCT` passa. A única prova é **rodar nos dois bancos e comparar os resultados**.

Os dois juntos fazem uma boa dupla: o Jinja escreve, porque o modelo é fácil de ler e outra pessoa consegue contribuir; o SQLGlot confere e traduz.

## Testar um tradutor

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Fixtures temporárias no pytest](https://docs.pytest.org/en/stable/how-to/tmp_path.html) (documentação oficial, em inglês)

Um **snapshot** é uma foto do resultado, guardada em um arquivo. O teste compara o SQL de hoje com a foto. Se mudou, ele reprova e mostra a diferença:

```python title="test_foto.py"
from pathlib import Path

FOTO = Path(__file__).parent / "fotos" / "tamanho_minimo.sql"


def compilar() -> str:
    return 'SELECT COUNT(*) AS falhas\nFROM "clientes"\nWHERE length("nome") < 3\n'


def test_sql_nao_mudou():
    assert compilar() == FOTO.read_text(encoding="utf-8")
```

Você lê a foto **uma vez**, com calma, e confere. Depois, qualquer mudança aparece na revisão do pull request, lado a lado.

Mas a foto prova só que o texto **não mudou**, e não que está certo. Uma foto de um SQL errado passa para sempre. Então cada regra precisa também de um teste de **comportamento**: uma tabela pequena, com uma linha boa, uma ruim e uma vazia, e a contagem que você fez de cabeça.

| Teste | Pega | Não pega |
|---|---|---|
| Foto | Mudança sem querer | Regra errada desde o começo |
| Comportamento | Regra errada | Caso que você não imaginou |
| Dois bancos | Tradução errada | Erro igual nos dois |

**Experimente:** a regra `accepted_values` com `uf NOT IN ('PE', 'RN')`. Quantas falhas em `['PE', 'SP', NULL]`?

??? tip "Resposta"
    Uma, o `SP`. O `NULL` não conta, pelo mesmo motivo do `length`. E cuidado com o contrário: se a **lista** tiver um `NULL`, `NOT IN` nunca é verdadeiro, e o teste passa sempre. A sua validação da semana 32 deveria recusar uma lista com `null`.

## 🧪 Laboratório: `atalaia-sql-templates`

Tempo estimado: 3 horas.

1. Crie com `uv init --package --name atalaia-sql-templates`, `uv add duckdb jinja2 sqlglot "psycopg[binary]"` e `uv add --dev pytest`.
2. Suba o PostgreSQL da semana 20: `docker run --rm -d --name pg -e POSTGRES_PASSWORD=estudo -p 127.0.0.1:5432:5432 postgres:18`.
3. Escreva um modelo Jinja por regra. Combine uma saída única para todas: uma coluna chamada `falhas`.
4. O teste mais importante roda **o mesmo caso nos dois bancos**:

    ```python title="tests/test_dois_bancos.py"
    import duckdb
    import psycopg
    import pytest

    from atalaia_sql_templates import compilar

    LINHAS = [(1, "PE", 10), (2, "SP", 999), (2, None, None), (None, "RN", 5)]

    CASOS = [
        ("not_null", {"coluna": "uf"}, 1),
        ("unique", {"coluna": "id"}, 1),
        ("accepted_values", {"coluna": "uf", "valores": ["PE", "RN"]}, 1),
        ("range", {"coluna": "nota", "minimo": 0, "maximo": 100}, 1),
        ("regex", {"coluna": "uf", "padrao": "^P"}, 2),
    ]


    def no_duckdb(sql):
        with duckdb.connect() as con:
            con.execute("CREATE TABLE t (id INTEGER, uf VARCHAR, nota INTEGER)")
            con.executemany("INSERT INTO t VALUES (?, ?, ?)", LINHAS)
            return con.execute(sql).fetchall()[0][0]


    def no_postgres(sql):
        with psycopg.connect("postgresql://postgres:estudo@localhost:5432/postgres") as con:
            con.execute("CREATE TEMP TABLE t (id INTEGER, uf TEXT, nota INTEGER)")
            con.cursor().executemany("INSERT INTO t VALUES (%s, %s, %s)", LINHAS)
            return con.execute(sql).fetchone()[0]


    @pytest.mark.parametrize(("regra", "opcoes", "falhas"), CASOS, ids=lambda c: str(c)[:20])
    def test_mesmo_resultado(regra, opcoes, falhas):
        assert no_duckdb(compilar(regra, "t", dialeto="duckdb", **opcoes)) == falhas
        assert no_postgres(compilar(regra, "t", dialeto="postgres", **opcoes)) == falhas
    ```

    ??? tip "Pista: o que contar no `unique`?"
        Com os ids `1, 2, 2, 4`, são 1 ou 2 falhas? Há **um valor** repetido, **duas linhas** envolvidas e **uma linha a mais**. As ferramentas discordam. O teste acima espera 1, então servem "valores repetidos" ou "linhas a mais". Descubra um caso em que essas duas dão números diferentes, escolha uma e escreva na documentação.

    ??? tip "Pista: a chave de parênteses do Jinja"
        Um padrão como `[0-9]{8}` não atrapalha o Jinja. Já `{{` dentro de um padrão atrapalha. Passe o padrão como variável, nunca escrito no modelo.

5. Publique a `v0.1.0` com o YAML e o SQL gerado lado a lado no README.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-33`. O compilador recebe o modelo da semana 32 e devolve SQL.

1. Desenhe antes: o que a função recebe e o que devolve? **Pense na semana 34**, quando várias regras vão virar uma consulta só. Se cada modelo já devolver um `SELECT` completo, como você vai juntar cinco? O que cada regra deveria devolver?
2. Separe **traduzir** de **executar**. O compilador não abre conexão nenhuma. Assim os testes dele rodam em milésimos de segundo e a pessoa pode pedir para ver o SQL sem rodar.
3. Testes mínimos: uma foto e um caso de comportamento por regra; uma coluna chamada `data "nova"` em todas; um valor com apóstrofo; regra desconhecida.
4. No README: o YAML e o SQL que ele vira.

??? tip "Pista para a pergunta 1"
    Volte à semana 24 e ao `COUNT(*) FILTER (WHERE …)`. Uma regra pode ser só um **pedaço** da consulta. Qual das cinco não cabe nesse formato? Essa é a exceção que o plano separa na próxima semana.
