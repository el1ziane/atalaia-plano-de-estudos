O Athena resolveu tudo até aqui. Mas ele cobra por **pergunta**. O que acontece quando cem pessoas perguntam o dia inteiro? Nesta semana você liga um armazém de dados, mede, compara o preço e desliga no mesmo dia.

## Armazém e lago

- 🎬 [Iniciando no Amazon Redshift](https://www.youtube.com/watch?v=qvnQ58oc4xU)
- 📄 [Amazon Redshift: cobrança do modo sem servidor](https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-billing.html) (documentação oficial, em inglês)

Pense em uma feira e em uma quitanda:

- O **lago** (S3 com Iceberg) é a feira: tudo exposto, qualquer ferramenta entra e lê. Guardar é barato, e cada busca é um passeio.
- O **armazém** (Redshift) é a quitanda: alguém já arrumou as prateleiras. Achar é rápido, mas a loja precisa estar **aberta**.

O Redshift Serverless mede a loja aberta em **RPU-hora**. Você escolhe quantas RPUs quer, e o mínimo é 4. Ele acorda quando chega uma consulta, cobra por segundo com mínimo de 60, e dorme quando ninguém pergunta.

Com 4 RPUs, a 0,375 dólar por RPU-hora:

```python
print(round(4 * 0.375, 2))       # uma hora acordado → 1.5
print(round(4 * 0.375 / 60, 3))  # um minuto, o mínimo → 0.025
```

**Experimente:** um painel recarrega sozinho a cada minuto, o dia todo. Quanto custa por dia no Redshift?

??? tip "Resposta"
    Cada recarga cobra no mínimo 1 minuto, então ele nunca dorme: 24 × 1,50 = **36 dólares por dia**, mais de mil por mês. E o dado só muda uma vez por dia! Recarregue quando o dado mudar, e não quando o relógio andar.

## Ligar com freio

- 🎬 [Redshift Serverless: configurar e consultar](https://www.youtube.com/watch?v=Kd9_60NC2mY)
- 📄 [Redshift: Usage considerations](https://docs.aws.amazon.com/redshift/latest/mgmt/serverless-usage-considerations.html) (documentação oficial, em inglês)

```hcl title="infra/plataforma/armazem.tf"
variable "ligar_redshift" {
  type        = bool
  default     = false
  description = "O Redshift só existe enquanto você estuda a semana 189."
}

data "aws_iam_policy_document" "redshift_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["redshift.amazonaws.com", "redshift-serverless.amazonaws.com"]
    }
  }
}

data "aws_iam_policy_document" "redshift" {
  statement {
    actions   = ["s3:GetObject", "s3:ListBucket", "s3:GetBucketLocation"]
    resources = [aws_s3_bucket.lago.arn, "${aws_s3_bucket.lago.arn}/iceberg/*", "${aws_s3_bucket.lago.arn}/parquet/*"]
  }
  statement {
    actions   = ["glue:GetDatabase", "glue:GetDatabases", "glue:GetTable", "glue:GetTables", "glue:GetPartition", "glue:GetPartitions"]
    resources = ["${local.catalogo}:catalog", "${local.catalogo}:database/feira", "${local.catalogo}:table/feira/*"]
  }
}

resource "aws_iam_role" "redshift" {
  name               = "feira-redshift"
  assume_role_policy = data.aws_iam_policy_document.redshift_assume.json
}

resource "aws_iam_role_policy" "redshift" {
  role   = aws_iam_role.redshift.id
  policy = data.aws_iam_policy_document.redshift.json
}

resource "aws_redshiftserverless_namespace" "feira" {
  count                 = var.ligar_redshift ? 1 : 0
  namespace_name        = "feira"
  db_name               = "feira"
  admin_username        = "dona_da_feira"
  manage_admin_password = true # a AWS cria a senha e guarda no Secrets Manager
  iam_roles             = [aws_iam_role.redshift.arn]
  default_iam_role_arn  = aws_iam_role.redshift.arn
}

resource "aws_redshiftserverless_workgroup" "feira" {
  count               = var.ligar_redshift ? 1 : 0
  workgroup_name      = "feira"
  namespace_name      = aws_redshiftserverless_namespace.feira[0].namespace_name
  base_capacity       = 4 # o menor tamanho
  max_capacity        = 8
  publicly_accessible = false
}

# O freio: passou de 2 RPU-hora no dia, o Redshift para de aceitar consultas.
resource "aws_redshiftserverless_usage_limit" "dia" {
  count         = var.ligar_redshift ? 1 : 0
  resource_arn  = aws_redshiftserverless_workgroup.feira[0].arn
  usage_type    = "serverless-compute"
  period        = "daily"
  amount        = 2
  breach_action = "deactivate"
}
```

São três proteções:

1. `ligar_redshift` começa em `false`. Ele só existe quando você pede.
2. `max_capacity = 8`: ele não cresce além disso.
3. O **limite de uso**: passou de 2 RPU-horas no dia (75 centavos de dólar), ele recusa consultas até o dia seguinte.

Quem nunca usou o Redshift Serverless pode ter 300 dólares de teste, por 90 dias. A oferta é separada dos créditos da conta. Veja no painel do Redshift se ela aparece para você. Se o plano gratuito não liberar o serviço, estude pelo texto e pela calculadora. O laboratório aceita as duas formas.

```bash
terraform -chdir=infra/plataforma apply -var ligar_redshift=true
```

Abra o **Query Editor v2** no painel, escolha o grupo `feira` e entre com a opção **AWS Secrets Manager**. A senha foi criada pela AWS, e você nunca a vê nem a copia.

**Experimente:** com 4 RPUs, em quanto tempo sem parar o limite de 2 RPU-horas acaba?

??? tip "Resposta"
    2 ÷ 4 = **meia hora** de uso contínuo. Para estudar, basta. Em uma empresa, um limite assim derrubaria o painel às 9h30. Lá se usa a ação de **avisar** antes, e a de desligar só em um valor que com certeza é um acidente.

## Ler o lago sem copiar

- 🎬 [Consultar o S3 pelo Redshift com o catálogo do Glue](https://www.youtube.com/watch?v=_cZbXkIaLUc)
- 📄 [Redshift: Iceberg tables](https://docs.aws.amazon.com/redshift/latest/dg/querying-iceberg.html) (documentação oficial, em inglês)

O Redshift enxerga as tabelas do catálogo. A de Parquet da semana 184 usa projeção de partições, que é um recurso só do Athena. Por isso, antes, transforme-a em Iceberg:

```sql title="sql/redshift/00-tabela-grande.sql"
-- Rode no Athena: as 3 milhões de vendas da semana 184, agora em Iceberg.
CREATE TABLE vendas_grande
WITH (
  table_type = 'ICEBERG',
  is_external = false,
  format = 'PARQUET',
  location = 's3://SEU-BUCKET/iceberg/vendas_grande/'
) AS
SELECT venda_id, feira, produto, quantidade, CAST(valor AS decimal(10, 2)) AS valor, CAST(dia AS date) AS dia
FROM vendas_parquet
```

Agora, no Redshift:

```sql title="sql/redshift/01-lago.sql"
-- Rode no Redshift. O esquema "lago" aponta para o catálogo do Glue: nada é copiado.
CREATE EXTERNAL SCHEMA lago
FROM DATA CATALOG
DATABASE 'feira'
IAM_ROLE default;

SELECT feira, sum(valor) AS total
FROM lago.vendas_grande
GROUP BY feira
ORDER BY total DESC;
```

É a vantagem do formato aberto: Glue escreveu, Athena consultou, Redshift consultou, e a tabela é a mesma. Ninguém exportou nada.

**Experimente:** com `lago.vendas_grande` funcionando, por que alguém ainda copiaria os dados para dentro?

??? tip "Resposta"
    Por velocidade, quando a **mesma** tabela é lida muitas vezes: dentro, ela fica ordenada, comprimida do jeito do Redshift e perto dos processadores. O preço é ter duas cópias, e a dúvida de qual está em dia. Comece sem copiar. Copie só o que medir como lento.

## Copiar para dentro

- 🎬 [Chave de ordenação e mapas de zona](https://www.youtube.com/watch?v=9j_pB70XEsg)
- 🎬 [Visões materializadas no Redshift](https://www.youtube.com/watch?v=wmeyRrCohq8)
- 📄 [Redshift: como distribuir as linhas](https://docs.aws.amazon.com/redshift/latest/dg/t_designating_distribution_styles.html) (documentação oficial, em inglês)

```sql title="sql/redshift/02-dentro.sql"
CREATE TABLE vendas (
  venda_id   bigint,
  feira      varchar(40),
  produto    varchar(40),
  quantidade int,
  valor      decimal(10, 2),
  dia        date
)
DISTSTYLE AUTO
SORTKEY (dia);

INSERT INTO vendas
SELECT venda_id, feira, produto, quantidade, valor, dia FROM lago.vendas_grande;

CREATE MATERIALIZED VIEW painel AS
SELECT dia, feira, count(*) AS quantas, sum(valor) AS total
FROM vendas
GROUP BY dia, feira;

SELECT * FROM painel WHERE dia = '2026-03-15' ORDER BY total DESC;

REFRESH MATERIALIZED VIEW painel;
```

Três decisões:

- **`SORTKEY (dia)`**: guarda em ordem de dia. Quem pede uma semana pula os blocos dos outros dias. É a ideia da partição.
- **Distribuição**: em que máquina cada linha mora. `AUTO` deixa o Redshift escolher, e é o melhor começo.
- **Visão materializada**: guarda o **resultado** da conta. O painel lê algumas dezenas de linhas, e não 3 milhões. Ela só muda no `REFRESH`, que entra no fim do fluxo diário.

Para medir com justiça, desligue a memória de respostas, ou a segunda consulta parecerá mágica:

```sql
SET enable_result_cache_for_session TO off;
```

**Experimente:** alguém sugere `DISTKEY (feira)`. São só cinco feiras, e uma vende metade de tudo. O que acontece?

??? tip "Resposta"
    Todas as linhas de uma feira vão para o mesmo lugar. Um pedaço trabalha com metade dos dados, e os outros esperam. É a mesma **assimetria** (*skew*) do Spark, na semana 172. Uma boa chave de distribuição tem muitos valores diferentes, de tamanho parecido, e é usada nas junções.

## A conta

- 🎬 [Athena ou Redshift: quando usar cada um](https://www.youtube.com/watch?v=fdOmTXI-Evo)
- 📄 [Amazon Redshift: preços](https://aws.amazon.com/redshift/pricing/) (página oficial, em inglês)

```python title="ferramentas/preco.py"
"""Compara o preço de um painel no Athena e no Redshift Serverless. Preços: us-east-1, 30/12/2026."""

ATHENA_TB = 5.0  # por TB lido, mínimo de 10 MB por consulta
RPU_HORA = 0.375  # por RPU-hora, mínimo de 60 segundos


def athena(consultas: int, mb_lidos: float) -> float:
    return consultas * max(mb_lidos, 10) / 1024**2 * ATHENA_TB


def redshift(minutos_acordado: float, rpus: int = 4) -> float:
    return minutos_acordado / 60 * rpus * RPU_HORA


if __name__ == "__main__":
    for nome, consultas, mb, minutos in (
        ("painel aberto 20 vezes por dia", 20, 200, 20),
        ("painel que recarrega a cada minuto", 1440, 200, 1440),
        ("100 pessoas das 9h às 18h", 20_000, 2_000, 540),
    ):
        print(f"{nome}: Athena US$ {athena(consultas, mb):.2f}, Redshift US$ {redshift(minutos):.2f} por dia")
```

```text
painel aberto 20 vezes por dia: Athena US$ 0.02, Redshift US$ 0.50 por dia
painel que recarrega a cada minuto: Athena US$ 1.37, Redshift US$ 36.00 por dia
100 pessoas das 9h às 18h: Athena US$ 190.73, Redshift US$ 13.50 por dia
```

O vencedor muda com o **uso**, e não com a ferramenta. Na última linha, muita gente divide a mesma hora acordada, e cada pergunta lê 2 GB.

A tabela pressupõe que 4 RPUs dão conta das cem pessoas. Isso você só descobre **medindo**. E o Athena ficaria bem mais barato com uma tabela-resumo como a `vendas_por_dia`, que lê o mínimo de 10 MB.

**Experimente:** com consultas de 200 MB, a partir de quantas por hora o Redshift sempre acordado compensa?

??? tip "Resposta"
    ```python
    print(round(1.50 / (200 / 1024**2 * 5)))  # → 1573
    ```

    Umas 1.570 consultas por hora, ou 26 por minuto. Pouca empresa pequena chega lá. Por isso, comece pelo Athena e guarde esta conta para o dia em que o uso crescer.

## 🧪 Laboratório: `feira-na-aws` v0.7

Tempo estimado: 6 horas, com o Redshift ligado por **uma** delas.

1. Com ele **desligado**: escreva `ferramentas/preco.py` e os arquivos `.sql`.
2. Ligue. Coloque um alarme no celular para dali a 1 hora.
3. Rode a mesma pergunta de três jeitos: do lago, da tabela copiada e da visão materializada. Três vezes cada, e anote a do meio.
4. **Desligue**, e confira que sumiu:

    ```bash
    terraform -chdir=infra/plataforma apply -var ligar_redshift=false
    aws redshift-serverless list-workgroups --query 'workgroups[].workgroupName'
    ```

5. `docs/adr/0002-athena-ou-redshift.md`, com os números.
6. No dia seguinte, abra o Cost Explorer e veja quanto custou.

??? success "Uma solução possível"
    ```markdown title="docs/adr/0002-athena-ou-redshift.md"
    # 2. Athena como padrão, Redshift só com muita gente

    **Contexto:** o painel é aberto umas 20 vezes por dia, e o dado muda uma vez.

    **Decisão:** Athena, lendo a tabela-resumo.

    **Consequência:** a consulta leva alguns segundos, e não milissegundos.

    **Quando rever:** acima de 1.500 consultas por hora, ou se as pessoas reclamarem da espera.
    ```

    A calculadora foi executada. O Terraform foi conferido e aceito por um emulador. O emulador não tem o Redshift Serverless por dentro, então **os comandos SQL do Redshift seguem a documentação e não foram executados aqui**. Se um deles reclamar, leia a mensagem e registre o conserto no README: isso também é portfólio.

**Pronto quando:** a escolha está escrita com números, e a lista de grupos do Redshift está vazia.
