As consultas começaram a crescer. Esta semana traz duas ferramentas: uma para deixar a consulta legível e outra para comparar cada linha com as vizinhas.

Rode `.read data/criar.sql` para começar.

## Subconsultas

- 🎬 [O que são subconsultas SQL?](https://www.youtube.com/watch?v=XXT8GOdnLmY)
- 📄 [Subqueries](https://sqlbolt.com/topic/subqueries) (SQLBolt, em inglês)

Uma consulta pode usar o resultado de outra. Aqui, os pedidos acima da média:

<!-- rodar -->
```sql
SELECT id, valor FROM pedidos
WHERE valor > (SELECT AVG(valor) FROM pedidos)
ORDER BY id;
-- → 101 | 120.00
-- → 103 | 200.00
```

A de dentro devolve um único número, 108. Funciona bem quando é curta. Com três níveis, você lê de dentro para fora, e aí é hora da CTE.

## CTEs: dar nome às etapas

- 🎬 [CTE com WITH no SQL Server](https://www.youtube.com/watch?v=zUkPNun2wlM) (a ideia é a mesma no DuckDB)
- 📄 [WITH Clause](https://duckdb.org/docs/2.0/sql/query_syntax/with) (DuckDB, em inglês)

**CTE** é uma etapa com nome, criada com `WITH`. A leitura volta a ser de cima para baixo:

<!-- rodar -->
```sql
WITH total_por_cliente AS (
    SELECT cliente_id, SUM(valor) AS total
    FROM pedidos
    GROUP BY cliente_id
),
bons_clientes AS (
    SELECT cliente_id, total FROM total_por_cliente WHERE total >= 100
)
SELECT c.nome, b.total
FROM bons_clientes AS b
JOIN clientes AS c ON c.id = b.cliente_id
ORDER BY c.nome;
-- → Ana | 200.00
-- → Bruno | 200.00
```

Dê nomes que digam **o que há dentro**, como em uma função. `etapa1` e `tmp` não ajudam ninguém. Para achar um erro, troque o `SELECT` final por `SELECT * FROM total_por_cliente` e olhe o meio do caminho.

A CTE só existe durante aquela consulta. Se várias consultas precisam da etapa, crie uma `VIEW`.

## Funções de janela

- 🎬 [ROW_NUMBER e funções de janela, Curso Introdução ao SQL parte 8](https://www.youtube.com/watch?v=uxR7xyHMR0A)
- 📄 [Window Functions](https://www.postgresql.org/docs/current/tutorial-window.html) (tutorial do PostgreSQL) e [referência do DuckDB](https://duckdb.org/docs/2.0/sql/functions/window_functions), em inglês

O `GROUP BY` esmaga as linhas do grupo em uma só. A função de janela **mantém todas** e acrescenta um cálculo feito com as vizinhas. O `OVER` diz quem são elas:

- `PARTITION BY`: separa em grupos.
- `ORDER BY`: põe em ordem dentro do grupo.

<!-- rodar -->
```sql
SELECT id, dia, valor,
    SUM(valor) OVER (ORDER BY dia, id) AS acumulado,
    valor - LAG(valor) OVER (ORDER BY dia, id) AS diferenca
FROM pedidos
WHERE valor IS NOT NULL
ORDER BY dia, id;
-- → 101 | 2026-01-05 | 120.00 | 120.00 | NULL
-- → 102 | 2026-01-20 | 80.00 | 200.00 | -40.00
-- → 103 | 2026-02-03 | 200.00 | 400.00 | 120.00
-- → 104 | 2026-02-10 | 50.00 | 450.00 | -150.00
-- → 105 | 2026-02-15 | 90.00 | 540.00 | 40.00
```

`LAG` olha a linha anterior; `LEAD`, a seguinte. A primeira não tem anterior, então dá `NULL`. "Hoje veio muito diferente de ontem?" é um teste de qualidade clássico, e agora você sabe escrevê-lo.

Para ranking, há três funções, que só diferem no empate:

<!-- rodar -->
```sql
SELECT nota,
    ROW_NUMBER() OVER (ORDER BY nota DESC) AS linha,
    RANK()       OVER (ORDER BY nota DESC) AS posicao,
    DENSE_RANK() OVER (ORDER BY nota DESC) AS posicao_sem_buraco
FROM (VALUES (10), (9), (9), (7)) AS t(nota)
ORDER BY linha;
-- → 10 | 1 | 1 | 1
-- → 9 | 2 | 2 | 2
-- → 9 | 3 | 2 | 2
-- → 7 | 4 | 4 | 3
```

**Experimente:** mostre cada pedido com a porcentagem que ele representa do total do cliente.

??? tip "Resposta"
    <!-- rodar -->
    ```sql
    SELECT id, cliente_id,
        round(100 * valor / SUM(valor) OVER (PARTITION BY cliente_id), 1) AS porcentagem
    FROM pedidos WHERE valor IS NOT NULL ORDER BY id;
    -- → 101 | 1 | 60.0
    -- → 102 | 1 | 40.0
    -- → 103 | 2 | 100.0
    -- → 104 | 3 | 100.0
    -- → 105 | 9 | 100.0
    ```

## Remover repetidos e ficar com o mais recente

- 🎬 [Identificar e remover duplicados com SQL](https://www.youtube.com/watch?v=5gILJVRVdIs)
- 📄 [QUALIFY Clause](https://duckdb.org/docs/2.0/sql/query_syntax/qualify) (DuckDB, em inglês)

Situação do dia a dia: o cadastro chegou várias vezes e você quer só a última versão. Numere cada cliente do mais novo para o mais antigo e fique com o número 1:

<!-- rodar -->
```sql
CREATE OR REPLACE TABLE cadastro (id INTEGER, email TEXT, atualizado TIMESTAMP);
INSERT INTO cadastro VALUES
    (1, 'ana@antigo.example', '2026-01-01 10:00'),
    (1, 'ana@novo.example',   '2026-02-01 10:00'),
    (2, 'bruno@loja.example', '2026-01-15 10:00');

WITH numerado AS (
    SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY atualizado DESC) AS n
    FROM cadastro
)
SELECT id, email FROM numerado WHERE n = 1 ORDER BY id;
-- → 1 | ana@novo.example
-- → 2 | bruno@loja.example
```

A CTE é necessária porque o `WHERE` roda antes da janela. No DuckDB, o `QUALIFY` filtra depois dela e dispensa a CTE:

<!-- rodar -->
```sql
SELECT id, email FROM cadastro
QUALIFY ROW_NUMBER() OVER (PARTITION BY id ORDER BY atualizado DESC) = 1
ORDER BY id;
-- → 1 | ana@novo.example
-- → 2 | bruno@loja.example
```

E se duas versões tiverem a mesma data? O banco escolhe qualquer uma, e o resultado muda de um dia para o outro. Acrescente um desempate, como o `email`, ao `ORDER BY` da janela.

## Comparar conjuntos: `UNION ALL`, `INTERSECT` e `EXCEPT`

- 🎬 [Operadores de conjunto em SQL: UNION, INTERSECT e MINUS](https://www.youtube.com/watch?v=eIkNcP8KMfM) (MINUS é outro nome do EXCEPT)
- 📄 [Set Operations](https://duckdb.org/docs/2.0/sql/query_syntax/setops) (DuckDB) e [Unions, Intersections & Exceptions](https://sqlbolt.com/topic/set_operations) (SQLBolt), em inglês

O `JOIN` põe colunas lado a lado. Estes empilham ou comparam linhas:

- `UNION ALL`: uma embaixo da outra, com repetidas. `UNION` também tira as repetidas, o que custa mais. Prefira o `ALL`, a não ser que você queira mesmo tirar.
- `INTERSECT`: o que está nas duas.
- `EXCEPT`: o que está na primeira e falta na segunda.

`EXCEPT` **tem lado**. Para comparar duas versões de uma tabela, use nos dois sentidos:

<!-- rodar -->
```sql
CREATE OR REPLACE TABLE antes  AS FROM (VALUES (1, 'Recife'), (2, 'Natal')) AS t(id, cidade);
CREATE OR REPLACE TABLE depois AS FROM (VALUES (1, 'Olinda'), (2, 'Natal'), (3, 'Belém')) AS t(id, cidade);

(SELECT 'saiu' AS mudou, * FROM (FROM antes EXCEPT FROM depois))
UNION ALL
(SELECT 'entrou', * FROM (FROM depois EXCEPT FROM antes))
ORDER BY id, mudou;
-- → entrou | 1 | Olinda
-- → saiu | 1 | Recife
-- → entrou | 3 | Belém
```

O cliente 1 aparece duas vezes: a versão velha saiu e a nova entrou. Se as duas consultas não devolverem nada, as linhas distintas são iguais. O `EXCEPT` não percebe quantidade: compare também o `COUNT(*)`.

Isso serve para provar que uma consulta reescrita dá o mesmo resultado da antiga.

## Prática paralela D2: `Dockerfile` e Compose

- 🎬 [Docker Compose: minicurso completo](https://www.youtube.com/watch?v=9YvgXpESeuk)
- 📄 [Writing a Dockerfile](https://docs.docker.com/get-started/docker-concepts/building-images/writing-a-dockerfile/) e [What is Docker Compose?](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-docker-compose/) (documentação oficial, em inglês)

O `Dockerfile` é a receita da sua própria imagem. Para o `csv-doctor`, que só usa a biblioteca padrão:

```dockerfile title="Dockerfile"
FROM python:3.14-slim
WORKDIR /app
COPY . .
RUN pip install --no-cache-dir .
USER nobody
ENTRYPOINT ["csv-doctor"]
```

O `USER nobody` evita rodar como administrador. No `.dockerignore`, liste o que não deve entrar: `.git`, `.venv`, `.env` e os dados.

```bash
docker build -t csv-doctor .
docker run --rm -v "$PWD/exemplos:/dados:ro" csv-doctor /dados/ruim.csv
```

O `-v` empresta uma pasta sua para o contêiner. Sem isso, ele não enxerga os seus arquivos.

Quando são vários contêineres, o **Compose** descreve todos em um arquivo:

```yaml title="docker/compose.yaml"
services:
  banco:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: ${SENHA_BANCO:?defina SENHA_BANCO no arquivo .env}
    volumes:
      - dados_pg:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 10

  pgadmin:
    image: dpage/pgadmin4
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@loja.example.com
      PGADMIN_DEFAULT_PASSWORD: ${SENHA_PGADMIN:?defina SENHA_PGADMIN no arquivo .env}
    ports:
      - "127.0.0.1:8080:80"
    depends_on:
      banco:
        condition: service_healthy

volumes:
  dados_pg:
```

`docker compose up -d` sobe tudo e `docker compose down` derruba. Dentro do Compose, um serviço chama o outro **pelo nome**: no pgAdmin, o endereço do servidor é `banco`, não `localhost`. As senhas ficam em um `.env` fora do Git; publique um `.env.example` com valores de mentira.

## 🧪 Laboratório: `sql-lab`, pasta `04-avancado`

Tempo estimado: 7 horas.

1. Crie a branch `feat/semana-22`.
2. Em `janelas.sql`, responda sobre a tabela `vendas`:
    - as 3 maiores vendas de cada cidade;
    - o total acumulado do mês, dia a dia;
    - a diferença do total de cada dia para o dia anterior.
3. Pegue a consulta mais difícil de ler que você já escreveu e refaça com 3 CTEs em `ctes.sql`. Prove com `EXCEPT` nos dois sentidos que nada mudou.
4. Remova os repetidos de `cadastro` das duas formas e trate o empate.

    ??? success "Uma solução para as 3 maiores vendas (abra só depois de tentar)"
        ```sql
        WITH total AS (
            SELECT id, cidade, quantidade * preco AS total
            FROM vendas
            WHERE preco IS NOT NULL
        ),
        ordenado AS (
            SELECT *, ROW_NUMBER() OVER (PARTITION BY cidade ORDER BY total DESC, id) AS posicao
            FROM total
        )
        SELECT cidade, posicao, id, total
        FROM ordenado
        WHERE posicao <= 3
        ORDER BY cidade, posicao;
        ```

        Para o acumulado, resuma por dia em uma CTE e só então use a janela, com `PARTITION BY` no mês.

5. Escreva no README quando usar CTE e quando usar janela, com as suas palavras.
6. Coloque o `compose.yaml` em `docker/`, junte o pull request e publique uma tag. A `v0.1.0` já foi usada na semana 19, então use `v0.2.0`.

**Desafio extra:** há dias sem venda? Se um dia falta, o `LAG` compara com o dia errado. Pesquise `generate_series` e monte um calendário para preencher os buracos.
