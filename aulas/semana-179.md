"Quem criou esse servidor? Pode apagar?" Ninguém sabe, porque alguém clicou no painel há dois anos. Com **infraestrutura como código**, o ambiente está em arquivos: tem autor, data, motivo e revisão. E dá para apagar tudo e criar de novo.

Você vai criar o ambiente da semana 178 com um comando, no emulador, e destruí-lo com outro.

## Descrever, e não mandar

- 🎬 [Terraform: infraestrutura como código na prática](https://www.youtube.com/watch?v=0VSKFOL1RcA)
- 📄 [Terraform: Get Started](https://developer.hashicorp.com/terraform/tutorials/aws-get-started) (tutorial oficial, em inglês)

Um script diz os passos: "crie isto, depois aquilo". Rodado duas vezes, ele falha ou cria em dobro. O **Terraform** recebe o **resultado desejado**, compara com o que existe, e faz só a diferença.

O **OpenTofu** é um irmão de código aberto, nascido quando o Terraform mudou de licença. Os arquivos e os comandos desta aula são os mesmos: troque `terraform` por `tofu`.

- **Provedor**: o tradutor para uma nuvem (`aws`, `google`).
- **Recurso**: uma coisa a existir.
- **Módulo**: um grupo de recursos com variáveis. É a função da infraestrutura.

```hcl title="infra/modulos/armazem/main.tf"
resource "aws_s3_bucket" "dados" {
  bucket        = "${var.projeto}-${var.ambiente}"
  force_destroy = var.pode_apagar_com_dados
}

resource "aws_s3_bucket_public_access_block" "dados" {
  bucket                  = aws_s3_bucket.dados.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_versioning" "dados" {
  bucket = aws_s3_bucket.dados.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "dados" {
  bucket = aws_s3_bucket.dados.id

  rule {
    id     = "brutos-ficam-mais-baratos"
    status = "Enabled"
    filter {
      prefix = "bruto/"
    }
    transition {
      days          = 90
      storage_class = "STANDARD_IA"
    }
    noncurrent_version_expiration {
      noncurrent_days = 30
    }
  }
}

# Quem monta painéis lê só a pasta pronto/
data "aws_iam_policy_document" "ler_pronto" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.dados.arn}/pronto/*"]
  }
  statement {
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.dados.arn]
    condition {
      test     = "StringLike"
      variable = "s3:prefix"
      values   = ["pronto/*"]
    }
  }
}

resource "aws_iam_policy" "ler_pronto" {
  name   = "${var.projeto}-${var.ambiente}-ler-pronto"
  policy = data.aws_iam_policy_document.ler_pronto.json
}
```

```text
$ terraform apply
Apply complete! Resources: 5 added, 0 changed, 0 destroyed.
$ terraform plan
No changes. Your infrastructure matches the configuration.
```

O segundo comando não fez nada. É esse o ponto.

**Experimente:** você troca o nome do bucket no arquivo. O que o plano mostra?

??? tip "Resposta"
    `-/+ destroy and then create replacement`. Um bucket não muda de nome: ele apaga um e cria outro, **sem os dados**. Leia sempre a última linha do plano. Um "1 to destroy" que você não esperava é motivo para parar.

## O caderno do Terraform

- 🎬 [Terraform: usando o backend remoto](https://www.youtube.com/watch?v=Xje9qY_wKoY)
- 📄 [Terraform: S3 backend](https://developer.hashicorp.com/terraform/language/backend/s3) (documentação oficial, em inglês)

Como ele sabe o que já criou? Anota em um arquivo, o **estado**. Três regras:

1. **Remoto.** No seu computador, a outra pessoa não o tem, e criaria tudo de novo.
2. **Com trava.** Dois `apply` ao mesmo tempo estragam o arquivo.
3. **Protegido.** Ele guarda valores em texto puro, senhas inclusive. Nunca vai para o Git.

```hcl
terraform {
  backend "s3" {
    bucket       = "feira-estado"
    key          = "dev/terraform.tfstate"
    region       = "sa-east-1"
    encrypt      = true
    use_lockfile = true
  }
}
```

O `use_lockfile` faz a trava no próprio S3. Tutoriais antigos usam uma tabela do DynamoDB para isso, um jeito que está sendo aposentado.

**Experimente:** o bucket do estado é criado por quem? Ele não pode estar no estado que ele guarda.

??? tip "Resposta"
    É o ovo e a galinha. Crie-o à mão, ou com um Terraform pequeno à parte, uma vez só, com versionamento ligado. Escreva no README como foi feito: é o único recurso que nasce fora do código.

## Dois ambientes, um módulo

- 🎬 [Terraform: módulos remotos](https://www.youtube.com/watch?v=_OCzdHtRn28)
- 📄 [Terraform: Modules](https://developer.hashicorp.com/terraform/language/modules) (documentação oficial, em inglês)

Teste e produção devem ser iguais no desenho, e diferentes nos números. O módulo é o desenho, e cada ambiente dá os números:

```hcl title="infra/ambientes/dev/main.tf"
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
  region = "sa-east-1"
  default_tags {
    tags = { projeto = "feira", ambiente = "dev" }
  }
}

module "armazem" {
  source                = "../../modulos/armazem"
  projeto               = "feira-dados"
  ambiente              = "dev"
  pode_apagar_com_dados = true
}

output "bucket" {
  value = module.armazem.bucket
}
```

Cada um tem a sua pasta e o **seu estado**. Um erro em `dev` não alcança `prod`. E o ideal é que sejam contas separadas na nuvem.

Repare no `pode_apagar_com_dados`. Em `dev`, destruir tudo é rotina. Em `prod`, apagar um bucket cheio **precisa** falhar, e por isso o padrão é `false`.

**Experimente:** alguém copia a pasta `dev` para `teste2`, e muda tudo dentro. O que se perdeu?

??? tip "Resposta"
    A certeza de que o que foi testado é o que vai para produção. Se a mudança é boa, ela vira uma variável do módulo, e os três ambientes a recebem.

## Alguém clicou no painel

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Terraform: Manage resource drift](https://developer.hashicorp.com/terraform/tutorials/state/resource-drift) (tutorial oficial, em inglês)

Em um incidente, alguém desligou o versionamento pelo painel, e esqueceu de contar. O código diz uma coisa, a nuvem é outra. Isso se chama **desvio** (*drift*):

```text
  # module.armazem.aws_s3_bucket_versioning.dados will be updated in-place
          ~ status     = "Suspended" -> "Enabled"
Plan: 0 to add, 1 to change, 0 to destroy.
```

Com `-detailed-exitcode`, o comando devolve 0 se está igual, 2 se há diferença e 1 se deu erro. Rodado toda manhã na CI, ele vira um alarme.

**Experimente:** o alarme tocou. Você roda `apply` para voltar ao que o código diz?

??? tip "Resposta"
    Só depois de perguntar. Pode ser que a mudança tenha salvado o sistema de madrugada, e o `apply` traria o problema de volta. Se ela faz sentido, leve-a para o **código**. Se não faz, aí sim, `apply`.

## Mudar com aprovação

- 🎬 [Terraform e GitHub Actions com OIDC](https://www.youtube.com/watch?v=zIXtfpUAQWE)
- 📄 [GitHub: OpenID Connect in AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws) (documentação oficial, em inglês)

O caminho de uma mudança:

1. No pull request, a CI roda `plan`, e o texto dele vai para a revisão.
2. Uma pessoa lê o **plano**, e não só o código.
3. Depois do merge, o `apply` espera um clique de aprovação.

E os pipelines de dados? A mesma ideia, com um cuidado a mais: voltar o código é fácil, voltar os **dados** não é. Por isso, publique em uma tabela nova, compare com a atual, e troque o nome só no fim. Para voltar, basta trocar de novo.

**Experimente:** a CI de um pull request, vindo de qualquer pessoa, deve ter permissão para `apply`?

??? tip "Resposta"
    Nunca. O código do pull request roda **antes** da revisão, e poderia criar o que quisesse. Dê a ele um papel que só lê, e outro, que escreve, só para a branch principal, em um ambiente do GitHub com aprovação.

## 🧪 Laboratório: `nuvem-dados-lab` v0.2

Tempo estimado: 7 horas.

1. O módulo `armazem`, e os ambientes `dev` e `prod`.
2. `apply` no emulador, e um segundo `plan` sem diferenças.
3. Um desvio feito à mão, e encontrado.
4. `destroy`, com o tempo marcado.
5. A CI, com o plano e a aprovação.
6. `docs/voltar-atras.md`: como desfazer, passo a passo.

??? success "Uma solução possível"
    ```hcl title="infra/modulos/armazem/variaveis.tf"
    variable "projeto" {
      type = string
    }

    variable "ambiente" {
      type = string
      validation {
        condition     = contains(["dev", "prod"], var.ambiente)
        error_message = "O ambiente é dev ou prod."
      }
    }

    variable "pode_apagar_com_dados" {
      type        = bool
      default     = false
      description = "Só em dev. Em prod, apagar um bucket cheio precisa falhar."
    }
    ```

    Para falar com o emulador, um arquivo que **não** vai para o Git. O Terraform junta todo `*_override.tf` por cima dos outros:

    ```hcl title="infra/ambientes/dev/emulador_override.tf"
    provider "aws" {
      region                      = "sa-east-1"
      s3_use_path_style           = true
      skip_credentials_validation = true
      skip_requesting_account_id  = true
      skip_metadata_api_check     = true
    }
    ```

    ```yaml title=".github/workflows/infra.yml"
    name: Infraestrutura
    on:
      pull_request:
        paths: ["infra/**"]
      push:
        branches: [main]
        paths: ["infra/**"]
    permissions:
      contents: read
      id-token: write
    concurrency: infra
    jobs:
      plano:
        runs-on: ubuntu-latest
        steps:
          - uses: actions/checkout@v7
          - uses: hashicorp/setup-terraform@v4
          - run: terraform fmt -check -recursive infra
          - uses: aws-actions/configure-aws-credentials@v6
            with:
              role-to-assume: ${{ vars.PAPEL_SO_LEITURA }}
              aws-region: sa-east-1
          - run: terraform init && terraform validate && terraform plan -lock=false
            working-directory: infra/ambientes/dev
      aplicar:
        if: github.ref == 'refs/heads/main'
        needs: plano
        runs-on: ubuntu-latest
        environment: dev # com aprovação, nas configurações do repositório
        steps:
          - uses: actions/checkout@v7
          - uses: hashicorp/setup-terraform@v4
          - uses: aws-actions/configure-aws-credentials@v6
            with:
              role-to-assume: ${{ vars.PAPEL_ESCRITA }}
              aws-region: sa-east-1
          - run: terraform init && terraform apply -auto-approve
            working-directory: infra/ambientes/dev
    ```

    No emulador, criar os 5 recursos levou 59 segundos, quase tudo esperando a regra de ciclo de vida, e destruir levou 5. O workflow acima **não** foi executado: ele precisa de uma conta na nuvem. Confira a versão atual de cada ação antes de copiar.

    No `.gitignore`: `.terraform/`, `*.tfstate*` e `*_override.tf`. O `.terraform.lock.hcl` **vai** para o Git: ele fixa a versão dos provedores.

**Pronto quando:** o ambiente nasce e morre só com código, e não há segredo versionado.
