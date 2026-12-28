Você já sabe perguntar. Agora vai decidir **como guardar**. Um bom modelo deixa certos erros impossíveis, e o teste de qualidade mais barato é o que o próprio banco faz.

## Normalização: cada fato em um lugar só

- 🎬 [Normalização de dados: 1FN, 2FN e 3FN](https://www.youtube.com/watch?v=TOFZQ5wm1UI)
- 📄 [Descrição da normalização do banco de dados](https://learn.microsoft.com/pt-br/troubleshoot/office/access/database-normalization-description) (Microsoft, em português)

Veja esta planilha de pedidos:

| pedido | cliente | cidade | produtos |
|---|---|---|---|
| 101 | Ana | Recife | livro, caneca |
| 102 | Ana | Olinda | livro |

Onde mora a Ana? A cidade foi escrita duas vezes, e as duas discordam. E como somar os livros, se estão dentro de um texto? A **normalização** resolve em três passos:

1. **Um valor por célula.** "livro, caneca" vira duas linhas em uma tabela de itens.
2. **Cada coluna depende da chave inteira.** Em `itens(pedido, produto, nome_do_produto)`, o nome depende só do produto. Vai para a tabela de produtos.
3. **Nenhuma coluna depende de outra que não é chave.** A cidade depende do cliente, não do pedido. Vai para a tabela de clientes.

O resumo: **cada fato em um lugar só**. Mudou a cidade da Ana? Uma linha.

Há exceções de propósito. O preço do produto muda, mas o preço **daquela venda**, não. Guarde o preço no item: são dois fatos diferentes, com o mesmo nome.

## Chaves e tipos de dados

- 🎬 [Modelagem de dados: chave primária, estrangeira e outras](https://www.youtube.com/watch?v=sbIT5UXTEg8)
- 📄 [Foreign Keys](https://www.postgresql.org/docs/current/tutorial-fk.html) e [tipos de dados](https://www.postgresql.org/docs/current/datatype.html) (PostgreSQL, em inglês)

- **Chave primária** (`PRIMARY KEY`): identifica a linha. É única e nunca vazia.
- **Chave estrangeira** (`REFERENCES`): aponta para a chave de outra tabela. O banco recusa o pedido 105, do cliente que não existe. Os órfãos da semana 21 somem.

Para a chave, prefira um número sem significado. E-mail e CPF parecem bons, mas mudam, chegam com erro de digitação e são dados pessoais espalhados por todas as tabelas.

| Guardar | Tipo no PostgreSQL | Evite |
|---|---|---|
| Dinheiro | `NUMERIC(12, 2)` | `REAL`, pelo mesmo motivo do `0.1 + 0.2` da semana 3 |
| Data e hora | `TIMESTAMPTZ` | Texto |
| CEP, CPF e telefone | `TEXT` | Número: o CEP `01310-100` perde o zero |
| Sim ou não | `BOOLEAN` | `'S'` e `'N'` |

## Criar tabelas com restrições

- 🎬 [Curso completo de SQL com PostgreSQL, parte sobre criar tabelas, inserir, atualizar e remover](https://www.youtube.com/watch?v=9cAKQWodpvM)
- 🎬 [Constraints DEFAULT, CHECK e UNIQUE](https://www.youtube.com/watch?v=0c-uDB_hiZA)
- 📄 [Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) (PostgreSQL, em inglês)

Uma **restrição** é uma regra que o banco confere em toda gravação, venha ela do sistema, de um script ou de alguém com pressa.

```sql title="sql/schema.sql"
CREATE TABLE clientes (
    id      INTEGER PRIMARY KEY,
    nome    TEXT NOT NULL CHECK (trim(nome) <> ''),
    email   TEXT NOT NULL UNIQUE,
    cidade  TEXT
);

CREATE TABLE produtos (
    id     INTEGER PRIMARY KEY,
    nome   TEXT NOT NULL,
    preco  NUMERIC(12, 2) NOT NULL CHECK (preco > 0)
);

CREATE TABLE pedidos (
    id          INTEGER PRIMARY KEY,
    cliente_id  INTEGER NOT NULL REFERENCES clientes (id),
    criado_em   TIMESTAMPTZ NOT NULL,
    status      TEXT NOT NULL CHECK (status IN ('aberto', 'pago', 'cancelado'))
);

CREATE TABLE itens (
    pedido_id       INTEGER NOT NULL REFERENCES pedidos (id),
    produto_id      INTEGER NOT NULL REFERENCES produtos (id),
    quantidade      INTEGER NOT NULL CHECK (quantidade > 0),
    preco_na_venda  NUMERIC(12, 2) NOT NULL CHECK (preco_na_venda > 0),
    PRIMARY KEY (pedido_id, produto_id)
);

CREATE INDEX itens_por_produto ON itens (produto_id);
CREATE INDEX pedidos_por_cliente ON pedidos (cliente_id);
```

```sql title="sql/seed.sql"
INSERT INTO clientes VALUES
    (1, 'Ana', 'ana@loja.example', 'Recife'),
    (2, 'Bruno', 'bruno@loja.example', 'Natal');
INSERT INTO produtos VALUES (1, 'livro', 40.00), (2, 'caneca', 25.00);
INSERT INTO pedidos VALUES
    (101, 1, '2026-01-05 13:00:00+00', 'pago'),
    (102, 2, '2026-02-03 18:30:00+00', 'aberto');
INSERT INTO itens VALUES (101, 1, 2, 40.00), (101, 2, 1, 25.00), (102, 1, 1, 38.00);
```

Agora tente quebrar. Cada linha abaixo é recusada, e a mensagem diz qual regra barrou:

```sql title="testes/invalidos.sql"
INSERT INTO clientes VALUES (1, 'Outra', 'outra@loja.example', NULL);    -- chave repetida
INSERT INTO clientes VALUES (3, '  ', 'vazio@loja.example', NULL);       -- nome em branco
INSERT INTO clientes VALUES (4, 'Eva', 'ana@loja.example', NULL);        -- e-mail repetido
INSERT INTO pedidos VALUES (103, 9, '2026-02-15 12:00:00+00', 'pago');   -- cliente não existe
INSERT INTO itens VALUES (102, 2, 0, 25.00);                             -- quantidade zero
```

Uma surpresa: **`CHECK` deixa passar `NULL`**. "Não sei se é maior que zero" não é falso. Por isso o `NOT NULL` vem junto.

**`UPDATE` e `DELETE` sem `WHERE` atingem a tabela inteira.** Antes de rodar, troque por um `SELECT` com o mesmo `WHERE` e veja quais linhas seriam atingidas:

```sql title="PostgreSQL"
SELECT id, status FROM pedidos WHERE id = 102;
UPDATE pedidos SET status = 'pago' WHERE id = 102;
SELECT id, status FROM pedidos ORDER BY id;
-- → 101 | pago
-- → 102 | pago
```

No **SQLite**, duas diferenças importam. As chaves estrangeiras vêm desligadas: rode `PRAGMA foreign_keys = ON;` a cada conexão. E os tipos são frouxos: ele aceita um texto em coluna de número, a não ser que a tabela termine com `STRICT`. `NUMERIC` e `TIMESTAMPTZ` não existem no modo `STRICT`; use `INTEGER` com o valor em centavos e `TEXT` com a data em UTC.

## Modelo estrela: fato e dimensão

- 🎬 [Introdução à modelagem dimensional de dados](https://www.youtube.com/watch?v=6VaX68aAztg)
- 📄 [Entenda o esquema em estrela](https://learn.microsoft.com/pt-br/power-bi/guidance/star-schema) (Microsoft, em português; os conceitos valem para qualquer ferramenta)

O modelo normalizado é ótimo para **gravar**. Para **analisar**, ele pede joins demais. A saída é o modelo estrela:

- **Tabela fato**, no centro: o que aconteceu, com números. Uma linha por item vendido, com quantidade e valor. É enorme.
- **Tabelas dimensão**, nas pontas: quem, o quê, onde, quando. Cliente, produto, data. São pequenas.

A pergunta mais importante é o **grão**: o que é uma linha da fato? "Um item de um pedido." Se você não consegue dizer em uma frase, as somas vão dar errado.

```sql title="PostgreSQL"
CREATE VIEW fato_vendas AS
SELECT
    i.pedido_id,
    p.cliente_id,
    i.produto_id,
    CAST(p.criado_em AT TIME ZONE 'America/Sao_Paulo' AS DATE) AS dia,
    i.quantidade,
    i.quantidade * i.preco_na_venda AS valor
FROM itens AS i
JOIN pedidos AS p ON p.id = i.pedido_id;

SELECT c.cidade, SUM(f.valor) AS total
FROM fato_vendas AS f JOIN clientes AS c ON c.id = f.cliente_id
GROUP BY c.cidade ORDER BY c.cidade;
-- → Natal | 38.00
-- → Recife | 105.00
```

## SCD tipo 2: guardar o histórico

- 🎬 [Slowly Changing Dimensions, tipos 0 a 4, com exemplos](https://www.youtube.com/watch?v=1JswR_4XUdU)
- 📄 [Slowly changing dimension type 2](https://learn.microsoft.com/en-us/fabric/data-factory/slowly-changing-dimension-type-two) (Microsoft, em inglês)

Ana mudou de Recife para Olinda em março. Se você só trocar a cidade, as vendas de janeiro passam a ser "de Olinda", e o relatório antigo muda sozinho. Na **SCD tipo 1**, você aceita isso. Na **tipo 2**, cada mudança vira uma linha com período de validade:

```sql title="PostgreSQL"
CREATE TABLE dim_cliente (
    versao_id   INTEGER PRIMARY KEY,
    cliente_id  INTEGER NOT NULL,
    cidade      TEXT NOT NULL,
    valido_de   DATE NOT NULL,
    valido_ate  DATE,
    CHECK (valido_ate > valido_de)
);
INSERT INTO dim_cliente VALUES
    (1, 1, 'Recife', '2025-01-01', '2026-03-10'),
    (2, 1, 'Olinda', '2026-03-10', NULL);

SELECT cidade FROM dim_cliente
WHERE cliente_id = 1
  AND valido_de <= DATE '2026-01-05'
  AND (valido_ate > DATE '2026-01-05' OR valido_ate IS NULL);
-- → Recife
```

O período **inclui o começo e não inclui o fim**. Assim, no dia 10 de março vale exatamente uma versão, sem buraco nem sobreposição. `NULL` no fim quer dizer "ainda vale".

**Experimente:** como descobrir se um cliente tem duas versões atuais por engano?

??? tip "Resposta"
    Agrupe as versões com `valido_ate IS NULL` por `cliente_id` e use `HAVING COUNT(*) > 1`. No PostgreSQL, dá para proibir:

    ```sql title="PostgreSQL"
    CREATE UNIQUE INDEX uma_versao_atual ON dim_cliente (cliente_id) WHERE valido_ate IS NULL;
    ```

## Leitura paralela G3: arquitetura de dados

- 🎬 [Medallion Architecture Explained: bronze, silver, gold](https://www.youtube.com/watch?v=fTcx4jY2iu0)
- 📄 [O que é a arquitetura medallion do lakehouse?](https://learn.microsoft.com/pt-br/azure/databricks/lakehouse/medallion) (Microsoft, em português)

- **Data warehouse:** tabelas organizadas para análise. Rápido e arrumado, menos flexível.
- **Data lake:** uma pasta gigante de arquivos. Barato e flexível, vira pântano sem cuidado.
- **Lakehouse:** arquivos do lake com recursos de tabela, como transações e histórico.
- **ELT:** carregar primeiro e transformar depois, dentro do banco analítico.

As camadas, como em uma cozinha:

| Camada | O que tem | Testes que cabem |
|---|---|---|
| Bronze | O dado como chegou | O arquivo veio? Tem as colunas esperadas? |
| Silver | Limpo, sem repetidos, com tipos certos | Nulos, chaves, formatos, órfãos |
| Gold | Pronto para o relatório | O total bate com a origem? |

Teste cedo: um erro achado na bronze custa um aviso; na gold, custa uma reunião.

**Entrega:** a nota `G3`, com o desenho das camadas da loja e dois testes em cada uma.

## 🧪 Laboratório: `modelagem-pedidos`

Tempo estimado: 7 horas.

1. Crie o repositório com `sql/schema.sql` e `sql/seed.sql`. Digite, não copie: você vai errar uma vírgula e aprender com a mensagem.
2. Suba o PostgreSQL com os scripts. A imagem roda, em ordem alfabética, o que estiver em `/docker-entrypoint-initdb.d`, mas **só quando o banco ainda está vazio**:

    ```yaml title="docker-compose.yml"
    services:
      banco:
        image: postgres:18
        environment:
          POSTGRES_PASSWORD: ${SENHA_BANCO:?defina SENHA_BANCO no arquivo .env}
        ports:
          - "127.0.0.1:5432:5432"
        volumes:
          - ./sql:/docker-entrypoint-initdb.d:ro
          - dados:/var/lib/postgresql

    volumes:
      dados:
    ```

    ```bash
    cp .env.example .env
    docker compose up -d
    ```

    Mudou o `schema.sql`? `docker compose down -v` apaga o banco de estudo, com os dados, e o próximo `up` recria.

3. Rode as 5 linhas inválidas e anote no README qual regra barrou cada uma.
4. Desenhe o diagrama em `docs/diagrama.md`. O GitHub mostra Mermaid sozinho:

    ````markdown
    ```mermaid
    erDiagram
        CLIENTES ||--o{ PEDIDOS : faz
        PEDIDOS ||--|{ ITENS : contem
        PRODUTOS ||--o{ ITENS : aparece_em
    ```
    ````

    `||` é "exatamente um", `o{` é "zero ou muitos" e `|{` é "um ou muitos".

5. Crie a `dim_cliente` com o histórico de endereço e responda: em que cidade o cliente morava no dia de cada pedido?

    ??? success "Uma solução (abra só depois de tentar)"
        ```sql title="PostgreSQL"
        SELECT p.id, d.cidade
        FROM pedidos AS p
        JOIN dim_cliente AS d
          ON d.cliente_id = p.cliente_id
         AND d.valido_de <= CAST(p.criado_em AT TIME ZONE 'America/Sao_Paulo' AS DATE)
         AND (d.valido_ate > CAST(p.criado_em AT TIME ZONE 'America/Sao_Paulo' AS DATE)
              OR d.valido_ate IS NULL)
        ORDER BY p.id;
        -- → 101 | Recife
        ```

        O pedido 102 não aparece porque o Bruno ainda não está na dimensão. Um `LEFT JOIN` mostraria a falha.

6. Faça a versão em SQLite, em `sql/schema-sqlite.sql`, e anote as diferenças.
7. No README, conte uma decisão que você tomou e a alternativa que descartou. Publique a `v0.1.0`.

**Desafio extra:** um pedido pode existir sem nenhum item. O diagrama diz que não. Nenhuma restrição simples barra isso; escreva a consulta de qualidade que encontra o caso.
