Esta é a semana que dá velocidade ao Atalaia. Seis caixas na tela vão virar **uma** consulta. E você vai ver por que isso ganha de longe.

O exemplo é a padaria, com 20 milhões de vendas inventadas.

## CTEs: dar nome às etapas

- 🎬 [SQL CTE Explained Visually](https://www.youtube.com/watch?v=5x1uodxEIaM)
- 📄 [WITH](https://duckdb.org/docs/2.0/sql/query_syntax/with) (DuckDB, em inglês)
- 📄 [CTE: o que é e para que serve no SQL](https://www.alura.com.br/artigos/cte-o-que-e-para-que-serve-sql) (Alura, em português)

Você conheceu o `WITH` nas semanas de SQL. Para um compilador, ele é um presente: cada nó vira um nome, e o seguinte lê do anterior.

```sql
WITH
  ler AS (SELECT * FROM vendas),
  filtrar AS (SELECT * FROM ler WHERE loja = 3),
  calcular AS (SELECT *, valor * 1.1 AS com_taxa FROM filtrar)
SELECT * FROM calcular
```

Traduzir fica quase mecânico: **um nó, uma CTE**. E a consulta gerada dá para ler, com os nomes da tela.

## Fusão: por que uma consulta ganha

- 🎬 [Projection and Predicate pushdown in Apache Parquet](https://www.youtube.com/watch?v=hffLfipa5fw)
- 📄 [EXPLAIN: Inspect Query Plans](https://duckdb.org/docs/2.0/guides/meta/explain) (DuckDB, em inglês)

O jeito ingênuo grava uma tabela a cada nó. Medi os dois aqui, com ler, filtrar, calcular, juntar, agrupar e ordenar:

| | 20 milhões de linhas |
|---|---|
| Uma tabela por nó | 2.300 ms |
| **Uma consulta só** | **23 ms** |

Cem vezes. O processador é o mesmo, e o que muda é o que o banco **sabe**. O primeiro nó diz "leia tudo", e o jeito ingênuo obedece: copia 20 milhões de linhas, com um texto comprido que ninguém usa. Com o plano inteiro na mão, o otimizador percebe antes:

```python
import duckdb

con = duckdb.connect()
con.execute("""
    CREATE TABLE vendas AS
    SELECT i AS id, i % 50 AS loja, i % 9 AS valor, 'observação ' || i AS obs FROM range(100000) t(i)
""")
CONSULTA = """
    WITH ler AS (SELECT * FROM vendas),
         calcular AS (SELECT *, valor * 2 AS dobro FROM ler),
         filtrar AS (SELECT * FROM calcular WHERE loja = 3)
    SELECT SUM(dobro) AS total FROM filtrar
"""
plano = con.execute("EXPLAIN " + CONSULTA).fetchall()[0][1]
for trecho in ["Filters: loja = 3", "Projections: valor", "obs"]:
    print(trecho, "|", trecho in plano)
print("leituras da tabela:", plano.count("Table:"))
# → Filters: loja = 3 | True
# → Projections: valor | True
# → obs | False
# → leituras da tabela: 1
```

O filtro era o **último** nó, e foi parar dentro da leitura. A coluna `obs` nem foi tocada. São dois truques com nome: ***filter pushdown*** (empurrar o filtro) e ***projection pushdown*** (empurrar a escolha de colunas).

**Então você não precisa otimizar?** Quase isso. Gere um SQL simples e correto, e deixe o banco trabalhar. O que é seu: não pôr barreiras no caminho. Uma tabela temporária é uma barreira. Uma função em Python também.

**Quando duas setas saem do mesmo nó**, a CTE é usada duas vezes. O DuckDB costuma calcular uma vez e guardar, sozinho. Você pode forçar com `AS MATERIALIZED` ou `AS NOT MATERIALIZED`. Meça antes de mexer.

**Experimente:** ponha um nó "ordenar" no **meio** do fluxo, e um "agrupar" no fim. A ordem sobrevive?

??? tip "Resposta"
    Não há garantia. Uma tabela não tem ordem, e só o `ORDER BY` do **final** vale. O nó Ordenar faz sentido na ponta, ou junto de um "pegar os 10 primeiros". Avise na tela, porque é uma surpresa para quem vem das planilhas.

## Montar SQL sem colar texto

- 🎬 [What is SQLGlot? Quick Start Guide](https://www.youtube.com/watch?v=SDPtfY6fWmQ)
- 📄 [Primer on SQLGlot's Abstract Syntax Tree](https://github.com/tobymao/sqlglot/blob/main/posts/ast_primer.md) (SQLGlot, em inglês)

Você já usou o SQLGlot na semana 33. Agora, ele monta a consulta inteira:

```python
from sqlglot import exp

passos = {
    "ler": exp.select("*").from_(exp.to_table("vendas")),
    "filtrar": exp.select("*").from_("ler").where(exp.column("loja", quoted=True).eq(3)),
}
consulta = exp.select("*").from_("filtrar")
for nome, passo in passos.items():
    consulta = consulta.with_(nome, as_=passo)
print(consulta.sql("duckdb", pretty=True))
# → WITH ler AS (
# →   SELECT
# →     *
# →   FROM vendas
# → ), filtrar AS (
# →   SELECT
# →     *
# →   FROM ler
# →   WHERE
# →     "loja" = 3
# → )
# → SELECT
# →   *
# → FROM filtrar
```

Três cuidados que parecem detalhe, e não são:

- **Nomes que vêm da pessoa.** Uma coluna pode se chamar `ordem`, `Preço Final` ou `a"b`. Peça sempre as aspas ao SQLGlot, com `quoted=True`.
- **Nomes das CTEs.** Use os seus, como `no_1`, e não o título da caixa. Dois nós podem ter o mesmo título. E se a CTE tiver o mesmo nome da tabela, `vendas` passa a ser quem?
- **Colunas explícitas.** Você tem o esquema da semana 68. Escreva os nomes em vez do `*`. Assim, uma coluna nova na origem não muda o resultado sem avisar.

**O vazio no filtro.** Um nó "Filtrar" com duas saídas, "sim" e "não", tem uma armadilha: a linha em que `loja` é vazia não cai em nenhuma. A segunda saída precisa de `IS NOT TRUE`, e não de `NOT (...)`:

```python
print(con.sql("""
    SELECT COUNT(*) FILTER (WHERE x = 3) AS sim,
           COUNT(*) FILTER (WHERE NOT (x = 3)) AS nao_errado,
           COUNT(*) FILTER (WHERE (x = 3) IS NOT TRUE) AS nao_certo
    FROM (VALUES (3), (4), (NULL)) t(x)
""").fetchall())
# → [(1, 1, 2)]
```

Perder linhas em silêncio é o pior defeito para uma ferramenta de **qualidade** de dados.

## O juiz

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Hypothesis](https://hypothesis.readthedocs.io/en/latest/) (documentação oficial, em inglês)

Como saber se o compilador está certo? Compare com alguém que faz o mesmo do jeito bobo: o executor ingênuo da semana 67. Isso se chama **teste diferencial**. Com o Hypothesis, da semana 45, os fluxos são sorteados:

```python
from hypothesis import given, settings
from hypothesis import strategies as st

linhas = st.lists(st.tuples(st.one_of(st.none(), st.integers(0, 3)), st.integers(-5, 5)), max_size=8)


@settings(max_examples=60, deadline=None)
@given(linhas, st.integers(0, 3))
def comparar(dados, loja):
    con.execute("CREATE OR REPLACE TABLE t (loja INT, valor INT)")
    if dados:
        con.executemany("INSERT INTO t VALUES (?, ?)", dados)
    pelo_sql = con.execute("SELECT loja, valor FROM t WHERE loja = ?", [loja]).fetchall()
    pelo_python = [linha for linha in dados if linha[0] == loja]
    assert sorted(pelo_sql) == sorted(pelo_python)


comparar()
print("60 tabelas sorteadas, nenhuma diferença")
# → 60 tabelas sorteadas, nenhuma diferença
```

**Compare sem ordem**, e com cuidado nos decimais. Na minha medição, a consulta única e a versão em etapas deram `3302241.5250000004` e `3302241.5249999985`. As duas estão certas: somar números quebrados em outra ordem muda as últimas casas. Compare com `pytest.approx`.

## Prática paralela F5: fórmulas para SQL

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [SQLGlot](https://github.com/tobymao/sqlglot) (documentação oficial, em inglês)

O interpretador da F3 percorre a árvore e devolve um **valor**. O compilador percorre a mesma árvore e devolve um pedaço de **SQL**. O desenho é igual, com outra resposta em cada `case`.

**Entregável:** em `atalaia-formula-lang`, a função `para_sql(formula, dialeto)`, e o teste diferencial entre ela e o interpretador, com fórmulas sorteadas. Comece por divisão, vazio, texto com aspas e datas. Cuidado com os parênteses: monte com os objetos do SQLGlot, e a precedência sai certa. Colando texto, `(1 + 2) * 3` vira `1 + 2 * 3`.

## 🧪 Laboratório: `atalaia-nodes-to-sql`

Tempo estimado: 3 horas.

1. Quatro nós: filtrar, juntar, fórmula e resumir.
2. Para cada um, um teste com o SQL escrito **à mão** e os dois resultados comparados. Compare os resultados, e não os textos: há muitos jeitos de escrever o mesmo SQL.
3. Teste também: colunas com aspas e acentos no nome; duas saídas do mesmo nó; uma tabela vazia; uma junção que encontra **mais de uma** linha à direita.
4. Ponha o `EXPLAIN` no README, e aponte com uma seta onde foi parar o filtro.

    ??? tip "Pista: a junção que multiplica"
        Se o cadastro tem um código repetido, cada venda dele aparece duas vezes, e a soma dobra. O SQL está certo, e o resultado está errado. Um bom nó Juntar **avisa** quantas linhas entraram e saíram.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-69`: `compiler/nodes/`, `compiler/fusao.py` e `expr/`.

1. Um arquivo por tipo de nó, e um registro, como nos testes prontos. Quem cria um nó novo não deveria mexer no miolo.
2. Decida e escreva no `docs/`: a fórmula vem do pacote `atalaia-formula-lang` como dependência, ou o código muda para cá?
3. Testes mínimos:
    - um fluxo de 6 nós gera **uma** consulta, e o `EXPLAIN` mostra uma leitura por tabela;
    - fluxos sorteados dão o mesmo que o executor da semana 67;
    - o SQL gerado é **igual** em duas execuções. O cache da semana 71 depende disso;
    - o fluxo com duas pontas: são duas consultas, ou uma?
4. Guarde, para cada CTE, qual nó a criou. Quando o banco reclamar, na semana 73, você vai querer saber de quem é a culpa.
5. Na tela, um botão "Ver SQL". Mostrar o que foi feito gera confiança, e ensina quem usa.
