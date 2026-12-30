As peças existem, mas você ainda chama uma por uma. Falta o maestro. E falta o porteiro: alguém que confira os dados **antes** de o painel mudar.

## O desenho que roda

- 🎬 [O que é Step Functions, na prática](https://www.youtube.com/watch?v=ChNHxA7ZsnM)
- 🎬 [Fluxos e estados do Step Functions](https://www.youtube.com/watch?v=77zSXuFs4GA)
- 📄 [Step Functions: Executar consultas do Athena](https://docs.aws.amazon.com/pt_br/step-functions/latest/dg/connect-athena.html) (documentação oficial)

O **Step Functions** recebe um desenho em JSON, chamado máquina de estados, e o executa. Cada caixa é um **estado**:

- **Task**: faz algo, como rodar um job.
- **Choice**: decide o caminho.
- **Fail** e **Succeed**: terminam.

```mermaid
flowchart LR
    A[JuntarVendas] --> B[Conferir] --> C[LerResultado] --> D{PassouEmTudo}
    D -- sim --> E[Publicar]
    D -- não --> F[Avisar] --> G[Parou]
    A -. erro .-> F
    B -. erro .-> F
```

O final `.sync` em `glue:startJobRun.sync` quer dizer "comece **e espere** terminar". Sem ele, o fluxo seguiria adiante com o job ainda na metade.

Você paga por mudança de estado, e as primeiras 4 mil de cada mês são gratuitas. Este fluxo usa umas 7 por dia.

**Experimente:** você já sabe Airflow. Por que usar outro orquestrador?

??? tip "Resposta"
    O Airflow precisa de um servidor sempre ligado. O gerenciado da AWS cobra por hora, mesmo sem nada rodando. Para um fluxo por dia, o Step Functions custa quase nada. Já com dezenas de fluxos, reprocessamento por data e sistemas fora da AWS, o Airflow volta a valer a pena.

## Escrever, conferir, publicar

- 🎬 [O padrão Write–Audit–Publish com Iceberg](https://www.youtube.com/watch?v=kSrZI4LaqfA)
- 📄 [Athena: MERGE INTO e outras mudanças em Iceberg](https://docs.aws.amazon.com/athena/latest/ug/querying-iceberg-updating-iceberg-table-data.html) (documentação oficial, em inglês)

O erro comum é conferir a tabela que o painel já está mostrando. Quando o teste reprova, a diretora já viu o número errado.

Aqui há duas tabelas. O job escreve em `vendas`. O painel lê `vendas_por_dia`. Entre elas, o porteiro:

```sql title="sql/conferir.sql"
WITH testes AS (
  SELECT 'tabela vazia' AS teste, CASE WHEN count(*) = 0 THEN 1 ELSE 0 END AS falhou FROM vendas
  UNION ALL
  SELECT 'venda repetida', CASE WHEN count(*) > count(DISTINCT venda_id) THEN 1 ELSE 0 END FROM vendas
  UNION ALL
  SELECT 'valor negativo', CASE WHEN count_if(valor < 0) > 0 THEN 1 ELSE 0 END FROM vendas
  UNION ALL
  SELECT 'feira desconhecida', CASE WHEN count_if(feira NOT IN ('Centro', 'Lapa', 'Moema', 'Penha')) > 0 THEN 1 ELSE 0 END FROM vendas
)
SELECT sum(falhou) AS falhas,
       coalesce(array_join(array_agg(CASE WHEN falhou = 1 THEN teste END), ', '), '') AS quais
FROM testes
```

A resposta é sempre uma linha: quantos testes falharam, e quais. Com `0`, o fluxo publica:

```sql title="sql/publicar.sql"
MERGE INTO vendas_por_dia p
USING (
  SELECT dia, feira, count(*) AS vendas, CAST(sum(quantidade * valor) AS decimal(14, 2)) AS total
  FROM vendas
  GROUP BY dia, feira
) n
ON p.dia = n.dia AND p.feira = n.feira
WHEN MATCHED THEN UPDATE SET vendas = n.vendas, total = n.total
WHEN NOT MATCHED THEN INSERT (dia, feira, vendas, total) VALUES (n.dia, n.feira, n.vendas, n.total)
```

O `MERGE` do Iceberg troca tudo de uma vez. Ninguém vê a tabela pela metade.

**Experimente:** o teste "tabela vazia" parece bobo. Que acidente ele pega?

??? tip "Resposta"
    O mais traiçoeiro: nada chegou, e todos os outros testes **passam**, porque não há linha para reprovar. Uma tabela sem linhas não tem repetidos nem valores negativos. Teste de qualidade sempre começa por "tem alguma coisa aqui?".

## Quando dá errado

- 🎬 [Tratamento de erros no Step Functions](https://www.youtube.com/watch?v=2nWzsBYRBEk)
- 📄 [Step Functions: Handling errors](https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html) (documentação oficial, em inglês)

```json title="infra/plataforma/fluxo.asl.json"
{
  "Comment": "Junta as vendas, confere a qualidade e só então publica",
  "StartAt": "JuntarVendas",
  "States": {
    "JuntarVendas": {
      "Type": "Task",
      "Resource": "arn:aws:states:::glue:startJobRun.sync",
      "Parameters": {
        "JobName": "${job}"
      },
      "TimeoutSeconds": 900,
      "Retry": [
        {
          "ErrorEquals": ["Glue.ConcurrentRunsExceededException", "States.TaskFailed"],
          "IntervalSeconds": 60,
          "BackoffRate": 2,
          "MaxAttempts": 2,
          "JitterStrategy": "FULL"
        }
      ],
      "Catch": [
        { "ErrorEquals": ["States.ALL"], "Next": "Avisar" }
      ],
      "Next": "Conferir"
    },
    "Conferir": {
      "Type": "Task",
      "Resource": "arn:aws:states:::athena:startQueryExecution.sync",
      "Parameters": {
        "QueryString": "${conferir}",
        "WorkGroup": "${grupo}",
        "QueryExecutionContext": { "Database": "feira" }
      },
      "Catch": [
        { "ErrorEquals": ["States.ALL"], "Next": "Avisar" }
      ],
      "Next": "LerResultado"
    },
    "LerResultado": {
      "Type": "Task",
      "Resource": "arn:aws:states:::athena:getQueryResults",
      "Parameters": { "QueryExecutionId.$": "$.QueryExecution.QueryExecutionId" },
      "ResultSelector": {
        "falhas.$": "$.ResultSet.Rows[1].Data[0].VarCharValue",
        "quais.$": "$.ResultSet.Rows[1].Data[1].VarCharValue"
      },
      "Catch": [
        { "ErrorEquals": ["States.ALL"], "Next": "Avisar" }
      ],
      "Next": "PassouEmTudo"
    },
    "PassouEmTudo": {
      "Type": "Choice",
      "Choices": [
        { "Variable": "$.falhas", "StringEquals": "0", "Next": "Publicar" }
      ],
      "Default": "Avisar"
    },
    "Publicar": {
      "Type": "Task",
      "Resource": "arn:aws:states:::athena:startQueryExecution.sync",
      "Parameters": {
        "QueryString": "${publicar}",
        "WorkGroup": "${grupo}",
        "QueryExecutionContext": { "Database": "feira" }
      },
      "Catch": [
        { "ErrorEquals": ["States.ALL"], "Next": "Avisar" }
      ],
      "End": true
    },
    "Avisar": {
      "Type": "Task",
      "Resource": "arn:aws:states:::sns:publish",
      "Parameters": {
        "TopicArn": "${topico}",
        "Subject": "Feira: as vendas de hoje NAO foram publicadas",
        "Message.$": "States.JsonToString($)"
      },
      "Next": "Parou"
    },
    "Parou": {
      "Type": "Fail",
      "Error": "NaoPublicado",
      "Cause": "Veja a mensagem enviada por e-mail"
    }
  }
}
```

- **Retry**: tenta de novo, esperando cada vez mais (`BackoffRate`). Serve para falha passageira.
- **Catch**: desistiu, então vai para outro caminho, com a mensagem do erro junto.

Só o job tem `Retry`. A reprovação do porteiro **não** se repete: os mesmos dados darão a mesma resposta.

O aviso termina em `Parou`, do tipo `Fail`. Se terminasse em sucesso, o painel do Step Functions mostraria tudo verde em um dia em que nada foi publicado.

Os três finais têm teste, no computador:

```python title="tests/test_fluxo.py"
import json
import time
from pathlib import Path

import boto3
import pytest
from moto import mock_aws

PAPEL = "arn:aws:iam::123456789012:role/feira-fluxo"
FLUXO = Path("infra/plataforma/fluxo.asl.json").read_text()


@pytest.fixture
def aws(monkeypatch):
    monkeypatch.delenv("AWS_ENDPOINT_URL", raising=False)
    monkeypatch.setenv("AWS_DEFAULT_REGION", "us-east-1")
    with mock_aws(config={"stepfunctions": {"execute_state_machine": True}}):
        yield


def executar(falhas: str, quais: str, com_job: bool = True) -> tuple[str, list[str]]:
    """Roda o fluxo no moto e devolve como terminou e por onde passou."""
    boto3.client("s3").create_bucket(Bucket="lago")
    boto3.client("athena").create_work_group(
        Name="feira", Configuration={"ResultConfiguration": {"OutputLocation": "s3://lago/resultados/"}}
    )
    if com_job:
        boto3.client("glue").create_job(Name="feira-vendas", Role=PAPEL, Command={"Name": "glueetl"})
    topico = boto3.client("sns").create_topic(Name="avisos")["TopicArn"]
    definicao = FLUXO
    valores = {"job": "feira-vendas", "grupo": "feira", "topico": topico, "conferir": "SELECT 1", "publicar": "SELECT 2"}
    for nome, valor in valores.items():
        definicao = definicao.replace("${" + nome + "}", valor)
    sfn = boto3.client("stepfunctions")
    # O moto não espera o fim de um job (.sync) nem roda SQL: a espera sai, e a resposta é combinada.
    fluxo = json.loads(definicao.replace(".sync", ""))
    fluxo["States"]["LerResultado"] = {
        "Type": "Pass", "Result": {"falhas": falhas, "quais": quais}, "Next": "PassouEmTudo"
    }
    for estado in fluxo["States"].values():
        for regra in estado.get("Retry", []):
            regra["IntervalSeconds"], regra["MaxAttempts"] = 1, 1
    maquina = sfn.create_state_machine(name="f", definition=json.dumps(fluxo), roleArn=PAPEL)["stateMachineArn"]
    pedido = sfn.start_execution(stateMachineArn=maquina)["executionArn"]
    while (estado := sfn.describe_execution(executionArn=pedido)["status"]) == "RUNNING":
        time.sleep(0.2)
    eventos = sfn.get_execution_history(executionArn=pedido)["events"]
    return estado, [e["stateEnteredEventDetails"]["name"] for e in eventos if "stateEnteredEventDetails" in e]


def test_sem_falhas_publica(aws):
    estado, passos = executar("0", "")
    assert (estado, passos[-1]) == ("SUCCEEDED", "Publicar")


def test_com_falha_avisa_e_nao_publica(aws):
    estado, passos = executar("1", "venda repetida")
    assert estado == "FAILED"
    assert passos[-2:] == ["Avisar", "Parou"] and "Publicar" not in passos


def test_job_quebrado_tambem_avisa(aws):
    estado, passos = executar("0", "", com_job=False)
    assert (estado, passos[-2:]) == ("FAILED", ["Avisar", "Parou"])
    assert "Conferir" not in passos
```

**Experimente:** o e-mail de aviso chega todo dia há duas semanas, sempre com "feira desconhecida". O que está errado?

??? tip "Resposta"
    O **processo**. Aviso que ninguém resolve vira ruído, e um dia chega um importante no meio. Ou a feira nova é legítima, e entra na lista, ou o arquivo vem errado, e alguém fala com a origem. Um aviso pede uma ação, como na semana 181.

## Todo dia, às 6

- 🎬 [EventBridge Scheduler para ligar e desligar na hora certa](https://www.youtube.com/watch?v=gwCbgYUIOS0)
- 📄 [EventBridge Scheduler: Schedule types](https://docs.aws.amazon.com/scheduler/latest/UserGuide/schedule-types.html) (documentação oficial, em inglês)

```hcl title="infra/plataforma/fluxo.tf"
variable "email" {
  type        = string
  default     = ""
  description = "Quem recebe o aviso de falha. Passe em TF_VAR_email."
}

resource "aws_sns_topic" "avisos" {
  name = "feira-avisos"
}

resource "aws_sns_topic_subscription" "email" {
  count     = var.email == "" ? 0 : 1
  topic_arn = aws_sns_topic.avisos.arn
  protocol  = "email"
  endpoint  = var.email
}

data "aws_iam_policy_document" "fluxo_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["states.amazonaws.com", "scheduler.amazonaws.com"]
    }
  }
}

data "aws_iam_policy_document" "fluxo" {
  statement {
    actions   = ["glue:StartJobRun", "glue:GetJobRun", "glue:GetJobRuns", "glue:BatchStopJobRun"]
    resources = [aws_glue_job.vendas.arn]
  }
  statement {
    actions   = ["athena:StartQueryExecution", "athena:GetQueryExecution", "athena:GetQueryResults", "athena:StopQueryExecution"]
    resources = [aws_athena_workgroup.feira.arn]
  }
  statement {
    actions   = ["s3:GetObject", "s3:ListBucket", "s3:GetBucketLocation"]
    resources = [aws_s3_bucket.lago.arn, "${aws_s3_bucket.lago.arn}/iceberg/*", "${aws_s3_bucket.lago.arn}/resultados/*"]
  }
  statement {
    actions   = ["s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.lago.arn}/resultados/*", "${aws_s3_bucket.lago.arn}/iceberg/vendas_por_dia/*"]
  }
  statement {
    actions   = ["glue:GetDatabase", "glue:GetTable", "glue:GetPartitions", "glue:UpdateTable"]
    resources = ["${local.catalogo}:catalog", "${local.catalogo}:database/feira", "${local.catalogo}:table/feira/*"]
  }
  statement {
    actions   = ["sns:Publish"]
    resources = [aws_sns_topic.avisos.arn]
  }
  statement {
    actions   = ["states:StartExecution"]
    resources = ["arn:aws:states:us-east-1:${data.aws_caller_identity.eu.account_id}:stateMachine:feira-diario"]
  }
}

resource "aws_iam_role" "fluxo" {
  name               = "feira-fluxo"
  assume_role_policy = data.aws_iam_policy_document.fluxo_assume.json
}

resource "aws_iam_role_policy" "fluxo" {
  role   = aws_iam_role.fluxo.id
  policy = data.aws_iam_policy_document.fluxo.json
}

resource "aws_sfn_state_machine" "diario" {
  name     = "feira-diario"
  role_arn = aws_iam_role.fluxo.arn
  definition = templatefile("${path.module}/fluxo.asl.json", {
    job      = aws_glue_job.vendas.name
    grupo    = aws_athena_workgroup.feira.name
    topico   = aws_sns_topic.avisos.arn
    conferir = replace(file("${path.module}/../../sql/conferir.sql"), "\n", " ")
    publicar = replace(file("${path.module}/../../sql/publicar.sql"), "\n", " ")
  })
}

resource "aws_scheduler_schedule" "diario" {
  name                         = "feira-diario"
  schedule_expression          = "cron(0 6 * * ? *)"
  schedule_expression_timezone = "America/Sao_Paulo"
  state                        = "DISABLED" # ligue só enquanto estiver testando
  flexible_time_window {
    mode = "OFF"
  }
  target {
    arn      = aws_sfn_state_machine.diario.arn
    role_arn = aws_iam_role.fluxo.arn
  }
}

output "fluxo" {
  value = aws_sfn_state_machine.diario.arn
}
```

O agendador aceita o fuso `America/Sao_Paulo`. Regras antigas do EventBridge só entendem UTC, e muitos tutoriais ainda somam 3 horas à mão.

Ele nasce **desligado** (`DISABLED`). Ligado, chamaria o Glue todo dia, inclusive nos dias em que você não estuda.

**Experimente:** os arquivos chegam entre 5h30 e 6h30. Agendar às 6h é um bom plano?

??? tip "Resposta"
    Não: em metade dos dias falta arquivo. Agende às 7h, ou faça o fluxo **conferir** se o arquivo de hoje chegou, esperar e tentar de novo. O horário é um palpite sobre os outros, e a conferência é um fato.

## 🧪 Laboratório: `feira-na-aws` v0.6

Tempo estimado: 8 horas.

1. O desenho no papel, com os caminhos de erro.
2. `sql/conferir.sql`, com um teste seu a mais.
3. O fluxo e os três testes.
4. `terraform apply`, crie a tabela do painel e rode o fluxo. Confirme a inscrição no e-mail que a AWS manda, ou os avisos não chegam.
5. Envie uma venda da feira "Marte" e rode de novo. O painel não pode mudar.
6. Rode o **Atalaia** com as mesmas regras e compare as respostas. Se ele ainda não conecta ao Athena, use os arquivos de `limpo/`.
7. Imagem do fluxo no README, e `terraform destroy`.

??? success "Uma solução possível"
    ```bash
    export TF_VAR_email="seu-email"
    terraform -chdir=infra/plataforma apply
    FLUXO=$(terraform -chdir=infra/plataforma output -raw fluxo)
    aws stepfunctions start-execution --state-machine-arn "$FLUXO"
    ```

    Para consertar depois da venda de "Marte": corrija a feira no arquivo e envie de novo, **com o mesmo nome**. O arquivo corrigido troca o antigo em `limpo/`, o `MERGE` do job corrige a linha, e o porteiro libera. Voltar a tabela no tempo não bastaria: o job leria o arquivo errado de novo, no dia seguinte.

    Os três testes foram executados com o `moto`, que troca a AWS por respostas combinadas. As regras do porteiro foram executadas com 3 milhões de linhas no DuckDB. O fluxo inteiro, com Glue e Athena de verdade, você é quem vai rodar primeiro.

**Pronto quando:** um dado ruim gera e-mail, e a tabela do painel continua com o número de ontem.
