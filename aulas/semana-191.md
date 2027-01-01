Você já conhece o motor. O Databricks é o que uma empresa compra para não ter de montar o resto: onde rodar, onde guardar, quem pode ver, quando executar. Nesta semana, os arquivos de uma feira inventada viram uma tabela com histórico.

Se você está seguindo a ordem recomendada, acabou de sair da semana 174. Se ainda não fez a 172, faça antes: aqui o Spark já é dado como sabido.

## O que há em volta do Spark

- 🎬 [Tudo sobre o Databricks em 12 minutos](https://www.youtube.com/watch?v=-4fXiIeWzTE)
- 📄 [Databricks: componentes da plataforma](https://docs.databricks.com/aws/en/getting-started/concepts) (documentação oficial, em inglês)

| Você já fez à mão | No Databricks chama-se |
|---|---|
| `spark-submit` e `compose.yaml` | Computação **serverless**: liga sozinha quando você roda algo |
| Pasta com Parquet e Iceberg | Tabelas **Delta**, o formato padrão da casa |
| Permissões e catálogo | **Unity Catalog** |
| Airflow | **Lakeflow Jobs** |
| Arquivos `.py` em ordem | **Pipelines** declarativos (semana 192) |

O endereço onde tudo isso aparece é o **workspace**: um site, com menu à esquerda e notebooks no meio.

Duas diferenças para o Spark do seu computador. No serverless **não há Spark UI**: no lugar dela, abra o **query profile** da consulta. E você não escolhe o número de executores.

**Experimente:** antes de ler a resposta, pense no que você perde quando a plataforma decide o tamanho das máquinas.

??? tip "Resposta"
    Perde controle e, às vezes, a explicação de por que algo ficou lento ou caro. Ganha tempo: ninguém passa a tarde ajustando memória. Para a maioria dos trabalhos é uma boa troca. Para os poucos muito pesados, existem as máquinas configuráveis, que a versão gratuita não tem.

## A conta gratuita

- 🎬 [Como criar a conta gratuita, sem cartão](https://www.youtube.com/watch?v=Uy1298rw0wg)
- 🎬 [O Free Edition na prática](https://www.youtube.com/watch?v=KJv1bZ6-gSY)
- 📄 [Limitações do Databricks Free Edition](https://docs.databricks.com/aws/pt/getting-started/free-edition-limitations) (documentação oficial)

Na página de cadastro aparecem duas portas. Escolha **Free Edition**, que não pede cartão nem tem prazo. A outra, *Free Trial*, é um teste para empresas, com créditos que valem 28 dias. Tutoriais antigos falam em *Community Edition*: use a Free Edition no lugar.

O que pode atrapalhar você:

- **Cota.** Passou do limite, o processamento para pelo resto do dia e, em casos extremos, do mês. Os dados ficam.
- **Um pipeline ativo de cada tipo.** Rode `dev` ou `prod`, um de cada vez.
- **Internet limitada.** O código só alcança uma lista de endereços confiáveis.
- **Conta parada.** O Databricks pode apagar contas sem uso por muito tempo. O seu projeto mora no Git, e não lá.
- **Seus dados.** A empresa se reserva o direito de treinar com o que você coloca na versão gratuita. Use **só dados inventados**, nunca os do trabalho.

**Experimente:** você rodou consultas a tarde toda e apareceu um aviso de cota. Perdeu o trabalho?

??? tip "Resposta"
    Não. Tabelas e arquivos continuam lá, e o processamento volta quando o limite é renovado. Aproveite para escrever os testes, que rodam no seu computador e não gastam cota.

## Um endereço de três partes

- 🎬 [Unity Catalog em 22 minutos](https://www.youtube.com/watch?v=1J1keOqWeCQ)
- 🎬 [Volumes, na prática](https://www.youtube.com/watch?v=uFoU3H7yURg)
- 📄 [O que é o Unity Catalog?](https://docs.databricks.com/aws/pt/data-governance/unity-catalog/) (documentação oficial)

Toda tabela tem um endereço com três partes: `catálogo.esquema.tabela`. Na conta gratuita, o catálogo costuma se chamar `workspace`. Confira o nome do seu no menu **Catalog**.

Arquivos soltos, como CSV, moram em um **volume**, que é uma pasta com dono e permissão. O caminho segue a mesma ordem: `/Volumes/workspace/feira/entrada/`.

Abra o **SQL Editor** e prepare o terreno:

```sql title="sql/01-preparar.sql"
CREATE SCHEMA IF NOT EXISTS workspace.feira;
CREATE SCHEMA IF NOT EXISTS workspace.feira_dev;
CREATE VOLUME IF NOT EXISTS workspace.feira.entrada;
```

Depois envie os arquivos: **New** → **Add or upload data** → **Upload files to a volume**, e escolha `workspace.feira.entrada`.

O catálogo também guarda quem pode o quê. Dar leitura a uma equipe é uma linha:

```sql
GRANT SELECT ON TABLE workspace.feira.ouro TO `analistas`;
```

É só um exemplo: a tabela `ouro` nasce na próxima semana, e o grupo precisaria existir. Quem recebe ainda precisa de `USE CATALOG` e `USE SCHEMA` no caminho, como uma chave do prédio, uma do andar e uma da sala.

**Experimente:** por que não deixar os CSV em uma pasta qualquer, sem volume?

??? tip "Resposta"
    Porque uma pasta qualquer não diz de quem é, quem leu nem quem pode apagar. No volume, o arquivo entra no mesmo controle das tabelas.

## Uma tabela que sabe voltar no tempo

- 🎬 [Como criar a primeira tabela Delta](https://www.youtube.com/watch?v=OXEcZGfGtFY)
- 📄 [Databricks: criar e gerenciar tabelas Delta](https://docs.databricks.com/aws/en/delta/tutorial) (documentação oficial, em inglês)
- 📄 [Databricks: liquid clustering](https://docs.databricks.com/aws/en/tables/clustering) (documentação oficial, em inglês)

Primeiro, uma cópia dos arquivos, toda em texto. Depois, o `MERGE`: se a venda já existe, atualiza, e se não existe, insere.

```sql title="sql/02-tabelas.sql"
CREATE OR REPLACE TABLE workspace.feira_dev.estudo_bronze AS
SELECT *, _metadata.file_name AS arquivo
FROM read_files(
    '/Volumes/workspace/feira/entrada/',
    format => 'csv',
    header => true,
    schema => 'venda_id STRING, dia STRING, feira STRING, produto STRING, quilos STRING, preco STRING'
);

CREATE TABLE IF NOT EXISTS workspace.feira_dev.estudo_vendas (
    venda_id STRING, dia DATE, feira STRING, produto STRING,
    quilos DECIMAL(10, 2), preco DECIMAL(10, 2)
) CLUSTER BY (dia);

MERGE INTO workspace.feira_dev.estudo_vendas AS destino
USING (
    SELECT DISTINCT venda_id, try_cast(dia AS DATE) AS dia, feira, produto,
           try_cast(quilos AS DECIMAL(10, 2)) AS quilos, try_cast(preco AS DECIMAL(10, 2)) AS preco
    FROM workspace.feira_dev.estudo_bronze
) AS novo
ON destino.venda_id = novo.venda_id
WHEN MATCHED THEN UPDATE SET *
WHEN NOT MATCHED THEN INSERT *;
```

O `try_cast` devolve `NULL` quando o texto não é um número. Com `CAST`, um único preço `abc` derrubaria a carga inteira.

O `CLUSTER BY` é o *liquid clustering*: guarda perto as linhas do mesmo dia, para a consulta ler menos. Nas tabelas novas do Databricks, ele entra no lugar do `partitionBy` da semana 172, e dá para trocar a coluna depois sem reescrever o que já existe.

Rodei o mesmo `MERGE` duas vezes, com 3 dias de vendas:

| Execução | Inseridas | Atualizadas | Linhas na tabela |
|---|---|---|---|
| 1ª | 3.000 | 0 | 3.000 |
| 2ª | 0 | 3.000 | 3.000 |

Agora o acidente. Cada comando vira uma versão, e dá para voltar:

```sql
DELETE FROM workspace.feira_dev.estudo_vendas WHERE feira = 'Lapa';

DESCRIBE HISTORY workspace.feira_dev.estudo_vendas;

RESTORE TABLE workspace.feira_dev.estudo_vendas TO VERSION AS OF 2;
```

No meu teste, o `DELETE` levou 774 linhas, e o `RESTORE` trouxe todas de volta. Use o número que aparecer no **seu** histórico, na linha anterior ao `DELETE`.

Estes números vieram do Delta Lake aberto, no meu computador. O Databricks pode gravar versões a mais, com a faxina automática dele.

**Experimente:** o arquivo de hoje traz a mesma venda duas vezes, com preços **diferentes**. O que o `MERGE` faz?

??? tip "Resposta"
    Se a venda já está na tabela, ele para com erro: duas linhas novas querem atualizar a mesma linha, e ele não escolhe por você. O `DISTINCT` só resolve repetições idênticas. A saída é decidir antes qual vale, com `row_number()`, como na função `sem_repetidas` do laboratório.

## O código que você testa em casa

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Databricks: trabalhar com módulos Python](https://docs.databricks.com/aws/en/files/workspace-modules) (documentação oficial, em inglês)

Notebook é ótimo para explorar e ruim para testar. Por isso, as regras ficam em um arquivo `.py` comum, que recebe uma tabela e devolve outra:

```python
def converter(bronze: DataFrame) -> DataFrame: ...
def sem_repetidas(vendas: DataFrame) -> DataFrame: ...
def por_dia(vendas: DataFrame) -> DataFrame: ...
```

Nada ali cita o Databricks. O teste usa o Spark do seu computador, de graça e sem cota. No notebook, você só chama:

```python
import os
import sys

sys.path.append(os.path.abspath("../src"))
from feira.vendas import converter, sem_repetidas

bronze = spark.read.table("workspace.feira_dev.estudo_bronze")
display(sem_repetidas(converter(bronze)))
```

Para o notebook enxergar a pasta `src`, conecte o repositório em **Workspace** → **Create** → **Git folder** e guarde o notebook na pasta `notebooks/`.

**Experimente:** por que não testar direto no Databricks?

??? tip "Resposta"
    Dá, e vale para o caminho completo. Só que cada teste gasta cota, precisa de internet e de login. Com as regras separadas, o GitHub testa cada commit sem conhecer a sua conta.

## 🧪 Laboratório: `feira-no-databricks` v0.1

Tempo estimado: 8 horas.

1. A conta gratuita e `docs/limites.md`.
2. O gerador. Rode `uv run python gerador/vendas.py entrada 3`.
3. `sql/01-preparar.sql` e o envio dos três arquivos.
4. `sql/02-tabelas.sql`. Rode o `MERGE` duas vezes e anote os números.
5. O acidente e o `RESTORE`, com uma imagem do histórico.
6. As regras em `src/feira/vendas.py`, os testes e o GitHub Actions.
7. O notebook que só chama as funções.

Para começar o projeto:

```bash
uv init --no-package feira-no-databricks
cd feira-no-databricks
uv add --dev "pyspark==4.1.1" pytest
mkdir -p gerador src/feira tests sql notebooks docs
touch src/feira/__init__.py
```

??? success "Uma solução possível"
    Acrescente ao `pyproject.toml`, para o teste achar as pastas:

    ```toml
    [tool.pytest.ini_options]
    pythonpath = ["src", "."]
    ```

    ```python title="gerador/vendas.py"
    """Inventa um arquivo de vendas por dia, com alguns erros de propósito."""

    import csv
    import random
    import sys
    from datetime import date, timedelta
    from pathlib import Path

    FEIRAS = ["Centro", "Lapa", "Norte", "Sul"]
    PRECOS = {"banana": 650, "tomate": 890, "alface": 400, "manga": 720}


    def vendas_do_dia(dia: date, quantas: int) -> list[dict]:
        sorteio = random.Random(dia.toordinal())
        linhas = []
        for n in range(quantas):
            produto = sorteio.choice(list(PRECOS))
            linhas.append({
                "venda_id": f"{dia:%Y%m%d}-{n:06}",
                "dia": dia.isoformat(),
                "feira": sorteio.choice(FEIRAS),
                "produto": produto,
                "quilos": f"{sorteio.uniform(0.2, 5):.2f}",
                "preco": f"{PRECOS[produto] / 100:.2f}",
            })
        linhas[1]["quilos"] = "-2.00"
        linhas[2]["feira"] = "Marte"
        linhas[3]["preco"] = "abc"
        linhas.append(linhas[0])  # a mesma venda, enviada duas vezes
        return linhas


    if __name__ == "__main__":
        pasta, dias = Path(sys.argv[1]), int(sys.argv[2])
        pasta.mkdir(parents=True, exist_ok=True)
        for i in range(dias):
            dia = date(2026, 7, 1) + timedelta(days=i)
            linhas = vendas_do_dia(dia, 1000)
            with open(pasta / f"vendas-{dia}.csv", "w", newline="", encoding="utf-8") as f:
                escritor = csv.DictWriter(f, fieldnames=linhas[0])
                escritor.writeheader()
                escritor.writerows(linhas)
    ```

    ```python title="src/feira/vendas.py"
    """As regras da feira. Nada aqui depende do Databricks, e por isso dá para testar em casa."""

    from pyspark.sql import DataFrame, Window
    from pyspark.sql import functions as F

    COLUNAS = "venda_id STRING, dia STRING, feira STRING, produto STRING, quilos STRING, preco STRING"

    REGRAS = {
        "tem_id": "venda_id IS NOT NULL",
        "tem_dia": "dia IS NOT NULL",
        "feira_conhecida": "coalesce(feira IN ('Centro', 'Lapa', 'Norte', 'Sul'), false)",
        "quilos_positivo": "coalesce(quilos > 0, false)",
        "preco_positivo": "coalesce(preco > 0, false)",
    }
    PASSA_EM_TUDO = " AND ".join(f"({regra})" for regra in REGRAS.values())


    def converter(bronze: DataFrame) -> DataFrame:
        """Texto vira número e data. O que não converte vira NULL, em vez de derrubar tudo."""
        return bronze.select(
            "venda_id",
            F.expr("try_cast(dia AS DATE)").alias("dia"),
            "feira",
            "produto",
            F.expr("try_cast(quilos AS DECIMAL(10, 2))").alias("quilos"),
            F.expr("try_cast(preco AS DECIMAL(10, 2))").alias("preco"),
            "arquivo",
        )


    def sem_repetidas(vendas: DataFrame) -> DataFrame:
        """Fica uma linha por venda: a do arquivo mais novo."""
        janela = Window.partitionBy("venda_id").orderBy(F.desc("arquivo"))
        return vendas.withColumn("n", F.row_number().over(janela)).where("n = 1").drop("n")


    def por_dia(vendas: DataFrame) -> DataFrame:
        return vendas.groupBy("dia", "feira").agg(
            F.count("*").alias("vendas"),
            F.sum(F.expr("CAST(quilos * preco AS DECIMAL(12, 2))")).alias("total"),
        )
    ```

    ```python title="tests/test_vendas.py"
    from datetime import date
    from decimal import Decimal

    import pytest
    from pyspark.sql import SparkSession

    from feira.vendas import COLUNAS, PASSA_EM_TUDO, converter, por_dia, sem_repetidas
    from gerador.vendas import vendas_do_dia


    @pytest.fixture(scope="session")
    def spark():
        s = SparkSession.builder.master("local[2]").config("spark.sql.shuffle.partitions", 2).getOrCreate()
        yield s
        s.stop()


    @pytest.fixture
    def prontas(spark):
        linhas = [(*v.values(), "a.csv") for v in vendas_do_dia(date(2026, 7, 1), 100)]
        return sem_repetidas(converter(spark.createDataFrame(linhas, COLUNAS + ", arquivo STRING")))


    def test_a_venda_repetida_entra_uma_vez(prontas):
        assert prontas.count() == 100


    def test_os_tres_erros_sao_reprovados(prontas):
        reprovadas = prontas.where(f"NOT ({PASSA_EM_TUDO})").orderBy("venda_id").collect()
        assert [v.venda_id[-1] for v in reprovadas] == ["1", "2", "3"]


    def test_ninguem_some_no_caminho(prontas):
        passaram = prontas.where(PASSA_EM_TUDO).count()
        assert passaram + prontas.where(f"NOT ({PASSA_EM_TUDO})").count() == prontas.count()


    def test_vale_o_arquivo_mais_novo(spark):
        linhas = [("v1", "2026-07-01", "Lapa", "manga", "1.00", "7.00", "a.csv"),
                  ("v1", "2026-07-01", "Lapa", "manga", "2.00", "7.00", "b.csv")]
        vendas = converter(spark.createDataFrame(linhas, COLUNAS + ", arquivo STRING"))
        assert por_dia(sem_repetidas(vendas)).first().total == Decimal("14.00")
    ```

    ```yaml title=".github/workflows/testes.yml"
    name: Testes
    on: [push, pull_request]
    permissions:
      contents: read
    jobs:
      testes:
        runs-on: ubuntu-latest
        steps:
          - uses: actions/checkout@v7
          - uses: actions/setup-java@v6
            with:
              distribution: temurin
              java-version: 17
          - uses: astral-sh/setup-uv@v7
          - run: uv run pytest -q
    ```

    São 4 testes, em 12 segundos. O Spark precisa do Java 17 ou mais novo instalado.

    Repare no `coalesce(..., false)` das regras. Em SQL, `NULL > 0` não é falso: é `NULL`. Sem o `coalesce`, um preço que não converteu não passaria na regra **nem** na regra negada, e sumiria dos dois lados.

**Pronto quando:** os testes passam no GitHub sem conta no Databricks, e o `MERGE` repetido não muda o número de linhas.
