Até aqui os dados eram arquivos. Agora o mesmo `checks.yml` precisa rodar em um SQLite e em um PostgreSQL. A pergunta que guia a semana: o trabalho acontece **lá**, onde o dado mora, ou **aqui**, depois de copiar tudo?

## Conversar com um banco

- 🎬 [ADBC: A Faster Foundation for Database Connectivity](https://www.youtube.com/watch?v=8tQEtBmdQPY)
- 📄 [ADBC: Python Quickstart](https://arrow.apache.org/adbc/main/python/quickstart.html) (Apache Arrow, em inglês)

Bancos entregam linhas; o Atalaia trabalha com colunas. O caminho antigo transforma cada valor em um objeto Python, um por um. O **ADBC** é um padrão que já entrega em colunas, no formato Arrow da semana 28.

```python title="criar.py"
import sqlite3

con = sqlite3.connect("loja.db")
con.executescript("""
    DROP TABLE IF EXISTS vendas;
    CREATE TABLE vendas (id INTEGER PRIMARY KEY, uf TEXT, valor REAL);
    INSERT INTO vendas VALUES (1, 'PE', 10.5), (2, 'SP', NULL), (3, 'PE', 99.0);
""")
con.close()
```

```python
import adbc_driver_sqlite.dbapi as sqlite

with sqlite.connect("loja.db") as con, con.cursor() as cur:
    cur.execute("SELECT uf, valor FROM vendas ORDER BY id")
    tabela = cur.fetch_arrow_table()

print(tabela.schema.names, tabela.num_rows)
# → ['uf', 'valor'] 3
```

Dali em diante o DuckDB e o Polars leem essa tabela sem cópia:

```python
import duckdb

print(duckdb.sql("SELECT COUNT(*) FILTER (WHERE valor IS NULL) FROM tabela").fetchall())
# → [(1,)]
```

Instale o driver de cada banco: `uv add adbc-driver-sqlite adbc-driver-postgresql pyarrow`.

## Levar a conta até o dado

- 🎬 [Data Engineering with DuckDB Tutorial](https://www.youtube.com/watch?v=Z2PRb2MD3CI) (mostra o DuckDB com PostgreSQL; é da versão 1)
- 📄 [Extensão PostgreSQL](https://duckdb.org/docs/2.0/core_extensions/postgres/overview) e [Extensão SQLite](https://duckdb.org/docs/2.0/core_extensions/sqlite) (DuckDB, em inglês)

Compare os dois jeitos de contar vazios em uma tabela de 50 milhões de linhas:

- ❌ copiar os 50 milhões pela rede e contar aqui;
- ✅ mandar o banco contar e receber **um número**.

É o *pushdown* da semana 29, agora entre máquinas. A forma mais segura de garantir é mandar o banco rodar o SQL que o **seu compilador** já escreve no dialeto dele. Foi para isso o SQLGlot da semana 33.

O DuckDB também se conecta sozinho. Este script precisa de internet na primeira vez, para baixar a extensão, e do PostgreSQL do laboratório:

```python title="com_duckdb.py"
import duckdb

con = duckdb.connect()
con.execute("INSTALL postgres")
con.execute("LOAD postgres")
con.execute("ATTACH 'host=localhost user=postgres dbname=postgres' AS pg (TYPE postgres, READ_ONLY)")

# O filtro sai daqui e a conta pode acontecer nesta máquina:
print(con.execute("SELECT COUNT(*) FROM pg.vendas WHERE uf = 'PE'").fetchall())

# A consulta inteira roda no PostgreSQL:
print(con.execute("""
    SELECT * FROM postgres_query('pg', 'SELECT COUNT(*) FROM vendas WHERE uf = ''PE''')
""").fetchall())
```

A senha não aparece: o programa lê da variável de ambiente `PGPASSWORD`. **Senha em texto de conexão vaza**, porque mensagens de erro costumam repetir o texto inteiro. O `READ_ONLY` impede que um engano mude os dados.

Eu não consegui rodar este script no meu ambiente, porque ele bloqueia o endereço das extensões. O texto segue a documentação do DuckDB 2.0. Os outros exemplos da página eu rodei.

**Como provar que o filtro rodou lá?** Pergunte ao próprio PostgreSQL. Ligue o registro de consultas com `ALTER SYSTEM SET log_statement = 'all'`, depois `SELECT pg_reload_conf()`, rode o seu teste e leia `docker logs pg`. O texto que chegou ao banco não mente.

## Cada banco tem um jeito

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Datatypes In SQLite](https://www.sqlite.org/datatype3.html) (documentação oficial, em inglês)

O SQLite aceita texto em coluna de número. Sem reclamar:

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE medidas (valor INTEGER)")
con.executemany("INSERT INTO medidas VALUES (?)", [(10,), ("dez",), (2.5,)])
print(con.execute("SELECT valor, typeof(valor) FROM medidas").fetchall())
# → [(10, 'integer'), ('dez', 'text'), (2.5, 'real')]
```

O tipo da coluna é uma **sugestão**. Por isso o teste `column_type` precisa de uma resposta diferente no SQLite: olhar o tipo declarado não basta.

Outras diferenças que vão aparecer:

| Assunto | DuckDB | PostgreSQL | SQLite |
|---|---|---|---|
| Nome sem aspas `Nome` | Não diferencia maiúsculas | Vira `nome` | Não diferencia maiúsculas |
| Expressão regular | `regexp_matches` | `~` | Só se o programa fornecer a função |
| Data e hora com fuso | `TIMESTAMPTZ` | `TIMESTAMPTZ` | Não tem tipo de data |

Um conector honesto **diz o que não sabe fazer**. "O teste `regex` ainda não funciona no SQLite" é uma boa resposta. Passar em silêncio é a pior de todas.

## Erros que ajudam

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Códigos de erro do PostgreSQL](https://www.postgresql.org/docs/current/errcodes-appendix.html) (documentação oficial, em inglês)

Três problemas diferentes, três conselhos diferentes:

| O que houve | O que dizer |
|---|---|
| Banco desligado | "Não consegui falar com localhost:5432. O banco está ligado?" |
| Senha errada | "O banco recusou o usuário `ana`. Confira a variável `PGPASSWORD`." |
| Tabela não existe | "Não achei `vendas`. Encontrei parecidas: `venda`." |

Não procure palavras no texto do erro: ele muda com o idioma e a versão. Os bancos têm **códigos** que não mudam. No PostgreSQL, `42P01` é tabela inexistente. O `psycopg` transforma cada código em uma exceção própria:

```python
import psycopg

ENDERECO = "postgresql://postgres:estudo@localhost:5432/postgres"
try:
    with psycopg.connect(ENDERECO) as con:
        con.execute("SELECT * FROM nao_existe")
except psycopg.errors.UndefinedTable as erro:
    print(erro.sqlstate)
# → 42P01
```

Na hora de **conectar** não há essa ajuda: senha errada e banco desligado chegam como o mesmo `OperationalError`, com o `sqlstate` vazio. Eu testei os dois. A saída é perguntar antes se alguém atende na porta:

```python
import socket


def alguem_atende(maquina: str, porta: int) -> bool:
    try:
        with socket.create_connection((maquina, porta), timeout=3):
            return True
    except OSError:
        return False


print(alguem_atende("localhost", 5432), alguem_atende("localhost", 5999))
# → True False
```

Se ninguém atende, o banco está desligado ou o endereço está errado. Se atende e o login falha, o problema é usuário, senha ou nome do banco.

E guarde a causa original com `raise MinhaExcecao(...) from erro`. A pessoa lê a mensagem simples; quem investiga ainda tem a completa.

## Docker nos testes

- 🎬 [Configure health checks no Docker de forma simples](https://www.youtube.com/watch?v=X6Nerb-3_R0)
- 📄 [Contêineres de serviço para PostgreSQL](https://docs.github.com/pt/actions/tutorials/use-containerized-services/create-postgresql-service-containers) (GitHub)

Para os seus testes rodarem em qualquer lugar, o banco vai junto em um `docker-compose.yml`:

```yaml title="docker-compose.yml"
services:
  postgres:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: estudo
    ports:
      - "127.0.0.1:5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 2s
      retries: 15
```

`docker compose up -d --wait` só termina quando o banco **responde**, graças ao `healthcheck`. Sem isso, o primeiro teste corre antes de o banco abrir a porta, e falha uma vez a cada cinco.

O `127.0.0.1` na porta deixa o banco acessível só do seu computador. A senha `estudo` está no arquivo de propósito: é um banco de teste, com dados inventados, que nasce e morre no mesmo minuto. **Nenhuma outra senha pode ir para o Git.**

Nem todo mundo tem Docker ligado. Marque os testes que precisam dele, para `uv run pytest -m "not postgres"` rodar o resto.

## Leitura paralela G9: linhagem e análise de impacto

- 🎬 [Profiling, catálogo e linhagem](https://www.youtube.com/watch?v=ZRkScC57GNo)
- 🎬 [A Brief Introduction to OpenLineage](https://www.youtube.com/watch?v=j0HDm1l4UoA)
- 📄 [OpenLineage: Object Model](https://openlineage.io/docs/spec/object-model) (em inglês)

**Linhagem** é a árvore genealógica do dado: de onde veio e quem usa. Ela responde duas perguntas opostas:

- Para trás: "este número está errado. **De onde** ele veio?"
- Para a frente: "vou apagar esta coluna. **Quem** quebra?" Isso é a **análise de impacto**.

A linhagem de **tabela** diz que o painel usa `vendas`. A de **coluna** diz que ele usa só `valor`, e que apagar `obs` não afeta ninguém.

O **OpenLineage** é um formato aberto para as ferramentas contarem isso umas às outras. São três peças: o **job** (o processo), o **run** (uma execução dele) e o **dataset** (o que ele leu ou escreveu). Informações extras vão em *facets*.

**Ligue com o Atalaia:** seu modelo já tem dataset e execução. Quando um teste falha em `vendas`, a linhagem diz quais painéis avisar. Compare as peças na nota `G9`.

## 🧪 Laboratório: `atalaia-connect-lab`

Tempo estimado: 3 horas.

1. Crie a mesma tabela inventada em Parquet, SQLite e PostgreSQL. Inclua uma data, um número com casas decimais, um texto com acento e vazios em todas.
2. Escreva `inspect` para cada fonte. As três devolvem **o mesmo formato**: nome da coluna, tipo, aceita vazio, quantos vazios.

    ??? tip "Pista: onde cada banco guarda isso?"
        PostgreSQL: `information_schema.columns`. SQLite: `PRAGMA table_info(vendas)`. Parquet: `DESCRIBE SELECT * FROM 'vendas.parquet'` no DuckDB.

3. Compare os tipos em uma tabela no README e explique cada diferença. O que aconteceu com a data no SQLite?
4. Teste os três erros: senha errada, banco desligado e tabela inexistente. Para o banco desligado, basta usar uma porta sem ninguém, como `5999`.
5. Publique a `v0.1.0`.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-36`, um conector por pull request. Comece pelos arquivos, que você já sabe.

1. A tomada (`Protocol`) do conector: do que o executor **realmente** precisa? Tente com o mínimo. Escreva como a pessoa informa a conexão no YAML, sem a senha.
2. Escreva **um** arquivo de testes que roda contra todos os conectores, com `parametrize`. Conector novo ganha os testes de graça.
3. O filtro e a contagem rodam no banco. Prove com o registro do PostgreSQL e coloque o trecho no pull request.
4. Limite de tempo para conectar. Sem ele, um endereço errado deixa o programa parado por minutos.
5. Configure o PostgreSQL na integração contínua.

**Pronto quando** o mesmo `checks.yml` dá o mesmo resultado nas três fontes. Se alguma regra não funcionar em uma delas, o Atalaia avisa e a documentação diz.
