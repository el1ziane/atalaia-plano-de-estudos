O Atalaia precisa ler arquivos grandes em segundos. O primeiro ganho não vem de código melhor, e sim de um **formato** melhor. Esta semana você mede isso com as próprias mãos.

## Linha e coluna

- 🎬 [What is a Parquet file anyway?](https://www.youtube.com/watch?v=2mQ4kc9J9uQ)
- 📄 [Reading and Writing Parquet Files](https://duckdb.org/docs/2.0/data/parquet/overview) (DuckDB, em inglês)

Imagine um caderno de vendas com 30 colunas. Para somar só o valor, você ainda precisa folhear todas as páginas, porque cada linha traz tudo junto. É assim que o CSV funciona: **por linha**.

Agora imagine 30 cadernos, um por coluna. Para somar o valor, você abre um só. É o formato **por coluna**.

| | Por linha | Por coluna |
|---|---|---|
| Bom para | Gravar ou buscar um registro inteiro | Resumir poucas colunas de muitas linhas |
| Exemplos | CSV, PostgreSQL | Parquet, DuckDB, Arrow |

Há um segundo ganho: valores parecidos ficam lado a lado. Uma coluna com milhões de `PE`, `RN` e `PA` se comprime muito mais do que linhas misturadas.

**Experimente:** qual formato combina com "gravar um pedido por vez no caixa"? E com "total por mês dos últimos 5 anos"?

??? tip "Resposta"
    O caixa pede linha; o relatório pede coluna. Por isso muitas empresas têm os dois: um banco para a operação e outro para a análise.

## CSV, Parquet e Arrow

- 🎬 [CSV, JSON ou Parquet: a escolha que muda custo e performance](https://www.youtube.com/watch?v=KG1S5UOc25g)
- 🎬 [The Parquet file format explained](https://www.youtube.com/watch?v=eu1yqDB9P5I) (para aprofundar)
- 📄 [Concepts](https://parquet.apache.org/docs/concepts/) (Apache Parquet) e [Arrow Columnar Format](https://arrow.apache.org/docs/format/Columnar.html) (Apache Arrow), em inglês

- **CSV:** texto puro. Abre em qualquer lugar, mas não guarda tipos. Todo mundo que lê precisa adivinhar se `007` é número ou texto.
- **Parquet:** por coluna, comprimido, com tipos. É o padrão para **guardar** dados de análise em disco.
- **Arrow:** por coluna, do jeito que fica na **memória**. Quase não precisa de tradução para usar, mas ocupa mais espaço em disco. É o assunto da semana 28.

O Parquet divide o arquivo em **grupos de linhas** e, no fim, anota o menor e o maior valor de cada coluna em cada grupo. Se você pede vendas acima de 1.000 e um grupo vai só até 900, o leitor pula o grupo inteiro.

```python title="exemplo.py"
import duckdb

with duckdb.connect() as con:
    con.execute("""
        COPY (SELECT i AS id, i % 7 AS nota FROM range(1000) AS t(i))
        TO 'notas.parquet' (FORMAT parquet)
    """)
    total = con.execute("SELECT SUM(nota) FROM 'notas.parquet'").fetchall()
    print(total)  # → [(2997,)]
```

O DuckDB lê o arquivo pelo nome, como se fosse uma tabela. O `with` fecha a conexão no fim.

## Compressão

- 🎬 [The Parquet file format explained](https://www.youtube.com/watch?v=eu1yqDB9P5I) (o mesmo do tópico anterior)
- 📄 [Compression](https://parquet.apache.org/docs/file-format/data-pages/compression/) (Apache Parquet, em inglês)

Comprimir troca processador por espaço. As duas opções que você mais vai encontrar:

- **Snappy:** rápida, comprime menos. É o padrão de muitas ferramentas.
- **ZSTD:** comprime mais, e a leitura continua rápida. Costuma ser a melhor escolha para arquivos que ficam guardados.

Não decore quem ganha: depende dos dados. Números aleatórios quase não encolhem; textos repetidos encolhem muito. Por isso o laboratório mede com dados dos dois tipos.

## Leitura paralela G4: observabilidade de dados

- 🎬 [Data Observability: Build confidence in the data life cycle](https://www.youtube.com/watch?v=QuwB_u2gOWg)
- 📄 [What is data observability?](https://www.databricks.com/blog/what-is-data-observability) (Databricks, em inglês)

O teste da semana 24 responde "esta regra foi quebrada?". A **observabilidade** responde "algo está estranho, e onde começou?". São cinco sinais:

| Sinal | Pergunta |
|---|---|
| Frescor | Quando chegou o último dado? |
| Volume | Veio a quantidade de linhas de sempre? |
| Esquema | Alguma coluna sumiu ou mudou de tipo? |
| Distribuição | Os valores parecem os de ontem? |
| Linhagem | De onde veio, e quem usa? |

Quando algo quebra, a linhagem diz quem avisar primeiro. E todo **alerta** precisa ter um dono e uma ação. Um alerta que ninguém sabe o que fazer com ele vira ruído.

**Entrega:** a nota `G4`, com um incidente inventado da loja: o que quebrou, qual dos cinco sinais teria avisado antes e quem deveria receber o aviso.

## 🧪 Laboratório: `formatos-benchmark`

Tempo estimado: 7 horas.

1. Crie o repositório, com `data/` no `.gitignore`, e instale as bibliotecas:

    ```bash
    uv init --no-package --name formatos-benchmark
    uv add duckdb polars matplotlib
    ```

2. Gere uma tabela com 30 colunas e grave nos formatos. São 1 milhão de linhas inventadas:

    ```python title="bench/converter.py"
    from pathlib import Path

    import duckdb
    import polars as pl

    DADOS = Path("data")
    DADOS.mkdir(exist_ok=True)

    colunas = [f"hash(i * {n}) % 10000 / 100.0 AS valor_{n}" for n in range(1, 21)]
    colunas += [f"['PE', 'RN', 'PA'][1 + CAST(hash(i + {n}) % 3 AS INTEGER)] AS uf_{n}" for n in range(1, 11)]

    with duckdb.connect() as con:
        con.execute(f"CREATE TABLE larga AS SELECT {', '.join(colunas)} FROM range(1000000) AS t(i)")
        con.execute(f"COPY larga TO '{DADOS}/larga.csv'")
        for compressao in ("snappy", "zstd"):
            con.execute(
                f"COPY larga TO '{DADOS}/larga_{compressao}.parquet' (FORMAT parquet, COMPRESSION {compressao})"
            )

    pl.read_parquet(DADOS / "larga_zstd.parquet").write_ipc(DADOS / "larga.arrow")
    ```

3. Meça. A primeira leitura é sempre injusta: o sistema ainda não tem o arquivo na memória. Descarte-a, repita e use a **mediana**, como na semana 18:

    ```python title="bench/medir.py"
    import statistics
    import time
    from pathlib import Path

    import polars as pl

    DADOS = Path("data")
    LEITORES = {".csv": pl.scan_csv, ".parquet": pl.scan_parquet, ".arrow": pl.scan_ipc}


    def mediana(funcao, vezes=7):
        funcao()  # aquecimento, não conta
        tempos = []
        for _ in range(vezes):
            inicio = time.perf_counter()
            funcao()
            tempos.append(time.perf_counter() - inicio)
        return statistics.median(tempos)


    def duas_colunas(arquivo):
        return LEITORES[arquivo.suffix](arquivo).select(pl.sum("valor_1", "valor_2")).collect()


    def todas(arquivo):
        return LEITORES[arquivo.suffix](arquivo).collect()


    print("| Arquivo | Tamanho (MB) | 2 colunas (ms) | Todas (ms) |")
    print("|---|---|---|---|")
    for arquivo in sorted(DADOS.glob("larga*")):
        tamanho = arquivo.stat().st_size / 1_000_000
        rapido = mediana(lambda: duas_colunas(arquivo)) * 1000
        completo = mediana(lambda: todas(arquivo)) * 1000
        print(f"| {arquivo.name} | {tamanho:.1f} | {rapido:.1f} | {completo:.1f} |")
    ```

    ```bash
    uv run bench/converter.py
    uv run bench/medir.py > results/tabela.md
    ```

    Crie a pasta `results` antes.

4. Antes de olhar os números, escreva o que você espera. Depois compare.
5. Confira se todos os formatos dão a **mesma soma**. Um benchmark que compara respostas diferentes não vale nada.
6. Faça o gráfico em `results/grafico.png` com o matplotlib: barras de tamanho e de tempo.
7. No README, anote máquina, sistema e versões. Escreva as conclusões com a condição junto: "com 2 de 30 colunas, foi N vezes mais rápido", e não "Parquet é N vezes mais rápido". Publique a `v0.1.0`.

**Desafio extra:** ordene a tabela por `valor_1` antes de gravar o Parquet e filtre `valor_1 > 99`. O tamanho muda? E o tempo? Pense nas anotações de menor e maior valor.
