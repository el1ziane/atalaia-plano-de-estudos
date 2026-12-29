Toda noite, um programa copia "o que mudou desde ontem", olhando a coluna `atualizado_em`. Funciona por meses. Um dia, alguém compara os totais, e o destino tem peças que a oficina já não vende. O programa nunca viu as exclusões: uma linha apagada não tem data.

O **CDC** (captura de mudanças) lê o próprio diário do banco. Nada escapa. O exemplo é o estoque de uma oficina inventada.

## Três jeitos de copiar

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Debezium: Features](https://debezium.io/documentation/reference/stable/features.html) (documentação oficial, em inglês)

| | Como | Vê exclusões? | Vê as etapas do meio? |
|---|---|---|---|
| Completa | copia tudo, sempre | sim, por ausência | não |
| Por data | `WHERE atualizado_em > ontem` | **não** | não |
| CDC | lê o diário | sim | sim |

A completa é a mais simples, e a mais certa. Com até alguns milhões de linhas por noite, use-a sem culpa. A por data depende de **todo mundo** preencher a coluna, inclusive quem corrige algo à mão, direto no banco.

**Experimente:** às 23h59 começa uma transação longa, que grava `atualizado_em = 23:59` e só confirma às 0h05. A carga por data rodou à meia-noite. O que acontece?

??? tip "Resposta"
    À meia-noite, a linha ainda não era visível. Na noite seguinte, a carga procura de meia-noite em diante, e a linha tem 23:59. Ela **nunca** é copiada. O remendo comum é voltar umas horas a mais em cada busca. O CDC não tem esse problema, porque o diário segue a ordem em que as transações se confirmam.

## Ler o diário

- 🎬 [Do PostgreSQL para o Kafka com Debezium](https://www.youtube.com/watch?v=YZRHqRznO-o)
- 🎬 [CDC em 10 minutos](https://www.youtube.com/watch?v=zei8Zz-7KRY)
- 📄 [Debezium: PostgreSQL connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html) (documentação oficial, em inglês)

O PostgreSQL anota toda mudança em um diário, o **WAL**, antes de mexer na tabela. É assim que ele se recupera de uma queda. O **Debezium** se passa por uma réplica, lê o diário e publica cada mudança no Kafka.

```sql title="banco.sql"
CREATE TABLE estoque (
    peca_id integer PRIMARY KEY,
    nome text NOT NULL,
    quantidade integer NOT NULL,
    atualizado_em timestamptz NOT NULL DEFAULT now()
);
-- sem isto, a exclusão só traz a chave
ALTER TABLE estoque REPLICA IDENTITY FULL;
INSERT INTO estoque SELECT i, 'peça ' || i, i % 50, '2026-01-01' FROM generate_series(1, 10000) i;
```

```json title="conector.json"
{
  "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
  "plugin.name": "pgoutput",
  "database.hostname": "banco",
  "database.user": "postgres",
  "database.password": "${env:BANCO_SENHA}",
  "database.dbname": "postgres",
  "topic.prefix": "oficina",
  "table.include.list": "public.estoque",
  "publication.autocreate.mode": "filtered",
  "snapshot.mode": "initial",
  "tombstones.on.delete": "false",
  "topic.creation.default.partitions": "3",
  "topic.creation.default.replication.factor": "1"
}
```

Primeiro ele tira uma **foto** da tabela (`"op": "r"`). Depois segue o diário, da posição exata em que a foto foi tirada. Um `UPDATE`, um `DELETE` e um `INSERT` chegaram assim, resumidos:

```text
"op":"u"  before: quantidade 1    after: quantidade 99    lsn: 26387152
"op":"d"  before: peça 2          after: null             lsn: 26387344
"op":"c"  before: null            after: peça nova        lsn: 26387432
```

O `lsn` é a posição no diário. Ele só cresce, e será a chave de tudo.

!!! warning "O diário que não pode ser apagado"
    O banco guarda o diário até o Debezium confirmar a leitura. Se ele ficar parado no fim de semana, o disco **do banco de produção** pode encher. Vigie `pg_replication_slots`, e defina `max_slot_wal_keep_size`.

**Experimente:** o que é o `${env:BANCO_SENHA}` do `conector.json`, e por que o usuário `postgres` é uma má escolha?

??? tip "Resposta"
    É um pedido ao Kafka Connect: "pegue da variável de ambiente ao ligar". Precisa do provedor `env` ligado na configuração dele. Assim a senha não vai para o Git. E o `postgres` pode tudo: crie um usuário que só tenha `REPLICATION` e leitura das tabelas escolhidas.

## Aplicar sem medo de repetir

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [DuckDB: MERGE INTO](https://duckdb.org/docs/current/sql/statements/merge_into) (documentação oficial, em inglês)

O Kafka entrega pelo menos uma vez, então o mesmo lote pode chegar de novo. O destino guarda a **posição** de cada linha, e só aceita o que for mais novo:

```python title="jobs/aplicar_mudancas.py"
"""Do diário do PostgreSQL até o destino. Aplicar o mesmo lote de novo não muda nada."""

import json
import sys

import duckdb
import pyarrow as pa
from confluent_kafka import Consumer

DESTINO = """
CREATE TABLE IF NOT EXISTS estoque (
    peca_id INTEGER PRIMARY KEY, nome VARCHAR, quantidade INTEGER, atualizado_em TIMESTAMPTZ,
    posicao UBIGINT NOT NULL, apagado BOOLEAN NOT NULL
)"""

ESQUEMA = pa.schema(
    {
        "peca_id": pa.int32(),
        "nome": pa.string(),
        "quantidade": pa.int32(),
        "atualizado_em": pa.string(),
        "posicao": pa.uint64(),
        "apagado": pa.bool_(),
    }
)


def traduzir(evento: dict) -> dict:
    """r = foto inicial, c = criou, u = mudou, d = apagou."""
    apagado = evento["op"] == "d"
    linha = evento["before"] if apagado else evento["after"]
    return linha | {"posicao": evento["source"]["lsn"], "apagado": apagado}


def aplicar(con: duckdb.DuckDBPyConnection, eventos: list[dict]) -> None:
    lote = pa.Table.from_pylist([traduzir(e) for e in eventos], schema=ESQUEMA)
    con.register("lote", lote)
    con.execute("""
        MERGE INTO estoque d
        USING (
            SELECT * REPLACE (atualizado_em::TIMESTAMPTZ AS atualizado_em) FROM lote
            QUALIFY row_number() OVER (PARTITION BY peca_id ORDER BY posicao DESC) = 1
        ) n ON d.peca_id = n.peca_id
        WHEN MATCHED AND n.posicao > d.posicao THEN UPDATE SET
            nome = n.nome, quantidade = n.quantidade, atualizado_em = n.atualizado_em,
            posicao = n.posicao, apagado = n.apagado
        WHEN NOT MATCHED THEN INSERT VALUES
            (n.peca_id, n.nome, n.quantidade, n.atualizado_em, n.posicao, n.apagado)
    """)
    con.unregister("lote")


def principal(topico: str, arquivo: str) -> int:
    con = duckdb.connect(arquivo)
    con.execute(DESTINO)
    c = Consumer(
        {
            "bootstrap.servers": "localhost:9092",
            "group.id": f"destino-{arquivo}",
            "auto.offset.reset": "earliest",
            "enable.auto.commit": False,
        }
    )
    c.subscribe([topico])
    lidos = vazias = 0
    while vazias < 3:
        lote = [m for m in c.consume(5000, timeout=1.0) if not m.error()]
        if not lote:
            vazias += bool(c.assignment())
            continue
        vazias = 0
        aplicar(con, [json.loads(m.value()) for m in lote])
        c.commit(asynchronous=False)  # só depois de gravar
        lidos += len(lote)
    c.close()
    return lidos


if __name__ == "__main__":
    print("mudanças lidas:", principal(sys.argv[1], sys.argv[2]))
```

Três decisões importantes:

- Dentro do lote, só a **última** mudança de cada peça interessa.
- `n.posicao > d.posicao` faz a repetição não ter efeito.
- A linha apagada **fica**, marcada como `apagado`.

**Experimente:** por que não usar um `DELETE` de verdade?

??? tip "Resposta"
    Porque se um evento antigo da peça chegar de novo, o destino não saberia que ela já foi apagada, e a peça **ressuscita**. A marca guarda a posição da exclusão. Um dos testes faz exatamente isso. Depois de um tempo maior que a retenção do Kafka, as marcas podem ser limpas.

## Refazer trinta dias

- 🎬 [Backfill: o trabalho que ninguém quer](https://www.youtube.com/watch?v=ob2VqpXeUu4)
- 📄 [Airflow: Backfill](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/backfill.html) (documentação oficial, em inglês)

O cálculo do frete estava errado em março. É preciso refazer o mês, sem parar o dia a dia. Quatro regras:

1. **Em fatias.** Um dia por vez, para não travar o banco, e poder parar.
2. **Trocar, e não somar.** Apagar o dia e gravar de novo, na mesma transação.
3. **Anotar o progresso** na mesma transação da fatia.
4. **Dar um nome** ao reprocessamento. O mesmo dia pode ser refeito por outro motivo depois.

```python title="jobs/reprocessar.py"
"""Refaz um período, um dia por vez. Se cair, continua de onde parou."""

from collections.abc import Callable
from datetime import date, timedelta

import duckdb

TABELAS = """
CREATE TABLE IF NOT EXISTS vendas_dia (dia DATE, produto_id INTEGER, total BIGINT, PRIMARY KEY (dia, produto_id));
CREATE TABLE IF NOT EXISTS progresso (pedido VARCHAR, dia DATE, feito_em TIMESTAMP DEFAULT now(), PRIMARY KEY (pedido, dia));
"""


def reprocessar(
    con: duckdb.DuckDBPyConnection, pedido: str, de: date, ate: date, calcular: Callable[[date], list[tuple]]
) -> int:
    """`pedido` dá nome ao reprocessamento, como 'corrige-frete-2026-03'."""
    con.execute(TABELAS)
    prontos = {d for (d,) in con.execute("SELECT dia FROM progresso WHERE pedido = ?", [pedido]).fetchall()}
    feitos = 0
    for i in range((ate - de).days + 1):
        dia = de + timedelta(days=i)
        if dia in prontos:
            continue
        linhas = calcular(dia)  # fora da transação: demora
        con.execute("BEGIN")
        try:
            con.execute("DELETE FROM vendas_dia WHERE dia = ?", [dia])
            if linhas:
                con.executemany("INSERT INTO vendas_dia VALUES (?, ?, ?)", linhas)
            con.execute("INSERT INTO progresso (pedido, dia) VALUES (?, ?)", [pedido, dia])
            con.execute("COMMIT")
        except Exception:
            con.execute("ROLLBACK")
            raise
        feitos += 1
    return feitos
```

O teste derruba o programa no 12º dia. Ao religar, ele faz os 19 que faltam, e nenhum dia é calculado duas vezes.

**Experimente:** o dia de hoje está dentro do período refeito, e a carga normal também o grava. O que pode dar errado?

??? tip "Resposta"
    As duas escrevem o mesmo dia, e vale a última, que pode ser a que leu dados mais velhos. Reprocesse só até ontem, ou faça as duas pegarem a mesma trava por dia.

## A conciliação

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Datafold: data-diff](https://github.com/datafold/data-diff) (projeto de código aberto, arquivado, em inglês)

Como saber que origem e destino são iguais? Comparar 10 mil linhas é fácil. Com 2 bilhões, compare em três passos, do mais barato ao mais caro:

1. **Contagem e soma.** Pega a maioria dos problemas.
2. **Faixas.** Divide em 100 grupos pela chave, e cada banco calcula um resumo por grupo. Só viajam 100 linhas.
3. **Linhas**, apenas das faixas diferentes.

```python title="conciliacao/comparar.py"
"""Origem e destino são iguais? Primeiro os totais, depois faixas, e só então linhas."""

import sys

import duckdb
import psycopg

FAIXAS = 100
ORIGEM = f"""
SELECT peca_id % {FAIXAS}, count(*), sum(quantidade)::bigint,
       sum(('x' || substr(md5(peca_id || '|' || nome || '|' || quantidade), 1, 8))::bit(32)::bigint)::bigint
FROM estoque GROUP BY 1"""
DESTINO = f"""
SELECT peca_id % {FAIXAS}, count(*), sum(quantidade)::BIGINT,
       sum(('0x' || substr(md5(peca_id || '|' || nome || '|' || quantidade), 1, 8))::BIGINT)::BIGINT
FROM estoque WHERE NOT apagado GROUP BY 1"""


def faixas_diferentes(origem: list[tuple], destino: list[tuple]) -> list[int]:
    a, b = ({linha[0]: tuple(linha[1:]) for linha in lado} for lado in (origem, destino))
    return sorted(f for f in a.keys() | b.keys() if a.get(f) != b.get(f))


if __name__ == "__main__":
    with psycopg.connect(sys.argv[1]) as pg, duckdb.connect(sys.argv[2], read_only=True) as dk:
        origem, destino = pg.execute(ORIGEM).fetchall(), dk.execute(DESTINO).fetchall()
        print(f"origem: {sum(x[1] for x in origem)} linhas; destino: {sum(x[1] for x in destino)}")
        ruins = faixas_diferentes(origem, destino)
        if not ruins:
            raise SystemExit("tudo igual")
        print("faixas diferentes:", ruins)
        lista = ", ".join(map(str, ruins))  # são números que nós calculamos
        consulta = f"SELECT peca_id, nome, quantidade FROM estoque WHERE peca_id % {FAIXAS} IN ({lista})"
        a = set(pg.execute(consulta).fetchall())
        b = set(dk.execute(consulta + " AND NOT apagado").fetchall())
        raise SystemExit(f"só na origem: {sorted(a - b)[:5]}; só no destino: {sorted(b - a)[:5]}")
```

Estragamos uma linha no destino, de propósito:

```text
origem: 10000 linhas; destino: 10000
faixas diferentes: [77]
só na origem: [(77, 'peça 77', 27)]; só no destino: [(77, 'peça 77', 0)]
```

A contagem estava igual. Sem o passo 2, ninguém veria.

**Experimente:** a oficina está vendendo enquanto a comparação roda. Ela vai apontar diferenças falsas?

??? tip "Resposta"
    Vai, porque o destino está sempre alguns segundos atrás. Compare só o que está parado há um tempo (`atualizado_em < agora - 10 min`), ou repita a conferência das faixas ruins um minuto depois. O que continuar diferente é um erro de verdade.

## 🧪 Laboratório: `cdc-postgres`

Tempo estimado: 9 horas.

1. Uma carga por data, e uma exclusão que ela não vê.
2. O PostgreSQL com `wal_level=logical`, o Kafka e o Debezium.
3. Os três tipos de mudança chegando.
4. O destino com `MERGE`, e o mesmo lote aplicado duas vezes.
5. O reprocessamento de 30 dias, com uma queda no meio.
6. A conciliação, com uma linha estragada de propósito.
7. O roteiro de reprocessamento, escrito para outra pessoa seguir.

??? success "Uma solução possível"
    ```yaml title="compose.yaml"
    services:
      banco:
        image: postgres:18
        command: ["-c", "wal_level=logical", "-c", "max_slot_wal_keep_size=2GB"]
        environment:
          POSTGRES_PASSWORD: ${SENHA:?defina no .env}
        ports: ["127.0.0.1:5432:5432"]
      kafka:
        image: apache/kafka:4.1.0
        ports: ["127.0.0.1:9092:9092"]
      debezium:
        image: quay.io/debezium/connect:3.8
        environment:
          BOOTSTRAP_SERVERS: kafka:9092
          GROUP_ID: connect
          CONFIG_STORAGE_TOPIC: _configs
          OFFSET_STORAGE_TOPIC: _posicoes
          STATUS_STORAGE_TOPIC: _situacao
          CONNECT_KEY_CONVERTER_SCHEMAS_ENABLE: "false"
          CONNECT_VALUE_CONVERTER_SCHEMAS_ENABLE: "false"
        ports: ["127.0.0.1:8083:8083"]
        depends_on: [banco, kafka]
    ```

    O Kafka precisa anunciar dois endereços: um para os contêineres (`kafka:9092`) e outro para o seu computador. A documentação da imagem mostra como, em `KAFKA_ADVERTISED_LISTENERS`. É o tropeço mais comum desta semana.

    ```python title="tests/test_cdc.py"
    from datetime import date

    import duckdb
    import pytest

    from conciliacao.comparar import faixas_diferentes
    from jobs.aplicar_mudancas import DESTINO, aplicar
    from jobs.reprocessar import reprocessar


    def evento(op, posicao, quantidade=1, peca=1):
        linha = {"peca_id": peca, "nome": "parafuso", "quantidade": quantidade, "atualizado_em": "2026-01-01T00:00:00Z"}
        antes, depois = (linha, None) if op == "d" else (None, linha)
        return {"op": op, "before": antes, "after": depois, "source": {"lsn": posicao}}


    @pytest.fixture
    def con():
        c = duckdb.connect()
        c.execute(DESTINO)
        return c


    def vivos(con):
        return con.execute("SELECT peca_id, quantidade FROM estoque WHERE NOT apagado ORDER BY 1").fetchall()


    def test_o_mesmo_lote_duas_vezes(con):
        lote = [evento("c", 10, 5), evento("u", 20, 7), evento("c", 30, 1, peca=2), evento("d", 40, 1, peca=2)]
        aplicar(con, lote)
        depois = con.execute("FROM estoque ORDER BY 1").fetchall()
        aplicar(con, lote)
        assert con.execute("FROM estoque ORDER BY 1").fetchall() == depois
        assert vivos(con) == [(1, 7)]


    def test_um_evento_antigo_nao_desfaz_o_novo(con):
        aplicar(con, [evento("c", 10), evento("d", 40)])
        aplicar(con, [evento("u", 20, 9)])  # releitura: chegou de novo, e é mais velho que a exclusão
        assert vivos(con) == []


    def test_reprocessar_cai_no_meio_e_continua(con):
        calculados = []

        def calcular(dia, cair_em=None):
            if dia == cair_em:
                raise RuntimeError("caiu")
            calculados.append(dia)
            return [(dia, 1, 100)]

        de, ate, meio = date(2026, 3, 1), date(2026, 3, 30), date(2026, 3, 12)
        with pytest.raises(RuntimeError):
            reprocessar(con, "correcao", de, ate, lambda d: calcular(d, meio))
        assert reprocessar(con, "correcao", de, ate, calcular) == 19
        assert len(calculados) == len(set(calculados)) == 30  # nenhum dia refeito
        assert con.execute("SELECT count(*), sum(total) FROM vendas_dia").fetchone() == (30, 3000)
        assert reprocessar(con, "correcao", de, ate, calcular) == 0


    def test_faixa_que_so_existe_de_um_lado():
        assert faixas_diferentes([(0, 1, 5, 9), (1, 1, 1, 1)], [(0, 1, 5, 9)]) == [1]
    ```

    São 4 testes, em 1 segundo, sem Kafka. Aqui, o Debezium 3.8 foi testado instalado dentro do próprio Kafka, e não com a imagem acima.

**Pronto quando:** inserção, atualização e exclusão chegam ao destino, e a conciliação fecha.
