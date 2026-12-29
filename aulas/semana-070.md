O SQL faz muito, e não faz tudo. Para um modelo de ML, ou uma função esperta, o dado precisa **sair** do banco, passar pelo Python e voltar. Toda travessia tem pedágio. Esta semana você aprende a pagar o mínimo.

## A fronteira

- 🎬 [Creating dummy data with DuckDB's user defined functions](https://www.youtube.com/watch?v=EVLDg-RNjoc)
- 📄 [Python Function API](https://duckdb.org/docs/2.0/clients/python/function) (DuckDB, em inglês)

O DuckDB aceita uma função sua dentro do SQL. É uma **UDF**. Olhe o preço, ao multiplicar 2 milhões de números por 1,1:

| | Tempo |
|---|---|
| `valor * 1.1`, em SQL | **2 ms** |
| Função Python, um valor por vez | 147 ms |
| Função Python, em lotes Arrow | 319 ms |

Eu esperava que os lotes ganhassem do "um por vez", e perderam. Uma conta tão simples não compensa o preparo de cada lote. Com uma conta pesada, a história pode virar. É por isso que se **mede**.

A conclusão que não muda: a função em Python é uma **parede**. O otimizador não enxerga dentro dela, então não empurra filtros nem pula colunas. Antes de escrever uma, procure no SQL. Ele costuma ter.

**Agrupe os nós em ilhas.** Olhe este fluxo:

```text
ler → filtrar → [modelo em Python] → agrupar → ordenar
└── ilha SQL ─┘ └─ ilha Python ──┘  └── ilha SQL ───┘
```

São 5 nós e só **duas** travessias. Dentro de cada ilha SQL, tudo vira uma consulta, como na semana 69. E repare no lugar do filtro: antes da fronteira, ele diminui o que atravessa.

**Experimente:** o fluxo tem dois nós Python, e entre eles um filtro. Vale a pena voltar ao SQL só para filtrar?

??? tip "Resposta"
    Em geral, não: seriam mais duas travessias por um filtro que o PyArrow ou o Polars fazem na memória. A menos que o filtro possa **subir** para antes do primeiro nó Python. Isso só vale se ele não usa a coluna que o Python criou, e se o Python não olha as linhas vizinhas.

## Arrow ou Parquet na travessia

- 🎬 [What is Apache Arrow?](https://www.youtube.com/watch?v=jcRI7ccarvw)
- 📄 [Export to Apache Arrow](https://duckdb.org/docs/2.0/guides/python/export_arrow) (DuckDB, em inglês)

**Materializar** é calcular e guardar, em vez de deixar para depois. Guardar onde? Medi, com 5 milhões de linhas e 3 colunas:

| | Gravar | Ler e somar | Tamanho |
|---|---|---|---|
| **Arrow**, na memória | 68 ms | 5 ms | 122 MB de memória |
| **Parquet**, no disco | 296 ms | 20 ms | 32 MB de disco |

- **Arrow** para a passagem imediata, quando cabe na memória.
- **Parquet** quando é grande demais, quando dois nós vão usar em momentos diferentes, ou quando você quer guardar para amanhã. É o cache da semana que vem.

E não precisa ser tudo de uma vez. Em **lotes**, a memória fica quase parada. Multiplicando e somando 20 milhões de linhas, cada um em um processo novo:

| | Pico de memória | Tempo |
|---|---|---|
| Tudo em uma tabela Arrow | 664 MB | 0,31 s |
| Lotes de 100 mil | **224 MB** | **0,22 s** |

Menos memória e mais rápido. O código:

```python
import duckdb
import pyarrow as pa
import pyarrow.compute as pc

con = duckdb.connect()
con.execute("CREATE TABLE vendas AS SELECT i AS id, (i % 100) / 4 AS valor FROM range(250000) t(i)")


def com_taxa(lote: pa.RecordBatch) -> pa.RecordBatch:
    return lote.append_column("taxa", pc.multiply(lote["valor"], 0.1))


entrada = con.sql("SELECT * FROM vendas").to_arrow_reader(100_000)
primeiro = com_taxa(entrada.read_next_batch())


def saida():
    yield primeiro
    yield from map(com_taxa, entrada)


atravessa = pa.RecordBatchReader.from_batches(primeiro.schema, saida())
outra = duckdb.connect()
outra.register("com_taxa", atravessa)
print(outra.sql("SELECT COUNT(*), ROUND(SUM(taxa), 2) FROM com_taxa").fetchall())
# → [(250000, 309375.0)]
```

Nada ficou inteiro na memória: um lote sai de um lado enquanto o outro entra. Um aviso: esse leitor é uma fita, e só passa **uma vez**. A segunda consulta não acha nada.

Por que duas conexões? Porque uma está ocupada **mandando** os lotes. Se a mesma tentar receber, o DuckDB recusa: `connection has an open result; drain or destroy it before starting a new query`.

**Lote tem limite.** Uma taxa por linha, tudo bem. Já "a diferença para a média" precisa de tudo, porque a média do lote não é a média geral. Cada nó Python deve dizer qual é o caso dele.

## O contrato

- 🎬 [What is a data contract?](https://www.youtube.com/watch?v=p63c8m0pPb4)
- 📄 [pyarrow.Schema](https://arrow.apache.org/docs/python/generated/pyarrow.Schema.html) (PyArrow, em inglês)

Com o SQL, dá para saber o esquema antes de rodar. Com uma função em Python, só lendo a mente de quem escreveu. Então, peça: o nó **declara** o que recebe e o que devolve. E o motor confere, lote a lote.

```python
def conferir(lote: pa.RecordBatch, combinado: pa.Schema, no: str) -> pa.RecordBatch:
    if lote.schema.equals(combinado):
        return lote
    for campo in combinado:
        posicao = lote.schema.get_field_index(campo.name)
        if posicao < 0:
            raise TypeError(f"o nó {no!r} prometeu a coluna {campo.name!r} e não devolveu")
        veio = lote.schema.field(posicao).type
        if veio != campo.type:
            raise TypeError(f"o nó {no!r} prometeu {campo.name!r} como {campo.type}, e veio {veio}")
    raise TypeError(f"o nó {no!r} devolveu colunas a mais ou em outra ordem")


combinado = pa.schema([("id", pa.int64()), ("nota", pa.float64())])
for nota in [pa.array([1, 2]), pa.array([0.5, None])]:
    try:
        conferir(pa.record_batch({"id": [1, 2], "nota": nota}), combinado, "modelo")
        print("ok")
    except TypeError as erro:
        print(erro)
# → o nó 'modelo' prometeu 'nota' como double, e veio int64
# → ok
```

**Consertar ou recusar?** De `int64` para `float64` dá para converter sem perder nada. De `double` para `int64`, perde. O `cast` do PyArrow já separa os dois casos: por padrão ele é **seguro**, e recusa se algo se perderia. Um motor de qualidade de dados não arredonda escondido.

**Experimente:** o lote em que a coluna `nota` veio **toda** vazia. Que tipo o PyArrow dá a ela?

??? tip "Resposta"
    `null`, que é um tipo próprio. É um clássico: funciona com 99 lotes e falha no centésimo. Criar o array com o tipo do contrato, `pa.array(valores, type=pa.float64())`, resolve na origem.

**E o código de quem?** Um nó Python roda **o que estiver escrito**, com os seus poderes: arquivos, rede, senhas. Quando alguém abre um fluxo recebido de outra pessoa, isso é um programa de estranho. Não rode ao abrir. Mostre o código e peça uma confirmação.

## 🧪 Laboratório: `atalaia-hybrid-nodes`

Tempo estimado: 3 horas.

1. Um SQL, um Python e um SQL, em sequência, com o contrato conferido.
2. Meça o custo da fronteira **vazia**: um nó Python que devolve o que recebeu. É o pedágio puro. Compare os tamanhos de 100 mil, 1 milhão e 10 milhões.
3. Repita com Arrow de uma vez, Arrow em lotes e Parquet. Use um processo novo para cada medida de memória.
4. Testes mínimos:
    - o tipo errado e a coluna que falta: a mensagem cita o nó;
    - zero linhas: o nó Python nem recebe um lote. O esquema de saída aparece mesmo assim?
    - um erro no meio dos lotes não deixa um Parquet pela metade.

    ??? tip "Pista: zero linhas"
        Quem sabe o esquema, sem nenhum dado, é o contrato. Mais um motivo para ele existir.

5. No README, uma seção "Quando **não** usar um nó Python".

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-70`.

1. Em `compiler/fronteira.py`, escreva a função que divide um fluxo em ilhas. Ela não roda nada: recebe a IR e devolve grupos. Dá para testar com dez desenhos pequenos.

    ??? tip "Pista: o perigo de juntar demais"
        A ilha SQL A manda para o Python, e o Python manda para a ilha SQL B. Se A e B virarem uma só porque "as duas são SQL", aparece um **ciclo** entre ilhas. Teste o losango em que um lado passa pelo Python e o outro não.

2. O nó de ML usa os métodos da trilha de anomalias. Escreva o contrato dele primeiro.
3. Testes mínimos: o fluxo misto dá o mesmo resultado que o executor ingênuo; o número de travessias é o esperado; e cancelar funciona **durante** o Python.
4. Na tela, marque os nós Python com um ícone. Quem desenha entende por que aquele pedaço é mais lento.
5. A primeira versão pode materializar em Arrow e pronto. O Parquet entra quando uma medida mostrar que a memória não basta.
