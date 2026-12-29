Um pedido foi feito. O estoque quer saber, a entrega quer saber, o relatório também. Se a loja avisar cada um, ela para quando um deles para. O **Kafka** fica no meio, como um diário: a loja escreve no fim, e cada leitor marca a página em que parou.

Nesta semana, você derruba o leitor de propósito, com um milhão de pedidos inventados, e prova que nenhum se perdeu.

## O diário e as páginas

- 🎬 [O que são tópicos e partições](https://www.youtube.com/watch?v=idHCT9cRGwY)
- 🎬 [Tópicos, partições e offsets explicados](https://www.youtube.com/watch?v=LrhCK0bJs00)
- 📄 [Kafka: Introduction](https://kafka.apache.org/intro) (documentação oficial, em inglês)

- **Tópico**: um diário, com um nome. Aqui, `pedidos`.
- **Partição**: o diário é dividido em cadernos, para mais gente ler ao mesmo tempo.
- **Offset**: o número da página dentro de um caderno.
- **Réplica**: a cópia do caderno em outra máquina.
- **Retenção**: por quanto tempo as páginas ficam. O padrão é 7 dias, lidas ou não.

Esse é o ponto que surpreende: ler **não apaga**. Dá para voltar à página 1 e refazer tudo.

A **chave** decide o caderno. Usamos a loja: todos os pedidos de uma loja caem na mesma partição, e a ordem só existe **dentro** dela.

```python title="produtor/produzir.py"
"""Pedidos inventados. A chave é a loja: os pedidos de uma loja chegam em ordem."""

import json
import sys
import time
from datetime import UTC, datetime, timedelta

from confluent_kafka import Producer

SERVIDOR = "localhost:9092"


def evento(i: int) -> dict:
    return {
        "evento_id": f"e{i}",
        "pedido_id": i,
        "loja": f"loja-{i * 7919 % 50}",
        "valor_centavos": 1000 + i * 31 % 9000,
        "aconteceu_em": (datetime(2026, 1, 1, tzinfo=UTC) + timedelta(milliseconds=i * 20)).isoformat(),
    }


def produzir(topico: str, quantos: int) -> float:
    falhas = []
    p = Producer(
        {
            "bootstrap.servers": SERVIDOR,
            "enable.idempotence": True,  # nova tentativa não vira mensagem repetida
            "compression.type": "zstd",
            "linger.ms": 20,  # espera um pouco para encher o pacote
        }
    )

    def ao_entregar(erro, _mensagem):
        if erro:
            falhas.append(erro)

    inicio = time.perf_counter()
    for i in range(quantos):
        e = evento(i)
        while True:
            try:
                p.produce(topico, key=e["loja"], value=json.dumps(e), on_delivery=ao_entregar)
                break
            except BufferError:  # fila cheia: espera o servidor, e não joga fora
                p.poll(0.1)
        p.poll(0)
    p.flush()
    if falhas:
        raise RuntimeError(f"{len(falhas)} não entregues: {falhas[0]}")
    return time.perf_counter() - inicio


if __name__ == "__main__":
    topico, quantos = sys.argv[1], int(sys.argv[2])
    s = produzir(topico, quantos)
    print(f"{quantos} eventos em {s:.1f} s: {quantos / s:,.0f} por segundo")
```

```text
1000000 eventos em 6.3 s: 158,628 por segundo
```

Repare no `on_delivery`. O `produce` só põe a mensagem em uma fila na memória. Sem ouvir a resposta e sem o `flush`, o programa termina feliz com pedidos que nunca saíram dali.

**Experimente:** temos 50 lojas e 6 partições. As partições ficam do mesmo tamanho?

??? tip "Resposta"
    Não. As nossas foram de 100 mil a 220 mil mensagens. Com poucas chaves, o sorteio é desigual. Se uma loja vender 80% de tudo, a partição dela vira o gargalo. A saída é uma chave mais variada (o cliente, por exemplo), se a ordem por loja não for necessária.

## Ler em grupo

- 🎬 [Consumer groups e offsets](https://www.youtube.com/watch?v=9o5LAbPNc28)
- 📄 [Confluent: Consumer Design](https://docs.confluent.io/kafka/design/consumer-design.html) (documentação, em inglês)

Leitores com o mesmo `group.id` dividem as partições entre si. Com 6 partições, 3 leitores pegam 2 cada um. Um sétimo leitor fica parado.

Grupos diferentes não se atrapalham: cada um tem as próprias páginas marcadas.

A distância entre a última página escrita e a marcada é o **atraso** (*lag*):

```bash
kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group g2
```

É a medida mais importante para vigiar. Um atraso que só cresce diz que o leitor não dá conta.

**Experimente:** o nosso consumidor, na primeira versão, terminava logo com "lidas: 0". Ele parava depois de 5 leituras vazias. O que houve?

??? tip "Resposta"
    Ao entrar, o grupo leva alguns segundos para decidir quem lê o quê. Nesse tempo, as leituras vêm vazias, e isso não quer dizer que acabou. A correção só conta as vazias **depois** de receber as partições (`c.assignment()`).

## Quando marcar a página

- 🎬 [Semânticas de entrega do Kafka](https://www.youtube.com/watch?v=V0c0qAP7sWk)
- 📄 [Confluent: Message Delivery Guarantees](https://docs.confluent.io/kafka/design/delivery-semantics.html) (documentação, em inglês)

O leitor faz duas coisas: grava no banco e marca a página. E pode cair entre as duas.

- **Marca e depois grava**: se cair no meio, o pedido some. É *no máximo uma vez*.
- **Grava e depois marca**: se cair no meio, o pedido é lido de novo. É *pelo menos uma vez*.

A segunda é a escolha comum, porque repetição tem conserto. Basta que gravar duas vezes dê o mesmo resultado: cada evento tem um `evento_id`, e o banco recusa o repetido.

```python title="consumidor/consumir.py"
"""Lê, confere, grava no PostgreSQL, e SÓ DEPOIS marca a página."""

import json
import os
import sys
from pathlib import Path

import psycopg
from confluent_kafka import Consumer, Producer
from jsonschema import Draft202012Validator

CONTRATO = json.loads((Path(__file__).parents[1] / "contratos/pedido.v1.json").read_text(encoding="utf-8"))
conferir = Draft202012Validator(CONTRATO)

TABELA = """
CREATE TABLE IF NOT EXISTS pedido (
    evento_id text PRIMARY KEY, pedido_id bigint NOT NULL, loja text NOT NULL,
    valor_centavos bigint NOT NULL, aconteceu_em timestamptz NOT NULL
)"""


def separar(mensagens) -> tuple[list[tuple], list[tuple[bytes, str]]]:
    boas, ruins = [], []
    for m in mensagens:
        try:
            e = json.loads(m.value())
            erro = next(iter(conferir.iter_errors(e)), None)
        except ValueError as problema:
            ruins.append((m.value(), str(problema)))
            continue
        if erro:
            ruins.append((m.value(), erro.message))
        else:
            boas.append((e["evento_id"], e["pedido_id"], e["loja"], e["valor_centavos"], e["aconteceu_em"]))
    return boas, ruins


def gravar(con: psycopg.Connection, linhas: list[tuple]) -> None:
    """Repetir é seguro: o mesmo evento_id não entra duas vezes."""
    with con.transaction(), con.cursor() as c:
        c.execute("CREATE TEMP TABLE IF NOT EXISTS chegou (LIKE pedido) ON COMMIT DELETE ROWS")
        with c.copy("COPY chegou FROM STDIN") as copia:
            for linha in linhas:
                copia.write_row(linha)
        c.execute("INSERT INTO pedido SELECT * FROM chegou ON CONFLICT (evento_id) DO NOTHING")


def consumir(topico: str, grupo: str, *, parar_vazio: int = 5, morrer_apos: int | None = None) -> int:
    servidor = os.environ.get("KAFKA", "localhost:9092")
    c = Consumer(
        {
            "bootstrap.servers": servidor,
            "group.id": grupo,
            "auto.offset.reset": "earliest",
            "enable.auto.commit": False,  # quem marca a página somos nós
        }
    )
    descarte = Producer({"bootstrap.servers": servidor, "enable.idempotence": True})
    c.subscribe([topico])
    lidas = vazias = lotes = 0
    with psycopg.connect(os.environ["BANCO"], autocommit=True) as con:
        con.execute(TABELA)
        while vazias < parar_vazio:
            lote = [m for m in c.consume(5000, timeout=1.0) if not m.error()]
            if not lote:
                vazias += bool(c.assignment())  # só conta depois de receber as partições
                continue
            vazias, lotes = 0, lotes + 1
            boas, ruins = separar(lote)
            gravar(con, boas)
            for valor, motivo in ruins:
                descarte.produce(f"{topico}.descarte", value=valor, headers={"motivo": motivo[:200]})
            if ruins and descarte.flush(10):
                raise RuntimeError("não consegui gravar no descarte")
            if lotes == morrer_apos:
                os._exit(9)  # queda de verdade: gravou e NÃO marcou a página
            c.commit(asynchronous=False)
            lidas += len(lote)
    c.close()
    return lidas


if __name__ == "__main__":
    morrer = int(sys.argv[3]) if len(sys.argv) > 3 else None
    print("lidas:", consumir(sys.argv[1], sys.argv[2], morrer_apos=morrer))
```

Derrubamos o leitor no pior instante, depois de gravar o 40º lote e antes de marcar:

| | |
|---|---|
| Gravadas antes da queda | 200.000 |
| Páginas marcadas | 195.000 |
| Lidas depois de religar | 805.002 (5.000 delas repetidas) |
| Pedidos no banco, no fim | **1.000.000** |
| Soma dos valores | igual à esperada, ao centavo |

**Experimente:** o Kafka anuncia "exatamente uma vez". Por que não usar?

??? tip "Resposta"
    Ela vale quando a leitura e a escrita são **dentro** do Kafka, com transações. O seu PostgreSQL não participa delas. Para um banco de fora, o caminho é o que você fez. Uma alternativa é guardar o offset **no próprio banco**, na mesma transação dos dados.

## O contrato do evento

- 🎬 [ODCS: contrato de dados em 2 minutos](https://www.youtube.com/watch?v=Bk5mGgSssFI)
- 🎬 [O que é um contrato de dados?](https://www.youtube.com/watch?v=p63c8m0pPb4)
- 📄 [JSON Schema: Getting started](https://json-schema.org/learn/getting-started-step-by-step) (documentação oficial, em inglês)

Quem escreve e quem lê são programas diferentes, publicados em dias diferentes. O contrato diz o que o evento tem:

```json title="contratos/pedido.v1.json"
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "pedido",
  "type": "object",
  "required": ["evento_id", "pedido_id", "loja", "valor_centavos", "aconteceu_em"],
  "properties": {
    "evento_id": { "type": "string", "minLength": 1 },
    "pedido_id": { "type": "integer" },
    "loja": { "type": "string" },
    "valor_centavos": { "type": "integer", "minimum": 0 },
    "aconteceu_em": { "type": "string", "format": "date-time" }
  }
}
```

Mudanças **aditivas** (um campo novo e opcional) não quebram ninguém. Tirar um campo ou trocar o tipo quebra. Um programa pequeno compara as versões na CI:

```text
incompatível: 'aconteceu_em' sumiu; 'pedido_id' mudou de integer para string
```

Em empresas, isso fica em um **registro de esquemas**, um servidor que recusa a versão incompatível. E costuma-se usar **Avro** ou Protobuf, formatos menores que o JSON, porque não repetem os nomes dos campos em cada mensagem.

**Experimente:** você precisa mesmo trocar `pedido_id` de número para texto. Como, sem quebrar?

??? tip "Resposta"
    Expandir e contrair, como na semana 144: um campo novo (`pedido_codigo`), os dois preenchidos por um tempo, os leitores migram, e só então o antigo sai. Se for uma mudança grande, um tópico novo (`pedidos.v2`).

## A mensagem que ninguém consegue ler

- 🎬 [Dead letter queue](https://www.youtube.com/watch?v=tSfEB-HTnDQ)
- 📄 [Confluent: Dead Letter Queue](https://www.confluent.io/learn/kafka-dead-letter-queue/) (artigo, em inglês)

Alguém publica `isto não é json`. O leitor falha, não marca a página, religa, lê a mesma mensagem e falha de novo. Uma mensagem ruim para a fila inteira.

A saída é um tópico de **descarte**. A ruim vai para lá com o motivo, e a leitura segue:

```text
motivo:Expecting value: line 1 column 1 (char 0)    isto não é json
motivo:'dez' is not of type 'integer'               {"evento_id":"x","pedido_id":"dez",…}
```

Descarte sem alguém olhando é só um jeito educado de perder dados. Crie um alerta para "chegou algo no descarte".

**Experimente:** o banco caiu. Os pedidos devem ir para o descarte?

??? tip "Resposta"
    Não. As mensagens estão boas, o problema é passageiro. Pare, espere e tente de novo, sem marcar a página. O descarte é para o que **nunca** vai dar certo. Trocar um pelo outro despeja um milhão de pedidos bons no lixo.

## 🧪 Laboratório: `eventos-kafka`

Tempo estimado: 8 horas.

1. O Kafka com Docker Compose, e um tópico de 6 partições.
2. O produtor, com um milhão de eventos. Marque a vazão.
3. O consumidor que grava e depois marca.
4. A queda no pior instante, e a conferência do total **e da soma**.
5. O descarte e o contrato.
6. Na CI, um contrato incompatível que é recusado.

??? success "Uma solução possível"
    O Kafka em uma máquina só, para estudo:

    ```yaml title="compose.yaml"
    services:
      kafka:
        image: apache/kafka:4.1.0
        ports: ["127.0.0.1:9092:9092"]
      banco:
        image: postgres:18
        environment:
          POSTGRES_PASSWORD: ${SENHA:?defina no .env}
        ports: ["127.0.0.1:5432:5432"]
    ```

    ```python title="contratos/compativel.py"
    """Compara duas versões do contrato. Quem já lê a antiga precisa continuar lendo a nova."""

    import json
    import sys


    def quebras(antes: dict, depois: dict) -> list[str]:
        a, d = antes["properties"], depois["properties"]
        achadas = [f"'{c}' sumiu" for c in a if c not in d]
        achadas += [
            f"'{c}' mudou de {a[c].get('type')} para {d[c].get('type')}"
            for c in a.keys() & d.keys()
            if a[c].get("type") != d[c].get("type")
        ]
        achadas += [f"'{c}' deixou de ser obrigatório" for c in set(antes["required"]) - set(depois["required"]) if c in d]
        return sorted(achadas)


    if __name__ == "__main__":
        antes, depois = (json.load(open(f, encoding="utf-8")) for f in sys.argv[1:3])
        if achadas := quebras(antes, depois):
            raise SystemExit("incompatível: " + "; ".join(achadas))
        print("compatível")
    ```

    ```python title="tests/test_consumidor.py"
    import json
    import os

    import psycopg
    import pytest

    from consumidor.consumir import TABELA, gravar, separar
    from contratos.compativel import quebras

    BOM = {
        "evento_id": "e1",
        "pedido_id": 1,
        "loja": "loja-1",
        "valor_centavos": 500,
        "aconteceu_em": "2026-01-01T00:00:00Z",
    }


    class Mensagem:
        def __init__(self, valor):
            self._valor = valor if isinstance(valor, bytes) else json.dumps(valor).encode()

        def value(self):
            return self._valor


    @pytest.mark.parametrize("ruim", [b"nada disso", BOM | {"pedido_id": "um"}, {"evento_id": "e1"}, BOM | {"valor_centavos": -1}])
    def test_mensagem_com_defeito_vai_para_o_descarte(ruim):
        boas, ruins = separar([Mensagem(BOM), Mensagem(ruim)])
        assert len(boas) == 1 and len(ruins) == 1


    @pytest.fixture
    def con():
        with psycopg.connect(os.environ["BANCO"], autocommit=True) as c:
            c.execute("CREATE SCHEMA IF NOT EXISTS teste_eventos")
            c.execute("SET search_path TO teste_eventos")
            c.execute(TABELA)
            c.execute("TRUNCATE pedido")
            yield c
            c.execute("DROP SCHEMA teste_eventos CASCADE")


    def test_repetir_o_lote_nao_duplica(con):
        linhas, _ = separar([Mensagem(BOM), Mensagem(BOM | {"evento_id": "e2"})])
        gravar(con, linhas)
        gravar(con, linhas)
        assert con.execute("SELECT count(*), sum(valor_centavos) FROM pedido").fetchone() == (2, 1000)


    def test_evento_repetido_dentro_do_mesmo_lote(con):
        linhas, _ = separar([Mensagem(BOM), Mensagem(BOM)])
        gravar(con, linhas)
        assert con.execute("SELECT count(*) FROM pedido").fetchone() == (1,)


    def test_contrato_que_quebra():
        v1 = {"required": ["a"], "properties": {"a": {"type": "integer"}}}
        assert quebras(v1, {"required": ["a"], "properties": {"a": {"type": "integer"}, "b": {"type": "string"}}}) == []
        assert quebras(v1, {"required": [], "properties": {}}) == ["'a' sumiu"]
    ```

    São 7 testes, em 0,3 segundo. A queda é testada à parte, com `consumir.py pedidos g2 40`.

    Um detalhe do `gravar`: ele usa `COPY` para uma tabela temporária, e depois `INSERT … ON CONFLICT DO NOTHING`. O `COPY` é o jeito mais rápido de carregar, mas não sabe ignorar repetidos.

**Pronto quando:** queda e repetição não mudam o total final de pedidos.
