"Está lento" não é um diagnóstico. Esta semana você aprende a ver **onde** o tempo vai e a mudar uma coisa por vez, com prova.

Os exemplos usam 1 milhão de linhas, para rodar rápido. No laboratório são 10 milhões.

```python title="preparar.py"
import duckdb

with duckdb.connect() as con:
    con.execute("""
        COPY (
            SELECT i AS id,
                TIMESTAMP '2026-01-01' + to_seconds(i * 30) AS quando,
                ['PE', 'RN', 'PA', 'AM'][1 + i % 4] AS uf,
                hash(i) % 100000 / 100.0 AS valor,
                'observação ' || i % 1000 AS obs
            FROM range(1000000) AS t(i)
        ) TO 'vendas.parquet' (FORMAT parquet, COMPRESSION zstd)
    """)
```

## `EXPLAIN ANALYZE`: o mapa com os tempos

- 🎬 [Postgres Explain Explained](https://www.youtube.com/watch?v=P7EUFtjeAmI) (revisão da semana 24: é outro banco, mas o jeito de pensar é o mesmo)
- 📄 [EXPLAIN ANALYZE](https://duckdb.org/docs/2.0/guides/meta/explain_analyze.html) (DuckDB, em inglês)

```python
import duckdb

con = duckdb.connect()

def plano(consulta):
    return con.execute("EXPLAIN ANALYZE " + consulta).fetchall()[0][1]

texto = plano("SELECT uf, SUM(valor) FROM 'vendas.parquet' WHERE valor > 900 GROUP BY uf")
print(texto)
```

Cada caixa é uma etapa. Leia **de baixo para cima**: a leitura do arquivo está embaixo, o resultado em cima. Faça três perguntas:

1. **Qual etapa gastou mais tempo?** É a única que vale a pena mudar.
2. **Quantas linhas entraram e saíram?** Uma etapa que recebe 1 milhão e entrega 10 podia ter filtrado antes.
3. **O que foi lido?** Quais colunas, filtros e arquivos aparecem na caixa da leitura.

Os tempos das etapas somam o trabalho de todas as threads. Por isso a soma pode passar do tempo total.

## Pushdown: filtrar na leitura

- 🎬 [Projection and Predicate pushdown in Apache Parquet](https://www.youtube.com/watch?v=hffLfipa5fw)
- 📄 [Parquet: filter and projection pushdown](https://duckdb.org/docs/2.0/data/parquet/overview) e [Parquet Tips](https://duckdb.org/docs/2.0/data/parquet/tips) (DuckDB, em inglês)

*Pushdown* é empurrar o trabalho para a leitura, o mais cedo possível:

- **De colunas:** ler só as que a consulta usa.
- **De filtros:** pular blocos que não podem ter o que você procura, pelas anotações de menor e maior valor.

```python
print("Filters" in plano("SELECT SUM(valor) FROM 'vendas.parquet' WHERE id < 1000"))  # → True
```

O pushdown de filtro só ajuda se os dados estiverem **ordenados ou agrupados** pela coluna do filtro. No arquivo acima, `id` cresce, então os blocos têm faixas separadas, e quase todos são pulados. Já `valor` está embaralhado: todo bloco vai de 0 a 999, e nenhum pode ser pulado.

Procure no plano a linha `Row Groups Scanned`. No laboratório, com o arquivo ordenado por data, o meu teste leu 9 de 82 blocos para achar março.

Daí uma dica simples e poderosa: grave o Parquet com `ORDER BY` na coluna mais filtrada, quase sempre a data.

**Experimente:** por que `WHERE year(quando) = 2026 AND month(quando) = 3` pode ser pior que `WHERE quando >= '2026-03-01' AND quando < '2026-04-01'`?

??? tip "Resposta"
    A anotação do arquivo é sobre `quando`, não sobre `month(quando)`. Com a função no meio, o leitor pode não conseguir comparar com ela e precisa ler tudo. É a mesma lição do índice da semana 24. Confira no plano.

## Particionar o Parquet

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Hive Partitioning](https://duckdb.org/docs/2.0/data/partitioning/hive_partitioning) (DuckDB, em inglês)

**Particionar** é separar em pastas pelo valor de uma coluna: `mes=1/`, `mes=2/`. Quem procura março nem abre as outras.

```python
con.execute("""
    COPY (SELECT *, month(quando) AS mes FROM 'vendas.parquet')
    TO 'por_mes' (FORMAT parquet, PARTITION_BY (mes), OVERWRITE_OR_IGNORE)
""")
texto = plano("""
    SELECT SUM(valor) FROM read_parquet('por_mes/**/*.parquet', hive_partitioning = true)
    WHERE mes = 3
""")
print("Scanning Files: 1/12" in texto)  # → True
```

O plano prova: 1 arquivo de 12. Aqui o filtro está em `mes`, a coluna da pasta. Filtrar só por `quando` não escolhe a pasta.

**Não exagere.** Particionar por cliente cria milhares de arquivos minúsculos, e abrir cada um custa. Prefira poucas partições grandes. Mês costuma ser melhor que dia, a não ser que cada dia seja enorme.

## Memória

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Tuning Workloads](https://duckdb.org/docs/2.0/guides/performance/how_to_tune_workloads) (DuckDB, em inglês)

Ler e somar gasta pouca memória, porque os dados passam em blocos. O que gasta é o que precisa **lembrar**: `GROUP BY` com muitos grupos, `JOIN`, `ORDER BY` e `COUNT(DISTINCT)`.

```python
con.execute("SET memory_limit = '300MB'")
con.execute("CREATE TABLE por_id AS SELECT id, SUM(valor) AS total FROM 'vendas.parquet' GROUP BY id")
print(con.execute("SELECT COUNT(*) FROM por_id").fetchall())  # → [(1000000,)]
con.execute("RESET memory_limit")
```

Quando o limite aperta, o DuckDB usa o disco como rascunho (*spill*): fica mais lento, mas termina. Se o limite for pequeno demais, ele falha com `OutOfMemoryException`. No meu teste com 10 milhões de linhas e este `GROUP BY`, 8 GB levaram 0,37 s, 300 MB levaram 0,61 s e 60 MB não bastaram.

Definir um limite é boa educação: o seu programa divide a máquina com outros.

## Amostragem

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Samples](https://duckdb.org/docs/2.0/sql/query_syntax/samples) (DuckDB, em inglês)

Para uma média ou uma proporção, 1% dos dados costuma bastar:

```python
exata, = con.execute("SELECT AVG(valor) FROM 'vendas.parquet'").fetchall()[0]
amostra, = con.execute("SELECT AVG(valor) FROM 'vendas.parquet' USING SAMPLE 1% (bernoulli, 42)").fetchall()[0]
print(abs(exata - amostra) < 15)  # → True
```

- `bernoulli` sorteia linha por linha. `system` sorteia blocos inteiros: é mais rápido, mas vizinhos parecidos vêm juntos.
- O número 42 é a **semente**, que ajuda a repetir o sorteio.

**Quando não usar:** para achar o raro. Um único `id` repetido em 10 milhões tem 1 chance em 10 mil de aparecer duas vezes em uma amostra de 1%. O Atalaia pode sugerir testes a partir de uma amostra, mas precisa conferir unicidade em tudo.

## Leitura paralela G6: metadados e catálogo

- 🎬 [Governança de dados: gestão de metadados](https://www.youtube.com/watch?v=T5JvLbv1IaA)
- 📄 [What is a data catalog?](https://www.ibm.com/think/topics/data-catalog) (IBM, em inglês)

**Metadado** é dado sobre o dado, como a etiqueta de uma lata sem rótulo:

- **Técnico:** nome da coluna, tipo, tamanho.
- **De negócio:** o que "cliente ativo" quer dizer, e quem decide.
- **Operacional:** quando carregou, quantas linhas, se falhou.

O **catálogo** reúne isso para as pessoas acharem o que precisam. O **glossário** é a parte que define os termos. Se marketing e financeiro calculam "receita" de formas diferentes, nenhum teste de SQL descobre: falta o glossário.

**Entrega:** a nota `G6`, com os três tipos de metadado de uma tabela da loja e cinco termos de glossário.

## 🧪 Laboratório: `perf-lab`

Tempo estimado: 7 horas.

1. Crie o repositório com `uv init --no-package --name perf-lab` e `uv add duckdb`. Ponha `data/` no `.gitignore`.
2. Em `gerar_dados.py`, adapte o `preparar.py` para 10 milhões de linhas e um intervalo de 3 segundos.
3. Escolha uma pergunta: "total de vendas do PE em março". Meça a versão ingênua e salve o plano em `results/explain/`.
4. Mude **uma coisa por vez** e meça de novo:

    | Versão | O que muda |
    |---|---|
    | A | CSV |
    | B | Parquet embaralhado, com `ORDER BY hash(id)` |
    | C | Parquet ordenado por `quando` |
    | D | Parquet particionado por mês |

    ```python title="bench/medir.py"
    import statistics
    import time
    from pathlib import Path

    import duckdb

    PERIODO = "quando >= TIMESTAMP '2026-03-01' AND quando < TIMESTAMP '2026-04-01'"
    VERSOES = {
        "A": ("read_csv('data/vendas.csv')", PERIODO),
        "B": ("read_parquet('data/embaralhado.parquet')", PERIODO),
        "C": ("read_parquet('data/ordenado.parquet')", PERIODO),
        "D": ("read_parquet('data/por_mes/**/*.parquet', hive_partitioning = true)", "mes = 3"),
    }
    planos = Path("results/explain")
    planos.mkdir(parents=True, exist_ok=True)

    print("| Versão | Mediana (ms) | Total |")
    print("|---|---|---|")
    with duckdb.connect() as con:
        for nome, (origem, periodo) in VERSOES.items():
            consulta = f"SELECT round(SUM(valor), 2) FROM {origem} WHERE uf = 'PE' AND {periodo}"
            resposta = con.execute(consulta).fetchall()[0][0]  # aquece e guarda a resposta
            tempos = []
            for _ in range(7):
                inicio = time.perf_counter()
                con.execute(consulta).fetchall()
                tempos.append(time.perf_counter() - inicio)
            (planos / f"{nome}.txt").write_text(
                con.execute("EXPLAIN ANALYZE " + consulta).fetchall()[0][1], encoding="utf-8"
            )
            print(f"| {nome} | {statistics.median(tempos) * 1000:.1f} | {resposta} |")
    ```

    ??? success "Como gerar as quatro versões (abra só depois de tentar)"
        ```python title="bench/gerar_dados.py"
        from pathlib import Path

        import duckdb

        LINHAS = 10_000_000
        Path("data").mkdir(exist_ok=True)

        with duckdb.connect("data/rascunho.duckdb") as con:
            con.execute(f"""
                CREATE OR REPLACE TABLE vendas AS
                SELECT i AS id,
                    TIMESTAMP '2026-01-01' + to_seconds(i * 3) AS quando,
                    ['PE', 'RN', 'PA', 'AM'][1 + i % 4] AS uf,
                    hash(i) % 100000 / 100.0 AS valor,
                    'observação ' || i % 1000 AS obs
                FROM range({LINHAS}) AS t(i)
            """)
            con.execute("COPY vendas TO 'data/vendas.csv'")
            con.execute("COPY (FROM vendas ORDER BY hash(id)) TO 'data/embaralhado.parquet' (FORMAT parquet)")
            con.execute("COPY (FROM vendas ORDER BY quando) TO 'data/ordenado.parquet' (FORMAT parquet)")
            con.execute("""
                COPY (SELECT *, month(quando) AS mes FROM vendas)
                TO 'data/por_mes' (FORMAT parquet, PARTITION_BY (mes), OVERWRITE_OR_IGNORE)
            """)
        ```

5. A coluna "Total" tem de ser igual nas quatro linhas. Se não for, você mediu perguntas diferentes.
6. Repita uma consulta pesada com `memory_limit` menor e registre o que mudou.
7. No README, mostre o antes e o depois e aponte **a mudança que mais ajudou**. Inclua também o que não ajudou: é informação valiosa. Publique a `v0.1.0`.

**Desafio extra:** com `threads = 1` e com todas, qual é o ganho? Compare com a quantidade de núcleos e explique por que não é igual.
