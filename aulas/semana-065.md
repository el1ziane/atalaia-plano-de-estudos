Uma tabela com milhões de linhas não cabe na tela, e não precisa caber. A semana 61 ensinou a **desenhar** só o que aparece. Esta semana ensina a **buscar** só o que aparece, em um formato que chega pronto para usar.

O exemplo: o sensor de umidade do viveiro, com um milhão de medidas.

## Arrow IPC

- 🎬 [What Is Apache Arrow?](https://www.youtube.com/watch?v=R4BIXbfKBtk)
- 📄 [How the Apache Arrow Format Accelerates Query Result Transfer](https://arrow.apache.org/blog/2025/01/10/arrow-result-transfer/) (Apache Arrow, em inglês)
- 📄 [Streaming, Serialization, and IPC](https://arrow.apache.org/docs/python/ipc.html) (PyArrow, em inglês)

O JSON é um texto. Para mandar o número `45.0458`, o Python escreve sete letras, e o navegador lê sete letras e monta o número de novo. E o nome da coluna vai junto, **em cada linha**.

No **Arrow IPC**, o que viaja é a própria memória da semana 9: a coluna inteira, com os números do jeito que o processador usa. Quem recebe não traduz. Só aponta para o lugar certo.

Medi aqui 100 mil linhas com 4 colunas:

| | Tamanho | Python monta | JavaScript lê |
|---|---|---|---|
| JSON | 8,2 MB | 101 ms | 26 ms |
| JSON com gzip | 1,4 MB | 206 ms | 26 ms, mais abrir o gzip |
| **Arrow** | 2,5 MB | **2,5 ms** | **0,9 ms** |
| Arrow com zstd | 1,1 MB | 5 ms | mais lento, veja adiante |

Um arquivo desses tem duas partes: o **esquema** (nomes e tipos) e os **lotes**, um atrás do outro. Por isso dá para mandar aos poucos:

```python
import io

import duckdb
import pyarrow as pa

con = duckdb.connect()
leitor = con.sql("SELECT i AS id, i / 2 AS umidade FROM range(250000) t(i)").to_arrow_reader(100_000)
cano = io.BytesIO()
with pa.ipc.new_stream(cano, leitor.schema) as escrita:
    for lote in leitor:
        escrita.write_batch(lote)

cano.seek(0)
with pa.ipc.open_stream(cano) as chegada:
    print(chegada.schema.names, [lote.num_rows for lote in chegada])
# → ['id', 'umidade'] [100000, 100000, 50000]
```

O servidor nunca segura a tabela inteira: pega um lote, manda e esquece. É a economia da semana 32, agora na rede.

**Quando ficar no JSON:** respostas pequenas, como a lista de testes. Dá para ler com os olhos, e a diferença não se nota. O Arrow é para **tabelas**.

**Experimente:** no navegador, `tabela.getChild('id').get(0)` de uma coluna `BIGINT` devolve `0n`. O que é esse `n`? E o que acontece com `0n + 1`?

??? tip "Resposta"
    É um `BigInt`, o número inteiro grande do JavaScript. O número comum perde a conta acima de 9.007.199.254.740.991. Misturar os dois dá `TypeError: Cannot mix BigInt and other types`. Se a coluna é pequena, converta com `Number(...)`, ou mande como `INTEGER`.

## Compressão

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Compressão no HTTP](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Guides/Compression) (MDN, em português)

Comprimir troca processador por rede. Vale a pena quando a rede é o lado lento. Pense em dois casos:

- **O Atalaia no seu computador.** O servidor está em `127.0.0.1`. A "rede" é a memória, com gigabytes por segundo. Comprimir só atrasa.
- **Um servidor longe.** Com 20 Mbit/s, 2,5 MB levam 1 segundo, e 1,1 MB leva menos da metade. Aí vale.

O Arrow comprime por dentro, coluna por coluna, com **LZ4** (mais rápido) ou **zstd** (menor). Mas a biblioteca de JavaScript vem **sem** o descompressor. Aqui, deu `Record batch is compressed but codec not found`. É preciso registrar um:

```ts
import { CompressionType, compressionRegistry } from 'apache-arrow'
import { decompress } from 'fzstd'

compressionRegistry.set(CompressionType.ZSTD, {
  decode: (dados) => decompress(dados).slice(),
})
```

O `.slice()` não é enfeite: sem ele, a coluna de inteiros quebrou, porque os números precisam começar em um endereço múltiplo de 8. E a leitura passou de 0,9 ms para uns 23 ms, já que o `fzstd` é JavaScript puro. Em uma rede rápida, você perde.

A outra opção é a compressão do **próprio HTTP**, que o navegador abre sozinho. Só não faça as duas: comprimir o que já está comprimido gasta tempo e não diminui nada.

## Janelas de dados

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [AbortController](https://developer.mozilla.org/pt-BR/docs/Web/API/AbortController) (MDN, em português)

A tela mostra as linhas 40.000 a 40.040. Peça de 39.900 a 40.200: a folga evita o branco ao rolar um pouco. É o "de onde até onde", e não "a página 1.000".

No servidor, buscar pelo começo não pode ser caro. O DuckDB sabe o número de cada linha do Parquet, e usa isso para pular blocos inteiros:

```python
from pathlib import Path

con.sql("SELECT i AS id, i / 2 AS umidade FROM range(1000000) t(i)").write_parquet("sensor.parquet")
janela = con.sql("""
    SELECT id, umidade FROM read_parquet('sensor.parquet', file_row_number = true)
    WHERE file_row_number >= 900000 AND file_row_number < 900003
    ORDER BY file_row_number
""")
print(janela.fetchall())
# → [(900000, 450000.0), (900001, 450000.5), (900002, 450001.0)]
Path("sensor.parquet").unlink()
```

**E com ordenação ou filtro?** O número da linha no arquivo não serve mais. Ordenar um milhão de linhas a cada rolagem é caro. A saída é ordenar **uma vez**, guardar o resultado em uma tabela temporária e servir as janelas dela.

**A corrida ao rolar rápido.** A pessoa puxa a barra até o fim, e 30 pedidos saem. Se o do meio chegar por último, a tela mostra o pedaço errado. São três defesas, juntas:

1. **Espere um instante** antes de pedir. Quem passa voando não quer ver aquilo.
2. **Cancele** o pedido anterior, com o `AbortController` da semana 51.
3. **Confira ao chegar**: esta ainda é a janela que quero? Cancelar não é garantia, porque a resposta pode já estar a caminho.

Guarde as janelas recentes, e jogue fora as mais velhas. Senão, quem rola a tarde inteira acaba com a tabela toda na memória.

**Experimente:** o navegador cancelou o pedido. O DuckDB, no servidor, também parou?

??? tip "Resposta"
    Não sozinho. A rota com `def` comum segue até o fim, em outra thread. Para janelas de milissegundos, deixe terminar. Para consultas longas, use o `interrupt` da semana 64, na conexão **certa**.

## Prática paralela F3: a árvore que calcula

- 🎬 [Abstract Syntax Tree & Binary Operations](https://www.youtube.com/watch?v=aAvL2BTHf60) (o exemplo é em TypeScript, e a ideia é a mesma)
- 📄 [Transformers & Visitors](https://lark-parser.readthedocs.io/en/stable/visitors.html) (Lark, em inglês)

A árvore do Lark tem o formato do **texto**. Você quer uma com o formato do **significado**: a **AST**. Defina os tipos primeiro, com os `dataclasses` da semana 13, e depois a função que calcula:

```python
from dataclasses import dataclass


@dataclass(frozen=True)
class Medida:
    ml: float


@dataclass(frozen=True)
class Mais:
    a: "No"
    b: "No"


@dataclass(frozen=True)
class Vezes:
    a: "No"
    fator: float


No = Medida | Mais | Vezes


def calcular(no: No) -> float:
    match no:
        case Medida(ml):
            return ml
        case Mais(a, b):
            return calcular(a) + calcular(b)
        case Vezes(a, fator):
            return calcular(a) * fator


print(calcular(Mais(Medida(200), Vezes(Medida(240), 3))))
# → 920
```

Isso é um **interpretador**. O `Transformer` do Lark faz a ponte: um método para cada regra, que recebe os filhos já prontos e devolve o nó.

**Por que interpretar, se depois virá um compilador para SQL?** Porque o interpretador é simples de conferir. Quando os dois existirem, você roda a mesma fórmula nos dois e compara. Um vira o teste do outro.

**Entregável:** em `atalaia-formula-lang`, a AST, o `Transformer` e o interpretador, sobre valores simples. Decida, com testes: `1 / 0`, vazio mais 1, texto mais número. O SQL do DuckDB já tem uma resposta para cada um. Copie a dele, ou o seu compilador vai brigar com o seu interpretador.

## 🧪 Laboratório: `arrow-stream-demo`

Tempo estimado: 5 a 6 horas.

```text
arrow-stream-demo/
├── server/
│   ├── main.py
│   └── tests/test_janela.py
├── web/src/
│   ├── janela.ts
│   └── tabela.ts
└── docs/medicoes.md
```

1. O servidor. O teste diz o combinado:

    ```python title="server/tests/test_janela.py"
    import duckdb
    import pyarrow as pa
    import pytest
    from fastapi.testclient import TestClient
    from main import criar_app


    @pytest.fixture
    def cliente(tmp_path):
        arquivo = tmp_path / "sensor.parquet"
        duckdb.sql("SELECT i AS id, i / 2 AS umidade FROM range(300000) t(i)").write_parquet(str(arquivo))
        return TestClient(criar_app(arquivo))


    def ler(resposta):
        assert resposta.headers["content-type"] == "application/vnd.apache.arrow.stream"
        return pa.ipc.open_stream(resposta.content).read_all()


    def test_janela_do_meio(cliente):
        tabela = ler(cliente.get("/linhas?inicio=200000&quantas=3"))
        assert tabela["id"].to_pylist() == [200000, 200001, 200002]


    def test_passou_do_fim_vem_vazia_mas_com_esquema(cliente):
        tabela = ler(cliente.get("/linhas?inicio=999999&quantas=10"))
        assert tabela.num_rows == 0
        assert tabela.column_names == ["id", "umidade"]


    def test_ninguem_pede_tudo(cliente):
        assert cliente.get("/linhas?inicio=0&quantas=300000").status_code == 422


    def test_total(cliente):
        assert cliente.get("/total").json() == {"linhas": 300000}
    ```

    ??? tip "Pista: a resposta"
        `Response(content=..., media_type="application/vnd.apache.arrow.stream")`. Uma janela é pequena: não precisa de `StreamingResponse`. Guarde esse para "baixar tudo".

    ??? success "Uma solução possível"
        ```python title="server/main.py"
        import io
        from pathlib import Path
        from typing import Annotated

        import duckdb
        import pyarrow as pa
        from fastapi import FastAPI, Query, Response

        TIPO_ARROW = "application/vnd.apache.arrow.stream"


        def criar_app(arquivo: Path) -> FastAPI:
            app = FastAPI(title="Sensor")

            @app.get("/total")
            def total() -> dict[str, int]:
                with duckdb.connect() as con:
                    linhas = con.execute("SELECT COUNT(*) FROM read_parquet(?)", [str(arquivo)]).fetchall()
                return {"linhas": linhas[0][0]}

            @app.get("/linhas")
            def linhas(
                inicio: Annotated[int, Query(ge=0)],
                quantas: Annotated[int, Query(ge=1, le=5_000)] = 200,
            ) -> Response:
                with duckdb.connect() as con:
                    tabela = con.execute(
                        """
                        SELECT * EXCLUDE (file_row_number)
                        FROM read_parquet(?, file_row_number = true)
                        WHERE file_row_number >= ? AND file_row_number < ?
                        ORDER BY file_row_number
                        """,
                        [str(arquivo), inicio, inicio + quantas],
                    ).to_arrow_table()
                cano = io.BytesIO()
                with pa.ipc.new_stream(cano, tabela.schema) as escrita:
                    escrita.write_table(tabela)
                return Response(cano.getvalue(), media_type=TIPO_ARROW)

            return app
        ```

2. A janela no navegador, sem nada de tela. Assim ela se testa sozinha:

    ```ts title="web/src/janela.test.ts"
    import assert from 'node:assert/strict'
    import { test } from 'node:test'

    import { criarJanela } from './janela.ts'

    test('só a última janela pedida chega na tela', async () => {
      const soltar = new Map<number, () => void>()
      const buscar = (inicio: number) =>
        new Promise<string>((pronto) => soltar.set(inicio, () => pronto(`linhas ${inicio}`)))
      const naTela: string[] = []
      const janela = criarJanela(buscar, (dados) => naTela.push(dados))

      const primeira = janela.mostrar(0)
      const segunda = janela.mostrar(500)
      soltar.get(500)!()
      soltar.get(0)!()
      await Promise.all([primeira, segunda])

      assert.deepEqual(naTela, ['linhas 500'])
    })

    test('avisa o pedido antigo que ele foi cancelado', () => {
      const sinais: AbortSignal[] = []
      const janela = criarJanela(
        (_, sinal) => {
          sinais.push(sinal)
          return new Promise<string>(() => {})
        },
        () => {},
      )
      void janela.mostrar(0)
      void janela.mostrar(500)
      assert.deepEqual(sinais.map((s) => s.aborted), [true, false])
    })

    test('erro de verdade aparece, cancelamento não', async () => {
      const janela = criarJanela(() => Promise.reject(new Error('caiu')), () => {})
      await assert.rejects(janela.mostrar(0), /caiu/)
    })
    ```

    ??? success "Uma solução possível"
        ```ts title="web/src/janela.ts"
        type Buscar<T> = (inicio: number, sinal: AbortSignal) => Promise<T>

        export function criarJanela<T>(buscar: Buscar<T>, desenhar: (dados: T) => void) {
          let atual = new AbortController()

          return {
            async mostrar(inicio: number): Promise<void> {
              atual.abort()
              const meu = (atual = new AbortController())
              try {
                const dados = await buscar(inicio, meu.signal)
                if (!meu.signal.aborted) desenhar(dados)
              } catch (erro) {
                if (!meu.signal.aborted) throw erro
              }
            },
          }
        }
        ```

    Rode com `node --test`. Falta o cache das janelas recentes: comece com um `Map`, que guarda a ordem de entrada.

3. Ligue a `tabela.ts`: `tableFromIPC(await resposta.arrayBuffer())` e a tabela virtual da semana 61.
4. Meça **até aparecer na tela**, e não só o pedido: `performance.now()` antes do `fetch` e dentro de um `requestAnimationFrame` depois de desenhar. Compare com JSON no `docs/medicoes.md`, cinco vezes cada, e use a mediana.
5. Role até o fim com a barra. Na aba Rede, os pedidos antigos aparecem como *canceled*.

**Sem tarefa no `atalaia` esta semana.** Guarde o que aprendeu para a prévia dos nós, na semana 72.
