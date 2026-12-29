O DuckDB usa todos os processadores de **uma** máquina. O Spark usa todos os processadores de **muitas**. Essa diferença custa caro em coisas pequenas, e se paga em coisas enormes. Nesta semana, você aprende como ele pensa, e mede onde fica a fronteira na sua máquina.

Os dados são pedidos inventados, em três tamanhos.

## Quem manda e quem trabalha

- 🎬 [A arquitetura do Spark em 6 minutos](https://www.youtube.com/watch?v=dSZ8-Ounnvs)
- 🎬 [PySpark: fundamentos na prática](https://www.youtube.com/watch?v=ycZZs4371us)
- 📄 [Spark: Cluster Mode Overview](https://spark.apache.org/docs/latest/cluster-overview.html) (documentação oficial, em inglês)

- **Driver**: o seu programa. Faz o plano e distribui.
- **Executor**: um processo em uma máquina, que executa.
- **Partição**: uma fatia dos dados. É a unidade de trabalho.
- **Task**: uma fatia, em um processador.
- **Stage**: um grupo de tasks que não precisam conversar.
- **Job**: tudo o que uma ação pediu.

No seu computador, `local[4]` faz os dois papéis, com 4 processadores. O código é o mesmo que roda em cem máquinas.

A **Spark UI** mostra tudo isso em `http://localhost:4040`, enquanto o programa está ligado. Acostume-se a abri-la sempre.

**Experimente:** você chama `collect()` em uma tabela de 500 milhões de linhas. O que acontece?

??? tip "Resposta"
    Tudo viaja para o driver, que não tem memória para isso, e cai. Deixe o resultado grande nos executores (`write.parquet`), e traga para o driver só o que cabe na tela.

## Nada acontece até você pedir

- 🎬 [Lazy evaluation no PySpark](https://www.youtube.com/watch?v=cOdqm5qTtU8)
- 📄 [Spark: RDD Programming Guide, Lazy evaluation](https://spark.apache.org/docs/latest/rdd-programming-guide.html#transformations) (documentação oficial, em inglês)

`filter`, `select` e `groupBy` são **transformações**: só anotam. `count`, `collect` e `write` são **ações**: aí o trabalho acontece. Como no modo preguiçoso do Polars, isso deixa o Spark ver a consulta inteira antes de começar. O plano desta consulta:

```python
pedidos.where("dia >= '2025-06-01'").groupBy("produto_id").agg(F.sum("valor")).explain()
```

```text
HashAggregate(keys=[produto_id], functions=[sum(valor)])
+- Exchange hashpartitioning(produto_id, 8)
   +- HashAggregate(keys=[produto_id], functions=[partial_sum(valor)])
      +- Project [produto_id, valor]
         +- Filter (isnotnull(dia) AND (dia >= 2025-06-01))
            +- FileScan parquet
                 PushedFilters: [IsNotNull(dia), GreaterThanOrEqual(dia,2025-06-01)]
                 ReadSchema: struct<produto_id:int,dia:date,valor:double>
```

Leia de baixo para cima. O filtro desceu até a leitura (`PushedFilters`), e só três colunas foram lidas (`ReadSchema`). A linha `Exchange` é o **shuffle**: os dados trocam de lugar. Ali termina um stage e começa outro.

**Experimente:** o seu programa chama `count()` e depois `write()` na mesma tabela calculada. Quantas vezes ela é calculada?

??? tip "Resposta"
    Duas. Cada ação refaz o caminho desde o arquivo. Se o cálculo é caro, `cache()` antes da primeira. Se só queria saber quantas linhas gravou, conte o que foi gravado: em Parquet, isso está no rodapé.

## Estreita ou larga

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Spark: Shuffle operations](https://spark.apache.org/docs/latest/rdd-programming-guide.html#shuffle-operations) (documentação oficial, em inglês)

- **Estreita**: cada fatia se resolve sozinha (`where`, `select`). Barata.
- **Larga**: uma linha pode precisar de outra que está longe (`groupBy`, `join`, `orderBy`). Os dados viajam.

Quase todo o ajuste da próxima semana é sobre a segunda.

Ao gravar, dá para dividir em pastas:

```python
pedidos.withColumn("mes", F.month("dia")).write.partitionBy("mes").parquet("pedidos")
```

Quem filtra por `mes` abre só uma pasta. Escolha uma coluna com **poucos** valores e usada nos filtros.

**Experimente:** alguém gravou com `partitionBy("cliente_id")`, e há 200 mil clientes. O que aconteceu?

??? tip "Resposta"
    200 mil pastas, cada uma com pelo menos um arquivinho, e às vezes um por task. Só listar já leva minutos. A regra prática: arquivos perto de 128 MB. Se a pasta fica menor que isso, a coluna é específica demais.

## Sair do Spark custa

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Spark: Apache Arrow in PySpark](https://spark.apache.org/docs/latest/api/python/tutorial/sql/arrow_pandas.html) (documentação oficial, em inglês)

O Spark roda na máquina virtual do Java. Uma função sua, em Python, obriga cada linha a sair, ser calculada e voltar. A mesma conta, em 10 milhões de linhas:

| Forma | Tempo |
|---|---|
| Nativa (`F.when`) | 0,16 s |
| `pandas_udf` | 0,85 s |
| UDF comum | 1,27 s |

Quase sempre há uma função pronta em `pyspark.sql.functions`. Quando não houver, a `pandas_udf` manda blocos inteiros de uma vez, com o Arrow.

E há um custo que o relógio não mostra: o otimizador não enxerga dentro da sua função. Um filtro que usa uma UDF não desce até a leitura.

**Experimente:** você precisa validar o dígito de um CPF. Dá para fazer sem UDF?

??? tip "Resposta"
    Dá: são somas de pedaços do texto (`substring`, `cast`), com multiplicações fixas. Fica comprido, e compensa colocar em uma função Python que **monta a expressão**. Ela roda uma vez, no driver, e o Spark executa só código nativo.

## Spark ou DuckDB?

- 🎬 [Spark, Dask, DuckDB e Polars: benchmarks](https://www.youtube.com/watch?v=DwtbPhbDecQ)
- 📄 [MotherDuck: Big Data is Dead](https://motherduck.com/blog/big-data-is-dead/) (artigo de Jordan Tigani, em inglês)

A mesma consulta (os 10 clientes que mais compraram), com 4 processadores, mediana de 3 rodadas:

| Linhas | Arquivos | Spark | DuckDB |
|---|---|---|---|
| 1 milhão | 13 MB | 0,33 s | 0,02 s |
| 10 milhões | 127 MB | 0,70 s | 0,09 s |
| 60 milhões | 757 MB | 3,12 s | 0,37 s |

E o Spark ainda leva 3,3 segundos para ligar. Em uma máquina, com dados que cabem nela, o DuckDB foi de 8 a 16 vezes mais rápido. Isto **não** mostra que o Spark é ruim. Mostra que ele foi feito para outra situação, em que o trabalho se divide em dezenas de máquinas.

Escolha o Spark quando:

- os dados, **depois** de filtrados, não cabem em uma máquina grande;
- o trabalho leva horas, e uma queda no meio não pode recomeçar do zero;
- a empresa já tem o ambiente e gente que cuida dele.

"Temos 10 TB" ainda não é um motivo. Se cada consulta lê um dia, são 30 GB.

**Experimente:** uma vaga pede "experiência com Spark", e a empresa tem 50 GB. O que você responde se perguntarem o que usaria?

??? tip "Resposta"
    A verdade, com números: "Com 50 GB, eu começaria pelo DuckDB ou pelo próprio armazém. Medi os dois neste repositório. Uso o Spark quando passa disto, e sei ajustá-lo." Saber quando **não** usar impressiona mais.

## 🧪 Laboratório: `spark-lab`

Tempo estimado: 8 horas.

1. O gerador, com três tamanhos.
2. Dez consultas do `sql-lab` em PySpark, com um teste que compara com o DuckDB.
3. A Spark UI, com uma imagem comentada: onde está cada job, stage e task.
4. A mesma conta com UDF, com `pandas_udf` e nativa.
5. A tabela Spark e DuckDB, com a máquina e o método.
6. A sua conclusão, em cinco linhas.

??? success "Uma solução possível"
    ```python title="dados/gerar.py"
    """Pedidos inventados em três tamanhos: 1, 10 e 60 milhões de linhas."""

    import sys

    import duckdb

    for milhoes in map(int, sys.argv[1:]):
        duckdb.sql(f"""
            COPY (
                SELECT i AS pedido_id,
                       (hash(i::BIGINT) % 200000)::INT AS cliente_id,
                       (hash(i::BIGINT + 1) % 500)::INT AS produto_id,
                       DATE '2025-01-01' + (hash(i::BIGINT + 2) % 365)::INT AS dia,
                       round(5 + (hash(i::BIGINT + 3) % 20000) / 100, 2)::DOUBLE AS valor
                FROM range({milhoes} * 1000000) t(i)
            ) TO 'pedidos_{milhoes}m' (FORMAT parquet, PER_THREAD_OUTPUT true, OVERWRITE true)
        """)
    ```

    ```python title="01-fundamentos/consultas.py"
    """As mesmas perguntas no Spark e no DuckDB. Os dois precisam dar o mesmo resultado."""

    from pyspark.sql import DataFrame, Window
    from pyspark.sql import functions as F


    def total_por_mes(p: DataFrame) -> DataFrame:
        return p.groupBy(F.month("dia").alias("mes")).agg(F.sum("centavos").alias("total"))


    def maiores_clientes(p: DataFrame, n: int = 5) -> DataFrame:
        total = p.groupBy("cliente_id").agg(F.sum("centavos").alias("total"))
        return total.orderBy(F.desc("total"), "cliente_id").limit(n)


    def primeiro_pedido(p: DataFrame) -> DataFrame:
        janela = Window.partitionBy("cliente_id").orderBy("dia", "pedido_id")
        return p.withColumn("n", F.row_number().over(janela)).where("n = 1").select("cliente_id", "pedido_id")


    NO_DUCKDB = {
        "total_por_mes": "SELECT month(dia), sum(centavos) FROM pedidos GROUP BY 1",
        "maiores_clientes": """
            SELECT cliente_id, sum(centavos) AS total FROM pedidos
            GROUP BY 1 ORDER BY total DESC, cliente_id LIMIT 5""",
        "primeiro_pedido": """
            SELECT cliente_id, pedido_id FROM pedidos
            QUALIFY row_number() OVER (PARTITION BY cliente_id ORDER BY dia, pedido_id) = 1""",
    }
    ```

    ```python title="tests/test_consultas.py"
    from collections import Counter

    import duckdb
    import pytest
    from pyspark.sql import SparkSession

    from desemp.skew import com_sal, comum, conta, metas, vendas
    from fund import consultas


    @pytest.fixture(scope="session")
    def spark():
        s = (
            SparkSession.builder.master("local[2]")
            .config("spark.sql.shuffle.partitions", 4)
            .config("spark.sql.session.timeZone", "UTC")
            .config("spark.ui.enabled", False)
            .getOrCreate()
        )
        yield s
        s.stop()


    @pytest.fixture(scope="session")
    def arquivo(tmp_path_factory):
        destino = str(tmp_path_factory.mktemp("dados") / "pedidos.parquet")
        duckdb.sql(f"""
            COPY (SELECT i AS pedido_id, i * 7919 % 300 AS cliente_id, DATE '2026-01-01' + (i * 31 % 365)::INT AS dia,
                         500 + i * 97 % 10000 AS centavos FROM range(20000) t(i)) TO '{destino}'""")
        return destino


    @pytest.mark.parametrize("nome", list(consultas.NO_DUCKDB))
    def test_spark_e_duckdb_concordam(spark, arquivo, nome):
        no_spark = getattr(consultas, nome)(spark.read.parquet(arquivo)).collect()
        with duckdb.connect() as con:
            con.execute(f"CREATE VIEW pedidos AS FROM '{arquivo}'")
            no_duckdb = con.execute(consultas.NO_DUCKDB[nome]).fetchall()
        assert Counter(map(tuple, no_spark)) == Counter(no_duckdb)


    def test_o_sal_nao_muda_o_resultado(spark):
        v, m = vendas(spark, 50_000), metas(spark)
        assert conta(com_sal(v, m)) == conta(comum(v, m))
    ```

    São 4 testes, em 17 segundos. Um deles é da semana que vem.

    Repare nos centavos inteiros. Somar números quebrados em ordens diferentes dá resultados que diferem na última casa, e o teste falharia sem que nada estivesse errado.

    O Spark 4.3 precisa do Java 17 ou mais novo (testamos com o 21). Para não instalar no computador, use a imagem `apache/spark` no `compose.yaml`.

**Pronto quando:** as consultas têm teste, e o README explica a escolha do motor com números.
