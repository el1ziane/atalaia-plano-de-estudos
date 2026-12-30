Última semana da trilha. Nada de serviço novo: você sobe a plataforma do zero, quebra cinco vezes de propósito, mostra que ela percebe, e apaga tudo com um comando. É essa história que você vai contar em uma entrevista.

## O caminho de uma venda

- 🎬 [Pipeline completa com Terraform, GitHub Actions e AWS](https://www.youtube.com/watch?v=1TNAUW7_bC0)
- 🎬 [GitHub Actions na AWS sem chave de acesso](https://www.youtube.com/watch?v=jTfU7DAysdE)
- 📄 [GitHub: OpenID Connect na AWS](https://docs.github.com/pt/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws) (documentação oficial)

```mermaid
flowchart LR
    A[arquivo CSV] --> B[(S3: entrada)] --> C[SQS] --> D[Lambda]
    D --> E[(limpo)] --> G[Glue + Spark] --> H[(vendas, Iceberg)]
    D --> F[(quarentena)]
    C -. 5 falhas .-> I[fila de erros]
    H --> J{porteiro} -- passou --> K[(vendas_por_dia)] --> L[Athena ou Redshift]
    J -- reprovou --> M[e-mail]
```

O `Makefile` esconde os comandos longos:

```makefile title="Makefile"
TF = terraform -chdir=infra/plataforma
BUCKET = $(shell $(TF) output -raw bucket)

testar:
	uv run pytest -q
	terraform fmt -check -recursive infra
	$(TF) validate

subir:
	$(TF) init
	$(TF) apply

enviar:
	aws s3 cp $(ARQUIVO) s3://$(BUCKET)/entrada/

rodar:
	aws stepfunctions start-execution --state-machine-arn $(shell $(TF) output -raw fluxo)

apagar:
	$(TF) destroy
	uv run python -m ferramentas.sobras

.PHONY: testar subir enviar rodar apagar
```

E os testes rodam no GitHub a cada envio, **sem nenhuma credencial** da AWS:

```yaml title=".github/workflows/testes.yml"
name: Testes
on: [push, pull_request]
permissions:
  contents: read
jobs:
  testes:
    runs-on: ubuntu-latest
    env:
      AWS_DEFAULT_REGION: us-east-1
      ICEBERG: org.apache.iceberg:iceberg-spark-runtime-4.1_2.13:1.11.0
    steps:
      - uses: actions/checkout@v7
      - uses: astral-sh/setup-uv@v7
      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: 17
      - uses: hashicorp/setup-terraform@v4
      - run: uv run pytest -q
      - run: terraform fmt -check -recursive infra
      - run: terraform -chdir=infra/plataforma init -backend=false && terraform -chdir=infra/plataforma validate
```

O GitHub não aplica o Terraform aqui, de propósito: esta é uma conta de estudo, e você quer ver cada coisa sendo criada. Em uma equipe, ele aplicaria. O jeito certo seria o **OIDC**: o GitHub prova quem é, e recebe uma permissão que dura minutos. Nunca uma chave guardada nos segredos.

**Experimente:** `make apagar` diz que terminou bem. Por que ainda rodar `ferramentas/sobras.py`?

??? tip "Resposta"
    O Terraform só apaga o que **ele** criou. As tabelas feitas pelo Athena, um teste manual no painel, um registro de log: nada disso está na lista dele. O `sobras.py` procura pela etiqueta. O que nem etiqueta tem aparece no Cost Explorer, por isso olhe a conta no dia seguinte.

## Cinco falhas de propósito

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Principles of Chaos Engineering](https://principlesofchaos.org/) (artigo curto, em inglês)

Uma plataforma que nunca falhou é uma plataforma que ninguém testou. Este programa cria os defeitos:

```python title="falhas/provocar.py"
"""Cria cinco arquivos com defeito, um para cada falha que a plataforma precisa perceber."""

import sys
from pathlib import Path

CABECALHO = "venda_id,feira,produto,quantidade,valor,dia\n"
BOA = "9100001,Centro,banana,3,12.50,2026-04-02\n"

FALHAS = {
    "1-linha-ruim.csv": CABECALHO + BOA + "9100002,Lapa,couve,-1,4.00,2026-04-02\n",
    "2-arquivo-repetido.csv": CABECALHO + BOA,
    "3-arquivo-ilegivel.csv": b"\xff\xfe\x00nada aqui",
    "4-feira-desconhecida.csv": CABECALHO + "9100004,Marte,queijo,1,30.00,2026-04-02\n",
    "5-coluna-trocada.csv": CABECALHO.replace("valor", "preco") + BOA,
}


def criar(pasta: Path) -> list[Path]:
    pasta.mkdir(parents=True, exist_ok=True)
    for nome, conteudo in FALHAS.items():
        (pasta / nome).write_bytes(conteudo if isinstance(conteudo, bytes) else conteudo.encode())
    return sorted(pasta.iterdir())


if __name__ == "__main__":
    for arquivo in criar(Path(sys.argv[1])):
        print(arquivo)
```

E esta tabela é a página mais valiosa do seu README:

| Falha | Quem percebe | O que acontece | Em quanto tempo |
|---|---|---|---|
| Uma linha ruim | Lambda | vai para a quarentena, e as outras seguem | segundos |
| O mesmo arquivo, com outro nome | `MERGE` | nada muda na tabela | na próxima execução |
| Arquivo ilegível | fila | 5 tentativas, e depois a fila de erros | cerca de 5 minutos |
| Feira desconhecida | porteiro | e-mail, e o painel não muda | na próxima execução |
| Coluna com outro nome | Lambda | o arquivo inteiro vai para a quarentena | segundos |

Parte dela vira teste automático, que roda sem nuvem:

```python title="tests/test_falhas.py"
import pytest

from falhas.provocar import FALHAS
from ingestao.separar import separar


def contar(nome):
    boas, ruins = separar(FALHAS[nome].decode() if isinstance(FALHAS[nome], bytes) else FALHAS[nome])
    return len(boas), len(ruins)


def test_o_que_a_funcao_percebe():
    assert contar("1-linha-ruim.csv") == (1, 1)
    assert contar("5-coluna-trocada.csv") == (0, 1)
    with pytest.raises(UnicodeDecodeError):  # a mensagem volta para a fila e acaba na de erros
        contar("3-arquivo-ilegivel.csv")


def test_o_que_so_as_etapas_seguintes_percebem():
    assert contar("2-arquivo-repetido.csv") == (1, 0)  # o MERGE resolve
    assert contar("4-feira-desconhecida.csv") == (1, 0)  # o teste de qualidade barra
```

Repare no que falta: ninguém recebe aviso quando a **quarentena** enche ou a **fila de erros** recebe algo. A falha é percebida, mas fica quieta. É um bom acréscimo seu: um alarme do CloudWatch na fila de erros, ligado ao tópico `avisos`.

**Experimente:** invente a sexta falha, uma que **nenhuma** peça perceba.

??? tip "Resposta"
    Alguns exemplos: chegou só metade do arquivo; o valor veio em centavos em vez de reais; o arquivo de hoje é uma cópia do de ontem, com outros números de venda. Todas as linhas são válidas, e o **conjunto** está errado. É para isso que servem os testes de volume e de distribuição, e a detecção de anomalias do **Atalaia**.

## Quanto custa por mês

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Amazon S3: preços](https://aws.amazon.com/s3/pricing/) (página oficial, em inglês)

```python title="ferramentas/custo.py"
"""Estima o custo de um mês da plataforma. Preços: us-east-1, 30/12/2026."""

DIAS = 30
DPU_HORA = 0.44
ATHENA_TB = 5.0
S3_GB = 0.023  # por GB guardado, por mês
S3_MIL_GRAVACOES = 0.005


def mes(arquivos_por_hora: int, minutos_glue: float, kb_por_arquivo: int = 100) -> dict[str, float]:
    arquivos = arquivos_por_hora * 24 * DIAS
    return {
        "Glue": DIAS * 2 * minutos_glue / 60 * DPU_HORA,
        "Athena": DIAS * 2 * 10 / 1024**2 * ATHENA_TB,
        "S3, guardar": arquivos * kb_por_arquivo * 2 / 1024**2 * S3_GB,
        "S3, gravar": arquivos * 2 / 1000 * S3_MIL_GRAVACOES,
    }


if __name__ == "__main__":
    for porte, por_hora, minutos in (("1 arquivo por hora", 1, 3), ("1.000 arquivos por hora", 1000, 30)):
        contas = mes(por_hora, minutos)
        print(porte, "|", ", ".join(f"{k} {v:.2f}" for k, v in contas.items()), f"| total US$ {sum(contas.values()):.2f}")
```

```text
1 arquivo por hora | Glue 1.32, Athena 0.00, S3, guardar 0.00, S3, gravar 0.01 | total US$ 1.33
1.000 arquivos por hora | Glue 13.20, Athena 0.00, S3, guardar 3.16, S3, gravar 7.20 | total US$ 23.56
```

É uma **estimativa**. Os minutos do Glue são um palpite, até você medir. Lambda, SQS e Step Functions ficam de fora porque, nesse tamanho, cabem ou quase cabem no uso gratuito. As leituras do S3 também.

O que aprender com ela:

- No pequeno, quase tudo é Glue. Trocar o job por um `MERGE` no Athena derruba a conta.
- No grande, **gravar** custa mais que **guardar**. São 1,4 milhão de arquivos minúsculos por mês, e eles também deixam o Glue lento. Juntar mil linhas em um arquivo muda mais a conta do que qualquer ajuste de máquina.

**Experimente:** o plano era 1 arquivo por hora, e a empresa quer 1 por **segundo**. O desenho aguenta?

??? tip "Resposta"
    A entrada, sim: a fila absorve. O job que relê tudo, não. Com esse ritmo, o assunto muda para fluxo contínuo, com Kinesis ou Kafka, que você viu nas semanas 175 e 176. Saber dizer **onde** o seu desenho quebra vale mais do que dizer que ele aguenta tudo.

## A certificação, se você quiser

- 🎬 [O exame AWS Data Engineer Associate, sem enfeite](https://www.youtube.com/watch?v=etcMPxvMI_U)
- 🎬 [Guia rápido para o exame, em português](https://www.youtube.com/watch?v=-038HmCfOvI)
- 🎬 [Curso completo para o DEA-C01](https://www.youtube.com/watch?v=6G0bLDIcO7Y)
- 📄 [AWS: guia oficial do exame DEA-C01](https://docs.aws.amazon.com/aws-certification/latest/data-engineer-associate-01/data-engineer-associate-01.html) (documentação oficial, em inglês)

A **AWS Certified Data Engineer – Associate** custa 150 dólares, tem 65 questões em 130 minutos, e não é oferecida em português. Os pesos:

| Assunto | Peso | Onde você viu |
|---|---|---|
| Ingestão e transformação | 34% | 186, 187 e 188 |
| Armazenamento | 26% | 184, 185 e 189 |
| Operação | 22% | 188 e 190 |
| Segurança | 18% | 183 e 186 |

O que ela cobra e esta trilha **não** ensina: Kinesis e Firehose (fluxo contínuo), EMR (Spark com máquinas suas), Lake Formation (permissão por linha e coluna), DMS (copiar bancos), DynamoDB, e os detalhes de KMS e redes.

Vale a pena? Ela ajuda a passar por filtros de currículo, principalmente em consultorias parceiras da AWS. O projeto pronto ajuda na conversa que vem depois. Se o dinheiro for curto, faça o projeto primeiro, que já está pago.

**Experimente:** você acertou metade das questões de amostra. Marca a prova?

??? tip "Resposta"
    Ainda não. Anote os **assuntos** que errou, e não as respostas. Se quase tudo for serviço que você nunca abriu, são algumas semanas de estudo dirigido. Se for detalhe de serviço que você usou, falta pouco.

## Contar em uma entrevista

- 🎬 [Perguntas que mais eliminam em vagas de engenharia de dados](https://www.youtube.com/watch?v=VIW-7V_6Jwc)
- 📄 [AWS: Data Analytics Lens](https://docs.aws.amazon.com/wellarchitected/latest/analytics-lens/analytics-lens.html) (documentação oficial, em inglês)

Um roteiro de 3 minutos:

1. **O problema** (20 segundos): feiras mandam arquivos, com erros, e o painel precisa estar certo às 7h.
2. **O desenho** (1 minuto): siga **uma** venda, da entrada ao painel.
3. **Uma falha** (1 minuto): envie o arquivo da feira "Marte" e mostre que o painel não mudou.
4. **Uma escolha** (40 segundos): Athena ou Redshift, com o número.

Diga também o que não fez: "os dados são inventados, com 3 milhões de linhas, e nunca operei isso com clientes reais". Quem entrevista percebe, e a honestidade abre conversa.

Treine as respostas para:

- O que acontece se o mesmo arquivo chegar duas vezes?
- Como você saberia que o número de hoje está errado?
- O que mudaria com mil vezes mais dados?
- Quanto custa por mês?

**Experimente:** "por que AWS, e não Azure ou Google Cloud?" Responda em duas frases.

??? tip "Resposta"
    Algo como: "Para estudar, escolhi a mais usada por profissionais de dados no Brasil. As ideias são as mesmas nas outras: arquivos baratos, tabela Iceberg, função por evento e orquestrador, e eu levaria umas semanas para aprender os nomes." É a verdade, e mostra que você aprendeu o **desenho**, e não só o botão.

## 🧪 Laboratório: `feira-na-aws` v1.0

Tempo estimado: 10 horas.

1. Clone o repositório em outra pasta e siga **só** o README. Conserte cada passo que faltar.
2. Provoque as cinco falhas e preencha a tabela com os **seus** tempos.
3. Rode o **Atalaia** contra a tabela final e coloque o relatório no README.
4. `docs/desenho.md`, `docs/roteiro.md` e `docs/custos.md`, com o gasto real das 8 semanas.
5. Grave a tela por até 3 minutos. Confira se o número da sua conta não aparece.
6. `make apagar`. No dia seguinte, confira o Cost Explorer.

??? success "Uma solução possível"
    ```bash
    make testar
    make subir
    uv run python -m falhas.provocar entrada/falhas
    for f in entrada/falhas/*.csv; do make enviar ARQUIVO="$f"; done
    make rodar
    make apagar
    ```

    Os testes passam em cerca de 15 segundos. As cinco falhas foram enviadas a um emulador, e as da função e da fila se comportaram como na tabela. O arquivo ilegível levou 310 segundos até a fila de erros. A do `MERGE` e a do porteiro foram conferidas em testes separados. O caminho inteiro, na AWS de verdade, você é quem percorre.

**Pronto quando:** outra pessoa sobe o projeto só com o README, as cinco falhas foram percebidas, e a conta parou de andar.

Você começou o plano imprimindo uma frase na tela. Hoje tem uma plataforma de dados na nuvem, com testes, custo conhecido e um botão de desligar. A torre está de pé. 🗼
