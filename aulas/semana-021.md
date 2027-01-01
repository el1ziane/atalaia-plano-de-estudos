Os dados moram em tabelas separadas: o cliente em uma, o pedido em outra. O `JOIN` junta as duas por uma coluna em comum. É a ferramenta mais usada do SQL e também a que mais produz número errado em silêncio.

Rode `.read data/criar.sql` para começar.

## `JOIN`: juntar tabelas

- 🎬 [Entendendo os tipos de joins no SQL](https://www.youtube.com/watch?v=MGhHHuD07Io)
- 📄 [Multi-table queries with JOINs](https://sqlbolt.com/lesson/select_queries_with_joins) e [OUTER JOINs](https://sqlbolt.com/lesson/select_queries_with_outer_joins) (SQLBolt, em inglês)

<!-- rodar -->
```sql
SELECT p.id, c.nome, p.valor
FROM pedidos AS p
JOIN clientes AS c ON c.id = p.cliente_id
ORDER BY p.id;
-- → 101 | Ana | 120.00
-- → 102 | Ana | 80.00
-- → 103 | Bruno | 200.00
-- → 104 | Carla | 50.00
-- → 106 | Bruno | NULL
```

`p` e `c` são apelidos. Repare no que **faltou**: o pedido 105, porque o cliente 9 não existe, e o cliente Davi, que nunca comprou. O `JOIN` simples, ou *inner*, só mostra quem tem par.

| Tipo | O que mantém |
|---|---|
| `JOIN` | Só quem tem par nas duas tabelas |
| `LEFT JOIN` | Tudo da esquerda; sem par, as colunas da direita vêm `NULL` |
| `FULL JOIN` | Tudo das duas |
| `SEMI JOIN` | Linhas da esquerda que têm par, sem trazer colunas da direita |
| `ANTI JOIN` | Linhas da esquerda que **não** têm par |

<!-- rodar -->
```sql
SELECT c.nome, COUNT(p.id) AS pedidos
FROM clientes AS c
LEFT JOIN pedidos AS p ON p.cliente_id = c.id
GROUP BY c.nome ORDER BY c.nome;
-- → Ana | 2
-- → Bruno | 2
-- → Carla | 1
-- → Davi | 0
```

Aqui o `COUNT(p.id)` importa. Com `COUNT(*)`, Davi apareceria com 1, porque a linha dele existe, só que vazia.

**Uma armadilha:** um filtro da tabela da direita colocado no `WHERE` transforma o `LEFT JOIN` em `JOIN` comum.

<!-- rodar -->
```sql
SELECT c.nome, p.id
FROM clientes AS c
LEFT JOIN pedidos AS p ON p.cliente_id = c.id AND p.dia >= '2026-03-01'
ORDER BY c.nome;
-- → Ana | NULL
-- → Bruno | 106
-- → Carla | NULL
-- → Davi | NULL
```

Com a data no `ON`, todos os clientes continuam. Mova a condição para o `WHERE` e só Bruno sobra.

## `ANTI JOIN`: achar os órfãos

- 🎬 [Entendendo os tipos de joins no SQL](https://www.youtube.com/watch?v=MGhHHuD07Io) (o mesmo do tópico anterior; o ANTI JOIN está no texto abaixo)
- 📄 [FROM and JOIN Clauses](https://duckdb.org/docs/2.0/sql/query_syntax/from) (DuckDB, em inglês)

**Órfão** é a linha que aponta para algo que não existe. Dois jeitos de achar:

<!-- rodar -->
```sql
SELECT p.id, p.cliente_id
FROM pedidos AS p
LEFT JOIN clientes AS c ON c.id = p.cliente_id
WHERE c.id IS NULL;
-- → 105 | 9
```

<!-- rodar -->
```sql
SELECT id, cliente_id
FROM pedidos
ANTI JOIN clientes ON clientes.id = pedidos.cliente_id;
-- → 105 | 9
```

O segundo diz exatamente o que você quer. O PostgreSQL não tem a palavra `ANTI JOIN`; lá se escreve com `NOT EXISTS`, que também funciona no DuckDB:

<!-- rodar -->
```sql
SELECT id, cliente_id FROM pedidos AS p
WHERE NOT EXISTS (SELECT 1 FROM clientes AS c WHERE c.id = p.cliente_id);
-- → 105 | 9
```

**Evite `NOT IN` com subconsulta.** Se a lista tiver um único `NULL`, ele não devolve nada, por causa da lógica de três valores:

<!-- rodar -->
```sql
SELECT id FROM pedidos WHERE cliente_id NOT IN (SELECT unnest([1, 2, 3, NULL]));
-- → (nenhuma linha)
```

O pedido 105 sumiu do relatório de erros, e o relatório parece perfeito.

## Cardinalidade: quando o `JOIN` multiplica linhas

- 🎬 [Entendendo os tipos de joins no SQL](https://www.youtube.com/watch?v=MGhHHuD07Io) (revisão; a multiplicação de linhas está no texto abaixo)
- 📄 [Joins Between Tables](https://www.postgresql.org/docs/current/tutorial-join.html) (PostgreSQL, em inglês)

**Cardinalidade** é quantas linhas de um lado combinam com quantas do outro. Um cliente tem muitos pedidos: 1 para N. Tudo bem. O problema começa quando você junta duas listas que são "muitos":

<!-- rodar -->
```sql
CREATE OR REPLACE TABLE pagamentos (pedido_id INTEGER, pago DECIMAL(10, 2));
INSERT INTO pagamentos VALUES (101, 60), (101, 60), (102, 80);

SELECT SUM(p.valor) AS vendido
FROM pedidos AS p
JOIN pagamentos AS g ON g.pedido_id = p.id;
-- → 320.00
```

Os pedidos 101 e 102 somam 200, não 320. O 101 foi pago em duas parcelas, então apareceu duas vezes, e o valor dele foi somado em dobro. Nenhum erro na tela.

O conserto é **resumir antes de juntar**, para cada lado ter uma linha por pedido:

<!-- rodar -->
```sql
SELECT SUM(p.valor) AS vendido, SUM(g.pago) AS recebido
FROM pedidos AS p
JOIN (
    SELECT pedido_id, SUM(pago) AS pago
    FROM pagamentos GROUP BY pedido_id
) AS g ON g.pedido_id = p.id;
-- → 200.00 | 200.00
```

`DISTINCT` parece resolver, mas esconde o problema: dois pedidos diferentes de mesmo valor também virariam um.

**O hábito que protege você:** antes do `JOIN`, pergunte "a coluna é única do outro lado?". Confira com o teste de repetidos da semana 20. Depois, compare a quantidade de linhas.

**Experimente:** quantas linhas tem `pedidos LEFT JOIN pagamentos`? Pense antes de rodar.

??? tip "Resposta"
    <!-- rodar -->
    ```sql
    SELECT COUNT(*) FROM pedidos AS p LEFT JOIN pagamentos AS g ON g.pedido_id = p.id;
    -- → 7
    ```
    São 6 pedidos, e o 101 conta duas vezes.

## Leitura paralela G2: regras, SLAs e contratos

- 🎬 [Aprenda de vez SLI, SLO e SLA](https://www.youtube.com/watch?v=JQTaWPEE80w)
- 📄 [Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) (livro de SRE do Google, em inglês) e [Data Contracts](https://martinfowler.com/articles/data-contracts.html) (site do Martin Fowler, em inglês)

Quem decide se o dado está bom é o **uso**. Escreva essa decisão:

- **Regra de negócio:** "todo pedido tem um cliente que existe".
- **Severidade:** o que fazer se falhar. Um aviso, ou parar tudo?
- **SLI**, o indicador: "99,2% dos pedidos de hoje têm cliente".
- **SLO**, a meta interna: "queremos 99,5%".
- **SLA**, o acordo com quem usa, com consequência: "abaixo de 99%, corrigimos em 4 horas".
- **Contrato de dados:** o documento em que quem produz promete colunas, tipos, regras e prazos a quem consome.

Uma meta de 100% parece boa, mas transforma cada linha torta em emergência. Em pouco tempo, ninguém lê mais os alertas.

**Entrega:** a nota `G2`, com três regras da loja, cada uma com severidade e meta, e o motivo da sua escolha.

## 🧪 Laboratório: `sql-lab`, pasta `03-joins`

Tempo estimado: 7 horas.

1. Crie a branch `feat/semana-21`.
2. Acrescente a `data/criar.sql` as tabelas `pagamentos` e `itens`, em que cada pedido tem de um a três itens. Inclua de propósito um item de um pedido que não existe.
3. Em `consultas.sql`, escreva pelo menos 3 perguntas para cada tipo de `JOIN`.
4. Em `join-duplicando.md`, conte a história do erro: a pergunta, a consulta errada, o número errado, como você percebeu e a correção.
5. Faça uma tabela com 5 joins:

    | Consulta | Linhas antes | Eu esperava | Aconteceu |
    |---|---|---|---|
    | `pedidos JOIN clientes` | 6 | 6 | 5 |

    O exercício é a coluna "eu esperava". Preencha antes de rodar.

6. Ache os órfãos com `LEFT JOIN` e com `ANTI JOIN`. Prove que o resultado é igual:

    ??? success "Uma prova (abra só depois de tentar)"
        ```sql
        CREATE OR REPLACE VIEW orfaos_a AS
            SELECT p.id FROM pedidos AS p LEFT JOIN clientes AS c ON c.id = p.cliente_id WHERE c.id IS NULL;
        CREATE OR REPLACE VIEW orfaos_b AS
            SELECT id FROM pedidos ANTI JOIN clientes ON clientes.id = pedidos.cliente_id;

        SELECT
            (SELECT COUNT(*) FROM (FROM orfaos_a EXCEPT FROM orfaos_b)) AS so_no_a,
            (SELECT COUNT(*) FROM (FROM orfaos_b EXCEPT FROM orfaos_a)) AS so_no_b;
        -- → 0 | 0
        ```

        O `EXCEPT` é assunto da semana que vem: ele mostra o que há no primeiro e falta no segundo.

7. Escreva a seção "Armadilhas de JOIN" no README e junte o pull request.

**Desafio extra:** escreva uma consulta que receba uma tabela e uma coluna e responda "é seguro usar esta coluna do lado único de um `JOIN`?". Pense em repetidos **e** em vazios.
