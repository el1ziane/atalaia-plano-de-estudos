Na semana passada, você rodou cada passo com a mão. Agora descreve o resultado que quer, e a plataforma cuida da ordem, da qualidade e do horário. No fim, um comando publica tudo, e outro apaga.

## Diga o que quer, e não a ordem

- 🎬 [Pipelines declarativos com SQL, PySpark e qualidade](https://www.youtube.com/watch?v=HkScZkxHIns)
- 📄 [Databricks: crie o seu primeiro pipeline](https://docs.databricks.com/aws/en/ldp/tutorial-get-started) (documentação oficial, em inglês)

Cada função devolve uma tabela. O nome da função é o nome da tabela:

```python
from pyspark import pipelines as dp


@dp.materialized_view(comment="Total por dia e feira, para o painel")
def ouro():
    return por_dia(spark.read.table("prata"))
```

Ninguém escreveu "rode a prata antes". O pipeline lê o código, vê que `ouro` usa `prata` e monta a ordem. É a mesma ideia do `ref()` do dbt.

```mermaid
flowchart LR
    A[arquivos CSV] --> B[(bronze)]
    B --> C{regras} -- passou --> D[(prata)] --> E[(ouro)]
    C -- reprovou --> F[(quarentena)]
    B --> G[conferência]
    D --> G
    F --> G
```

- **Streaming table** (`@dp.table` com `readStream`): cada linha é lida uma vez. Boa para a entrada.
- **Materialized view** (`@dp.materialized_view`): o resultado de uma consulta, guardado pronto. Boa para o resto.

Os nomes mudaram com o tempo. Em vagas e vídeos, *Delta Live Tables* ou **DLT** é esta mesma ferramenta, hoje chamada de Lakeflow pipelines. O `import dlt` antigo virou `from pyspark import pipelines as dp`.

**Experimente:** por que a `prata` não é uma streaming table também?

??? tip "Resposta"
    Porque ela tira repetidas olhando para **todos** os arquivos: a venda corrigida hoje substitui a da semana passada. Uma streaming table lê cada linha uma vez e não volta atrás. Ela serviria com outro desenho, mais trabalhoso. Comece pelo simples e troque quando medir que ficou lento.

## Só os arquivos novos

- 🎬 [Auto Loader: como o Databricks acha arquivos novos](https://www.youtube.com/watch?v=wKVdAOyzWHQ)
- 📄 [Databricks: o que é o Auto Loader?](https://docs.databricks.com/aws/en/ingestion/cloud-object-storage/auto-loader/) (documentação oficial, em inglês)

O formato `cloudFiles` é o **Auto Loader**. Ele anota os arquivos que já leu e, na próxima vez, abre só os novos:

```python
spark.readStream.format("cloudFiles").option("cloudFiles.format", "csv")
```

Na trilha da AWS, essa tarefa é de uma fila e de uma função Lambda. Aqui é uma linha.

A bronze guarda tudo como texto, com o nome do arquivo ao lado (`_metadata.file_name`). Quando alguém perguntar "de onde veio este número?", você responde.

**Experimente:** uma feira corrigiu o arquivo de ontem e enviou de novo, com o **mesmo nome**. A correção entra?

??? tip "Resposta"
    Não, por padrão: para o Auto Loader, aquele nome já foi lido. Peça um nome novo a cada envio, como `vendas-2026-07-01_v2.csv`. A função `sem_repetidas` fica com a linha do arquivo de maior nome em ordem alfabética. Cuidado com o detalhe: com `-v2` no lugar de `_v2`, a correção perderia, porque `-` vem antes do ponto na ordem dos caracteres.

## Avisar, descartar ou parar

- 🎬 [Qualidade de dados com expectativas](https://www.youtube.com/watch?v=KnIgbQUo2gg)
- 📄 [Gerenciar a qualidade dos dados com expectativas](https://docs.databricks.com/aws/pt/ldp/expectations) (documentação oficial)

**Expectativa** é o nome do Databricks para um teste de qualidade: uma frase em SQL que precisa ser verdadeira em cada linha.

| Decorador | O que faz com a linha ruim | Quando usar |
|---|---|---|
| `@dp.expect` | Grava, e conta | Você ainda está conhecendo os dados |
| `@dp.expect_or_drop` | Descarta, e conta | A linha ruim não pode entrar |
| `@dp.expect_or_fail` | Para a atualização e desfaz | É melhor não publicar do que publicar errado |

Com `expect_all_or_drop`, você passa um dicionário de uma vez: o `REGRAS`, que já foi testado na semana passada. A contagem por regra aparece na tela do pipeline, na aba **Tables**, em **View data quality**.

É a mesma ideia do **Atalaia**. A diferença: aqui os testes vivem dentro do pipeline e só olham para ele. O Atalaia olha para qualquer fonte, de fora.

**Experimente:** qual decorador você usaria para "a venda tem um produto cadastrado", se um produto novo aparece toda semana?

??? tip "Resposta"
    `expect`, só para avisar. Produto novo é notícia, e não defeito. Se descartasse, você perderia justamente a venda da novidade.

## As contas precisam fechar

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Databricks: padrões avançados de expectativas](https://docs.databricks.com/aws/en/ldp/expectation-patterns) (documentação oficial, em inglês)

Descartar em silêncio é perigoso. A **quarentena** guarda o que foi reprovado, usando as mesmas regras ao contrário. E a **conferência** garante que ninguém sumiu:

```text
entraram = passaram + reprovadas
```

Com os 3 dias do gerador, são 3.003 linhas nos arquivos e 3.000 vendas diferentes: 2.991 passaram e 9 foram reprovadas.

A tela de qualidade pode mostrar um número diferente do da quarentena. Ela conta por **regra**: uma linha com dois defeitos aparece nas duas regras.

Um limite importante: a conferência reprovada não impede que a `ouro` seja atualizada na mesma execução. Para bloquear de verdade, separe em dois pipelines e ponha o segundo depois do primeiro no job.

**Experimente:** a conferência falhou, com uma venda a menos. Qual é a primeira suspeita?

??? tip "Resposta"
    Uma regra que devolve `NULL`. A linha não passa na regra nem na regra negada, e some dos dois lados. É por isso que as regras usam `coalesce(..., false)`. Repare que a conferência também não conta vendas **sem código**: `count(DISTINCT ...)` ignora `NULL`. Como você mostraria essas?

## Todo dia, às 7h

- 🎬 [Um job do Lakeflow, de ponta a ponta](https://www.youtube.com/watch?v=N2zi2B0Fftw)
- 📄 [Databricks: recursos de um bundle](https://docs.databricks.com/aws/en/dev-tools/bundles/resources) (documentação oficial, em inglês)

Um **job** é uma lista de tarefas com horário, como um DAG do Airflow. O nosso tem uma tarefa só, rodar o pipeline, e avisa por e-mail se falhar.

O horário usa o formato Quartz, com **seis** campos, e começa pelos segundos: `0 0 7 * * ?` é "às 7h00min00s, todo dia". O `?` quer dizer "tanto faz o dia da semana". Escreva também o fuso, `America/Sao_Paulo`.

**Experimente:** você copiou `0 7 * * *` do Airflow. Por que não serve?

??? tip "Resposta"
    Tem cinco campos, e o Quartz exige pelo menos seis. Faltam os segundos no começo, e um dos dois campos de dia precisa ser `?`.

## O projeto inteiro em YAML

- 🎬 [Databricks Asset Bundles explicados](https://www.youtube.com/watch?v=bsdLF0Z0Bxc)
- 📄 [Databricks: modos de publicação](https://docs.databricks.com/aws/en/dev-tools/bundles/deployment-modes) (documentação oficial, em inglês)

Um **bundle** descreve pipeline, job e ambientes em arquivos de texto, que vão para o Git. É o Terraform do Databricks, só para as coisas dele. O nome oficial mudou de *Databricks Asset Bundles* (**DABs**) para *Declarative Automation Bundles*, e você vai ver os dois.

Instale a [CLI do Databricks](https://docs.databricks.com/aws/en/dev-tools/cli/install), entre e publique:

```bash
databricks auth login --host https://SEU-ENDERECO.cloud.databricks.com
databricks bundle validate
databricks bundle deploy
databricks bundle run todo_dia
```

O `--host` é o endereço que aparece no navegador quando você abre o workspace. O login fica no seu computador, e **não** no repositório.

| | `dev` | `prod` |
|---|---|---|
| Nome das coisas | Com `[dev seu_nome]` na frente | O nome normal |
| Horário do job | Pausado | Ligado |
| Tabelas (neste projeto) | `feira_dev` | `feira` |

Para `prod`, acrescente `-t prod`. Para apagar o pipeline, as tabelas dele e o job: `databricks bundle destroy -t prod`.

**Experimente:** onde está o seu e-mail no `resources/feira.yml`?

??? tip "Resposta"
    Em lugar nenhum: `${workspace.current_user.userName}` é trocado pelo seu usuário na hora de publicar. Quem clonar o repositório recebe os avisos no próprio e-mail, e o seu não fica público.

## Quando o Databricks vale a pena

- 🎬 [5 erros na certificação Data Engineer Associate](https://www.youtube.com/watch?v=DgAtLcghUo4)
- 📄 [Databricks Certified Data Engineer Associate](https://www.databricks.com/learn/certification/data-engineer-associate) (página oficial, em inglês)

Com 3 mil linhas por dia, **não** vale: um script com DuckDB faz isso em segundos, de graça. Ele começa a compensar quando:

- os dados não cabem em uma máquina;
- várias equipes usam as mesmas tabelas e precisam de permissão e histórico;
- a empresa prefere pagar a manter Spark, Airflow e catálogo por conta própria.

O custo é ficar preso a algumas peças. Delta e Spark são abertos, e a limpeza desta semana roda em qualquer lugar. O Auto Loader, as expectativas e os jobs, não.

Se quiser a certificação, a prova tem 45 questões em 90 minutos, pode ser feita em português, custa US$ 200 e vale 2 anos. Esta trilha toca em quase todas as seções. Faltam, por exemplo, mais governança e ajuste de desempenho. É opcional: faça se as vagas que você quer pedirem.

**Experimente:** em uma entrevista, perguntam: "Você já usou Databricks?" Responda em três frases.

??? tip "Resposta"
    Algo como: "Usei a versão gratuita em um projeto meu, com dados inventados. Montei um pipeline com regras de qualidade, quarentena e publicação por código, e ele está no meu GitHub. Nunca cuidei de um ambiente de empresa, mas conheço bem o Spark que está por baixo."

## 🧪 Laboratório: `feira-no-databricks` v1.0

Tempo estimado: 10 horas.

1. O pipeline em `src/transformacoes/vendas.py`.
2. `databricks.yml` e `resources/feira.yml`.
3. `databricks bundle validate`. Leia cada aviso.
4. Publicar e rodar em `dev`. Confira 2.991 na `prata` e 9 na `quarentena`.
5. Gere 4 dias e envie só o 4º arquivo:

    ```bash
    uv run python gerador/vendas.py entrada 4
    databricks fs cp entrada/vendas-2026-07-04.csv dbfs:/Volumes/workspace/feira/entrada/
    ```

6. Rode de novo e veja, na tela do pipeline, quantas linhas a `bronze` leu.
7. Publicar em `prod`, esperar as 7h e, depois das imagens, apagar.
8. `docs/escolha.md` e o post no blog.

??? success "Uma solução possível"
    ```python title="src/transformacoes/vendas.py"
    from pyspark import pipelines as dp
    from pyspark.sql import functions as F

    from feira.vendas import COLUNAS, PASSA_EM_TUDO, REGRAS, converter, por_dia, sem_repetidas


    @dp.table(comment="Cópia fiel dos arquivos, com o nome de cada um")
    def bronze():
        return (
            spark.readStream.format("cloudFiles")
            .option("cloudFiles.format", "csv")
            .option("header", True)
            .schema(COLUNAS)
            .load(spark.conf.get("entrada"))
            .withColumn("arquivo", F.col("_metadata.file_name"))
        )


    @dp.materialized_view(comment="Uma linha por venda, só com o que passou nas regras")
    @dp.expect_all_or_drop(REGRAS)
    def prata():
        return sem_repetidas(converter(spark.read.table("bronze")))


    @dp.materialized_view(comment="O que foi reprovado, para alguém olhar")
    def quarentena():
        return sem_repetidas(converter(spark.read.table("bronze"))).where(f"NOT ({PASSA_EM_TUDO})")


    @dp.materialized_view(comment="Total por dia e feira, para o painel")
    def ouro():
        return por_dia(spark.read.table("prata"))


    @dp.materialized_view(comment="Nenhuma venda pode sumir no caminho")
    @dp.expect_or_fail("nada_sumiu", "entraram = passaram + reprovadas")
    def conferencia():
        return spark.sql("""
            SELECT (SELECT count(DISTINCT venda_id) FROM bronze) AS entraram,
                   (SELECT count(*) FROM prata) AS passaram,
                   (SELECT count(*) FROM quarentena) AS reprovadas
        """)
    ```

    ```yaml title="databricks.yml"
    bundle:
      name: feira-no-databricks

    include:
      - resources/*.yml

    variables:
      esquema:
        description: Onde as tabelas são gravadas

    targets:
      dev:
        mode: development
        default: true
        variables:
          esquema: feira_dev
      prod:
        mode: production
        workspace:
          root_path: /Workspace/Users/${workspace.current_user.userName}/.bundle/${bundle.name}/${bundle.target}
        variables:
          esquema: feira
        permissions:
          - user_name: ${workspace.current_user.userName}
            level: CAN_MANAGE
    ```

    ```yaml title="resources/feira.yml"
    resources:
      pipelines:
        vendas:
          name: feira-vendas
          catalog: workspace
          schema: ${var.esquema}
          serverless: true
          root_path: ../src
          libraries:
            - glob:
                include: ../src/transformacoes/**
          configuration:
            entrada: /Volumes/workspace/feira/entrada/

      jobs:
        todo_dia:
          name: feira-todo-dia
          schedule:
            quartz_cron_expression: "0 0 7 * * ?"
            timezone_id: America/Sao_Paulo
          email_notifications:
            on_failure:
              - ${workspace.current_user.userName}
          tasks:
            - task_key: vendas
              pipeline_task:
                pipeline_id: ${resources.pipelines.vendas.id}
    ```

    A variável `spark` já existe dentro de um pipeline, e por isso não é criada. O `root_path` faz o Python achar a pasta `feira`.

    **O que foi conferido e o que não foi.** As funções passaram nos testes, e as cinco tabelas foram calculadas no Spark 4.1 local, com as regras aplicadas à mão: 3.003, 2.991, 9, 12 e 1 linhas. Os dois YAML foram comparados com o esquema oficial da CLI. O Auto Loader, o job e a publicação **não** rodaram em uma conta de verdade. Se algo falhar, a mensagem do `bundle validate` é o melhor começo.

**Pronto quando:** um comando publica tudo, as contas fecham, e o repositório não mostra o seu e-mail nem uma senha.

Agora volte para a [semana 175](../trilhas/t24/semana-175.md), se ainda não fez Kafka. A feira continua inventada, e o pipeline é de verdade. 🧺
