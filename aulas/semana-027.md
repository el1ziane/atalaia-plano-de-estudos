O Polars é a outra perna do Atalaia. Ele faz o mesmo tipo de trabalho do DuckDB, mas você escreve em Python em vez de SQL.

## Expressões

- 🎬 [Conheça o Polars](https://www.youtube.com/watch?v=rzwvWvdFUi8)
- 📄 [Expressions and contexts](https://docs.polars.io/user-guide/concepts/expressions-and-contexts/) (Polars, em inglês)

```python
import polars as pl

vendas = pl.DataFrame({
    "cidade": ["Recife", "Natal", "Recife", "Belém"],
    "valor": [100.0, 50.0, 30.0, None],
})

caras = vendas.filter(pl.col("valor") >= 50).select("cidade", dobro=pl.col("valor") * 2)
print(caras.rows())  # → [('Recife', 200.0), ('Natal', 100.0)]
```

`pl.col("valor") * 2` é uma **expressão**: uma receita, não um resultado. Ela só roda dentro de um destes lugares:

| Polars | SQL |
|---|---|
| `select` | `SELECT` |
| `with_columns` | `SELECT *, nova_coluna` |
| `filter` | `WHERE` |
| `group_by(...).agg(...)` | `GROUP BY` |
| `join` | `JOIN` |
| `.over("cidade")` | `OVER (PARTITION BY cidade)` |

Como o Polars enxerga a receita inteira antes de rodar, ele divide o trabalho entre todos os núcleos do processador. Um `for` em Python não permite isso.

**Experimente:** acrescente uma coluna com a parte de cada venda no total da cidade.

??? tip "Resposta"
    ```python
    print(vendas.with_columns(parte=pl.col("valor") / pl.col("valor").sum().over("cidade")).rows()[2])
    # → ('Recife', 30.0, 0.23076923076923078)
    ```

## Agrupar e juntar

- 🎬 [Complete Polars Tutorial](https://www.youtube.com/watch?v=RnsboRspLZ0)
- 📄 [Joins](https://docs.polars.io/user-guide/transformations/joins/) (Polars, em inglês)

```python
resumo = (
    vendas.group_by("cidade")
    .agg(total=pl.sum("valor"), linhas=pl.len(), preenchidos=pl.count("valor"))
    .sort("cidade")
)
print(resumo.rows())
# → [('Belém', 0.0, 1, 0), ('Natal', 50.0, 1, 1), ('Recife', 130.0, 2, 2)]
```

**Uma diferença do SQL:** Belém só tem vazio, e a soma deu `0.0`, não `NULL`. Ao comparar as ferramentas, você vai esbarrar nisso.

A ordem dos grupos não é garantida. Use `sort`, como no SQL.

No `join`, a proteção contra linhas multiplicadas, assunto da semana 21, já vem pronta:

```python
estados = pl.DataFrame({"cidade": ["Recife", "Recife", "Natal"], "uf": ["PE", "PE", "RN"]})
try:
    vendas.join(estados, on="cidade", how="left", validate="m:1")
except pl.exceptions.ComputeError:
    print("a cidade se repete em estados")
# → a cidade se repete em estados
```

`validate="m:1"` quer dizer "muitos para um": o lado direito não pode ter repetidos. É um teste de qualidade em uma palavra. Use sempre que souber a resposta. Para achar órfãos, `how="anti"`.

## `LazyFrame`: planejar antes de executar

- 🎬 [Polars Tutorial 7: LazyFrames e Lazy Evaluation](https://www.youtube.com/watch?v=WtW-7uUeJ8Q)
- 📄 [Lazy API](https://docs.polars.io/user-guide/concepts/lazy-api/) (Polars, em inglês)

Com `read_parquet`, o arquivo inteiro vai para a memória. Com `scan_parquet`, nada acontece: você ganha um `LazyFrame`, que vai anotando os passos. Só o `collect()` executa, e antes disso o Polars **melhora o plano**.

```python
pl.DataFrame({"uf": ["PE", "RN"] * 500, "valor": range(1000), "obs": ["texto"] * 1000}).write_parquet("v.parquet")

plano = (
    pl.scan_parquet("v.parquet")
    .group_by("uf")
    .agg(pl.sum("valor"))
    .filter(pl.col("uf") == "PE")
)
print(plano.explain())
```

Leia de baixo para cima. A parte de leitura mostra algo como:

```text
Parquet SCAN [v.parquet]
PROJECT 2/3 COLUMNS
SELECTION: col("uf") == "PE"
```

Você escreveu o filtro **no fim**, mas ele foi parar **na leitura**. A coluna `obs` nem será lida. Isso se chama *pushdown*, "empurrar para baixo", e é o tema da semana 29.

```python
print(plano.collect().rows())  # → [('PE', 249500)]
```

Quando os dados não cabem na memória, `collect(engine="streaming")` trabalha em pedaços. E `plano.sink_parquet("saida.parquet")` grava o resultado sem juntá-lo inteiro na memória.

## Fuja do `map_elements`

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [User-defined Python functions](https://docs.polars.io/user-guide/expressions/user-defined-python-functions/) (Polars, em inglês)

`map_elements` chama uma função Python para **cada valor**. Funciona para tudo e desperdiça quase tudo que o Polars tem de bom:

```python
lento = vendas.select(pl.col("cidade").map_elements(lambda c: c[:3].upper(), return_dtype=pl.String))
rapido = vendas.select(pl.col("cidade").str.slice(0, 3).str.to_uppercase())
print(lento.equals(rapido))  # → True
```

No meu teste, com 1 milhão de números e uma conta simples, a expressão levou 2 milésimos de segundo e o `map_elements`, 315. A diferença na sua máquina será outra, mas do mesmo tamanho.

Quase sempre existe uma expressão pronta: `.str` para textos, `.dt` para datas, `pl.when(...).then(...).otherwise(...)` no lugar do `if`.

## Leitura paralela G5: ferramentas que já existem

- 🎬 [O que é Data Quality? Na teoria e na prática, com o Soda](https://www.youtube.com/watch?v=F2HFRKKdyz4)
- 🎬 [What's the Right Data Quality Tool for You?](https://www.youtube.com/watch?v=hhZ5DWcbyUs)
- 📄 [Pesquisa sobre ferramentas abertas de qualidade de dados](https://arxiv.org/html/2407.18649v1) (artigo acadêmico, em inglês)

Antes de construir, conheça o que existe. Todas são úteis; o que muda é o ponto de partida:

| Ferramenta | A ideia | Pergunta para investigar |
|---|---|---|
| Great Expectations | Regras em Python, com relatório para pessoas | Quanto preciso escrever até o primeiro teste? |
| Soda | Regras em YAML | O que fica na versão paga? |
| Testes do dbt | Testes junto das transformações em SQL | E se eu não uso dbt? |
| Deequ | Regras para dados enormes, sobre o Spark | Preciso de um cluster para começar? |
| OpenMetadata | Catálogo que também testa | Quantos serviços preciso manter no ar? |

**Entrega:** a nota `G5`. Instale **uma** delas, faça o teste "id não é vazio e não se repete" e registre quanto tempo levou e onde você travou. O que travou você é uma chance para o Atalaia.

## 🧪 Laboratório: `polars-vs-pandas`

Tempo estimado: 7 horas.

1. Crie o repositório com `uv init --no-package --name polars-vs-pandas` e `uv add duckdb polars pandas pyarrow`.
2. Escolha 10 consultas do `sql-lab` e faça cada uma nas 3 ferramentas. Um arquivo por consulta, sempre com o mesmo formato:

    ```python title="consultas/q01.py"
    """q01: total e quantidade de vendas por cidade, só com preço preenchido."""

    import duckdb
    import pandas as pd
    import polars as pl

    ARQUIVO = "data/vendas.parquet"


    def com_sql() -> pl.DataFrame:
        with duckdb.connect() as con:
            return con.sql(f"""
                SELECT cidade, SUM(quantidade * preco) AS total, COUNT(*) AS vendas
                FROM '{ARQUIVO}' WHERE preco IS NOT NULL
                GROUP BY cidade ORDER BY cidade
            """).pl()


    def com_polars() -> pl.DataFrame:
        return (
            pl.scan_parquet(ARQUIVO)
            .filter(pl.col("preco").is_not_null())
            .group_by("cidade")
            .agg(total=(pl.col("quantidade") * pl.col("preco")).sum(), vendas=pl.len())
            .sort("cidade")
            .collect()
        )


    def com_pandas() -> pl.DataFrame:
        df = pd.read_parquet(ARQUIVO, columns=["cidade", "quantidade", "preco"])
        df = df[df["preco"].notna()]
        df = df.assign(total=df["quantidade"] * df["preco"])
        resumo = df.groupby("cidade", as_index=False).agg(total=("total", "sum"), vendas=("total", "size"))
        return pl.from_pandas(resumo.sort_values("cidade"))
    ```

3. Primeiro a resposta, depois o tempo. Este teste roda todas as consultas:

    ```python title="tests/test_iguais.py"
    import importlib
    from pathlib import Path

    import polars as pl
    import pytest
    from polars.testing import assert_frame_equal

    NOMES = sorted(p.stem for p in Path("consultas").glob("q*.py"))


    def comum(df: pl.DataFrame) -> pl.DataFrame:
        """Deixa os números com o mesmo tipo: cada ferramenta escolhe o seu."""
        return df.with_columns(pl.selectors.numeric().cast(pl.Float64))


    @pytest.mark.parametrize("nome", NOMES)
    def test_as_tres_respostas_sao_iguais(nome):
        consulta = importlib.import_module(f"consultas.{nome}")
        esperado = comum(consulta.com_sql())
        assert_frame_equal(comum(consulta.com_polars()), esperado)
        assert_frame_equal(comum(consulta.com_pandas()), esperado)
    ```

    Rode com `uv run python -m pytest`, depois de `uv add --dev pytest`. O `python -m` faz o Python achar a pasta `consultas`.

4. Meça tempo com a mediana. Para a memória, rode cada combinação em um **processo novo** e leia o pico no fim; dentro do mesmo processo, uma ferramenta herda a memória da anterior.
5. Teste com 10 mil e com 10 milhões de linhas. O vencedor pode mudar.
6. Escreva "quando cada ferramenta vence", com pelo menos um caso em que o pandas é a melhor escolha. Publique a `v0.1.0`.

**Desafio extra:** uma das três respostas vai divergir por causa de vazios. Não esconda com um arredondamento: explique no README.
