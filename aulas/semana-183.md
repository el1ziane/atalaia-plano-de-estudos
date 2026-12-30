Todo mundo que trabalha com nuvem conhece uma história assim: um teste esquecido no fim de semana, e uma conta enorme na segunda-feira. Nesta semana você monta a proteção **antes** de ligar qualquer coisa.

Crie a conta só hoje, e não antes. O prazo dos créditos começa a contar no cadastro.

## A conta e as duas chaves

- 🎬 [Como criar conta na AWS em 2026](https://www.youtube.com/watch?v=wqRUruWC-zk)
- 🎬 [Plano gratuito da AWS sem cartão de crédito](https://www.youtube.com/watch?v=G0B5efppZWk)
- 📄 [AWS: Escolher um plano do nível gratuito](https://docs.aws.amazon.com/pt_br/awsaccountbilling/latest/aboutv2/free-tier-plans.html) (documentação oficial)
- 📄 [AWS: Root user best practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html) (documentação oficial, em inglês)

No cadastro, a AWS pergunta o plano. Escolha o **gratuito**:

| | Plano gratuito | Plano pago |
|---|---|---|
| Créditos | US$ 100 no cadastro, e até mais US$ 100 por tarefas | iguais |
| Duração | 6 meses, ou até o crédito acabar | sem fim |
| Se passar do crédito | a conta é **suspensa** | você **paga** |
| Serviços | quase todos os desta trilha | todos |

No fim do plano gratuito, os dados ficam guardados por 90 dias e depois são apagados. Seu código está no GitHub, então não há o que perder.

A conta nasce com um usuário que pode tudo, inclusive fechar a conta: a **raiz** (*root*). Pense nela como a escritura da casa. Fica no cofre, e você usa a chave da porta:

1. Entre como raiz e ligue o **segundo fator** (MFA), de preferência com chave de acesso do celular (*passkey*) ou aplicativo.
2. No IAM, crie um usuário para você, com acesso ao painel e a política `AdministratorAccess`. Ligue o MFA nele também.
3. Saia da raiz. Volte só para o que só ela faz.

**Experimente:** administrador também pode quase tudo. O que se ganha em não usar a raiz?

??? tip "Resposta"
    Dá para **desfazer**. Se a senha do administrador vazar, a raiz bloqueia o usuário e cria outro. Se vazar a da raiz, não há ninguém acima para ajudar. Além disso, a raiz não obedece às permissões que você escreve, e o administrador obedece.

## Entrar pelo terminal, sem chave

- 🎬 [O jeito mais seguro de entrar no AWS CLI, sem chave de acesso](https://www.youtube.com/watch?v=OvDsVD6nshw)
- 📄 [AWS CLI: Login com as credenciais do console](https://docs.aws.amazon.com/pt_br/cli/latest/userguide/cli-configure-sign-in.html) (documentação oficial)

Muitos tutoriais mandam criar uma **chave de acesso** e colar no computador. Ela vale para sempre, e é ela que aparece por engano em repositórios públicos. Não crie nenhuma.

Com a versão 2.32 ou mais nova do AWS CLI, o terminal usa o seu login do navegador:

```bash
aws --version              # precisa ser 2.32 ou mais nova
aws login                  # abre o navegador e pergunta a região: us-east-1
aws sts get-caller-identity
aws logout                 # no fim do dia
```

O `get-caller-identity` responde "quem sou eu?". Rode-o sempre que algo der "acesso negado": muitas vezes você está com outra identidade. A sessão se renova sozinha e dura no máximo 12 horas.

Se o seu usuário não for administrador, ele precisa da política `SignInLocalDevelopmentAccess`.

O boto3 e o Terraform recentes costumam reconhecer essa entrada sozinhos. Se um programa não reconhecer, empreste a ele a sessão, que é temporária:

```bash
eval "$(aws configure export-credentials --format env)"
```

Por que `us-east-1`, nos Estados Unidos, e não São Paulo? Costuma ser mais barata e recebe as novidades antes. Isso só serve porque os dados são **inventados**. Com dados de pessoas, volte à pergunta da semana 178 sobre a LGPD.

**Experimente:** você achou um tutorial de 2021 que pede `aws configure`, com duas chaves. Como segui-lo?

??? tip "Resposta"
    Pule essa parte e use `aws login`. O resto dos comandos funciona igual, porque o CLI procura as credenciais em vários lugares, em ordem. O passo que mudou foi só o de se identificar.

## O alarme de gasto

- 🎬 [Como criar um orçamento e evitar susto na fatura](https://www.youtube.com/watch?v=K11v9gVGwIY)
- 🎬 [Como entender os custos da AWS em 2026](https://www.youtube.com/watch?v=qLQ6NHZIQH8)
- 📄 [AWS: Best practices for AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-best-practices.html) (documentação oficial, em inglês)

O orçamento é o primeiro recurso que você cria, e ele já nasce como código. Fica em uma pasta separada, `infra/conta`, porque **não** será destruído com o resto:

```hcl title="infra/conta/main.tf"
terraform {
  required_version = ">= 1.10"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = "us-east-1"
}

variable "email" {
  type        = string
  description = "Quem recebe os avisos. Passe em TF_VAR_email, sem escrever no repositório."
}

resource "aws_budgets_budget" "mes" {
  name         = "feira-mes"
  budget_type  = "COST"
  time_unit    = "MONTHLY"
  limit_unit   = "USD"
  limit_amount = "10"

  # Sem isto, os créditos zeram a conta e o aviso só chega quando eles acabam.
  cost_types {
    include_credit = false
    include_refund = false
  }

  dynamic "notification" {
    for_each = { ACTUAL = 50, FORECASTED = 100 }
    content {
      notification_type          = notification.key
      threshold                  = notification.value
      threshold_type             = "PERCENTAGE"
      comparison_operator        = "GREATER_THAN"
      subscriber_email_addresses = [var.email]
    }
  }
}
```

Repare no bloco `cost_types`. Se os créditos entram na conta, o gasto aparece como **zero** até eles acabarem, e o alerta só toca quando é tarde. Com `include_credit = false`, você vê o gasto de verdade.

O e-mail vem de fora, para não aparecer no repositório:

```bash
cd infra/conta
export TF_VAR_email="seu-email"
terraform init
terraform apply
```

O estado do Terraform guarda esse e-mail em texto puro. Confira se `*.tfstate*` está no `.gitignore` **antes** do primeiro commit.

**Experimente:** o alerta avisa em 50% do gasto real e em 100% do previsto. Para que serve o segundo?

??? tip "Resposta"
    O **previsto** olha o ritmo. No dia 5 você gastou 3 dólares, e nesse passo chegará a 18. Ele avisa no dia 5, e não no dia 20. A previsão precisa de algumas semanas de uso para funcionar, então, no começo, conte com o primeiro.

## Achar o que sobrou

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [AWS: Finding resources to tag](https://docs.aws.amazon.com/tag-editor/latest/userguide/find-resources-to-tag.html) (documentação oficial, em inglês)

O seu ritmo nesta trilha é: **criar, estudar, destruir**, no mesmo dia. O `terraform destroy` apaga o que ele criou. Mas, e o que você criou clicando no painel?

A resposta são as **etiquetas**. Todo recurso leva `projeto = feira`, posto pelo próprio Terraform, e um programa pequeno procura por elas:

```python title="ferramentas/sobras.py"
"""Lista tudo que tem a etiqueta projeto=feira. Depois do destroy, deve vir vazio."""

import sys

import boto3


def sobras(cliente) -> list[str]:
    paginas = cliente.get_paginator("get_resources").paginate(
        TagFilters=[{"Key": "projeto", "Values": ["feira"]}]
    )
    return sorted(r["ResourceARN"] for p in paginas for r in p["ResourceTagMappingList"])


if __name__ == "__main__":
    achados = sobras(boto3.client("resourcegroupstaggingapi", region_name="us-east-1"))
    print("\n".join(achados) or "Nada sobrou.")
    sys.exit(1 if achados else 0)
```

Ele devolve 1 quando sobra algo. Assim, um comando seguinte com `&&` não roda.

O programa tem dois limites. Um recurso criado **sem** etiqueta não aparece. E um recurso apagado há pouco pode continuar na lista por algum tempo. Por isso, uma vez por semana, olhe também a página de custos, separada por serviço.

**Experimente:** o que cobra mesmo parado: uma função Lambda, um arquivo de 1 GB no S3 ou uma máquina virtual ligada sem uso?

??? tip "Resposta"
    A **máquina ligada** cobra por hora, usada ou não. O **arquivo** cobra centavos por mês. A **Lambda** parada não cobra nada. Quase tudo nesta trilha foi escolhido por ser do último tipo.

## 🧪 Laboratório: `feira-na-aws`

Tempo estimado: 6 horas.

1. Crie a conta no plano gratuito, com MFA na raiz e no seu usuário.
2. Entre com `aws login` e confira a identidade.
3. Crie o repositório com o `.gitignore` já pronto.
4. Crie o orçamento por código. Você vai vê-lo no painel, em *Billing and Cost Management*.
5. Escreva `ferramentas/sobras.py` e rode: deve dizer que nada sobrou.
6. Em `docs/custos.md`, anote o saldo, o dia em que o plano acaba e o endereço das páginas de preço.
7. Abra as tarefas que dão mais créditos, no painel inicial. Uma delas costuma ser criar um orçamento.

??? success "Uma solução possível"
    ```text title=".gitignore"
    .terraform/
    *.tfstate*
    *_override.tf
    .venv/
    dados/
    __pycache__/
    ```

    ```bash
    uv init --no-package feira-na-aws
    cd feira-na-aws
    uv add boto3
    uv add --dev pytest "moto[all]" duckdb
    uv run python -m ferramentas.sobras
    ```

    Se quiser treinar sem conta nenhuma, o [Floci](https://github.com/floci-io/floci) aceita esta semana inteira, como na semana 178. O orçamento e o programa acima foram executados nele.

**Pronto quando:** a raiz tem MFA, não existe chave de acesso, o orçamento nasceu do código, e o repositório não mostra o seu e-mail.
