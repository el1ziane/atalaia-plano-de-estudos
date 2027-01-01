Na semana passada, cada linha da resposta vinha de uma linha da tabela. Agora muitas linhas viram uma: um total, uma média, uma contagem.

Rode `.read data/criar.sql` para ter as tabelas `clientes` e `pedidos`, e `.read data/vendas.sql` para a tabela `vendas`.

## `GROUP BY`: um resumo por grupo

- 🎬 [Como usar GROUP BY, HAVING e CASE em consultas SQL](https://www.youtube.com/watch?v=VRPsBvN4hyY)
- 📄 [Queries with aggregates, parte 1](https://sqlbolt.com/lesson/select_queries_with_aggregates) (SQLBolt, em inglês)

Imagine separar as notas fiscais em pilhas, uma por cliente, e anotar o total em cima de cada pilha:

<!-- rodar -->
```sql
SELECT cliente_id, COUNT(*) AS pedidos, SUM(valor) AS total
FROM pedidos
GROUP BY cliente_id
ORDER BY cliente_id;
-- → 1 | 2 | 200.00
-- → 2 | 2 | 200.00
-- → 3 | 1 | 50.00
-- → 9 | 1 | 90.00
```

A regra: toda coluna do `SELECT` ou está no `GROUP BY` ou está dentro de uma função como `SUM`, `AVG`, `MIN`, `MAX` ou `COUNT`. Se cada pilha tem várias datas, qual o banco mostraria?

As funções **ignoram os `NULL`**. O cliente 2 tem dois pedidos, mas só um com valor. A média dele é 200, não 100:

<!-- rodar -->
```sql
SELECT AVG(valor), SUM(valor) / COUNT(*) FROM pedidos WHERE cliente_id = 2;
-- → 200.0 | 100.0
```

Nenhuma das duas está errada. Elas respondem a perguntas diferentes, e o seu comentário deve dizer qual.

**Experimente:** conte quantos clientes diferentes compraram.

??? tip "Resposta"
    <!-- rodar -->
    ```sql
    SELECT COUNT(DISTINCT cliente_id) FROM pedidos;
    -- → 4
    ```

## `HAVING`: filtrar os grupos

- 🎬 [Como usar GROUP BY, HAVING e CASE em consultas SQL](https://www.youtube.com/watch?v=VRPsBvN4hyY) (o mesmo do tópico anterior)
- 🎬 [Entendendo GROUP BY, HAVING e DISTINCT](https://www.youtube.com/watch?v=kkYpqKZ4dUU) (outra explicação)
- 📄 [Queries with aggregates, parte 2](https://sqlbolt.com/lesson/select_queries_with_aggregates_pt_2) e [ordem de execução](https://sqlbolt.com/lesson/select_queries_order_of_execution) (SQLBolt, em inglês)

`WHERE` escolhe **linhas antes** de agrupar. `HAVING` escolhe **grupos depois**.

<!-- rodar -->
```sql
SELECT cliente_id, SUM(valor) AS total
FROM pedidos
WHERE dia >= '2026-01-10'
GROUP BY cliente_id
HAVING SUM(valor) > 80
ORDER BY cliente_id;
-- → 2 | 200.00
-- → 9 | 90.00
```

O cliente 1 saiu: sem o pedido de 5 de janeiro, o total dele é exatamente 80.

O banco pensa nesta ordem: `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`, `LIMIT`. Ela explica quase todo erro de "coluna não existe".

**Um teste de qualidade que você vai usar sempre:** achar repetidos é agrupar e ficar com os grupos maiores que 1.

<!-- rodar -->
```sql
SELECT cliente_id, COUNT(*) AS vezes
FROM pedidos
GROUP BY cliente_id
HAVING COUNT(*) > 1
ORDER BY cliente_id;
-- → 1 | 2
-- → 2 | 2
```

## `CASE`: o `if` do SQL

- 🎬 [Como usar GROUP BY, HAVING e CASE em consultas SQL](https://www.youtube.com/watch?v=VRPsBvN4hyY) (o mesmo do primeiro tópico)
- 📄 [CASE Expression](https://duckdb.org/docs/2.0/sql/expressions/case) (DuckDB, em inglês)

<!-- rodar -->
```sql
SELECT id,
    CASE
        WHEN valor IS NULL THEN 'sem valor'
        WHEN valor >= 100 THEN 'alto'
        ELSE 'comum'
    END AS faixa
FROM pedidos ORDER BY id;
-- → 101 | alto
-- → 102 | comum
-- → 103 | alto
-- → 104 | comum
-- → 105 | comum
-- → 106 | sem valor
```

Vale a primeira condição verdadeira, de cima para baixo. Trate o `NULL` primeiro; senão ele cai no `ELSE` e vira "comum".

Dentro de um `SUM`, o `CASE` conta vários casos em uma leitura só. É mais rápido do que uma consulta para cada caso:

<!-- rodar -->
```sql
SELECT
    COUNT(*) AS linhas,
    SUM(CASE WHEN valor IS NULL THEN 1 ELSE 0 END) AS sem_valor,
    COUNT(*) FILTER (WHERE cupom IS NULL) AS sem_cupom
FROM pedidos;
-- → 6 | 1 | 3
```

`FILTER` faz o mesmo de forma mais curta e funciona no DuckDB e no PostgreSQL.

## Textos, datas e fuso horário

- 🎬 [Manipulação de datas e timestamps em PostgreSQL](https://www.youtube.com/watch?v=WXufalEBaII)
- 📄 [Timestamp with Time Zone Functions](https://duckdb.org/docs/2.0/sql/functions/timestamptz) (DuckDB, em inglês)

Textos vindos de formulários chegam bagunçados. Limpe antes de agrupar, ou `Recife` e ` recife ` viram duas cidades:

<!-- rodar -->
```sql
SELECT lower(trim('  Recife ')), upper('pe'), length('ação');
-- → recife | PE | 4
```

Para resumir por mês, corte a data no primeiro dia dele:

<!-- rodar -->
```sql
SELECT date_trunc('month', dia)::DATE AS mes, SUM(valor) AS total
FROM pedidos GROUP BY mes ORDER BY mes;
-- → 2026-01-01 | 200.00
-- → 2026-02-01 | 340.00
-- → 2026-03-01 | NULL
```

Março mostra `NULL`, não zero: a soma só de vazios é "não sei".

**Fuso horário.** Uma venda às 22h30 de 31 de janeiro em Brasília já é 1º de fevereiro em Londres. Por isso a regra é: **guarde em UTC, mostre no horário local**. UTC é o horário de referência do mundo. O tipo certo é `TIMESTAMPTZ`, que marca um instante exato:

```sql
SELECT
    TIMESTAMPTZ '2026-02-01 01:30:00+00' AT TIME ZONE 'America/Sao_Paulo' AS em_brasilia,
    CAST(TIMESTAMPTZ '2026-02-01 01:30:00+00' AT TIME ZONE 'America/Sao_Paulo' AS DATE) AS dia_local;
-- → 2026-01-31 22:30:00 | 2026-01-31
```

Converta para o horário local **antes** de cortar por dia ou mês. Do contrário, as vendas da noite caem no dia seguinte e o relatório não fecha. Use o nome do lugar, `America/Sao_Paulo`, e não `-03:00`: as regras de horário de verão mudam, e o nome acompanha.

## Prática paralela D1: Docker e PostgreSQL

- 🎬 [Docker do zero ao Compose, parte 1](https://www.youtube.com/watch?v=GkMJJkWRgBQ)
- 📄 [Docker: Get started](https://docs.docker.com/get-started/) (documentação oficial, em inglês) e [imagem do PostgreSQL](https://hub.docker.com/_/postgres)

O Docker roda programas em **contêineres**: caixas isoladas que já vêm com tudo o que o programa precisa. A **imagem** é a receita; o contêiner é o bolo pronto. Você ganha um PostgreSQL sem instalar nada no sistema e, para jogar fora, basta apagar a caixa.

```bash
docker run --name pg-lab -d \
  -e POSTGRES_PASSWORD=senha-so-para-estudo \
  -p 127.0.0.1:5432:5432 \
  -v dados_pg:/var/lib/postgresql \
  postgres:18
```

- `-d` deixa rodando no fundo.
- `-p` liga a porta 5432 do seu computador à do contêiner. O `127.0.0.1` impede que outros da rede entrem.
- `-v` guarda os dados em um **volume**, que sobrevive ao contêiner. Desde a versão 18, a imagem usa `/var/lib/postgresql`; tutoriais antigos mostram `/var/lib/postgresql/data`.

```bash
docker ps                                 # o que está rodando
docker logs pg-lab                        # o que ele escreveu
docker exec -it pg-lab psql -U postgres   # entrar no banco
docker stop pg-lab                        # parar; start volta com os dados
```

O DuckDB consegue consultar o PostgreSQL direto. No terminal dele:

```sql title="só com o PostgreSQL rodando"
INSTALL postgres;
LOAD postgres;
ATTACH 'host=localhost user=postgres password=senha-so-para-estudo dbname=postgres' AS pg (TYPE postgres);
CREATE TABLE pg.clientes AS SELECT * FROM clientes;
SELECT COUNT(*) FROM pg.clientes;
```

Guarde esta ideia: o PostgreSQL cuida do dia a dia do sistema, uma linha por vez; o DuckDB cuida da análise, milhões de linhas por vez.

## 🧪 Laboratório: `sql-lab`, pasta `02-agregacoes`

Tempo estimado: 7 horas.

1. Crie a branch `feat/semana-20`.
2. Escreva 30 consultas de agregação sobre `vendas`. Comece por contagens, siga para somas por cidade e por produto e termine com `CASE` e `HAVING`.
3. Escreva a mesma pergunta com `WHERE` e com `HAVING`. Em `notas.md`, explique por que os resultados são iguais ou diferentes.
4. Monte o resumo mensal com total, média e participação de cada mês no ano:

    ??? success "Uma solução (abra só depois de tentar)"
        ```sql
        SELECT
            date_trunc('month', dia)::DATE AS mes,
            SUM(quantidade * preco) AS total,
            round(AVG(quantidade * preco), 2) AS media,
            round(100.0 * SUM(quantidade * preco)
                / (SELECT SUM(quantidade * preco) FROM vendas), 2) AS porcentagem
        FROM vendas
        GROUP BY mes
        ORDER BY mes;
        ```

        A consulta entre parênteses calcula o total do ano. Na semana 22 você faz isso com uma função de janela.

5. Confira: a soma das porcentagens dá 100? Uma diferença de centésimos vem do arredondamento; uma diferença maior é erro.
6. Atualize o índice do README, abra o pull request, revise e junte.

**Desafio extra:** o resumo ignora as vendas sem preço sem avisar. Acrescente uma coluna que mostre quantas são por mês.
