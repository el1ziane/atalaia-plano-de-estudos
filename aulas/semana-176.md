Às 10h04, alguém faz um pedido no celular, dentro do metrô. O sinal só volta às 10h20. Esse pedido é das 10h04 ou das 10h20? E se a conta das 10h00 às 10h05 já foi mostrada?

Processar em tempo real é, em boa parte, decidir **quanto esperar pelos atrasados**. Nesta semana, você mede o preço de cada resposta.

## Duas horas diferentes

- 🎬 [Event-time processing in Flink SQL](https://www.youtube.com/watch?v=rs_60m2Q2F4)
- 📄 [Streaming 101](https://www.oreilly.com/radar/the-world-beyond-batch-streaming-101/) (artigo de Tyler Akidau, em inglês)

- **Hora do evento**: quando aconteceu. Está dentro da mensagem.
- **Hora do processamento**: quando o programa a leu.

Contar pela segunda é fácil e errado: se o sistema parar por uma hora e voltar, ela mostra uma hora sem vendas e depois um pico que nunca existiu. Conte pela primeira.

Os eventos se agrupam em **janelas**:

| Janela | Exemplo | Serve para |
|---|---|---|
| Fixa | 10h00 a 10h05, 10h05 a 10h10 | gráficos, totais |
| Deslizante | os últimos 60 min, a cada 5 min | médias móveis, alertas |
| De sessão | até ficar 30 min sem atividade | visitas a um site |

**Experimente:** em uma janela deslizante de 60 minutos a cada 5, em quantas janelas um pedido aparece?

??? tip "Resposta"
    Em 12. Some as janelas e o total dá 12 vezes o real. Janelas deslizantes servem para olhar cada uma, nunca para somar.

## Até quando esperar

- 🎬 [Watermark explicado de forma interativa](https://www.youtube.com/watch?v=BTAGOHeZcDo)
- 📄 [Spark: Handling Late Data and Watermarking](https://spark.apache.org/docs/latest/streaming/apis-on-dataframes-and-datasets.html) (documentação oficial, em inglês)

A **marca d'água** (*watermark*) é uma promessa: "já vi um evento das 10h20; com 10 minutos de espera, não aceito mais nada de antes das 10h10". A janela das 10h00 às 10h05 fecha, sai o resultado, e a memória dela é liberada.

```python title="fluxo/janelas.py"
"""Conta pedidos por janela de 5 minutos, pela hora em que ACONTECERAM."""

import sys

from pyspark.sql import DataFrame, SparkSession
from pyspark.sql import functions as F

ESQUEMA = "evento_id STRING, pedido_id BIGINT, loja STRING, valor_centavos BIGINT, aconteceu_em TIMESTAMP"


def ler(spark: SparkSession, topico: str, por_lote: int = 20_000) -> DataFrame:
    return (
        spark.readStream.format("kafka")
        .option("kafka.bootstrap.servers", "localhost:9092")
        .option("subscribe", topico)
        .option("startingOffsets", "earliest")
        .option("maxOffsetsPerTrigger", por_lote)
        .load()
        .select(F.from_json(F.col("value").cast("string"), ESQUEMA).alias("e"))
        .select("e.*")
    )


def por_janela(eventos: DataFrame, espera: str) -> DataFrame:
    return (
        eventos.withWatermark("aconteceu_em", espera)
        .groupBy(F.window("aconteceu_em", "5 minutes"))
        .agg(F.count("*").alias("pedidos"), F.sum("valor_centavos").alias("centavos"))
        .select("window.start", "window.end", "pedidos", "centavos")
    )


if __name__ == "__main__":
    topico, espera, saida, *limite = sys.argv[1:]
    spark = (
        SparkSession.builder.master("local[2]")
        .config("spark.sql.shuffle.partitions", 4)
        .config("spark.sql.session.timeZone", "UTC")
        .config("spark.ui.enabled", "false")
        .getOrCreate()
    )
    spark.sparkContext.setLogLevel("ERROR")
    consulta = (
        por_janela(ler(spark, topico), espera)
        .writeStream.outputMode("append")  # uma janela só sai quando fecha
        .format("parquet")
        .option("path", saida)
        .option("checkpointLocation", saida + "-checkpoint")
        .trigger(availableNow=True)
        .start()
    )
    if limite:  # para no meio, para testar o recomeço
        consulta.awaitTermination(int(limite[0]))
        consulta.stop()
    else:
        consulta.awaitTermination()
```

Testamos com 200 mil eventos inventados, em 4 horas. 5% chegam atrasados, em média 10 minutos, e alguns quase uma hora:

| Espera | Janelas fechadas | Eventos de fora | Pior janela |
|---|---|---|---|
| nenhuma | 47 de 48 | 225 | 18 a menos, de 4.167 |
| 10 minutos | 45 de 48 | 92 | 11 a menos |
| 60 minutos | 35 de 48 | 1 | 1 a menos |

Não existe resposta certa, existe uma troca: esperar mais acerta mais, mas mostra mais tarde e ocupa mais memória. A pergunta é do negócio: quanto erro cabe neste número?

**Experimente:** as últimas janelas não saíram, nem com todos os eventos lidos. Por quê?

??? tip "Resposta"
    A marca só anda quando chega um evento **mais novo**. O último é das 4h00, então, com 10 minutos de espera, tudo depois das 3h50 continua aberto. Isso acontece de verdade em lojas que fecham à noite: a última janela do dia só sai com o primeiro pedido da manhã. A solução comum é um evento de "ainda estou aqui" a cada minuto.

## Cair e continuar certo

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Spark: Recovering from Failures with Checkpointing](https://spark.apache.org/docs/latest/streaming/apis-on-dataframes-and-datasets.html) (documentação oficial, em inglês)

O programa guarda na memória as contas das janelas abertas: é o **estado**. Se ele cair, isso precisa voltar. O Spark grava no **checkpoint** até onde leu e o estado de cada janela.

Paramos o nosso no meio, com 7 janelas prontas, e ligamos de novo:

| | Janelas | Pedidos contados |
|---|---|---|
| Sem parar | 45 | 187.408 |
| Parado no meio e religado | 45 | 187.408 |

Três regras para o checkpoint:

- Cada consulta tem o seu. Nunca divida entre duas.
- Ele fica em um lugar que sobrevive à máquina, como um S3.
- Mudou a conta (outra janela, outro agrupamento)? O checkpoint antigo não serve.

**Experimente:** apagaram a pasta do checkpoint, mas não a de saída. O que acontece ao religar?

??? tip "Resposta"
    Ele lê tudo desde o começo. A saída em Parquet do Spark tem o próprio registro do que já foi gravado (`_spark_metadata`), e os números dos lotes recomeçam do zero: o Spark acha que já gravou os primeiros e os **pula**. Testamos, e o total deu certo por um motivo só: os lotes novos ficaram iguais aos antigos. Se a divisão mudar, faltam ou sobram pedidos, em silêncio. Apague os dois juntos, ou nenhum.

## Precisa mesmo ser em tempo real?

- 🎬 [Batch vs stream processing, com exemplos](https://www.youtube.com/watch?v=8FXSOrk3Bhs)
- 📄 [Flink: What is Apache Flink?](https://flink.apache.org/what-is-flink/flink-architecture/) (documentação oficial, em inglês)

O Spark trabalha em **pequenos lotes**, com atraso de segundos. O **Flink** trata um evento por vez, com milissegundos, e tem mais recursos para estado. Ele compensa em fraude no cartão ou preços que mudam a cada instante.

E, antes dos dois, faça a pergunta honesta: se a pessoa olha o painel às 9h, um lote às 8h resolve. Tempo real custa um programa ligado dia e noite, alguém para atender quando ele cai, e correções mais difíceis.

O `availableNow=True` do nosso exemplo é um meio-termo: usa todo o código de tempo real, processa o que chegou e **desliga**. Rodado a cada 15 minutos, custa quase nada.

**Experimente:** pediram "vendas em tempo real". Que pergunta você faz?

??? tip "Resposta"
    "Que decisão muda se o número tiver 5 minutos? E 1 hora?" Se nada muda, comece pelo lote. Se alguém para uma promoção assim que o estoque acaba, aí os minutos valem dinheiro.

## Qualidade em cada janela

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Google SRE: Data Processing Pipelines](https://sre.google/workbook/data-processing/) (livro gratuito, em inglês)

Em um fluxo, não há "a tabela de ontem" para testar. O teste é por janela:

```python title="fluxo/qualidade.py"
"""Olha cada janela que fechou: volume, atraso para fechar e buracos."""

from dataclasses import dataclass
from datetime import datetime, timedelta
from statistics import median


@dataclass(frozen=True)
class Janela:
    inicio: datetime
    pedidos: int


def conferir(janelas: list[Janela], *, tamanho: timedelta = timedelta(minutes=5), antes: int = 12) -> list[str]:
    avisos, janelas = [], sorted(janelas, key=lambda j: j.inicio)
    for i, j in enumerate(janelas):
        if i and j.inicio - janelas[i - 1].inicio > tamanho:
            faltam = (j.inicio - janelas[i - 1].inicio) // tamanho - 1
            avisos.append(f"{j.inicio:%H:%M}: {faltam} janela(s) sem nenhum pedido antes desta")
        anteriores = [x.pedidos for x in janelas[max(0, i - antes) : i]]
        if len(anteriores) >= 6:
            normal = median(anteriores)
            if not normal * 0.5 <= j.pedidos <= normal * 2:
                avisos.append(f"{j.inicio:%H:%M}: {j.pedidos} pedidos, o normal é {normal:g}")
    return avisos
```

A mediana das últimas 12 janelas diz o que é normal. E há um caso traiçoeiro: uma janela **sem nenhum** pedido não vira linha. Um teste que olha só as linhas acha que está tudo bem. Por isso, procuramos também os buracos.

**Experimente:** à meia-noite o movimento cai para um décimo, todo dia. O que esse teste faz?

??? tip "Resposta"
    Avisa toda noite, e em uma semana ninguém lê mais. Compare com o **mesmo horário** dos dias anteriores, como na semana 43, ou combine os dois.

## 🧪 Laboratório: `eventos-kafka` v0.2

Tempo estimado: 7 horas.

1. O gerador com atrasos, sempre com a mesma semente.
2. A conta por janela de 5 minutos, com três esperas.
3. A conta certa, feita com calma por outro caminho, para comparar.
4. A parada no meio, e a prova de que o total é igual.
5. Os testes por janela, e um painel em Streamlit.
6. No README, a linha do tempo de um evento atrasado.

??? success "Uma solução possível"
    ```python title="fluxo/atrasar.py"
    """200 mil eventos em 4 horas. 5% chegam atrasados: a maioria poucos minutos, alguns quase uma hora."""

    import json
    import random
    import sys
    from datetime import UTC, datetime, timedelta

    from confluent_kafka import Producer

    a = random.Random(7)
    inicio, n = datetime(2026, 1, 1, tzinfo=UTC), 200_000
    eventos = []
    for i in range(n):
        quando = i * 14_400 / n
        atraso = a.expovariate(1 / 600) if a.random() < 0.05 else a.uniform(0, 5)
        eventos.append((quando + atraso, i, quando))
    eventos.sort()  # a ordem de CHEGADA
    p = Producer({"bootstrap.servers": "localhost:9092", "linger.ms": 20})
    for chegada, i, quando in eventos:
        corpo = {
            "evento_id": f"e{i}",
            "pedido_id": i,
            "loja": f"loja-{i % 50}",
            "valor_centavos": 1000,
            "aconteceu_em": (inicio + timedelta(seconds=quando)).isoformat(),
        }
        p.produce(sys.argv[1], partition=0, value=json.dumps(corpo))
        p.poll(0)
    p.flush()
    ```

    ```python title="fluxo/conferir.py"
    """Compara com a conta certa, feita com calma depois que tudo chegou."""
    import sys, duckdb
    for pasta in sys.argv[1:]:
        print(pasta, duckdb.sql(f"""
          WITH certo AS (SELECT TIMESTAMP '2026-01-01' + to_minutes(5*floor(i * 0.072 / 300)::INT) AS inicio, count(*) n FROM range(200000) t(i) GROUP BY 1)
          SELECT count(*) janelas, sum(certo.n) certo, sum(pedidos) contou, sum(certo.n)-sum(pedidos) fora, max(certo.n-pedidos) pior
          FROM '{pasta}/*.parquet' j JOIN certo ON certo.inicio = j.start::TIMESTAMP""").fetchall())
    ```

    ```python title="tests/test_qualidade.py"
    from datetime import datetime, timedelta

    from fluxo.qualidade import Janela, conferir

    INICIO = datetime(2026, 1, 1)


    def dia(*pedidos):
        return [Janela(INICIO + timedelta(minutes=5 * i), p) for i, p in enumerate(pedidos) if p is not None]


    def test_dia_normal_fica_quieto():
        assert conferir(dia(*[100, 110, 95] * 5)) == []


    def test_queda_de_volume():
        assert conferir(dia(*[100] * 8, 30)) == ["00:40: 30 pedidos, o normal é 100"]


    def test_janela_vazia_nao_vira_linha_e_mesmo_assim_e_vista():
        assert conferir(dia(*[100] * 8, None, None, 100)) == ["00:50: 2 janela(s) sem nenhum pedido antes desta"]
    ```

    Para rodar o Spark com o Kafka, peça o conector da **mesma versão** do Spark:

    ```bash
    export PYSPARK_SUBMIT_ARGS="--packages org.apache.spark:spark-sql-kafka-0-10_2.13:4.3.0 pyspark-shell"
    uv run python fluxo/janelas.py atrasados "10 minutes" saida/dez
    ```

    O Spark precisa do Java 17 ou mais novo (testamos com o 21). O gerador manda tudo para uma partição, de propósito: assim a ordem de chegada é sempre a mesma, e o resultado se repete.

**Pronto quando:** o total depois de reiniciar é igual ao total sem interrupção.
