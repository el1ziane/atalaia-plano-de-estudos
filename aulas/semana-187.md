A função Lambda cuida de um arquivo por vez. Agora é preciso olhar para **todos** juntos: tirar repetidos, aceitar correções e guardar em uma tabela. É trabalho para o Spark, que você conhece da semana 172, com uma diferença: o grupo de máquinas é alugado por minuto.

## O que é um job do Glue

- 🎬 [AWS Glue na prática, em português](https://www.youtube.com/watch?v=HlVOQ5eMUf8)
- 🎬 [Curso completo de AWS Glue](https://www.youtube.com/watch?v=Pigx0gReuT4)
- 📄 [AWS Glue: preços](https://aws.amazon.com/glue/pricing/) (página oficial, em inglês)

O **Glue** tem dois lados. O catálogo você já usa desde a semana 184. O outro são os **jobs**: você entrega um arquivo Python com Spark, diz quantas máquinas quer, e ele liga, roda e desliga.

A unidade de cobrança é a **DPU**: 4 processadores e 16 GB de memória. O Spark precisa de pelo menos 2, e cada execução paga no mínimo 1 minuto.

A conta de uma execução de 3 minutos com 2 DPUs, a 0,44 dólar por DPU-hora:

```python
print(round(2 * 3 / 60 * 0.44, 3))  # → 0.044
```

São 4 centavos de dólar. Na versão 6.0, lançada em 2026, o preço caiu cerca de 30%. Confira o valor do dia na página.

**Experimente:** o mesmo job, com 10 DPUs, termina em 1 minuto. Sai mais caro?

??? tip "Resposta"
    10 DPUs × 1 minuto = 10. 2 DPUs × 3 minutos = 6. Sai mais caro, porque dobrar as máquinas **não** divide o tempo pela metade: há partes que não se dividem, e o tempo de combinar as respostas. Aumente só quando o prazo exigir.

## Testar em casa

- 🎬 [Testes de jobs do Glue com pytest](https://www.youtube.com/watch?v=JuWuYfl6_18)
- 🎬 [Rodar o Glue no seu computador com Docker](https://www.youtube.com/watch?v=9eszFtfpcBU)
- 📄 [AWS Glue: Desenvolver e testar jobs localmente](https://docs.aws.amazon.com/pt_br/glue/latest/dg/develop-local-docker-image.html) (documentação oficial)

Errar no Glue é lento: cada tentativa espera as máquinas ligarem, e paga. O segredo é separar o arquivo em duas partes: a transformação, que é Spark puro, e a última seção, que só existe na AWS.

```python title="etl/vendas.py"
"""Job do Glue: junta o que está em limpo/ à tabela Iceberg feira.vendas."""

import sys

from pyspark.sql import DataFrame, SparkSession, Window
from pyspark.sql import functions as F

ESQUEMA = "venda_id string, feira string, produto string, quantidade string, valor string, dia string"

CRIAR = """
    CREATE TABLE IF NOT EXISTS {tabela} (
        venda_id bigint, feira string, produto string,
        quantidade int, valor decimal(12, 2), dia date, chegou_em timestamp
    ) USING iceberg PARTITIONED BY (month(dia))
"""

JUNTAR = """
    MERGE INTO {tabela} t USING novas n ON t.venda_id = n.venda_id
    WHEN MATCHED AND n.chegou_em > t.chegou_em THEN UPDATE SET *
    WHEN NOT MATCHED THEN INSERT *
"""


def ultima_versao(bruto: DataFrame) -> DataFrame:
    """Acerta os tipos e deixa uma linha por venda: a que chegou por último."""
    ordem = Window.partitionBy("venda_id").orderBy(F.col("chegou_em").desc(), F.col("arquivo").desc())
    return (
        bruto.select(
            F.col("venda_id").cast("bigint"),
            F.trim("feira").alias("feira"),
            F.lower(F.trim("produto")).alias("produto"),
            F.col("quantidade").cast("int"),
            F.col("valor").cast("decimal(12, 2)"),
            F.col("dia").cast("date"),
            "chegou_em",
            "arquivo",
        )
        .withColumn("ordem", F.row_number().over(ordem))
        .where("ordem = 1")
        .drop("ordem", "arquivo")
    )


def juntar(spark: SparkSession, origem: str, tabela: str) -> None:
    bruto = spark.read.schema(ESQUEMA).json(origem).select(
        "*",
        F.col("_metadata.file_modification_time").alias("chegou_em"),
        F.col("_metadata.file_path").alias("arquivo"),
    )
    spark.sql(CRIAR.format(tabela=tabela))
    ultima_versao(bruto).createOrReplaceTempView("novas")
    spark.sql(JUNTAR.format(tabela=tabela))


if __name__ == "__main__":
    from awsglue.utils import getResolvedOptions  # só existe dentro do Glue

    args = getResolvedOptions(sys.argv, ["bucket"])
    sessao = SparkSession.builder.getOrCreate()
    juntar(sessao, f"s3://{args['bucket']}/limpo/", "glue_catalog.feira.vendas")
```

O `import awsglue` fica **dentro** do `if`. No seu computador, essa biblioteca não existe, e os testes nem chegam lá.

O Glue 6.0 usa Spark 4.1 e Iceberg 1.11. Os testes usam as mesmas versões:

```bash
uv add --dev pyspark==4.1.1
export ICEBERG=org.apache.iceberg:iceberg-spark-runtime-4.1_2.13:1.11.0
uv run pytest tests/test_etl.py
```

```python title="tests/test_etl.py"
import json
import os

import pytest
from pyspark.sql import SparkSession

from etl.vendas import juntar

TABELA = "local.feira.vendas"


@pytest.fixture(scope="module")
def spark(tmp_path_factory):
    sessao = (
        SparkSession.builder.master("local[2]")
        .config("spark.jars.packages", os.environ["ICEBERG"])
        .config("spark.sql.extensions", "org.apache.iceberg.spark.extensions.IcebergSparkSessionExtensions")
        .config("spark.sql.catalog.local", "org.apache.iceberg.spark.SparkCatalog")
        .config("spark.sql.catalog.local.type", "hadoop")
        .config("spark.sql.catalog.local.warehouse", str(tmp_path_factory.mktemp("lago")))
        .config("spark.sql.shuffle.partitions", "2")
        .config("spark.ui.enabled", "false")
        .getOrCreate()
    )
    sessao.sql("CREATE NAMESPACE IF NOT EXISTS local.feira")
    yield sessao
    sessao.stop()


def gravar(pasta, nome, hora, *vendas):
    arquivo = pasta / nome
    arquivo.write_text("".join(json.dumps(v) + "\n" for v in vendas))
    os.utime(arquivo, (hora, hora))


def venda(numero, valor, produto="banana"):
    return {
        "venda_id": str(numero), "feira": " Centro", "produto": produto,
        "quantidade": "1", "valor": valor, "dia": "2026-03-01",
    }


def test_correcao_atrasada_repeticao_e_venda_nova(spark, tmp_path):
    spark.sql(f"DROP TABLE IF EXISTS {TABELA}")
    ler = lambda: {r.venda_id: (str(r.valor), r.feira, r.produto) for r in spark.table(TABELA).collect()}

    gravar(tmp_path, "a.jsonl", 1000, venda(1, "10.00"), venda(2, "20.00", "Couve "))
    juntar(spark, str(tmp_path), TABELA)
    assert ler() == {1: ("10.00", "Centro", "banana"), 2: ("20.00", "Centro", "couve")}

    gravar(tmp_path, "b.jsonl", 2000, venda(1, "11.00"), venda(3, "30.00"))
    for _ in range(2):  # rodar de novo não muda nada
        juntar(spark, str(tmp_path), TABELA)
    assert {k: v[0] for k, v in ler().items()} == {1: "11.00", 2: "20.00", 3: "30.00"}


def test_arquivo_velho_nao_desfaz_a_correcao(spark, tmp_path):
    spark.sql(f"DROP TABLE IF EXISTS {TABELA}")
    nova, velha = tmp_path / "nova", tmp_path / "velha"
    nova.mkdir(), velha.mkdir()
    gravar(nova, "b.jsonl", 2000, venda(1, "11.00"))
    gravar(velha, "a.jsonl", 1000, venda(1, "10.00"))
    juntar(spark, str(nova), TABELA)
    juntar(spark, str(velha), TABELA)
    assert [str(r.valor) for r in spark.table(TABELA).collect()] == ["11.00"]
```

Os dois testes levam uns 10 segundos. Na primeira vez demora mais, porque ele baixa o Iceberg.

**Experimente:** o teste passa no computador e o job falha na AWS. Cite dois suspeitos.

??? tip "Resposta"
    **Permissão**: em casa ninguém confere. **Configuração**: o catálogo do teste é uma pasta, e o de lá é o do Glue. Um terceiro é o **tamanho**: 5 linhas cabem em qualquer lugar. Por isso, depois dos testes, sempre há uma execução pequena de verdade.

## Correção, repetição e atraso

- 🎬 [Criar um job do Glue com PySpark](https://www.youtube.com/watch?v=bEVgC7Dcams)
- 📄 [AWS Glue: Using the Iceberg framework](https://docs.aws.amazon.com/glue/latest/dg/aws-glue-programming-etl-format-iceberg.html) (documentação oficial, em inglês)

O job recebe três surpresas, e cada uma tem uma linha que cuida dela:

| Surpresa | O que cuida |
|---|---|
| A venda 1 veio duas vezes no mesmo dia | `row_number`: fica a que chegou por último |
| O job rodou de novo com os mesmos arquivos | `MERGE`: já existe, não insere |
| Um arquivo **velho** chegou depois do novo | `n.chegou_em > t.chegou_em`: o velho não desfaz a correção |

A hora de chegada é a do arquivo em `limpo/`. É uma escolha com limite: se o arquivo velho for **processado de novo** hoje, ele ganha a hora de hoje e passa a valer. O ideal é a origem mandar a própria hora da mudança. Escreva isso no README, como limite conhecido.

A infraestrutura do job:

```hcl title="infra/plataforma/etl.tf"
resource "aws_s3_object" "job" {
  bucket = aws_s3_bucket.lago.id
  key    = "codigo/vendas.py"
  source = "${path.module}/../../etl/vendas.py"
  etag   = filemd5("${path.module}/../../etl/vendas.py")
}

data "aws_iam_policy_document" "glue_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["glue.amazonaws.com"]
    }
  }
}

locals {
  catalogo = "arn:aws:glue:us-east-1:${data.aws_caller_identity.eu.account_id}"
}

data "aws_iam_policy_document" "glue" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.lago.arn}/limpo/*", "${aws_s3_bucket.lago.arn}/codigo/*"]
  }
  statement {
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.lago.arn}/iceberg/*"]
  }
  statement {
    actions   = ["s3:ListBucket", "s3:GetBucketLocation"]
    resources = [aws_s3_bucket.lago.arn]
  }
  statement {
    actions   = ["glue:GetDatabase", "glue:GetDatabases", "glue:GetTable", "glue:GetTables", "glue:CreateTable", "glue:UpdateTable"]
    resources = ["${local.catalogo}:catalog", "${local.catalogo}:database/*", "${local.catalogo}:table/feira/*"]
  }
  statement {
    actions   = ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["arn:aws:logs:us-east-1:*:log-group:/aws-glue/*"]
  }
}

resource "aws_iam_role" "glue" {
  name               = "feira-glue"
  assume_role_policy = data.aws_iam_policy_document.glue_assume.json
}

resource "aws_iam_role_policy" "glue" {
  role   = aws_iam_role.glue.id
  policy = data.aws_iam_policy_document.glue.json
}

resource "aws_glue_job" "vendas" {
  name              = "feira-vendas"
  role_arn          = aws_iam_role.glue.arn
  glue_version      = "6.0"
  worker_type       = "G.1X"
  number_of_workers = 2  # o mínimo
  timeout           = 10 # minutos: sem isto, um job travado roda por horas
  max_retries       = 0  # quem tenta de novo é o fluxo da semana 188

  command {
    script_location = "s3://${aws_s3_bucket.lago.bucket}/${aws_s3_object.job.key}"
    python_version  = "3"
  }

  default_arguments = {
    "--bucket"           = aws_s3_bucket.lago.bucket
    "--datalake-formats" = "iceberg"
    # Um argumento só: o Glue pede os vários --conf dentro do mesmo texto.
    "--conf" = join(" --conf ", [
      "spark.sql.extensions=org.apache.iceberg.spark.extensions.IcebergSparkSessionExtensions",
      "spark.sql.catalog.glue_catalog=org.apache.iceberg.spark.SparkCatalog",
      "spark.sql.catalog.glue_catalog.type=glue",
      "spark.sql.catalog.glue_catalog.io-impl=org.apache.iceberg.aws.s3.S3FileIO",
      "spark.sql.catalog.glue_catalog.warehouse=s3://${aws_s3_bucket.lago.bucket}/iceberg/",
    ])
  }
}
```

Três números evitam sustos: `number_of_workers = 2`, `timeout = 10` e `max_retries = 0`. Sem o `timeout`, um job travado fica ligado por horas.

**Experimente:** o job lê **todos** os arquivos de `limpo/` toda vez. Quando isso vira problema?

??? tip "Resposta"
    Quando a pasta tiver meses de arquivos: o tempo e o preço crescem todo dia, mesmo com a mesma quantidade de novidades. As saídas são ler só as pastas recentes, ou usar os *job bookmarks* do Glue, que lembram o que já foi lido. Comece simples e meça.

## Qual ferramenta para qual trabalho

- 🎬 [Glue: entender DPUs e calcular o custo](https://www.youtube.com/watch?v=vD-vvH3ZvGo)
- 📄 [AWS Glue: Release notes](https://docs.aws.amazon.com/glue/latest/dg/release-notes.html) (documentação oficial, em inglês)

| | Bom para | Evite quando |
|---|---|---|
| **Lambda** | um arquivo por vez, pequeno | passa de 15 minutos ou não cabe na memória |
| **Athena** | transformação que cabe em SQL | a regra precisa de Python |
| **Glue** | muitos dados com regra em Python | são poucos MB: o mínimo de 1 minuto e a espera pesam |

Vale a honestidade: com os dados desta trilha, um `MERGE` no Athena faria o mesmo por menos. Você usa o Glue aqui porque é ele que aparece nas vagas, e para aprender com dados pequenos e baratos.

**Experimente:** você precisa contar as vendas de um arquivo de 2 MB, uma vez por hora. O que usa?

??? tip "Resposta"
    Lambda, ou uma consulta no Athena. O Glue ligaria 2 máquinas, 24 vezes por dia, para um trabalho de um segundo. A melhor ferramenta é a menor que resolve.

## 🧪 Laboratório: `feira-na-aws` v0.5

Tempo estimado: 8 horas.

1. Escreva os testes e veja-os falhar.
2. Escreva o job até passarem.
3. `terraform apply`, envie arquivos para `entrada/` e rode o job **uma** vez.
4. Rode de novo e confira que a contagem não mudou.
5. No painel do Glue, anote as DPUs e os segundos, e calcule o preço.
6. Escreva a mesma carga em SQL no Athena.
7. `docs/adr/0001-glue-ou-athena.md`: qual você manteria, e por quê.

??? success "Uma solução possível"
    ```bash
    aws glue start-job-run --job-name feira-vendas
    aws glue get-job-runs --job-name feira-vendas \
      --query 'JobRuns[0].[JobRunState,ExecutionTime,ErrorMessage]'
    ```

    ```sql
    SELECT count(*) AS linhas, count(DISTINCT venda_id) AS vendas FROM vendas;
    ```

    Os testes foram executados com Spark 4.1.1 e Iceberg 1.11. O Terraform do job foi aceito pelo emulador, que **não** roda Spark: a execução no Glue de verdade fica por sua conta, e o registro dela aparece no CloudWatch.

**Pronto quando:** os testes passam sem conta na AWS, e rodar duas vezes não muda a tabela.
