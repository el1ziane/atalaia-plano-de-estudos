Um banco de dados comum guarda os dados **e** responde às perguntas, na mesma máquina. Na nuvem, as duas coisas se separam: os arquivos ficam no S3, que é barato, e o motor de consulta aparece só na hora da pergunta.

Nesta semana você monta esse par, e aprende o que faz uma pergunta custar 17 vezes menos.

## O lago: um bucket com regras

- 🎬 [Pipeline com Glue, S3 e Athena](https://www.youtube.com/watch?v=Q98SSd1rCCQ)
- 📄 [AWS: What is Amazon Athena?](https://docs.aws.amazon.com/athena/latest/ug/what-is.html) (documentação oficial, em inglês)

São três peças:

- **S3**: guarda os arquivos.
- **Glue Data Catalog**: a ficha de cada tabela, com colunas, tipos e a pasta onde ela mora.
- **Athena**: lê a ficha, abre os arquivos e responde em SQL. Não há servidor para ligar.

```hcl title="infra/plataforma/main.tf"
terraform {
  required_version = ">= 1.10"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.7"
    }
  }
}

provider "aws" {
  region = "us-east-1"
  default_tags {
    tags = { projeto = "feira" }
  }
}

data "aws_caller_identity" "eu" {}

locals {
  # Nome de bucket é único no mundo: o número da conta evita briga.
  bucket = "feira-lago-${data.aws_caller_identity.eu.account_id}"
}
```

```hcl title="infra/plataforma/lago.tf"
resource "aws_s3_bucket" "lago" {
  bucket        = local.bucket
  force_destroy = true # só porque os dados são inventados
}

resource "aws_s3_bucket_public_access_block" "lago" {
  bucket                  = aws_s3_bucket.lago.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_lifecycle_configuration" "lago" {
  bucket = aws_s3_bucket.lago.id
  rule {
    id     = "resultados-duram-uma-semana"
    status = "Enabled"
    filter {
      prefix = "resultados/"
    }
    expiration {
      days = 7
    }
  }
}

resource "aws_glue_catalog_database" "feira" {
  name = "feira"
}

resource "aws_athena_workgroup" "feira" {
  name          = "feira"
  force_destroy = true
  configuration {
    enforce_workgroup_configuration = true
    bytes_scanned_cutoff_per_query  = 1073741824 # 1 GB: passou disso, a consulta é cancelada
    result_configuration {
      output_location = "s3://${aws_s3_bucket.lago.bucket}/resultados/"
    }
  }
}
```

O `bytes_scanned_cutoff_per_query` é o freio: uma consulta que passar de 1 GB é cancelada. O mínimo que a AWS aceita nesse campo é 10 MB. E o que foi lido antes do cancelamento **é cobrado**.

A pasta `resultados/` existe porque o Athena grava cada resposta em um arquivo. Sem a regra de validade, eles se acumulam para sempre.

**Experimente:** o `force_destroy = true` do bucket seria aceitável em uma empresa?

??? tip "Resposta"
    Com dados de verdade, não: um `destroy` por engano apagaria tudo sem perguntar. Aqui os dados são inventados e o gerador os refaz em segundos. O comentário no código existe para quem copiar o arquivo depois.

## Fazer uma pergunta

- 🎬 [Consultando dados no S3 com Athena, na prática](https://www.youtube.com/watch?v=uZcm6rsB8dc)
- 🎬 [Athena explicado passo a passo](https://www.youtube.com/watch?v=Wkpl66NaqEA)
- 📄 [Athena: preços](https://aws.amazon.com/athena/pricing/) (página oficial, em inglês)

Primeiro, dados para perguntar. São 3 milhões de vendas em 30 dias, nos dois formatos:

```python title="gerador/vendas.py"
"""Inventa 30 dias de vendas de feira, em CSV e em Parquet, para comparar os dois."""

import sys
from pathlib import Path

import duckdb


def gerar(pasta: Path, por_dia: int = 100_000, dias: int = 30) -> None:
    pasta.mkdir(parents=True, exist_ok=True)
    con = duckdb.connect()
    con.execute(f"""
        CREATE TABLE vendas AS
        SELECT i AS venda_id,
               ['Centro', 'Lapa', 'Moema', 'Penha'][1 + (hash(i) % 4)::INT] AS feira,
               ['banana', 'tomate', 'couve', 'queijo', 'pastel'][1 + (hash(i, 1) % 5)::INT] AS produto,
               (1 + hash(i, 2) % 9)::INT AS quantidade,
               round(2 + (hash(i, 3) % 4000) / 100, 2)::DOUBLE AS valor,
               md5(i::VARCHAR) AS observacao,  -- texto que ninguém consulta, e que pesa
               strftime(DATE '2026-03-01' + (i // {por_dia})::INT, '%Y-%m-%d') AS dia
        FROM range({por_dia * dias}) t(i)
    """)
    for formato in ("parquet", "csv"):
        con.execute(f"COPY vendas TO '{pasta / formato}' (FORMAT {formato}, PARTITION_BY (dia), OVERWRITE)")


if __name__ == "__main__":
    gerar(Path(sys.argv[1]))
```

A coluna `observacao` é um texto que ninguém consulta. Toda empresa tem uma.

```bash
uv run python -m gerador.vendas dados
BUCKET=$(terraform -chdir=infra/plataforma output -raw bucket)
aws s3 sync dados/parquet "s3://$BUCKET/parquet"
aws s3 sync dados/csv "s3://$BUCKET/csv"
```

Agora as fichas das tabelas. Troque `SEU-BUCKET` antes de rodar:

```sql title="sql/01-tabelas.sql"
CREATE EXTERNAL TABLE IF NOT EXISTS vendas_parquet (
  venda_id bigint, feira string, produto string, quantidade int, valor double, observacao string
)
PARTITIONED BY (dia string)
STORED AS PARQUET
LOCATION 's3://SEU-BUCKET/parquet/'
TBLPROPERTIES (
  'projection.enabled' = 'true',
  'projection.dia.type' = 'date',
  'projection.dia.format' = 'yyyy-MM-dd',
  'projection.dia.range' = '2026-01-01,NOW',
  'storage.location.template' = 's3://SEU-BUCKET/parquet/dia=${dia}/'
);

CREATE EXTERNAL TABLE IF NOT EXISTS vendas_csv (
  venda_id string, feira string, produto string, quantidade string, valor string, observacao string
)
PARTITIONED BY (dia string)
ROW FORMAT SERDE 'org.apache.hadoop.hive.serde2.OpenCSVSerde'
LOCATION 's3://SEU-BUCKET/csv/'
TBLPROPERTIES (
  'skip.header.line.count' = '1',
  'projection.enabled' = 'true',
  'projection.dia.type' = 'date',
  'projection.dia.format' = 'yyyy-MM-dd',
  'projection.dia.range' = '2026-01-01,NOW',
  'storage.location.template' = 's3://SEU-BUCKET/csv/dia=${dia}/'
)
```

`CREATE EXTERNAL TABLE` não copia nada: só escreve a ficha. `DROP TABLE` apaga a ficha, e os arquivos ficam.

Este programa roda o SQL e mostra quanto custou:

```python title="ferramentas/consulta.py"
"""Roda um arquivo .sql no Athena e mostra o resultado e o preço."""

import sys
import time
from pathlib import Path

import boto3

PRECO_TB = 5.0  # dólares, us-east-1. Confira em aws.amazon.com/athena/pricing
MINIMO = 10 * 1024**2  # toda consulta paga pelo menos 10 MB


def preco(lidos: int) -> float:
    return max(lidos, MINIMO) / 1024**4 * PRECO_TB


def rodar(athena, sql: str, grupo: str = "feira", banco: str = "feira") -> tuple[list[list[str]], int]:
    pedido = athena.start_query_execution(
        QueryString=sql, WorkGroup=grupo, QueryExecutionContext={"Database": banco}
    )["QueryExecutionId"]
    while True:
        q = athena.get_query_execution(QueryExecutionId=pedido)["QueryExecution"]
        estado = q["Status"]["State"]
        if estado == "SUCCEEDED":
            break
        if estado in ("FAILED", "CANCELLED"):
            raise RuntimeError(q["Status"].get("StateChangeReason", estado))
        time.sleep(0.5)
    linhas = athena.get_query_results(QueryExecutionId=pedido)["ResultSet"]["Rows"]
    return (
        [[c.get("VarCharValue", "") for c in linha["Data"]] for linha in linhas],
        q.get("Statistics", {}).get("DataScannedInBytes", 0),
    )


if __name__ == "__main__":
    athena = boto3.client("athena")
    for comando in Path(sys.argv[1]).read_text().split(";"):
        if not comando.strip():
            continue
        linhas, lidos = rodar(athena, comando)
        for linha in linhas:
            print(" | ".join(linha))
        print(f"-- leu {lidos / 1024**2:.2f} MB, US$ {preco(lidos):.6f}\n")
```

O Athena trabalha como uma lanchonete com senha: você faz o pedido, recebe um número e pergunta de tempos em tempos se ficou pronto.

**Experimente:** a consulta falhou por um erro de digitação no SQL. Paga?

??? tip "Resposta"
    Não. Consulta que **falha** não é cobrada, e `CREATE` e `DROP` também não. A **cancelada** paga pelo que já leu. E toda consulta com resultado paga pelo menos 10 MB.

## Ler menos é pagar menos

- 🎬 [Partição e Parquet no Athena](https://www.youtube.com/watch?v=y5GPKA8yQLo)
- 📄 [Athena: Optimize data](https://docs.aws.amazon.com/athena/latest/ug/performance-tuning-data-optimization-techniques.html) (documentação oficial, em inglês)

A mesma pergunta, de três jeitos:

```sql
SELECT feira, sum(valor) AS total FROM vendas_csv GROUP BY feira;
SELECT feira, sum(valor) AS total FROM vendas_parquet GROUP BY feira;
SELECT feira, sum(valor) AS total FROM vendas_parquet WHERE dia = '2026-03-10' GROUP BY feira;
```

Medindo o tamanho dos arquivos do gerador, dá para prever a conta antes de rodar:

| | O que precisa abrir | Tamanho |
|---|---|---|
| CSV | tudo | 175 MB |
| Parquet | só as colunas `feira` e `valor` | 5,5 MB |
| Parquet, com filtro de dia | essas colunas, de um dia | 0,2 MB |

O CSV é um texto corrido: para achar o valor, é preciso ler a linha inteira. O Parquet guarda cada coluna separada, como você viu na semana 25. A coluna `observacao` sozinha ocupa 97 MB, e ninguém precisa abri-la.

Como o mínimo é de 10 MB por consulta, as duas do Parquet custam **igual** aqui. A economia real é de 17 vezes, e não de 875. Com dados grandes, o filtro de dia volta a fazer diferença.

**Experimente:** um `SELECT *` com `LIMIT 10` no Parquet lê pouco?

??? tip "Resposta"
    Não conte com isso. O `*` pede **todas** as colunas, e o motor pode ler vários pedaços ao mesmo tempo antes de perceber que já tem 10 linhas. Para espiar, escolha as colunas e filtre um dia.

## Pastas que o Athena adivinha

- 🎬 [Criar e usar tabelas particionadas no Athena](https://www.youtube.com/watch?v=qBOiUvGCM-8)
- 📄 [Athena: Usar projeção de partições](https://docs.aws.amazon.com/pt_br/athena/latest/ug/partition-projection.html) (documentação oficial)

Uma **partição** é uma pasta com nome que diz algo: `dia=2026-03-10/`. Ao filtrar o dia, o Athena nem abre as outras.

O jeito antigo era registrar cada pasta nova no catálogo, com `MSCK REPAIR TABLE` ou um *crawler*. Esquecer disso causa um erro silencioso clássico: o dia de hoje existe no S3 e **não aparece** na consulta.

A **projeção** resolve. Você descreve a regra nas `TBLPROPERTIES` ("de janeiro até hoje, uma pasta por dia"), e o Athena calcula os endereços. Pasta nova funciona sem registro.

**Experimente:** vale a pena particionar também por `feira` e por `produto`?

??? tip "Resposta"
    Não. Seriam 30 dias × 4 feiras × 5 produtos: 600 pastas com arquivos minúsculos. Abrir um arquivo tem custo fixo, então muitos pequenos ficam **mais lentos** que poucos grandes. Particione pelo filtro que quase toda pergunta usa, em geral a data.

## 🧪 Laboratório: `feira-na-aws` v0.2

Tempo estimado: 7 horas.

1. `terraform apply` em `infra/plataforma`.
2. Gere os dados e envie os dois formatos.
3. Crie as tabelas e rode as três perguntas, anotando MB e preço.
4. Compare com a previsão da aula. Explique a diferença, se houver.
5. Baixe o limite para 10 MB (`10485760`) e rode a consulta do CSV. Guarde a mensagem do cancelamento.
6. `terraform destroy`, e depois `ferramentas/sobras.py`.

??? success "Uma solução possível"
    ```bash
    sed "s/SEU-BUCKET/$BUCKET/" sql/01-tabelas.sql > /tmp/tabelas.sql
    uv run python -m ferramentas.consulta /tmp/tabelas.sql
    uv run python -m ferramentas.consulta sql/perguntas.sql
    ```

    O gerador e os tamanhos da tabela foram executados e medidos. O Terraform rodou no emulador Floci. As consultas **não** foram executadas no Athena de verdade: os seus números são os que valem.

    Se aparecer "nenhuma linha", confira nesta ordem: o nome da pasta (`dia=` precisa existir), o período da projeção e o nome do bucket na ficha.

**Pronto quando:** o README tem a tabela com a mesma pergunta nos dois formatos, e nada ficou ligado.
