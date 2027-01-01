Esta semana junta tudo: consultas rápidas, cargas que podem falhar sem estragar nada e um livro de receitas para achar defeitos. É o rascunho dos testes do Atalaia.

As seções do PostgreSQL usam o banco da semana 23 ou o contêiner `pg-lab` da semana 20.

## `EXPLAIN`: ver o plano do banco

- 🎬 [Postgres Explain Explained](https://www.youtube.com/watch?v=P7EUFtjeAmI)
- 📄 [Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) (PostgreSQL, em inglês)

Você diz o que quer; o banco monta um **plano**. O `EXPLAIN` mostra esse plano, e o `EXPLAIN ANALYZE` roda a consulta e mede.

```sql title="PostgreSQL"
CREATE TABLE eventos AS
SELECT i AS id, i % 50000 AS cliente_id, 'evento ' || i AS texto
FROM generate_series(1, 1000000) AS t(i);
ANALYZE eventos;

EXPLAIN SELECT * FROM eventos WHERE cliente_id = 42;
```

O plano mostra um `Seq Scan`: o banco leu a tabela inteira para achar 20 linhas. Leia de dentro para fora, do trecho mais recuado para o menos. Compare as linhas **estimadas** com as **reais**: se diferem muito, o banco escolheu com informação velha, e o `ANALYZE` atualiza.

O `EXPLAIN ANALYZE` **executa de verdade**. Com um `DELETE`, ele apaga. Use dentro de uma transação e desfaça.

## Índices

- 🎬 [B-tree, Hash, GIN, GiST: guia de índices no PostgreSQL](https://www.youtube.com/watch?v=S9EFegGpQ8E)
- 📄 [Use The Index, Luke](https://use-the-index-luke.com/) (Markus Winand, em inglês) e [Indexes](https://www.postgresql.org/docs/current/indexes.html) (PostgreSQL, em inglês)

O índice do banco é como o do fim de um livro: em vez de ler tudo, você vai direto à página.

```sql title="PostgreSQL"
CREATE INDEX eventos_por_cliente ON eventos (cliente_id);
EXPLAIN SELECT * FROM eventos WHERE cliente_id = 42;
```

Agora o plano usa o índice, e a consulta deixa de ler um milhão de linhas. Mas todo índice tem preço: ocupa espaço e precisa ser atualizado a cada gravação. E nem sempre é usado:

- Uma função na coluna atrapalha: `WHERE lower(email) = 'ana@...'` não usa um índice em `email`.
- Se a consulta traz metade da tabela, ler tudo é mais rápido.
- Em um índice de `(cidade, dia)`, buscar só por `dia` aproveita pouco, como procurar em uma lista telefônica pelo primeiro nome.

**E no DuckDB?** Quase nunca você cria índices. Ele guarda por coluna e anota o menor e o maior valor de cada bloco, então pula blocos inteiros sem ler. Índices são para achar poucas linhas; bancos em colunas são para resumir muitas.

## Transações: tudo ou nada

- 🎬 [Transações de banco de dados: guia para entender o ACID](https://www.youtube.com/watch?v=QEY4BsW1GoA)
- 📄 [Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html) (tutorial do PostgreSQL) e [Concurrency Control](https://www.postgresql.org/docs/current/mvcc.html), em inglês

Transferir 50 reais são dois comandos: tirar de uma conta e pôr na outra. Se a luz acabar no meio, o dinheiro some. A **transação** junta os dois: ou valem ambos, ou nenhum.

```sql title="PostgreSQL"
CREATE TABLE contas (
    dono   TEXT PRIMARY KEY,
    saldo  NUMERIC(12, 2) NOT NULL CHECK (saldo >= 0)
);
INSERT INTO contas VALUES ('Ana', 100), ('Bruno', 20);

BEGIN;
UPDATE contas SET saldo = saldo - 50 WHERE dono = 'Ana';
-- aqui o programa cai, ou você percebe o erro
ROLLBACK;

SELECT dono, saldo FROM contas ORDER BY dono;
-- → Ana | 100.00
-- → Bruno | 20.00
```

Com `COMMIT` no lugar do `ROLLBACK`, as mudanças valem. As garantias formam a sigla **ACID**:

- **Atomicidade:** tudo ou nada.
- **Consistência:** as regras do banco continuam valendo no fim.
- **Isolamento:** duas transações ao mesmo tempo não se atrapalham.
- **Durabilidade:** depois do `COMMIT`, sobrevive à queda de energia.

O isolamento tem níveis. No padrão do PostgreSQL, `READ COMMITTED`, você só vê o que os outros já confirmaram, mas dois `SELECT` seguidos podem dar respostas diferentes, se alguém confirmou algo entre eles. Níveis mais altos evitam isso, e em troca o banco pode pedir para você tentar de novo.

**Experimente:** abra dois terminais no mesmo banco. No primeiro, `BEGIN` e um `UPDATE`, sem `COMMIT`. O que o segundo enxerga?

??? tip "Resposta"
    O valor antigo. Se ele tentar mudar **a mesma linha**, fica esperando até o primeiro confirmar ou desistir.

## Carga incremental e idempotência

- 🎬 [Upsert no PostgreSQL](https://www.youtube.com/watch?v=Iv6pcRV2kZs)
- 📄 [INSERT Statement](https://duckdb.org/docs/2.0/sql/statements/insert) (DuckDB, em inglês; veja a parte do `ON CONFLICT`)

**Carga incremental** traz só o que mudou, em vez de tudo. **Idempotente** é a operação que você pode repetir sem mudar o resultado, como apertar o botão do elevador duas vezes.

Isso importa porque cargas falham e são repetidas, muitas vezes por um robô de madrugada. Com um `INSERT` simples, repetir duplica. Com `ON CONFLICT`, a linha que já existe é atualizada:

<!-- rodar -->
```sql
CREATE OR REPLACE TABLE destino (
    id INTEGER PRIMARY KEY, valor DECIMAL(10, 2), atualizado TIMESTAMP
);
CREATE OR REPLACE TABLE lote AS FROM (VALUES
    (1, 10.00, TIMESTAMP '2026-01-01 08:00'),
    (2, 20.00, TIMESTAMP '2026-01-01 09:00')
) AS t(id, valor, atualizado);

INSERT INTO destino SELECT * FROM lote
ON CONFLICT (id) DO UPDATE
SET valor = excluded.valor, atualizado = excluded.atualizado
WHERE excluded.atualizado > destino.atualizado;

INSERT INTO destino SELECT * FROM lote
ON CONFLICT (id) DO UPDATE
SET valor = excluded.valor, atualizado = excluded.atualizado
WHERE excluded.atualizado > destino.atualizado;

SELECT COUNT(*), SUM(valor) FROM destino;
-- → 2 | 30.00
```

Rodou duas vezes, e continuam 2 linhas. `excluded` é a linha que estava tentando entrar. O `WHERE` impede que um lote antigo, reprocessado, apague um valor mais novo.

Para trazer só as novidades, muitos usam a **marca d'água**: buscar o que é mais novo que o último registro carregado. Cuidado com os atrasados, que chegam hoje com data de ontem. Releia alguns dias para trás; como a carga é idempotente, repetir não faz mal.

## Receitas de qualidade em SQL

- 🎬 [SQL Data Quality Checks](https://www.youtube.com/watch?v=1COGnFy0UMU)
- 📄 [Friendly SQL](https://duckdb.org/docs/lts/sql/dialect/friendly_sql) (DuckDB, em inglês: atalhos que deixam as receitas mais curtas)

A regra de ouro: **a receita devolve as linhas com defeito**. Zero linhas é sucesso. Assim, quem recebe o alerta já vê o que corrigir. Dados com defeitos plantados:

<!-- rodar -->
```sql title="data/defeitos.sql"
CREATE OR REPLACE TABLE vendas_ruins (id INTEGER, cliente_id INTEGER, email TEXT, valor DECIMAL(10, 2), dia DATE);
INSERT INTO vendas_ruins VALUES
    (1, 1, 'ana@loja.example',   100, '2026-01-01'),
    (2, 2, 'bruno.loja.example', 110, '2026-01-02'),
    (3, 9, 'caio@loja.example',   90, '2026-01-03'),
    (3, 1, 'ana@loja.example',   105, '2026-01-04'),
    (4, 2, NULL,                  95, '2026-01-05'),
    (5, 1, 'ana@loja.example',  9000, '2026-01-06');
```

**Nulos.** Conte também a porcentagem: 1 vazio em 6 é bem diferente de 1 em 6 milhões.

<!-- rodar -->
```sql title="receitas/01-nulos.sql"
SELECT COUNT(*) FILTER (WHERE email IS NULL) AS vazios,
    round(100.0 * COUNT(*) FILTER (WHERE email IS NULL) / COUNT(*), 1) AS porcentagem
FROM vendas_ruins;
-- → 1 | 16.7
```

**Duplicados.**

<!-- rodar -->
```sql title="receitas/02-duplicados.sql"
SELECT id, COUNT(*) AS vezes FROM vendas_ruins GROUP BY id HAVING COUNT(*) > 1;
-- → 3 | 2
```

**Formato.** Uma expressão regular simples pega o grosso. Só mandar uma mensagem prova que o e-mail existe.

<!-- rodar -->
```sql title="receitas/04-formatos.sql"
SELECT id, email FROM vendas_ruins
WHERE NOT regexp_full_match(email, '[^@\s]+@[^@\s]+\.[^@\s]+');
-- → 2 | bruno.loja.example
```

O e-mail vazio da linha 4 não apareceu, por causa dos três valores. Cada receita cuida de um defeito, e o README deve avisar disso.

**Valores fora do comum.** A média é puxada pelo próprio valor estranho. Prefira os **quartis**: meça a distância entre o quarto de baixo e o quarto de cima, e desconfie do que passa de uma vez e meia essa distância.

<!-- rodar -->
```sql title="receitas/06-outliers.sql"
WITH limites AS (
    SELECT quantile_cont(valor, 0.25) AS q1, quantile_cont(valor, 0.75) AS q3
    FROM vendas_ruins
)
SELECT v.id, v.valor
FROM vendas_ruins AS v, limites AS l
WHERE v.valor < l.q1 - 1.5 * (l.q3 - l.q1)
   OR v.valor > l.q3 + 1.5 * (l.q3 - l.q1);
-- → 5 | 9000.00
```

Incomum não quer dizer errado: pode ser um cliente grande. Esta receita pede uma **olhada**, não uma correção automática.

## 🧪 Laboratório: `sql-data-quality-cookbook`

Tempo estimado: 9 horas. É o checkpoint da trilha.

1. Crie o repositório com as pastas `receitas/` e `data/`. Os dados são sintéticos, com defeitos que **você** plantou. Anote cada um: é o seu gabarito.
2. Escreva 30 receitas, 5 em cada arquivo:

    | Arquivo | Ideias |
    |---|---|
    | `01-nulos.sql` | Vazios por coluna, texto em branco, texto `'NULL'` ou `'N/A'` |
    | `02-duplicados.sql` | Chave repetida, linha inteira repetida, mesmo e-mail com maiúsculas diferentes |
    | `03-orfaos.sql` | Pedido sem cliente, pedido sem item, item sem produto |
    | `04-formatos.sql` | E-mail, CEP, UF, data no futuro |
    | `05-consistencia.sql` | Total diferente da soma dos itens, entrega antes do pedido |
    | `06-outliers.sql` | Quartis, valor negativo, dia com muito menos linhas que o anterior |

3. Cada receita começa com um cabeçalho:

    ```sql
    -- Problema: pedido aponta para um cliente que não existe
    -- Como ler: cada linha é um pedido órfão; zero linhas é sucesso
    -- Para adaptar: troque as tabelas e a coluna do ON
    SELECT p.id, p.cliente_id
    FROM pedidos AS p
    ANTI JOIN clientes AS c ON c.id = p.cliente_id;
    -- → 105 | 9
    ```

4. **Teste as receitas nos dois sentidos.** Nos dados com defeito, cada uma acha exatamente o que está no gabarito. Nos dados limpos, não acha nada.
5. Compare o `EXPLAIN` antes e depois do índice no PostgreSQL. Coloque os dois planos e os tempos no README.
6. Escreva a carga que roda duas vezes e a transferência interrompida, em `extras/`.
7. Monte o índice "problema → receita", publique a `v0.1.0` e escreva o post "30 consultas SQL para checar a qualidade dos dados".

**Desafio extra:** as receitas repetem muito código e só mudam os nomes. Pense em como um programa em Python geraria o SQL a partir de um YAML como o da semana 14. Essa é a ideia central do Atalaia.
