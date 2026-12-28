Quando dois programas trocam uma tabela, normalmente um traduz e o outro traduz de volta. Com milhões de linhas, a tradução custa mais que o trabalho. O Arrow é o acordo que evita isso.

## Arrow: um formato combinado na memória

- 🎬 [What Is Apache Arrow? Explained by Matt Topol](https://www.youtube.com/watch?v=R4BIXbfKBtk)
- 📄 [Arrow Columnar Format](https://arrow.apache.org/docs/format/Columnar.html) (Apache Arrow, em inglês)

Pense em pessoas de países diferentes que combinam falar uma língua só. O **Arrow** define exatamente como uma coluna fica na memória. Quem segue o acordo entende a tabela do outro sem traduzir.

```python
import pyarrow as pa

tabela = pa.table({"id": pa.array([1, 2, 3]), "nome": ["Ana", None, "Davi"]})
print(tabela.schema.names, tabela.num_rows)  # → ['id', 'nome'] 3
print(tabela["nome"].null_count)  # → 1
```

Uma coluna é feita de poucos blocos de memória, os *buffers*: um com os valores, um em sequência, e outro que marca com 0 e 1 quais são nulos. Textos têm um terceiro, que diz onde cada um começa.

As tabelas do Arrow **não mudam** depois de criadas. É isso que permite que dois programas usem a mesma memória sem medo de um estragar o dado do outro.

## Zero-copy: passar sem copiar

- 🎬 [A deep dive into the Arrow Columnar format](https://www.youtube.com/watch?v=k0mkDXWfLb4) (para aprofundar)
- 📄 [Data Types and In-Memory Data Model](https://arrow.apache.org/docs/python/data.html) (PyArrow, em inglês)

*Zero-copy* é entregar o **endereço** da memória em vez de uma cópia. Como emprestar o livro em vez de tirar xerox. Para provar, compare os endereços:

```python
import polars as pl

def endereco(coluna):
    """Endereço do bloco de valores do primeiro pedaço da coluna."""
    return coluna.chunk(0).buffers()[1].address

numeros = pa.table({"x": pa.array(range(1000), pa.int64())})
no_polars = pl.from_arrow(numeros)
print(endereco(numeros["x"]) == endereco(no_polars.to_arrow()["x"]))  # → True
```

A coluna foi ao Polars e voltou, e a memória é a mesma. Nem sempre dá:

```python
import numpy as np

inteiros = numeros["x"].chunk(0).to_numpy(zero_copy_only=True)
print(np.shares_memory(inteiros, numeros["x"].chunk(0).to_numpy()))  # → True

try:
    pa.array([1, None]).to_numpy(zero_copy_only=True)
except pa.ArrowInvalid:
    print("com nulo, precisa copiar")
# → com nulo, precisa copiar
```

O NumPy não tem um jeito de marcar vazios em números inteiros, então a conversão cria outra coluna. `zero_copy_only=True` é útil: em vez de copiar calado, ele avisa.

Com o DuckDB, há uma sutileza. Ele **lê** tabelas do Arrow e do Polars direto, pelo nome da variável. Mas o **resultado** de uma consulta é novo, feito em blocos dele, então a memória de saída é outra:

```python
import duckdb

con = duckdb.connect()
print(con.sql("SELECT SUM(x) FROM numeros").fetchall())  # → [(499500,)]
saida = con.sql("SELECT x FROM numeros").to_arrow_table()
print(endereco(saida["x"]) == endereco(numeros["x"]))  # → False
```

## IPC: o Arrow em arquivo

- 🎬 [Apache Arrow (PyArrow): theory and quickstart](https://www.youtube.com/watch?v=DDzkdElkQsQ) (sobre o PyArrow em geral)
- 📄 [Streaming, Serialization, and IPC](https://arrow.apache.org/docs/python/ipc.html) (PyArrow, em inglês)

O formato **IPC** grava em disco a tabela do jeito que ela fica na memória. Por isso dá para **mapear** o arquivo: o sistema finge que ele já está na memória e só busca os pedaços que você tocar.

```python
import pyarrow.ipc as ipc

with pa.OSFile("numeros.arrow", "wb") as arquivo, ipc.new_file(arquivo, numeros.schema) as escritor:
    escritor.write_table(numeros)

antes = pa.total_allocated_bytes()
with pa.memory_map("numeros.arrow") as arquivo:
    mapeada = ipc.open_file(arquivo).read_all()
print(mapeada.num_rows, pa.total_allocated_bytes() - antes)  # → 1000 0
```

Mil linhas "lidas" e zero bytes reservados pelo Arrow. Isso vale para arquivos **sem compressão**: se estiver comprimido, é preciso abrir espaço para descomprimir.

Escolha assim: **Parquet para guardar**, menor; **IPC para passar adiante** entre programas na mesma máquina, mais rápido.

## NumPy e pandas: o essencial

- 🎬 [Tudo de pandas para Python](https://www.youtube.com/watch?v=TMfMkgLkeBQ)
- 📄 [NumPy: the absolute basics for beginners](https://numpy.org/doc/stable/user/absolute_beginners.html) e [10 minutes to pandas](https://pandas.pydata.org/docs/user_guide/10min.html), em inglês

O **NumPy** faz contas com blocos de números. O **pandas** foi construído sobre ele e é a biblioteca de tabelas mais conhecida do Python. Quase tudo no mundo de dados aceita os dois, então você precisa saber conversar:

```python
import pandas as pd

temperaturas = np.array([30.0, 28.5, 31.5])
print(temperaturas.mean(), temperaturas[temperaturas > 29])  # → 30.0 [30.  31.5]

df = pd.DataFrame({"uf": ["PE", "RN", "PE"], "valor": [10, 20, 30]})
print(df.groupby("uf")["valor"].sum().to_dict())  # → {'PE': 40, 'RN': 20}
```

**A armadilha do inteiro que vira decimal.** Um vazio em uma coluna de inteiros a transforma em decimal no pandas:

```python
print(pd.Series([1, 2]).dtype, pd.Series([1, None]).dtype)  # → int64 float64
```

Um código `12345678901234567` perde os últimos dígitos ao passar por decimal. Em uma ferramenta de qualidade, isso seria criar o defeito que ela deveria achar.

Por isso, e pela velocidade, o motor do Atalaia usa **DuckDB e Polars**: os dois trabalham em todos os núcleos, planejam antes de executar e tratam vazio como vazio. O pandas entra na porta, para receber e devolver tabelas de quem já o usa.

## 🧪 Laboratório: `arrow-interop`

Tempo estimado: 7 horas.

1. Crie o repositório com `uv init --no-package --name arrow-interop` e `uv add duckdb polars pyarrow pandas`.
2. Escreva os três exemplos do plano: DuckDB para Arrow, Polars para Arrow e a prova de zero-copy por endereço.
3. Grave uma tabela grande em IPC e abra de duas formas: com `memory_map` e com `pa.OSFile`. Compare o `pa.total_allocated_bytes()` das duas.
4. Meça as conversões. Este roteiro mostra o tempo e a memória que o **Arrow** reservou:

    ```python title="exemplos/04_conversoes.py"
    import time

    import duckdb
    import polars as pl
    import pyarrow as pa

    LINHAS = 5_000_000


    def medir(nome, funcao):
        antes = pa.total_allocated_bytes()
        inicio = time.perf_counter()
        resultado = funcao()  # guardar o resultado evita que a memória seja solta antes da medida
        tempo = (time.perf_counter() - inicio) * 1000
        memoria = (pa.total_allocated_bytes() - antes) / 1_000_000
        print(f"| {nome} | {tempo:.1f} | {memoria:.1f} |")
        return resultado


    tabela = pa.table({"x": pa.array(range(LINHAS), pa.int64())})
    con = duckdb.connect()

    print("| Conversão | Tempo (ms) | Memória do Arrow (MB) |")
    print("|---|---|---|")
    no_polars = medir("Arrow para Polars", lambda: pl.from_arrow(tabela))
    medir("Polars para Arrow", no_polars.to_arrow)
    medir("Arrow para pandas", tabela.to_pandas)
    medir("DuckDB para Arrow", lambda: con.sql("SELECT x FROM tabela").to_arrow_table())
    con.close()
    ```

    Cuidado com a leitura: esse contador **não vê** a memória do Polars, do pandas nem do DuckDB. Zero nele não prova que não houve cópia. A prova é o endereço, ou o pico de memória do processo inteiro.

5. Repita com uma coluna de texto e com uma coluna que tenha vazios. Preencha a tabela "houve cópia? como descobri?".
6. Desenhe o fluxo no README e escreva as limitações. Publique a `v0.1.0`.

**Desafio extra:** passe um resultado grande do DuckDB em pedaços, com `to_arrow_reader()`, e some uma coluna sem nunca ter a tabela inteira na memória.
