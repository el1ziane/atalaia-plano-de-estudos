Alguém carregou o mês de abril com a unidade errada. Com arquivos em uma pasta, você descobre quais apagar, apaga e reza. Com uma **tabela aberta**, você volta à versão anterior em um comando. No nosso teste, levou 0,15 segundo.

Você conheceu o Iceberg por fora na semana 131. Agora vai abrir a tampa. O exemplo são viagens de bicicleta inventadas.

## O caderno de registros

- 🎬 [What is Apache Iceberg?](https://www.youtube.com/watch?v=SQ3smAu4KWQ)
- 🎬 [Um guia das tabelas de metadados](https://www.youtube.com/watch?v=4K0HBWUIEKI)
- 📄 [Apache Iceberg: Spec](https://iceberg.apache.org/spec/) (documentação oficial, em inglês)

A tabela é uma pasta com duas partes:

```text
viagens/
├── data/        os arquivos Parquet
└── metadata/    o caderno
    ├── v5.metadata.json     colunas, partições e lista de versões
    ├── snap-….avro          uma versão: quais manifestos valem
    └── ….avro               manifesto: quais arquivos, com mínimo e máximo
```

Cada gravação cria uma **versão** (*snapshot*). Ler é seguir o caderno, de cima para baixo, até a lista de arquivos. Um Parquet na pasta que não está no caderno **não existe** para a tabela.

E o truque está no fim: trocar de versão é trocar **qual** arquivo de metadados vale, uma troca só. Quem lia continua na antiga, e ninguém vê uma carga pela metade.

**Experimente:** 3 cargas geraram 3 arquivos de dados e 22 de metadados. É desperdício?

??? tip "Resposta"
    Com 3 arquivinhos, sim. O caderno se paga com milhares: ele diz quais arquivos abrir sem listar a pasta, o que em um S3 é lento e cobrado. E ele também precisa de faxina, que vem mais abaixo.

## Voltar no tempo

- 🎬 [Modificações, snapshots e viagem no tempo](https://www.youtube.com/watch?v=kEd2HowSW-U)
- 📄 [Iceberg: Spark Queries](https://iceberg.apache.org/docs/latest/spark-queries/) (documentação oficial, em inglês)

```sql
SELECT count(*) FROM lago.cidade.viagens VERSION AS OF 239026303060020729;
SELECT count(*) FROM lago.cidade.viagens TIMESTAMP AS OF '2026-04-01 08:00:00';
CALL lago.system.rollback_to_snapshot('cidade.viagens', 1314535182845151210);
```

As versões e os arquivos são, eles mesmos, tabelas: `viagens.snapshots`, `viagens.history`, `viagens.files`. É por aí que um teste de qualidade pergunta "quantas linhas entraram na última carga?" sem ler dado nenhum.

```python title="jobs/tabela.py"
"""Criar, carregar, desfazer e cuidar de uma tabela de viagens de bicicleta."""

from pyspark.sql import SparkSession

TABELA = "lago.cidade.viagens"


def criar(spark: SparkSession) -> None:
    spark.sql(f"""
        CREATE TABLE IF NOT EXISTS {TABELA} (viagem_id BIGINT, dia DATE, minutos DOUBLE)
        USING iceberg PARTITIONED BY (month(dia))
    """)


def carregar(spark: SparkSession, mes: int, *, unidade: float = 1.0, linhas: int = 100_000) -> None:
    spark.sql(f"""
        INSERT INTO {TABELA}
        SELECT id, DATE '2026-{mes:02d}-01' + CAST(id % 28 AS INT), (id % 100) * {unidade}
        FROM range({mes * linhas}, {(mes + 1) * linhas})
    """)


def versoes(spark: SparkSession) -> list[int]:
    linhas = spark.sql(f"SELECT snapshot_id FROM {TABELA}.history ORDER BY made_current_at").collect()
    return [linha[0] for linha in linhas]


def desfazer(spark: SparkSession, versao: int) -> None:
    spark.sql(f"CALL lago.system.rollback_to_snapshot('cidade.viagens', {versao})")


def cuidar(spark: SparkSession, *, guardar_dias: int = 7) -> None:
    """Junta os arquivos pequenos, e depois apaga versões velhas."""
    spark.sql("CALL lago.system.rewrite_data_files(table => 'cidade.viagens')")
    spark.sql(f"""
        CALL lago.system.expire_snapshots(
            table => 'cidade.viagens',
            older_than => TIMESTAMP '{spark.sql(f"SELECT now() - INTERVAL {guardar_dias} DAYS").first()[0]}',
            retain_last => 5)
    """)
```

**Experimente:** depois de desfazer abril, a versão ruim sumiu do disco?

??? tip "Resposta"
    Não. Ela continua lá, e dá até para voltar a ela. Por isso, desfazer não serve para cumprir um pedido de exclusão da LGPD: o dado só some de verdade quando a versão expira.

## Mudar colunas sem reescrever

- 🎬 [Tipos e evolução de esquema no Iceberg](https://www.youtube.com/watch?v=0gGBpJptOEM)
- 📄 [Iceberg: Schema Evolution](https://iceberg.apache.org/docs/latest/evolution/) (documentação oficial, em inglês)

No Iceberg, cada coluna tem um **número**, e o nome é só uma etiqueta. Renomear `minutos` para `duracao_min` muda o caderno, e nenhum arquivo de dados. O nosso teste confere: a lista de arquivos é idêntica antes e depois.

O mesmo vale para as partições. Escrevemos `PARTITIONED BY (month(dia))`, e quem consulta filtra só por `dia`. O Iceberg descobre sozinho quais meses abrir. É o **particionamento oculto**. No estilo antigo, de pastas `mes=2026-04`, quem esquecia de filtrar também por `mes` lia tudo.

**Experimente:** por que uma pasta de Parquet comum se confunde quando alguém apaga a coluna `bairro` e meses depois cria outra, também chamada `bairro`?

??? tip "Resposta"
    Porque ela casa as colunas pelo **nome**. Os valores antigos voltam, como se fossem da coluna nova. Com números, a segunda `bairro` é outra coluna, e os arquivos antigos respondem vazio.

## Apagar em arquivos que não mudam

- 🎬 [Copy-on-write vs merge-on-read](https://www.youtube.com/watch?v=Vlw1R0HSHr0)
- 📄 [Iceberg: Row-level deletes](https://iceberg.apache.org/spec/#row-level-deletes) (documentação oficial, em inglês)

Um Parquet nunca é alterado. Então, como apagar uma linha?

- **Cópia na escrita** (*copy-on-write*): escreve de novo os arquivos atingidos, sem a linha. Gravar é caro, ler é rápido.
- **Junção na leitura** (*merge-on-read*): anota em um arquivinho "ignore a linha 8 daquele". Gravar é barato, e cada leitura paga um pouco.

Apagamos uma linha em cada mil de 400 mil:

| | Tempo | Bytes gravados |
|---|---|---|
| Cópia na escrita | 1,7 s | 447.584 |
| Junção na leitura | 0,8 s | 7.661 |

Com poucas correções e muita leitura, fique com a primeira. Com mudanças o tempo todo, como na semana 177, a segunda.

**Experimente:** duas pessoas corrigem a mesma viagem ao mesmo tempo. Uma soma 1.000 minutos, e a outra, 2.000. Qual é o resultado?

??? tip "Resposta"
    Uma entra. A outra percebe, na hora de gravar, que o arquivo que ela leu mudou, e é **recusada**: `Found conflicting files that can contain records matching…`. Quem recebe esse erro lê de novo e tenta outra vez. Já dois `INSERT` ao mesmo tempo passam os dois, porque um não atrapalha o outro.

## A faxina

- 🎬 [Como manter tabelas Iceberg](https://www.youtube.com/watch?v=3HTB25pLSp0)
- 📄 [Iceberg: Maintenance](https://iceberg.apache.org/docs/latest/maintenance/) (documentação oficial, em inglês)

Trinta cargas de uma linha criam 30 arquivos minúsculos. Dois comandos cuidam disso, **nesta** ordem:

1. `rewrite_data_files` junta os pequenos. Os nossos 30 viraram 1.
2. `expire_snapshots` apaga as versões velhas, e com elas os arquivos que só elas usavam. Antes disso, o disco só cresce: a tabela tinha 9 arquivos em uso e 44 na pasta.

E a leitura por outro motor? O DuckDB lê a mesma tabela, com o mesmo resultado:

```sql
-- no DuckDB
SELECT count(*), sum(minutos) FROM iceberg_scan('armazem/cidade/viagens/metadata/v80.metadata.json');
```

É essa a promessa das tabelas **abertas**: os dados são seus, e o motor é uma escolha de cada consulta.

O **Delta Lake** resolve os mesmos problemas de outro jeito: um registro em ordem (`_delta_log`), com um arquivo por mudança. Ele nasceu na Databricks e é o mais natural ali. O Iceberg tem mais motores independentes gravando. Entre os dois, escolha o que o seu armazém de dados já lê e grava bem.

**Experimente:** a faxina guarda 7 dias. Na segunda-feira, alguém descobre um erro de 9 dias atrás. E agora?

??? tip "Resposta"
    Voltar no tempo não dá mais. É preciso reprocessar a partir da origem, que é o tema da semana 177. Viagem no tempo não é backup: ela mora na mesma pasta, e quem apaga a pasta leva tudo.

## 🧪 Laboratório: `lakehouse-iceberg`

Tempo estimado: 8 horas.

1. A tabela em uma pasta local, com três meses carregados.
2. Uma carga ruim, encontrada com uma consulta e desfeita.
3. Renomear e criar uma coluna, com a prova de que nada foi reescrito.
4. Duas correções ao mesmo tempo.
5. A faxina, com o número de arquivos antes e depois.
6. A leitura com o DuckDB.
7. Por fim, troque a pasta por um armazenamento compatível com S3 e um catálogo REST, no `compose.yaml`.

??? success "Uma solução possível"
    ```python title="jobs/sessao.py"
    from pathlib import Path

    from pyspark.sql import SparkSession

    ICEBERG = "org.apache.iceberg:iceberg-spark-runtime-4.1_2.13:1.12.0"  # combina com o Spark 4.1


    def abrir(pasta: Path) -> SparkSession:
        spark = (
            SparkSession.builder.master("local[4]")
            .config("spark.jars.packages", ICEBERG)
            .config("spark.sql.extensions", "org.apache.iceberg.spark.extensions.IcebergSparkSessionExtensions")
            .config("spark.sql.catalog.lago", "org.apache.iceberg.spark.SparkCatalog")
            .config("spark.sql.catalog.lago.type", "hadoop")  # catálogo em pasta: só para estudo
            .config("spark.sql.catalog.lago.warehouse", str(pasta.resolve()))
            .config("spark.sql.shuffle.partitions", 4)
            .getOrCreate()
        )
        spark.sparkContext.setLogLevel("ERROR")
        return spark
    ```

    ```python title="tests/test_tabela.py"
    import threading

    import pytest

    from jobs.sessao import abrir
    from jobs.tabela import TABELA, carregar, criar, cuidar, desfazer, versoes


    @pytest.fixture(scope="module")
    def spark(tmp_path_factory):
        s = abrir(tmp_path_factory.mktemp("lago"))
        yield s
        s.stop()


    @pytest.fixture
    def tabela(spark):
        criar(spark)
        for mes in (1, 2, 3):
            carregar(spark, mes, linhas=1000)
        yield spark
        spark.sql(f"DROP TABLE {TABELA}")


    def contar(spark, resto=""):
        return spark.sql(f"SELECT count(*) FROM {TABELA} {resto}").first()[0]


    def test_ver_o_passado_e_desfazer(tabela):
        boa = versoes(tabela)[-1]
        carregar(tabela, 4, unidade=60, linhas=1000)  # veio em segundos
        assert contar(tabela) == 4000
        desfazer(tabela, boa)
        assert contar(tabela) == 3000
        assert contar(tabela, f"VERSION AS OF {versoes(tabela)[1]}") == 2000


    def test_renomear_nao_reescreve_os_dados(tabela):
        def arquivos():
            return {r[0] for r in tabela.sql(f"SELECT file_path FROM {TABELA}.files").collect()}

        antes = arquivos()
        tabela.sql(f"ALTER TABLE {TABELA} RENAME COLUMN minutos TO duracao_min")
        tabela.sql(f"ALTER TABLE {TABELA} ADD COLUMN bairro STRING")
        assert arquivos() == antes
        assert contar(tabela, "WHERE duracao_min >= 0 AND bairro IS NULL") == 3000


    def test_juntar_arquivos_nao_muda_o_conteudo(tabela):
        for i in range(6):
            tabela.sql(f"INSERT INTO {TABELA} VALUES ({i}, DATE '2026-05-01', 1.0)")
        cuidar(tabela)
        assert contar(tabela) == 3006
        assert tabela.sql(f"SELECT count(*) FROM {TABELA}.files").first()[0] == 4


    def test_duas_correcoes_ao_mesmo_tempo_nunca_se_misturam(tabela):
        erros = []

        def somar(n):
            try:
                tabela.sql(f"UPDATE {TABELA} SET minutos = minutos + {n} WHERE viagem_id = 1001").collect()
            except Exception as erro:
                erros.append(str(erro))

        fios = [threading.Thread(target=somar, args=(n,)) for n in (1000, 2000)]
        for f in fios:
            f.start()
        for f in fios:
            f.join()
        valor = tabela.sql(f"SELECT minutos FROM {TABELA} WHERE viagem_id = 1001").first()[0]
        # ou uma foi recusada, ou as duas entraram em fila; nunca uma apaga a outra em silêncio
        assert (len(erros), valor) in {(1, 1001.0), (1, 2001.0), (0, 3001.0)}
    ```

    São 4 testes, em 23 segundos, quase tudo para ligar o Spark.

    Repare na versão: o Iceberg 1.12 ainda não tinha pacote para o Spark 4.3, então o projeto usa o **4.1**. Confira sempre essa combinação antes de atualizar qualquer um dos dois.

    O catálogo em pasta (`hadoop`) é só para estudo: em um S3, duas gravações ao mesmo tempo podem se atropelar. No passo 7, use um catálogo de verdade.

**Pronto quando:** uma carga errada é desfeita com um comando documentado.

Agora que Spark e tabelas abertas estão frescos, siga para o [Databricks, na aula 191](aula-191.md), e depois volte para a semana 175.
