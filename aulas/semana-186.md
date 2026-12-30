Até agora, você apertou o botão. Nesta semana, o arquivo aperta: ele chega na pasta `entrada/` e, em segundos, já foi lido, conferido e separado. Quando nada chega, nada roda, e nada é cobrado.

## Uma função que ninguém liga

- 🎬 [AWS Lambda: o que é e como funciona](https://www.youtube.com/watch?v=n31cF3iFCUs)
- 🎬 [Introdução ao AWS Lambda](https://www.youtube.com/watch?v=f-BYvQPqOvE)
- 📄 [AWS: What is AWS Lambda?](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) (documentação oficial, em inglês)

No **Lambda**, você entrega uma função em Python, e a AWS a executa quando algo acontece. Você escolhe a memória e o tempo máximo (até 15 minutos), e paga pelos milissegundos. O uso gratuito mensal é de 1 milhão de chamadas.

A regra que separa linha boa de linha ruim é Python comum, e não sabe que existe nuvem:

```python title="ingestao/separar.py"
"""Lambda: lê um CSV que chegou, separa as linhas boas das ruins e grava as duas."""

import csv
import io
import json
from datetime import date
from urllib.parse import unquote_plus

import boto3

CAMPOS = ["venda_id", "feira", "produto", "quantidade", "valor", "dia"]


def defeito(linha: dict) -> str | None:
    """Diz o que há de errado, ou None se a linha está boa."""
    try:
        if not linha["venda_id"].isdigit():
            return "venda_id não é número"
        if int(linha["quantidade"]) <= 0:
            return "quantidade não é positiva"
        if float(linha["valor"]) < 0:
            return "valor negativo"
        date.fromisoformat(linha["dia"])
    except (KeyError, TypeError, ValueError, AttributeError) as erro:
        return f"não deu para ler: {erro}"
    return None


def separar(texto: str) -> tuple[list[dict], list[dict]]:
    boas, ruins = [], []
    for linha in csv.DictReader(io.StringIO(texto)):
        motivo = defeito(linha)
        if motivo:
            ruins.append({"motivo": motivo, "linha": {str(k): v for k, v in linha.items()}})
        else:
            boas.append({c: linha[c] for c in CAMPOS})
    return boas, ruins


def processar(s3, bucket: str, chave: str) -> dict:
    texto = s3.get_object(Bucket=bucket, Key=chave)["Body"].read().decode("utf-8")
    boas, ruins = separar(texto)
    nome = chave.removeprefix("entrada/").removesuffix(".csv")
    # O nome de saída vem do nome de entrada: repetir o evento troca o arquivo, não soma outro.
    for pasta, linhas in (("limpo", boas), ("quarentena", ruins)):
        corpo = "".join(json.dumps(linha, ensure_ascii=False) + "\n" for linha in linhas)
        s3.put_object(Bucket=bucket, Key=f"{pasta}/{nome}.jsonl", Body=corpo.encode("utf-8"))
    return {"arquivo": chave, "boas": len(boas), "ruins": len(ruins)}


def handler(evento, contexto):
    s3, falhas = boto3.client("s3"), []
    for mensagem in evento["Records"]:
        try:
            for r in json.loads(mensagem["body"]).get("Records", []):
                chave = unquote_plus(r["s3"]["object"]["key"])
                print(json.dumps(processar(s3, r["s3"]["bucket"]["name"], chave)))
        except Exception as erro:
            print(json.dumps({"erro": repr(erro), "mensagem": mensagem["messageId"]}))
            falhas.append({"itemIdentifier": mensagem["messageId"]})
    return {"batchItemFailures": falhas}  # só estas voltam para a fila
```

O arquivo tem três camadas:

- `defeito` e `separar`: a regra, fácil de testar.
- `processar`: lê e grava no S3.
- `handler`: a porta de entrada, que conversa com a AWS.

A linha ruim não é jogada fora. Vai para a **quarentena**, com o motivo ao lado. Quem mandou o arquivo pode corrigir.

**Experimente:** por que não parar o arquivo inteiro na primeira linha ruim?

??? tip "Resposta"
    Depende do uso. Em vendas do dia, 1 linha torta não deveria segurar 10 mil certas. Em uma folha de pagamento, talvez deva. O que **não** pode é seguir em silêncio: conte as ruins e avise se passarem de um limite.

## A fila no meio

- 🎬 [Acionar o Lambda pelo SQS e gravar no S3](https://www.youtube.com/watch?v=dMg-VDKmGvc)
- 🎬 [SQS com Lambda, passo a passo](https://www.youtube.com/watch?v=xyHLX1dUwuA)
- 📄 [AWS: Tratamento de erros para uma origem do SQS no Lambda](https://docs.aws.amazon.com/pt_br/lambda/latest/dg/services-sqs-errorhandling.html) (documentação oficial)

O S3 poderia chamar a função direto. Mas, se chegarem 5 mil arquivos juntos, ou se a função estiver com defeito, onde ficam os avisos? Em uma **fila** (SQS):

```text
arquivo → S3 → aviso na fila → Lambda → limpo/ e quarentena/
                     ↓ depois de 5 tentativas
               fila de erros
```

- O aviso espera na fila até alguém dar conta dele.
- Quem pega um aviso o deixa **invisível** por um tempo. Deu certo, some. Falhou, reaparece.
- Depois de 5 tentativas, vai para a **fila de erros**, para uma pessoa olhar.

```hcl title="infra/plataforma/ingestao.tf"
data "archive_file" "separar" {
  type        = "zip"
  source_file = "${path.module}/../../ingestao/separar.py"
  output_path = "${path.module}/.terraform/separar.zip"
}

resource "aws_sqs_queue" "erros" {
  name                      = "feira-entrada-erros"
  message_retention_seconds = 1209600 # 14 dias para alguém olhar
}

resource "aws_sqs_queue" "entrada" {
  name                       = "feira-entrada"
  visibility_timeout_seconds = 60 # 6 vezes o tempo máximo da função
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.erros.arn
    maxReceiveCount     = 5
  })
}

data "aws_iam_policy_document" "s3_escreve_na_fila" {
  statement {
    actions   = ["sqs:SendMessage"]
    resources = [aws_sqs_queue.entrada.arn]
    principals {
      type        = "Service"
      identifiers = ["s3.amazonaws.com"]
    }
    condition {
      test     = "ArnEquals"
      variable = "aws:SourceArn"
      values   = [aws_s3_bucket.lago.arn]
    }
  }
}

resource "aws_sqs_queue_policy" "entrada" {
  queue_url = aws_sqs_queue.entrada.id
  policy    = data.aws_iam_policy_document.s3_escreve_na_fila.json
}

resource "aws_s3_bucket_notification" "entrada" {
  bucket     = aws_s3_bucket.lago.id
  depends_on = [aws_sqs_queue_policy.entrada]
  queue {
    queue_arn     = aws_sqs_queue.entrada.arn
    events        = ["s3:ObjectCreated:*"]
    filter_prefix = "entrada/"
    filter_suffix = ".csv"
  }
}

data "aws_iam_policy_document" "lambda_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

data "aws_iam_policy_document" "separar" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.lago.arn}/entrada/*"]
  }
  statement {
    actions   = ["s3:PutObject"]
    resources = ["${aws_s3_bucket.lago.arn}/limpo/*", "${aws_s3_bucket.lago.arn}/quarentena/*"]
  }
  statement {
    actions   = ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"]
    resources = [aws_sqs_queue.entrada.arn]
  }
  statement {
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.separar.arn}:*"]
  }
}

resource "aws_iam_role" "separar" {
  name               = "feira-separar"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json
}

resource "aws_iam_role_policy" "separar" {
  role   = aws_iam_role.separar.id
  policy = data.aws_iam_policy_document.separar.json
}

resource "aws_cloudwatch_log_group" "separar" {
  name              = "/aws/lambda/feira-separar"
  retention_in_days = 7
}

resource "aws_lambda_function" "separar" {
  function_name    = "feira-separar"
  role             = aws_iam_role.separar.arn
  runtime          = "python3.13"
  handler          = "separar.handler"
  filename         = data.archive_file.separar.output_path
  source_code_hash = data.archive_file.separar.output_base64sha256
  timeout          = 10
  memory_size      = 256
  depends_on       = [aws_cloudwatch_log_group.separar]
}

resource "aws_lambda_event_source_mapping" "separar" {
  event_source_arn        = aws_sqs_queue.entrada.arn
  function_name           = aws_lambda_function.separar.arn
  batch_size              = 10
  function_response_types = ["ReportBatchItemFailures"]
  scaling_config {
    maximum_concurrency = 5
  }
}

output "bucket" {
  value = aws_s3_bucket.lago.bucket
}
```

O tempo invisível é 6 vezes o tempo máximo da função, a folga que a AWS recomenda. Se fosse menor, outra cópia da função poderia pegar o mesmo aviso com a primeira ainda trabalhando.

**Experimente:** a função lê `entrada/` e grava em `limpo/`, no mesmo bucket. Que acidente o `filter_prefix` evita?

??? tip "Resposta"
    Um **laço infinito**: ela grava um arquivo, isso gera um aviso, que chama a função, que grava outro... É uma das formas mais conhecidas de receber uma conta alta. O filtro garante que só `entrada/` avisa. Em projetos maiores, use dois buckets.

## O mesmo aviso, duas vezes

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [AWS: Best practices for partial batch responses](https://docs.aws.amazon.com/prescriptive-guidance/latest/lambda-event-filtering-partial-batch-responses-for-sqs/best-practices-partial-batch-responses.html) (guia oficial, em inglês)

A fila promete entregar **pelo menos** uma vez. Às vezes, são duas. A função precisa aguentar isso, e a solução está em uma linha: o nome do arquivo de saída vem do nome do arquivo de entrada. Repetir **troca** o arquivo, e não soma outro.

O outro cuidado é o lote. A função recebe até 10 avisos de uma vez. Se o terceiro falha e ela dá erro, os 10 voltam. Por isso ela devolve só a lista dos que falharam, em `batchItemFailures`. Isso só vale porque o Terraform ligou `ReportBatchItemFailures`.

Os testes contam a história toda, sem nuvem:

```python title="tests/test_separar.py"
import json

import boto3
import pytest
from moto import mock_aws

from ingestao.separar import handler, separar

BUCKET = "feira-lago-teste"
CSV = """venda_id,feira,produto,quantidade,valor,dia
1,Centro,banana,3,12.50,2026-03-01
2,Lapa,couve,-1,4.00,2026-03-01
x3,Moema,queijo,1,30.00,2026-03-01
4,Penha,pastel,2,18.00,31/03/2026
5,Penha,pastel,2
"""


def evento(*chaves):
    return {
        "Records": [
            {
                "messageId": f"m{i}",
                "body": json.dumps(
                    {"Records": [{"s3": {"bucket": {"name": BUCKET}, "object": {"key": c}}}]}
                ),
            }
            for i, c in enumerate(chaves)
        ]
    }


@pytest.fixture
def s3(monkeypatch):
    monkeypatch.delenv("AWS_ENDPOINT_URL", raising=False)
    monkeypatch.setenv("AWS_DEFAULT_REGION", "us-east-1")
    with mock_aws():
        cliente = boto3.client("s3")
        cliente.create_bucket(Bucket=BUCKET)
        cliente.put_object(Bucket=BUCKET, Key="entrada/dia 1.csv", Body=CSV.encode())
        yield cliente


def linhas(s3, chave):
    return s3.get_object(Bucket=BUCKET, Key=chave)["Body"].read().decode().splitlines()


def test_nenhuma_linha_some():
    boas, ruins = separar(CSV)
    assert [b["venda_id"] for b in boas] == ["1"]
    assert [r["motivo"].split(":")[0] for r in ruins] == [
        "quantidade não é positiva", "venda_id não é número", "não deu para ler", "não deu para ler",
    ]


def test_o_mesmo_evento_duas_vezes_da_o_mesmo_resultado(s3):
    for _ in range(2):
        assert handler(evento("entrada/dia+1.csv"), None) == {"batchItemFailures": []}
    assert len(linhas(s3, "limpo/dia 1.jsonl")) == 1
    assert len(linhas(s3, "quarentena/dia 1.jsonl")) == 4
    assert s3.list_objects_v2(Bucket=BUCKET)["KeyCount"] == 3


def test_so_a_mensagem_com_problema_volta_para_a_fila(s3):
    resposta = handler(evento("entrada/nao-existe.csv", "entrada/dia+1.csv"), None)
    assert resposta == {"batchItemFailures": [{"itemIdentifier": "m0"}]}
```

**Experimente:** a função tem um erro de digitação e falha sempre. O que você vê na fila, minuto a minuto?

??? tip "Resposta"
    O aviso some, reaparece depois de 1 minuto, some de novo, e na quinta vez vai para a fila de erros. São cerca de 5 minutos. Você corrige a função e **devolve** os avisos para a fila principal, com o botão *Start DLQ redrive*. Nada se perdeu.

## Só o que ela precisa

- 🎬 [A fila de erros explicada](https://www.youtube.com/watch?v=f2HG8_0eE80)
- 📄 [AWS: Security best practices in IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) (documentação oficial, em inglês)

Olhe de novo a política `separar` no Terraform. Ela pode:

- **ler** só `entrada/`;
- **gravar** só em `limpo/` e `quarentena/`;
- receber e apagar avisos de **uma** fila;
- escrever no próprio registro.

Ela não pode apagar o arquivo original. Se a regra tiver um erro, a entrada continua lá, e você processa de novo.

O registro (CloudWatch Logs) tem prazo de 7 dias. Sem prazo, ele guarda para sempre, e cobra.

**Experimente:** apareceu `AccessDenied` no registro. Um colega sugere pôr `s3:*` "só para testar". O que você faz?

??? tip "Resposta"
    Lê a mensagem inteira: ela diz **qual ação** e **em qual recurso** faltou. Acrescente só aquilo. O "só para testar" costuma ir para produção, porque funcionou e ninguém voltou para tirar.

## 🧪 Laboratório: `feira-na-aws` v0.4

Tempo estimado: 7 horas.

1. Os três testes primeiro, e depois a função.
2. A infraestrutura, com `terraform apply`.
3. Envie um arquivo com 3 linhas, uma delas ruim, e procure as duas saídas.
4. Envie um arquivo que não é texto, e siga-o até a fila de erros.
5. Tire a permissão de gravar em `limpo/`, envie outro arquivo e leia o erro no registro. Devolva a permissão.
6. `docs/fila-de-erros.md`: como olhar, corrigir e devolver.
7. `terraform destroy`.

??? success "Uma solução possível"
    ```csv title="entrada/2026-04-01.csv"
    venda_id,feira,produto,quantidade,valor,dia
    9000001,Centro,banana,3,12.50,2026-04-01
    9000002,Lapa,couve,-1,4.00,2026-04-01
    9000003,Moema,queijo,1,30.00,2026-04-01
    ```

    ```bash
    aws s3 cp entrada/2026-04-01.csv "s3://$BUCKET/entrada/"
    aws logs tail /aws/lambda/feira-separar --follow
    aws s3 cp "s3://$BUCKET/quarentena/2026-04-01.jsonl" -
    ```

    ```text
    {"motivo": "quantidade não é positiva", "linha": {"venda_id": "9000002", ...}}
    ```

    O caminho completo, do envio às duas saídas e à fila de erros, foi executado no emulador Floci. O emulador não confere permissões por padrão, então o passo 5 só ensina algo na AWS de verdade.

**Pronto quando:** boas mais ruins é igual ao total, mesmo com o arquivo enviado duas vezes.
