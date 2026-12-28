Até agora o DuckDB foi um programa no terminal. Agora ele entra dentro do seu código Python. É a peça central do Atalaia.

Esta aula usa o **DuckDB 2**. Ele mudou regras do Python em relação à versão 1, então alguns tutoriais mais antigos dão erro. As diferenças que importam estão marcadas.

## DuckDB em Python: conexões e relações

- 🎬 [Data lake com Python: do zero com DuckDB e Parquet](https://www.youtube.com/watch?v=QI6g8-EMg-w)
- 🎬 [DuckDB Basics: Query Any File on Your Laptop With SQL](https://www.youtube.com/watch?v=Bn2W0z31gtI)
- 📄 [Python API](https://duckdb.org/docs/2.0/clients/python/overview) e [Migrating to 2.0](https://duckdb.org/docs/2.0/clients/python/migration) (DuckDB, em inglês)

```python
import duckdb

con = duckdb.connect()          # banco na memória; passe um nome para gravar em arquivo
con.execute("CREATE TABLE notas AS SELECT i AS id, i % 5 AS nota FROM range(10) AS t(i)")

linhas = con.execute("SELECT nota, COUNT(*) FROM notas GROUP BY nota ORDER BY nota").fetchall()
print(linhas)  # → [(0, 2), (1, 2), (2, 2), (3, 2), (4, 2)]
```

- `execute(...)` roda na hora. Use para criar, gravar e buscar linhas.
- `sql(...)` cria uma **relação**: uma consulta com nome, que só roda quando você pede o resultado, com `.fetchall()`, `.pl()` (Polars) ou `.to_arrow_table()`.

```python
boas = con.sql("SELECT * FROM notas WHERE nota >= 3")
print(con.sql("SELECT COUNT(*) FROM boas").fetchall())  # → [(4,)]
```

Uma relação pode ser usada dentro de outra consulta pelo nome da variável. O DuckDB junta tudo em um plano só.

**Regra do DuckDB 2:** uma conexão cuida de um resultado por vez. Se você busca só parte das linhas com `fetchone()` e usa a conexão para outra relação, ele reclama:

```python
con.execute("SELECT * FROM notas")
con.fetchone()
try:
    con.sql("SELECT 1").fetchall()
except duckdb.Error as erro:
    print(type(erro).__name__)  # → ResourceInUseException
con.complete()
```

Busque tudo com `fetchall()` ou encerre com `con.complete()`. Para trabalhar em várias threads, dê um `con.cursor()` a cada uma.

## Arquivos como tabelas

- 🎬 [Data lake com Python: do zero com DuckDB e Parquet](https://www.youtube.com/watch?v=QI6g8-EMg-w) (o mesmo do tópico anterior)
- 📄 [Reading Multiple Files](https://duckdb.org/docs/2.0/data/multiple_files/overview) (DuckDB, em inglês)

Uma pasta com um arquivo por mês vira uma tabela só, com o `*`:

```python
from pathlib import Path

Path("vendas").mkdir(exist_ok=True)
for mes in range(1, 13):
    con.execute(f"""
        COPY (SELECT {mes} AS mes, i AS id, 10 AS valor FROM range(100) AS t(i))
        TO 'vendas/{mes:02}.parquet' (FORMAT parquet)
    """)

print(con.execute("SELECT COUNT(*), SUM(valor) FROM 'vendas/*.parquet'").fetchall())
# → [(1200, 12000)]

print(con.execute("""
    SELECT parse_filename(filename) AS arquivo, COUNT(*)
    FROM read_parquet('vendas/*.parquet', filename = true)
    GROUP BY arquivo ORDER BY arquivo LIMIT 2
""").fetchall())
# → [('01.parquet', 100), ('02.parquet', 100)]
```

`filename = true` diz de qual arquivo veio cada linha. Quando um teste falha, é a informação que você mais quer.

E se um arquivo tiver uma coluna a mais? Por padrão, as colunas são casadas pela **posição**. Use `union_by_name = true` para casar pelo nome e preencher o que falta com `NULL`.

## Parâmetros: nunca cole texto na consulta

- 🎬 [SQL Injection: o que é e como prevenir](https://www.youtube.com/watch?v=K3ZP1gAY7lg)
- 📄 [SQL Injection](https://owasp.org/www-community/attacks/SQL_Injection) (OWASP, em inglês)

Alguém digita um nome, e você monta a consulta juntando textos. Veja o que acontece quando o "nome" é malicioso:

```python
con.execute("CREATE TABLE clientes AS FROM (VALUES (1, 'Ana'), (2, 'Bruno')) AS t(id, nome)")
digitado = "x' OR '1'='1"

errado = f"SELECT COUNT(*) FROM clientes WHERE nome = '{digitado}'"
print(con.execute(errado).fetchall())  # → [(2,)]

certo = "SELECT COUNT(*) FROM clientes WHERE nome = ?"
print(con.execute(certo, [digitado]).fetchall())  # → [(0,)]
```

No primeiro, o texto virou **código**, e a consulta devolveu todo mundo. É a **injeção de SQL**, um dos ataques mais comuns que existem. Com o `?`, o valor viaja separado e nunca vira código. De brinde, nomes como `D'Ávila` param de quebrar a consulta.

O `?` serve para **valores**, não para nomes de tabela ou coluna. Para esses, compare com uma lista permitida ou coloque entre aspas duplas, dobrando as que já existirem no nome. Você vai precisar disso na semana 30.

## Funções suas e outros bancos

- 🎬 [Data Engineering with DuckDB Tutorial](https://www.youtube.com/watch?v=Z2PRb2MD3CI) (mostra o DuckDB com PostgreSQL; é da versão 1)
- 📄 [Python Function API](https://duckdb.org/docs/2.0/clients/python/function) e [PostgreSQL Extension](https://duckdb.org/docs/2.0/core_extensions/postgres/overview) (DuckDB, em inglês)

Uma **UDF** é uma função Python que você chama no SQL:

```python
def mascarar(email: str) -> str:
    nome, _, dominio = email.partition("@")
    return nome[:1] + "***@" + dominio

con.create_function("mascarar", mascarar)
print(con.execute("SELECT mascarar('ana@loja.example')").fetchall())
# → [('a***@loja.example',)]
```

É prático, mas lento: o DuckDB trabalha com milhares de valores de uma vez, e a UDF obriga a chamar o Python linha por linha. Antes de escrever uma, procure uma função pronta em SQL.

**Extensões** ligam o DuckDB a outros sistemas. Com o PostgreSQL da semana 20 rodando:

```python title="scripts/02_postgres.py"
import os

import duckdb

with duckdb.connect() as con:
    con.execute("INSTALL postgres")
    con.execute("LOAD postgres")
    # A senha vem da variável PGPASSWORD, que a conexão do PostgreSQL já conhece.
    if "PGPASSWORD" not in os.environ:
        raise SystemExit("Defina PGPASSWORD antes de rodar.")
    con.execute("ATTACH 'host=localhost user=postgres dbname=postgres' AS pg (TYPE postgres, READ_ONLY)")
    print(con.execute("""
        SELECT c.nome, SUM(v.valor) AS total
        FROM 'data/vendas.parquet' AS v
        JOIN pg.clientes AS c ON c.id = v.cliente_id
        GROUP BY c.nome ORDER BY total DESC
    """).fetchall())
```

Uma consulta, dois lugares: o arquivo e o banco. O `READ_ONLY` garante que o seu experimento não altera nada lá.

## Leitura paralela C4: algoritmos aproximados

- 🎬 [Counting billions with just kilobytes? Meet HyperLogLog](https://www.youtube.com/watch?v=f69hh3KgFEk)
- 📄 [Aggregate Functions](https://duckdb.org/docs/2.0/sql/functions/aggregates) (DuckDB, em inglês; veja *Approximate Aggregates*)

Para contar valores únicos com exatidão, é preciso **lembrar de todos** os que já passaram. Com milhões, a memória enche. Os aproximados guardam só um resumo pequeno:

- **HyperLogLog:** conta únicos. A ideia: jogue moedas e anote a maior sequência de caras. Uma sequência de 10 sugere que você jogou muitas vezes. Ele faz isso com um embaralhamento (*hash*) de cada valor. É o que há por trás do `approx_count_distinct`.
- **Filtro de Bloom:** responde "já vi este valor?" com "com certeza não" ou "provavelmente sim".
- **Amostragem de reservatório:** escolhe `k` itens de uma fila sem saber o tamanho dela.
- **t-digest:** estima medianas e outros quantis, com mais cuidado nas pontas.

A amostragem de reservatório cabe em poucas linhas. Cada item novo tem chance `k / quantos_já_vi` de entrar:

```python
import random

def reservatorio(itens, k, sorteio):
    amostra = []
    for vistos, item in enumerate(itens, start=1):
        if vistos <= k:
            amostra.append(item)
        else:
            posicao = sorteio.randrange(vistos)
            if posicao < k:
                amostra[posicao] = item
    return amostra

print(len(reservatorio(range(100_000), 5, random.Random(42))))  # → 5
print(reservatorio([1, 2], 5, random.Random(42)))  # → [1, 2]
```

**Entrega em `algo-lab/c4-aproximados`:** a sua versão do reservatório, com um teste estatístico: sorteie 1 item de 10, repita 10 mil vezes e confira que cada um saiu perto de mil vezes. Depois compare `COUNT(DISTINCT id)` com `approx_count_distinct(id)` em 10 milhões de linhas.

## 🧪 Laboratório: `duckdb-lab`

Tempo estimado: 7 horas.

1. Crie o repositório com `uv init --no-package --name duckdb-lab` e `uv add duckdb polars`.
2. `01_arquivos.py`: gere 12 meses de vendas, com `cliente_id` de 1 a 4, e responda a três perguntas com `*.parquet`.
3. `02_postgres.py`: use o exemplo acima e cruze os arquivos com a tabela `clientes`.
4. `03_udf.py`: escreva uma UDF e a versão equivalente só com SQL. Meça as duas em 1 milhão de linhas:

    ??? success "Uma comparação (abra só depois de tentar)"
        ```python title="scripts/03_udf.py"
        import time

        import duckdb


        def dominio(email: str) -> str:
            return email.partition("@")[2]


        with duckdb.connect() as con:
            con.create_function("dominio", dominio)
            con.execute("""
                CREATE TABLE emails AS
                SELECT 'pessoa' || i || '@loja' || i % 10 || '.example' AS email
                FROM range(1000000) AS t(i)
            """)
            respostas = []
            for nome, expressao in [("UDF", "dominio(email)"), ("SQL", "split_part(email, '@', 2)")]:
                inicio = time.perf_counter()
                respostas.append(con.execute(
                    f"SELECT {expressao} AS d, COUNT(*) FROM emails GROUP BY d ORDER BY d"
                ).fetchall())
                print(f"{nome}: {time.perf_counter() - inicio:.3f} s")
            print("mesma resposta:", respostas[0] == respostas[1])
        ```

5. Mostre no README o ataque de injeção e a correção, com as suas palavras.
6. Escreva os pré-requisitos e o índice dos scripts. Publique a `v0.1.0`.

**Desafio extra:** acrescente uma coluna nova a um dos arquivos de mês e veja o que acontece com e sem `union_by_name`.
