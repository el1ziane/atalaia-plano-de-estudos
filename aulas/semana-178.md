Na nuvem, um clique liga cem computadores, e outro clique esquece de desligar. Quem tem experiência chega antes com duas perguntas: **quem pode mexer** e **quanto vai custar**.

Nesta semana, tudo roda primeiro no seu computador, com emuladores. A nuvem de verdade vem no fim, com o alerta de orçamento já ligado.

## O mapa e as palavras

- 🎬 [Regiões e zonas de disponibilidade da AWS](https://www.youtube.com/watch?v=4VIOuatXN6Y)
- 📄 [Google Cloud: Compare AWS and Azure services](https://docs.cloud.google.com/docs/get-started/aws-azure-gcp-service-comparison) (documentação oficial, em inglês)

- **Região**: uma cidade com centros de dados, como São Paulo.
- **Zona**: um prédio (ou grupo) dentro da região, com energia própria. Usar duas zonas protege de um incêndio.
- **Rede privada** (VPC) e **sub-redes**: os endereços internos. Um banco fica em uma sub-rede sem saída para a internet.
- **Ponto de acesso privado**: um atalho da sua rede para o armazenamento, sem passar pela internet.

| | AWS | Google Cloud | Azure |
|---|---|---|---|
| Arquivos | S3 | Cloud Storage | Blob Storage |
| Permissões | IAM | IAM | Entra ID e RBAC |
| Armazém | Redshift, Athena | BigQuery | Fabric, Synapse |
| Eventos | Kinesis, MSK | Pub/Sub | Event Hubs |
| Contêiner sem servidor | Fargate, Lambda | Cloud Run | Container Apps |

Aprenda **uma** a fundo. As ideias passam para as outras, os nomes você procura.

**Experimente:** os dados estão em São Paulo, e o armazém, nos Estados Unidos, porque é mais barato. O que pesa contra?

??? tip "Resposta"
    A cobrança por **tirar** dados da região, a demora de cada viagem, e a LGPD, que tem regras para mandar dados pessoais para fora do país. Muitas vezes a economia some só na primeira.

## Guardar arquivos

- 🎬 [Classes de armazenamento do S3](https://www.youtube.com/watch?v=n2YAglub1Mo)
- 📄 [AWS: S3 storage classes](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html) (documentação oficial, em inglês)

O armazenamento de objetos parece uma pasta, e não é: é uma lista de chaves. `bruto/2026/a.parquet` é um nome só, com barras no meio.

- **Classes**: o que é pouco lido custa menos para guardar, e mais para ler.
- **Ciclo de vida**: regras automáticas, como "depois de 90 dias, mude de classe".
- **Versionamento**: trocar ou apagar guarda a versão antiga. Salva de acidentes, e as velhas também são cobradas. Dê um prazo a elas.

```python title="src/carga.py"
"""Leva arquivos Parquet para o armazenamento. As credenciais vêm do ambiente, nunca do código."""

import sys
from pathlib import Path

import boto3
from botocore.exceptions import ClientError


def enviar(s3, arquivo: Path, bucket: str, chave: str) -> bool:
    """Devolve False se a chave já existe. O próprio S3 decide, sem corrida entre dois envios."""
    try:
        with arquivo.open("rb") as corpo:
            s3.put_object(Bucket=bucket, Key=chave, Body=corpo, IfNoneMatch="*", ChecksumAlgorithm="SHA256")
        return True
    except ClientError as erro:
        if erro.response["Error"]["Code"] == "PreconditionFailed":
            return False
        raise


if __name__ == "__main__":
    pasta, bucket, prefixo = sys.argv[1:]
    s3 = boto3.client("s3")
    for arquivo in sorted(Path(pasta).glob("*.parquet")):
        novo = enviar(s3, arquivo, bucket, f"{prefixo}/{arquivo.name}")
        print(f"{arquivo.name}: {'enviado' if novo else 'já estava lá'}")
```

O `IfNoneMatch="*"` pede: "grave só se não existir". Perguntar antes e gravar depois deixaria uma brecha entre os dois.

**Experimente:** 10 milhões de arquivos de 1 KB, ou 10 arquivos de 1 GB. O preço é igual?

??? tip "Resposta"
    O de guardar, quase. Mas você também paga **por pedido**. Dez milhões de gravações custam muito mais que dez, e cada consulta lê tudo de novo, um pedido por arquivo. Arquivos pequenos são lentos **e** caros.

## Só a permissão necessária

- 🎬 [IAM: como refinar a permissão de alguém](https://www.youtube.com/watch?v=6Lvfh6cJJcY)
- 📄 [AWS: Security best practices in IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) (documentação oficial, em inglês)

Uma permissão diz: **quem** pode fazer **o quê**, em **qual** recurso. Quem monta painéis precisa ler a pasta `pronto/`. Só isso:

```json title="politica.json"
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::feira-dados-dev/pronto/*" },
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::feira-dados-dev",
      "Condition": { "StringLike": { "s3:prefix": "pronto/*" } }
    }
  ]
}
```

E ela tem teste. O `moto` pode conferir as permissões de verdade:

```python title="tests/test_nuvem.py"
from pathlib import Path

import boto3
import pytest
from botocore.exceptions import ClientError
from moto import mock_aws
from moto.core import set_initial_no_auth_action_count

from src.carga import enviar
from src.custos import Precos, mensal

BUCKET, REGIAO = "feira-dados-dev", "sa-east-1"


@pytest.fixture(autouse=True)
def sem_nuvem_de_verdade(monkeypatch):
    for nome in ("AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY"):
        monkeypatch.setenv(nome, "teste")
    monkeypatch.delenv("AWS_ENDPOINT_URL", raising=False)


def preparar():
    s3 = boto3.client("s3", region_name=REGIAO)
    s3.create_bucket(Bucket=BUCKET, CreateBucketConfiguration={"LocationConstraint": REGIAO})
    return s3


@mock_aws
def test_o_segundo_envio_nao_troca_o_primeiro(tmp_path):
    s3, arquivo = preparar(), tmp_path / "a.parquet"
    arquivo.write_bytes(b"primeiro")
    assert enviar(s3, arquivo, BUCKET, "bruto/a.parquet") is True
    arquivo.write_bytes(b"segundo")
    assert enviar(s3, arquivo, BUCKET, "bruto/a.parquet") is False
    assert s3.get_object(Bucket=BUCKET, Key="bruto/a.parquet")["Body"].read() == b"primeiro"


@set_initial_no_auth_action_count(7)
@mock_aws
def test_quem_monta_painel_so_le_a_pasta_pronto():
    s3, iam = preparar(), boto3.client("iam", region_name=REGIAO)
    for chave in ("pronto/a", "bruto/a"):
        s3.put_object(Bucket=BUCKET, Key=chave, Body=b"x")
    iam.create_user(UserName="painel")
    regra = iam.create_policy(PolicyName="ler-pronto", PolicyDocument=Path("politica.json").read_text())
    iam.attach_user_policy(UserName="painel", PolicyArn=regra["Policy"]["Arn"])
    chave = iam.create_access_key(UserName="painel")["AccessKey"]

    painel = boto3.client(
        "s3",
        region_name=REGIAO,
        aws_access_key_id=chave["AccessKeyId"],
        aws_secret_access_key=chave["SecretAccessKey"],
    )
    assert painel.get_object(Bucket=BUCKET, Key="pronto/a")["Body"].read() == b"x"
    for proibido in (
        lambda: painel.get_object(Bucket=BUCKET, Key="bruto/a"),
        lambda: painel.put_object(Bucket=BUCKET, Key="pronto/b", Body=b"y"),
        lambda: painel.delete_object(Bucket=BUCKET, Key="pronto/a"),
    ):
        with pytest.raises(ClientError, match="AccessDenied"):
            proibido()


def test_a_conta_do_mes():
    p = Precos(guardar_gb_mes=0.04, consultar_tb=6, sair_gb=0.1)
    assert mensal(p, guardado_gb=1024, lido_por_dia_gb=100) == {
        "guardar": 40.96,
        "consultar": 17.58,
        "sair": 0,
        "total": 58.54,
    }
```

O 7 do teste é o número de chamadas de preparação que passam sem conferência. Depois delas, vale a política.

Sobre as chaves, há uma ordem de preferência:

1. **Papel**: o programa que roda na nuvem recebe uma permissão temporária. Não há chave.
2. **Entrada por identidade** (OIDC): o GitHub Actions troca a identidade dele por uma permissão de uma hora.
3. **Login de pessoa**, com segundo fator.
4. **Chave fixa**: a última opção. Se vazar, vale até alguém perceber.

**Experimente:** uma chave foi parar em um commit público, e você apagou o commit em 2 minutos. Resolveu?

??? tip "Resposta"
    Não. Há robôs que leem os commits públicos o tempo todo, e levam segundos. **Desative a chave**, crie outra, e olhe no registro de acessos o que foi feito com ela. Apagar o commit vem por último, se vier.

## Quanto custa

- 🎬 [Alertas de custo na AWS](https://www.youtube.com/watch?v=pmjtD6_-Quo)
- 🎬 [Partição e clustering no BigQuery](https://www.youtube.com/watch?v=BWdPz8uqhns)
- 📄 [BigQuery: Estimate and control costs](https://docs.cloud.google.com/bigquery/docs/best-practices-costs) (documentação oficial, em inglês)

Um armazém de dados cobra de um destes jeitos:

- **Por dado lido** (BigQuery, Athena): cada consulta paga pelos bytes que abriu. Escolher colunas e filtrar por partição baixa a conta. Um `SELECT *` repetido a cada minuto por um painel é a história de terror clássica.
- **Por tempo ligado** (Snowflake, Redshift): paga enquanto a máquina está acordada. O desligamento automático baixa a conta.

A estimativa é uma multiplicação. O difícil é lembrar de todas as parcelas:

```python title="src/custos.py"
"""Estimativa mensal. Os preços entram como dado, com fonte e data: eles mudam."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Precos:
    guardar_gb_mes: float
    consultar_tb: float
    sair_gb: float


def mensal(p: Precos, *, guardado_gb: float, lido_por_dia_gb: float, sai_por_dia_gb: float = 0) -> dict[str, float]:
    partes = {
        "guardar": guardado_gb * p.guardar_gb_mes,
        "consultar": lido_por_dia_gb * 30 / 1024 * p.consultar_tb,
        "sair": sai_por_dia_gb * 30 * p.sair_gb,
    }
    return {k: round(v, 2) for k, v in (partes | {"total": sum(partes.values())}).items()}
```

Os preços entram como **dado**, com o endereço da página e o dia da consulta em `docs/custos.md`. Nunca de memória: eles mudam, e variam por região.

E ponha **etiquetas** em tudo (`projeto`, `equipe`, `ambiente`). Sem elas, a conta do mês é um número só, e ninguém sabe de quem é.

**Experimente:** o alerta de orçamento em 10 dólares desliga tudo ao chegar lá?

??? tip "Resposta"
    Não: ele manda um **e-mail**, às vezes horas depois. Serve para perceber, e não para impedir. O que impede são limites no próprio serviço, como o máximo de bytes por consulta no BigQuery, e apagar o que não se usa.

## O que o emulador não conta

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Moto: Getting started](https://docs.getmoto.org/en/latest/docs/getting_started.html) (documentação oficial, em inglês)

O **moto** imita a AWS dentro do teste. O **Floci** é um servidor que faz o mesmo papel, para vários programas. Ambos são de graça, e nenhum é a AWS:

| | moto | Floci | Nuvem |
|---|---|---|---|
| Gravar e ler | sim | sim | sim |
| Conferir permissões | se você pedir | no nosso teste, **não** | sempre |
| Demora e limite de pedidos | não | não | sim |
| Conta no fim do mês | não | não | **sim** |

No Floci, com as opções padrão, um usuário **sem nenhuma permissão** leu a pasta `bruto/`. Um teste verde ali não prova nada sobre segurança.

**Experimente:** então para que serve um teste com emulador?

??? tip "Resposta"
    Para a **sua** lógica: nomes de chave, novas tentativas, o que acontece quando o arquivo já existe. É rápido e roda em cada commit. Uma vez por semana, um teste pequeno contra a nuvem de verdade confere o resto.

## 🧪 Laboratório: `nuvem-dados-lab`

Tempo estimado: 7 horas.

1. A carga e os testes, com o `moto`.
2. A política que lê uma pasta só, com os três proibidos no teste.
3. A mesma carga no Floci, e a lista do que ele não reproduz.
4. A estimativa: 1 TB guardado e 100 GB consultados por dia, com a fonte dos preços.
5. Escolha uma nuvem. **Primeiro** o segundo fator e o alerta de orçamento, só depois o bucket.
6. Rode, confira, **apague tudo**, e olhe a conta no dia seguinte.

??? success "Uma solução possível"
    Os arquivos da aula formam a solução dos passos 1, 2 e 4. São 3 testes, em 1 segundo. Para o passo 3, basta trocar o endereço:

    ```bash
    docker run -d -p 127.0.0.1:4566:4566 floci/floci:latest
    export AWS_ENDPOINT_URL=http://localhost:4566
    export AWS_ACCESS_KEY_ID=teste AWS_SECRET_ACCESS_KEY=teste
    uv run python -m src.carga dados feira-dados-dev bruto
    ```

    Para o passo 5 sem cartão de crédito, o [BigQuery sandbox](https://docs.cloud.google.com/bigquery/docs/sandbox) é o caminho mais simples. A AWS oferece [créditos por tempo limitado](https://aws.amazon.com/free/) a contas novas. As regras mudam: leia a página no dia, e anote os limites em `docs/custos.md`.

    Os preços do teste da conta são **inventados**, só para conferir a multiplicação.

**Pronto quando:** não há chave no repositório, o alerta de orçamento existe, e os recursos foram apagados.
