Duas pessoas somam a mesma tabela e chegam a números diferentes. Quase sempre, a causa é uma frase que ninguém escreveu: **o que é uma linha desta tabela?** A semana 23 apresentou fatos e dimensões. Agora vêm os casos difíceis, que separam um desenho que dura de um que se refaz todo ano.

O exemplo é uma loja de discos inventada.

## O grão vem primeiro

- 🎬 [Modelo dimensional no estilo Kimball](https://www.youtube.com/watch?v=gQisQHPhjwU)
- 📄 [Kimball: Four-Step Dimensional Design Process](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/four-4-step-design-process/) (artigo de referência, em inglês)

O método de Ralph Kimball tem quatro passos, nesta ordem:

1. Qual **acontecimento** vamos medir? (a venda, a entrega, a devolução)
2. Qual é o **grão**? O que é uma linha, em uma frase.
3. Quais **dimensões** descrevem a linha? (quem, onde, quando, o quê)
4. Quais **medidas** ela tem? (quantidade, valor)

A frase do grão usa palavras do negócio, e não de banco: "um item de um pedido", e não "a chave é `pedido_id, linha`". A chave é consequência.

O erro clássico é misturar grãos. O frete é **do pedido**. Repetido em cada item, ele dobra a cada item a mais. Ou você o divide entre os itens, ou cria outra tabela, com o grão do pedido.

**Experimente:** escreva o grão de: uma consulta médica, o estoque de uma loja, uma corrida de táxi, a matrícula em um curso e o acesso a um site.

??? tip "Resposta"
    Uma possibilidade: "uma consulta marcada"; "a quantidade de um produto, em uma loja, no fim de um dia"; "uma corrida terminada"; "uma pessoa em uma turma"; "uma página aberta por uma visita". A segunda é diferente das outras: não é um acontecimento, é uma **foto**.

## Três tipos de fato

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Kimball: Fact table techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/) (artigo de referência, em inglês)

| Tipo | Uma linha é… | Muda depois? | Exemplo |
|---|---|---|---|
| **Transação** | algo que aconteceu | não | item vendido |
| **Foto periódica** | a situação no fim de um período | não | estoque de cada dia |
| **Foto acumulada** | um processo com etapas | **sim**, a cada etapa | pedido: pago em, enviado em, entregue em |

A terceira responde "quanto tempo entre pagar e entregar?" com uma subtração. Nas outras, seria preciso juntar vários acontecimentos.

E as medidas também têm tipos. **Aditivas** podem ser somadas em tudo, como o valor vendido. **Semiaditivas** somam entre lojas, mas não entre dias. **Não aditivas**, como margem e média, não se somam nunca.

```sql
-- estoque de janeiro: começa em 100 peças e sobe 10 por dia
SELECT sum(pecas), avg(pecas), arg_max(pecas, dia) FROM saldo;
-- → 7750 | 250 | 400
```

O estoque de janeiro não é 7.750. É 400 no fim do mês, ou 250 em média. Os três números saem sem erro nenhum do banco.

**Experimente:** a loja A lucrou 90 em 100 vendidos, e a B, 1 em 10. Qual é a margem das duas juntas?

??? tip "Resposta"
    A média das margens dá 50%. A conta certa é (90 + 1) ÷ (100 + 10) = 82,7%. Por isso, guarde o **lucro** e a **venda**, que somam, e divida só no fim. Nunca guarde apenas a porcentagem.

## O endereço que valia naquele dia

