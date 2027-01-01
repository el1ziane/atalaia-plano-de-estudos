Até aqui você escreveu o passo a passo: abra o arquivo, percorra as linhas, some. Em SQL você só descreve **o que quer**, e o banco escolhe o caminho.

## `SELECT` e o DuckDB

- 🎬 [Curso SQL para iniciantes](https://www.youtube.com/watch?v=6M-jFECiHog)
- 🎬 [DuckDB: introdução](https://www.youtube.com/watch?v=C2WNp2eRF70) (sobre o programa que você vai instalar)
- 📄 [Introduction to SQL](https://sqlbolt.com/) (SQLBolt, em inglês: lições curtas com exercícios no navegador) e [DuckDB CLI](https://duckdb.org/docs/2.0/clients/cli/overview) (documentação oficial, em inglês)

O **DuckDB** é um banco que cabe em um único programa, sem servidor para configurar. Ele foi feito para análise: lê só as colunas pedidas e usa todos os núcleos do processador. Por isso é a escolha do Atalaia para muitos dados.

Instale pela [página oficial](https://duckdb.org/), que mostra o comando do seu sistema. Depois, crie um banco em arquivo:

```bash
duckdb loja.duckdb
```

Digite `.help` para ver os comandos do programa e `.quit` para sair. Os comandos com ponto são do DuckDB; o resto é SQL e termina com `;`.

Estas duas tabelas acompanham você até a semana 24. Todos os dados são inventados:

<!-- rodar -->
```sql title="data/criar.sql"
CREATE OR REPLACE TABLE clientes (id INTEGER, nome TEXT, cidade TEXT);
INSERT INTO clientes VALUES
    (1, 'Ana', 'Recife'), (2, 'Bruno', 'Natal'),
    (3, 'Carla', NULL),   (4, 'Davi', 'Recife');

CREATE OR REPLACE TABLE pedidos (
    id INTEGER, cliente_id INTEGER, dia DATE, valor DECIMAL(10, 2), cupom TEXT
);
INSERT INTO pedidos VALUES
    (101, 1, '2026-01-05', 120.00, 'VERAO'),
    (102, 1, '2026-01-20',  80.00, NULL),
    (103, 2, '2026-02-03', 200.00, NULL),
    (104, 3, '2026-02-10',  50.00, 'VERAO'),
    (105, 9, '2026-02-15',  90.00, NULL),
    (106, 2, '2026-03-01',  NULL,  'FRETE');
```

Salve o arquivo e rode dentro do DuckDB com `.read data/criar.sql`. Agora pergunte:

<!-- rodar -->
```sql
SELECT nome, cidade FROM clientes;
-- → Ana | Recife
-- → Bruno | Natal
-- → Carla | NULL
-- → Davi | Recife
```

`SELECT *` traz todas as colunas. É prático para explorar, mas em consultas que ficam, escreva os nomes: a consulta fica clara e o banco lê menos dados.

**Experimente:** mostre o `id` e o `valor` dos pedidos, chamando a segunda coluna de `total`.

??? tip "Resposta"
    <!-- rodar -->
    ```sql
    SELECT id, valor AS total FROM pedidos;
    ```

## `WHERE`: escolher linhas

- 🎬 [Consultas SQL na prática: SELECT, DISTINCT, WHERE e LIMIT](https://www.youtube.com/watch?v=DUYnl5CS0Po)
- 📄 [Queries with constraints](https://sqlbolt.com/lesson/select_queries_with_constraints) (SQLBolt, em inglês)

<!-- rodar -->
```sql
SELECT id, valor FROM pedidos
WHERE valor >= 80 AND dia < '2026-02-01';
-- → 101 | 120.00
-- → 102 | 80.00
```

- Texto usa aspas **simples**: `'Recife'`. Aspas duplas são para nomes de colunas.
- `IN ('Recife', 'Natal')` compara com uma lista.
- `BETWEEN 50 AND 100` inclui as duas pontas.
- `LIKE 'A%'` procura textos que começam com A. O `%` vale por qualquer coisa.

Misturou `AND` e `OR`? Use parênteses. O `AND` é resolvido primeiro, e o resultado pode surpreender.

**Experimente:** encontre os clientes de Recife cujo nome começa com A.

??? tip "Resposta"
    <!-- rodar -->
    ```sql
    SELECT nome FROM clientes WHERE cidade = 'Recife' AND nome LIKE 'A%';
    -- → Ana
    ```

## `ORDER BY` e `LIMIT`

- 🎬 [Curso completo de SQL com PostgreSQL, parte sobre ordenar uma lista de registros](https://www.youtube.com/watch?v=9cAKQWodpvM)
- 📄 [Filtering and sorting Query results](https://sqlbolt.com/lesson/filtering_sorting_query_results) (SQLBolt, em inglês)

<!-- rodar -->
```sql
SELECT id, valor FROM pedidos
ORDER BY valor DESC NULLS LAST, id
LIMIT 2;
-- → 103 | 200.00
-- → 101 | 120.00
```

`DESC` é do maior para o menor. `NULLS LAST` deixa os vazios no fim; sem ele, cada banco decide de um jeito.

**Sem `ORDER BY`, não existe ordem garantida.** O banco pode devolver as linhas em qualquer sequência, e um `LIMIT 2` sem ordem traz duas linhas quaisquer. O `id` no fim serve de desempate, para o resultado ser sempre o mesmo.

## `NULL` não é zero

- 🎬 [Como lidar com NULL no SQL](https://www.youtube.com/watch?v=Nf3PXc3GVaI)
- 📄 [A short note on NULLs](https://sqlbolt.com/lesson/select_queries_with_nulls) (SQLBolt) e [NULL Values](https://duckdb.org/docs/2.0/sql/data_types/nulls) (DuckDB), em inglês

`NULL` quer dizer **"não sei"**. Não é zero nem texto vazio. E comparar com "não sei" dá "não sei":

<!-- rodar -->
```sql
SELECT 1 = 1, 1 = 2, 1 = NULL, NULL = NULL;
-- → true | false | NULL | NULL
```

É a **lógica de três valores**: verdadeiro, falso e desconhecido. O `WHERE` só deixa passar o verdadeiro. Veja a linha que some sem aviso:

<!-- rodar -->
```sql
SELECT id FROM pedidos WHERE cupom <> 'VERAO';
-- → 106
```

Os pedidos 102, 103 e 105 não têm cupom e deveriam aparecer. Eles sumiram porque `NULL <> 'VERAO'` é desconhecido. O certo:

<!-- rodar -->
```sql
SELECT id FROM pedidos WHERE cupom <> 'VERAO' OR cupom IS NULL ORDER BY id;
-- → 102
-- → 103
-- → 105
-- → 106
```

Existe também `cupom IS DISTINCT FROM 'VERAO'`, que faz as duas coisas. Para trocar vazios por um valor, use `COALESCE(cupom, 'sem cupom')`.

Isso importa muito para o Atalaia: um teste de qualidade que ignora os `NULL` diz "tudo certo" quando não está.

**Experimente:** `COUNT(*)` conta linhas e `COUNT(valor)` conta valores preenchidos. O que esta consulta devolve?

<!-- rodar -->
```sql
SELECT COUNT(*), COUNT(valor), COUNT(*) - COUNT(valor) AS vazios FROM pedidos;
```

??? tip "Resposta"
    `6 | 5 | 1`. A diferença é a quantidade de vazios, o teste de completude mais simples que existe.

## Leitura paralela G1: o que é qualidade de dados

- 🎬 [Qualidade dos dados, suas dimensões e aplicações na governança](https://www.youtube.com/watch?v=7dw7D6j8TzI)
- 📄 [What Are Data Quality Dimensions?](https://www.ibm.com/think/topics/data-quality-dimensions) (IBM, em inglês)

Um dado é bom quando serve para o uso que se faz dele. Para conferir, separamos a pergunta em **dimensões**:

| Dimensão | Pergunta | Exemplo na loja |
|---|---|---|
| Completude | Falta alguma coisa? | Pedido 106 sem valor |
| Unicidade | Algo está repetido? | Dois clientes com o mesmo `id` |
| Validade | O formato está certo? | Data `2026-02-30` |
| Consistência | As fontes concordam? | Total do pedido diferente da soma dos itens |
| Atualidade | Está em dia? | Última carga há três dias |
| Acurácia | Bate com a realidade? | Ana mudou de cidade e ninguém atualizou |
| Integridade | As ligações existem? | Pedido 105 aponta para o cliente 9, que não existe |

A acurácia é a mais difícil: nenhum SQL sabe onde a Ana mora de verdade. As outras viram consultas, e é isso que você vai fazer na semana 24.

**Entrega:** a nota `G1`, com um exemplo seu para cada dimensão e o que custaria não perceber cada defeito.

## 🧪 Laboratório: `sql-lab`

Tempo estimado: 7 horas.

1. Crie o repositório público com README, licença e `.gitignore`. Acrescente `*.duckdb` ao `.gitignore`: guarde o script que cria os dados, não o banco.
2. Salve o `data/criar.sql` e crie um conjunto maior, para as perguntas ficarem interessantes:

    ```sql title="data/vendas.sql"
    CREATE OR REPLACE TABLE vendas AS
    SELECT
        i AS id,
        DATE '2026-01-01' + CAST(i * 7 % 365 AS INTEGER) AS dia,
        ['Recife', 'Natal', 'Belém', 'Manaus'][1 + i * 13 % 4] AS cidade,
        ['livro', 'caneca', 'camiseta'][1 + i * 5 % 3] AS produto,
        1 + i % 5 AS quantidade,
        CASE WHEN i % 50 = 0 THEN NULL ELSE 10 + i % 90 END AS preco
    FROM range(10000) AS t(i);
    ```

    A tabela tem 10 mil linhas inventadas, sempre iguais. Se preferir um conjunto público, anote a origem e a licença no README.

3. Escreva primeiro 10 perguntas em português. Exemplos: "quais vendas de Belém tiveram 5 unidades?", "quais são as 10 vendas mais caras?", "quantas vendas estão sem preço?".
4. Traduza cada uma e chegue a 30 consultas, com a pergunta em um comentário:

    ```sql title="01-basico/consultas.sql"
    -- 01. Quantas vendas estão sem preço?
    SELECT COUNT(*) FROM vendas WHERE preco IS NULL;
    -- → 200
    ```

5. Inclua 5 consultas em que o `NULL` muda o resultado e explique o motivo.
6. Rode o arquivo inteiro de uma vez. Assim você prova que ele funciona do zero:

    ```bash
    duckdb loja.duckdb -f 01-basico/consultas.sql
    ```

7. Escreva o README e publique com a tag `v0.1.0`.

**Desafio extra:** salve a tabela em CSV e em Parquet com `COPY vendas TO 'vendas.parquet'` e compare o tamanho dos dois arquivos.
