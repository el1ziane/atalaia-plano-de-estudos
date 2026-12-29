O trabalho tem 200 tarefas. 199 terminam em um minuto. A última leva uma hora, e todo mundo espera por ela. Comprar mais máquinas não adianta: elas também vão esperar.

Nesta semana, você cria esse problema de propósito, enxerga, e conserta de mais de um jeito. E mede também o que **não** ajudou.

## O preço da viagem

- 🎬 [Spark shuffle: quando acontece e por que custa](https://www.youtube.com/watch?v=pOs27Vea10Y)
- 📄 [Spark: Performance Tuning](https://spark.apache.org/docs/latest/sql-performance-tuning.html) (documentação oficial, em inglês)

Para juntar vendas e metas pela loja, as linhas da mesma loja precisam se encontrar. Cada executor separa as suas por loja, grava no disco, e os outros vêm buscar pela rede. É o **shuffle**: disco, rede e memória de uma vez.

Três jeitos de gastar menos com ele:

1. **Menos linhas**: filtre antes.
2. **Menos colunas**: selecione antes.
3. **Menos viagens**: some por loja antes do join, se der.

**Experimente:** `distinct()` causa shuffle?

??? tip "Resposta"
    Causa. Duas linhas iguais podem estar em máquinas diferentes, e só se encontram viajando. `distinct` colocado "por garantia" no meio do código é um dos desperdícios mais comuns. Pergunte primeiro por que há repetidas.

## Levar o pequeno até o grande

- 🎬 [Broadcast, sort-merge e shuffle hash join](https://www.youtube.com/watch?v=jHEyb_XsxcA)
- 📄 [Spark: Join strategy hints](https://spark.apache.org/docs/latest/sql-performance-tuning.html#join-strategy-hints) (documentação oficial, em inglês)

Se um lado é pequeno, copie-o inteiro para cada executor. O grande fica parado. É o **broadcast**:

```python
vendas.join(F.broadcast(lojas), "loja")
```

No `explain()`, `SortMergeJoin` com dois `Exchange` vira `BroadcastHashJoin`, sem nenhum `Exchange` do lado grande.

O Spark já faz isso sozinho quando acha que a tabela tem menos de 10 MB. Às vezes ele não sabe o tamanho, e aí o seu aviso ajuda.

**Experimente:** a tabela "pequena" cresceu para 6 GB, e o aviso continua no código. O que acontece?

??? tip "Resposta"
    Ela passa pelo driver e é copiada em **todos** os executores. O trabalho cai por falta de memória, meses depois de alguém ter escrito uma linha que era ótima. Deixe um comentário com o tamanho esperado, e um teste de volume na tabela.

## Uma fatia gigante

- 🎬 [Spark parado em uma tarefa? Skew, AQE e sal](https://www.youtube.com/watch?v=8zeE7dnTZEo)
- 📄 [Spark: Optimizing Skew Join](https://spark.apache.org/docs/latest/sql-performance-tuning.html#optimizing-skew-join) (documentação oficial, em inglês)

Criamos 20 milhões de vendas, em que uma loja tem 80% delas. Todas as linhas de uma loja vão para a mesma fatia:

```text
linhas por fatia: 16.240.000, 320.000, 300.000, 300.000, …, 160.000, 160.000
```

Na Spark UI, abra o stage e olhe "Summary Metrics": a mediana e o máximo ficam muito distantes.

Um conserto é o **sal**: um número sorteado, de 0 a 15, que quebra a loja gigante em 16 pedaços. O outro lado é repetido 16 vezes, para que todos achem o seu par.

```python title="02-desempenho/skew.py"
"""80% das vendas são de uma loja só. O que isso faz com um join?"""

import sys
import time

from pyspark.sql import DataFrame, SparkSession
from pyspark.sql import functions as F

FATIAS = 16


def abrir(aqe: bool) -> SparkSession:
    spark = (
        SparkSession.builder.master("local[4]")
        .config("spark.driver.memory", "4g")
        .config("spark.sql.adaptive.enabled", aqe)
        .config("spark.sql.shuffle.partitions", FATIAS)
        .config("spark.sql.autoBroadcastJoinThreshold", -1)  # desligado, para ver o problema
        .getOrCreate()
    )
    spark.sparkContext.setLogLevel("ERROR")
    return spark


def vendas(spark: SparkSession, linhas: int) -> DataFrame:
    loja = F.when(F.col("id") % 10 < 8, 0).otherwise(F.col("id") % 1000)
    return spark.range(linhas).select(loja.alias("loja"), (F.col("id") % 97).alias("valor"))


def metas(spark: SparkSession) -> DataFrame:
    """20 metas por loja: cada venda encontra 20 linhas."""
    return spark.range(20_000).select((F.col("id") % 1000).alias("loja"), (F.col("id") % 50).alias("meta"))


def comum(v: DataFrame, m: DataFrame) -> DataFrame:
    return v.join(m, "loja")


def com_sal(v: DataFrame, m: DataFrame, sal: int = 16) -> DataFrame:
    """Espalha cada loja em 16 pedaços. O outro lado é repetido 16 vezes, para todos se acharem."""
    espalhada = v.withColumn("sal", (F.rand(seed=1) * sal).cast("int"))
    repetida = m.withColumn("sal", F.explode(F.array(*[F.lit(i) for i in range(sal)])))
    return espalhada.join(repetida, ["loja", "sal"]).drop("sal")


def conta(df: DataFrame) -> tuple:
    return tuple(df.agg(F.count("*"), F.sum(F.col("valor") * F.col("meta"))).first())


def medir(nome: str, df: DataFrame) -> None:
    t = []
    for _ in range(3):
        inicio = time.perf_counter()
        r = conta(df)
        t.append(time.perf_counter() - inicio)
    print(f"{nome:28} {sorted(t)[1]:5.1f} s   {r}")


if __name__ == "__main__":
    n = int(sys.argv[1])
    for aqe in (False, True):
        spark = abrir(aqe)
        v, m = vendas(spark, n), metas(spark)
        fatias = v.repartition(FATIAS, "loja").groupBy(F.spark_partition_id()).count()
        if not aqe:
            print("linhas por fatia:", sorted((r["count"] for r in fatias.collect()), reverse=True))
        medir(f"comum, AQE={aqe}", comum(v, m))
        if not aqe:
            medir("com sal", com_sal(v, m))
            medir("broadcast", v.join(F.broadcast(m), "loja"))
        spark.stop()
```

| Forma | Tempo |
|---|---|
| Join comum, sem AQE | 5,5 s |
| Com sal | 3,3 s |
| Broadcast | **0,9 s** |
| Join comum, com AQE | 5,2 s |
| Join comum, com AQE e limite de 8 MB | 2,4 s |

Das 20 milhões de linhas, 16,2 milhões caíram em **uma** fatia. Três núcleos terminam logo e ficam olhando o quarto trabalhar.

- O **sal** espalha a loja gigante por várias fatias. Funciona sempre, e o código fica mais difícil de ler.
- O **broadcast** ganha de todos, porque nem embaralha. Só serve quando um dos lados é pequeno.
- O **AQE**, que resolve isso sozinho, quase não ajudou. O motivo: ele só divide uma fatia com mais de 256 MB, e a nossa era menor. Com `spark.sql.adaptive.skewJoin.skewedPartitionThresholdInBytes` em 8 MB (e o tamanho sugerido também em 8 MB), o tempo caiu para menos da metade.

Em uma tabela de verdade, com fatias de gigabytes, o padrão costuma bastar. Tente primeiro o broadcast, depois o AQE, e o sal por último.

**Experimente:** a chave gigante é o valor `null`: vendas sem loja. O que fazer?

??? tip "Resposta"
    Separe antes. `null` nunca encontra par em um join, então essas linhas viajam para nada. Em um `INNER JOIN`, filtre. Em um `LEFT JOIN`, junte só as que têm loja, e acrescente as outras no fim com `unionByName`.

## O plano que muda no caminho

- 🎬 [Adaptive Query Execution, com demonstração](https://www.youtube.com/watch?v=t4RuIyaLWlA)
- 📄 [Spark: Adaptive Query Execution](https://spark.apache.org/docs/latest/sql-performance-tuning.html#adaptive-query-execution) (documentação oficial, em inglês)

Antes de rodar, o Spark só **estima**. Depois do primeiro shuffle, ele **sabe** o tamanho de cada fatia. A execução adaptativa (**AQE**), ligada por padrão, usa isso para:

- juntar fatias minúsculas;
- dividir as gigantes;
- trocar para broadcast, se um lado ficou pequeno depois do filtro.

Por isso, muito conselho antigo da internet não vale mais. Meça **com** a AQE ligada, que é como vai rodar.

**Experimente:** com a AQE, ainda é preciso acertar `spark.sql.shuffle.partitions`?

??? tip "Resposta"
    Menos. Ela junta fatias, então um número alto demais é corrigido. O padrão é 200. Com muitos dados, aumente, para cada fatia ficar perto de 128 MB. Com poucos, no seu computador, 8 ou 16 já evitam 200 tarefas vazias nos testes.

## Dez mil arquivos

- 🎬 [Small files problem in Apache Spark](https://www.youtube.com/watch?v=4E7iUPW20mw)
- 📄 [Databricks: Tune file size](https://docs.databricks.com/aws/en/delta/tune-file-size) (documentação oficial, em inglês)

O mesmo milhão de linhas, em 10 mil arquivos e em 4:

| | 10 mil arquivos | 4 arquivos |
|---|---|---|
| Tamanho | 16,6 MB | 5,9 MB |
| Somar uma coluna | 2,59 s | 0,11 s |

Gravar os 10 mil levou 82 segundos. Juntá-los, 4.

Cada arquivo custa abrir, ler o rodapé e fechar. Com poucas linhas em cada um, quase todo o tempo vai nisso. Em um S3, há ainda o preço de cada pedido.

De onde vêm? De cargas a cada minuto, de `partitionBy` com muitos valores, e de gravar com muitas fatias vazias. `coalesce(4)` antes de gravar resolve o caso simples. Nas tabelas abertas, a compactação da próxima semana cuida do resto.

**Experimente:** então o melhor é **um** arquivo só?

??? tip "Resposta"
    Também não. Gravar um arquivo usa um processador só, com `coalesce(1)`. O Parquet pode ser lido em partes, então ler vai bem até perto de 1 GB. Mire entre 128 MB e 1 GB.

## Guardar na memória

- 🎬 [Cache vs persist](https://www.youtube.com/watch?v=rNcs4YgSaR4)
- 📄 [Spark: Memory Management Overview](https://spark.apache.org/docs/latest/tuning.html#memory-management-overview) (documentação oficial, em inglês)

`cache()` guarda uma tabela calculada, para não refazer. Só ajuda se ela for usada **mais de uma vez**. E ocupa a memória que os joins usariam. Sem espaço, eles **derramam** no disco (*spill*), e tudo fica mais lento. Na Spark UI, procure as colunas de *spill*: se não estão vazias, há fatias grandes demais. Solte com `unpersist()`.

**Experimente:** você pôs `cache()` em tudo, e ficou mais lento. Por quê?

??? tip "Resposta"
    Guardar também custa: é preciso converter e copiar. Tabelas usadas uma vez pagam esse preço à toa, e tomam a memória das outras. Esta é a tentativa que não ajudou, para o seu relatório.

## 🧪 Laboratório: `spark-lab` v0.2

Tempo estimado: 8 horas.

1. A chave com 80% das linhas, e a tarefa lenta na Spark UI.
2. Dois consertos, comparados. E a AQE.
3. Um join comum e um broadcast, com os dois planos explicados.
4. Os 10 mil arquivos, compactados.
5. O relatório: para cada caso, hipótese, medida e conclusão. **Uma** tentativa que não ajudou.

??? success "Uma solução possível"
    ```python title="02-desempenho/tarefas.py"
    """Mostra o tempo de cada tarefa, como a Spark UI, pela API que ela oferece."""

    import httpx


    def tempos(spark) -> None:
        base = f"{spark.sparkContext.uiWebUrl}/api/v1/applications/{spark.sparkContext.applicationId}/stages"
        for estagio in httpx.get(base).json()[:3]:
            r = httpx.get(f"{base}/{estagio['stageId']}/{estagio['attemptId']}/taskSummary?quantiles=0.5,1.0")
            if r.status_code == 200:
                meio, maior = r.json()["executorRunTime"]
                print(f"estágio {estagio['stageId']}: {estagio['numTasks']} tarefas, meio {meio:.0f} ms, maior {maior:.0f} ms")
    ```

    ```python title="02-desempenho/arquivos_pequenos.py"
    """O mesmo milhão de linhas em 10 mil arquivos, e em 4."""

    import time

    from pyspark.sql import SparkSession
    from pyspark.sql import functions as F


    def mediana(funcao, vezes: int = 3) -> float:
        tempos = []
        for _ in range(vezes):
            inicio = time.perf_counter()
            funcao()
            tempos.append(time.perf_counter() - inicio)
        return sorted(tempos)[vezes // 2]


    if __name__ == "__main__":
        spark = SparkSession.builder.master("local[4]").getOrCreate()
        linhas = spark.range(1_000_000).select("id", (F.col("id") % 97).alias("valor"))
        linhas.repartition(10_000).write.mode("overwrite").parquet("dados/muitos")
        spark.read.parquet("dados/muitos").coalesce(4).write.mode("overwrite").parquet("dados/poucos")
        for pasta in ("dados/muitos", "dados/poucos"):
            tempo = mediana(lambda pasta=pasta: spark.read.parquet(pasta).agg(F.sum("valor")).collect())
            print(f"{pasta}: {tempo:.2f} s")
    ```

    O teste que confere se o sal não muda o resultado está na aula anterior. É o mais importante: um truque de velocidade que muda a conta não serve.

**Pronto quando:** cada ganho tem o plano e o tempo, antes e depois.