- 🎬 [Dimensões que mudam devagar: tipos 0 a 4](https://www.youtube.com/watch?v=1JswR_4XUdU)
- 🎬 [SCD tipo 2 em uma estrela](https://www.youtube.com/watch?v=0p4EpAsSAno)
- 📄 [dbt: Snapshots](https://docs.getdbt.com/docs/build/snapshots) (documentação oficial, em inglês)

Alguém comprou em janeiro, morando em Recife, e em fevereiro se mudou para Curitiba. A venda de janeiro é de qual cidade?

- **Tipo 1**: atualiza o cadastro. Janeiro passa a contar para Curitiba, e o relatório antigo muda.
- **Tipo 2**: cria uma **linha nova**, e cada uma tem um período. Janeiro continua em Recife.
- **Tipo 3**: guarda "atual" e "anterior" em duas colunas. Serve para uma mudança única, como uma troca de regiões.

No tipo 2, o número do cliente se repete. Então a tabela ganha uma **chave substituta**, sem significado, uma por versão. O fato aponta para ela.

O dbt faz o trabalho de comparar e de fechar os períodos:

```yaml title="snapshots/clientes_historico.yml"
snapshots:
  - name: clientes_historico
    relation: ref('pre_clientes')
    config:
      unique_key: cliente_id
      strategy: check
      check_cols: [nome, cidade]
      updated_at: extraido_em
```

E a venda se liga à versão **que valia no dia**:

```sql title="models/fatos/fato_item.sql"
-- Grão: um item de um pedido.
select
    i.pedido_id,
    i.linha,
    coalesce(d.cliente_sk, 'desconhecido') as cliente_sk,
    i.dia,
    i.quantidade,
    i.valor
from {{ source('bruto', 'itens') }} as i
left join {{ ref('dim_cliente') }} as d
    on i.cliente_id = d.cliente_id and i.dia >= d.vale_de and i.dia < d.vale_ate
```

O `>=` de um lado e o `<` do outro importam. Com `BETWEEN`, o dia da mudança pertence às duas versões, e a venda daquele dia conta em dobro.

**Experimente:** o preço do produto também muda. Ele entra na dimensão com histórico?

??? tip "Resposta"
    O preço **cobrado** é uma medida da venda, e fica no fato. O preço **de tabela** pode ter histórico na dimensão, mas se mudar todo dia ela cresce sem parar. Nesse caso, faça uma tabela só de preços, com o grão "um produto, em um dia".

## Quando a venda chega antes do cadastro

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Kimball: Late Arriving Dimension](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/late-arriving-dimension/) (artigo de referência, em inglês)

O cliente 999 comprou em janeiro, e o cadastro só chegou em fevereiro. Com um `JOIN` comum, a venda **some**, sem erro. O total fica menor, e ninguém sabe por quê.

A solução é uma linha na dimensão chamada **desconhecido**. O `LEFT JOIN` com `coalesce` aponta para ela. A venda aparece, com um nome que incomoda e que alguém vai investigar:

```text
janeiro, visto em janeiro:    Recife 319.680   desconhecida 280
janeiro, visto em fevereiro:  Recife 319.680   Belém 280
```

Quando o cadastro chega, a venda se religa. Isso funciona porque a primeira versão conhecida de cada cliente vale também **para trás**. É uma suposição: escreva-a no README.

O teste que protege tudo isso tem quatro linhas, e vale para qualquer fato:

```sql title="tests/nada_se_perdeu.sql"
-- a soma na origem e no fato tem de ser igual
select o.total, f.total as no_fato
from (select sum(valor) as total from {{ source('bruto', 'itens') }}) as o,
     (select sum(valor) as total from {{ ref('fato_item') }}) as f
where o.total is distinct from f.total
```

**Experimente:** esse modelo refaz o fato inteiro a cada vez. Com 2 bilhões de linhas, o que muda?

??? tip "Resposta"
    Vira incremental, e só os dias novos são calculados. Mas aí a venda antiga não se religa sozinha: é preciso recalcular também uma janela para trás (30 dias, por exemplo), ou atualizar só as linhas que apontam para "desconhecido".

## Estrela, cofre ou tabelão

- 🎬 [Why you should have One Big Table](https://www.youtube.com/watch?v=mdPwxTipjuA)
- 📄 [Databricks: What is a Data Vault?](https://www.databricks.com/blog/what-is-data-vault) (artigo, em inglês)

- **Estrela** (o que você fez): poucas junções, nomes do negócio. Boa para quem consulta. É o ponto de partida.
- **Data Vault**: separa chaves, ligações e atributos em muitas tabelas, e nunca apaga nada. Compensa com dezenas de sistemas de origem e exigência de auditoria. Quem consulta precisa de outra camada por cima.
- **Tabelão** (*one big table*): tudo já juntado. Rápido e fácil em bancos de colunas. Mudar o nome de uma categoria exige reescrever a tabela. Costuma ser criado **a partir** da estrela.

E um cuidado que vale para os três: **dimensões conformadas**. Vendas e devoluções usam a **mesma** tabela de clientes e de datas. É isso que permite comparar as duas no mesmo gráfico.

**Experimente:** a sua equipe tem duas pessoas, três fontes e um painel. Qual dos três?

??? tip "Resposta"
    Estrela, e talvez um tabelão para o painel. Data Vault aqui custaria meses, para resolver um problema que ainda não existe.

## 🧪 Laboratório: `dw-vendas-sintetico`

Tempo estimado: 8 horas.

1. `docs/grao.md`, com cinco processos em uma frase cada, **antes** de qualquer tabela.
2. O gerador, que recebe uma data e devolve o cadastro como estava nela.
3. O histórico com `snapshot`, a dimensão e o fato.
4. Uma foto periódica do estoque.
5. Os testes: grão único, nenhum período sobreposto, nada perdido.
6. Cinco perguntas de negócio respondidas no README, com o diagrama da estrela.

??? success "Uma solução possível"
    ```python title="gerador/gerar.py"
    """Uma loja de discos inventada. Uso: gerar.py 2026-01-01 (cadastro como estava nesse dia)."""

    import sys
    from datetime import date, timedelta

    import duckdb

    dia = date.fromisoformat(sys.argv[1])
    con = duckdb.connect("dw.duckdb")
    con.execute("CREATE SCHEMA IF NOT EXISTS bruto")
    mudou = dia >= date(2026, 2, 1)
    clientes = [(i, f"cliente {i}", "Curitiba" if mudou and i % 10 == 0 else "Recife", dia) for i in range(1, 201)]
    if mudou:
        clientes.append((999, "cliente 999", "Belém", dia))  # comprou em janeiro, cadastro só agora
    con.execute("CREATE OR REPLACE TABLE bruto.clientes (cliente_id INT, nome VARCHAR, cidade VARCHAR, extraido_em DATE)")
    con.executemany("INSERT INTO bruto.clientes VALUES (?, ?, ?, ?)", clientes)
    fim = dia + timedelta(days=30)
    con.execute("""
        CREATE TABLE IF NOT EXISTS bruto.itens (pedido_id INT, linha INT, cliente_id INT, dia DATE, quantidade INT, valor DECIMAL(12, 2))
    """)
    con.execute(
        """
        INSERT INTO bruto.itens
        SELECT i // 2 + ?, i % 2 + 1, CASE WHEN i < 4 THEN 999 ELSE hash(i // 2) % 200 + 1 END,
               ?::DATE + (hash(i // 2 + 7) % 28)::INT, i % 3 + 1, (i % 3 + 1) * 40
        FROM range(4000) t(i)
        """,
        [dia.toordinal() * 10_000 % 2_000_000_000, dia],
    )
    ```

    ```sql title="models/dimensoes/dim_cliente.sql"
    with versoes as (
        select *, row_number() over (partition by cliente_id order by dbt_valid_from) as versao
        from {{ ref('clientes_historico') }}
    )

    select
        dbt_scd_id as cliente_sk,
        cliente_id,
        nome,
        cidade,
        -- a primeira versão conhecida vale também para trás
        case when versao = 1 then date '1900-01-01' else dbt_valid_from::date end as vale_de,
        coalesce(dbt_valid_to::date, date '9999-12-31') as vale_ate
    from versoes
    union all
    select 'desconhecido', null, 'desconhecido', 'desconhecida', date '1900-01-01', date '9999-12-31'
    ```

    ```yaml title="models/fatos/fatos.yml"
    models:
      - name: fato_item
        description: "Uma linha é um item de um pedido."
        columns:
          - name: cliente_sk
            data_tests:
              - not_null
              - relationships:
                  arguments: {to: ref('dim_cliente'), field: cliente_sk}
      - name: dim_cliente
        columns:
          - name: cliente_sk
            data_tests: [unique, not_null]
    ```

    ```sql title="tests/periodos_sem_sobra.sql"
    -- um cliente não pode ter duas versões valendo no mesmo dia
    select a.cliente_id from {{ ref('dim_cliente') }} as a
    join {{ ref('dim_cliente') }} as b
        on a.cliente_id = b.cliente_id and a.vale_de < b.vale_de and a.vale_ate > b.vale_de
    ```

    Rode dois meses em sequência, e compare janeiro antes e depois:

    ```bash
    uv run python gerador/gerar.py 2026-01-01 && uv run dbt build
    uv run python gerador/gerar.py 2026-02-01 && uv run dbt build
    ```

    São 11 itens por vez: modelos, histórico e testes. O `snapshot` só conhece o que viu. Se ele não rodar em um dia, a mudança daquele dia se perde. Por isso ele é o primeiro a entrar no agendamento.

**Pronto quando:** os testes de grão passam, e você reconstrói o histórico de um cliente.
