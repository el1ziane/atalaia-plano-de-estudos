"Já acabou?" "Não." "Já acabou?" "Não." Perguntar toda hora cansa os dois lados. Esta semana o motor passa a **avisar**. E a pessoa ganha o botão mais importante de um trabalho demorado: Cancelar.

O exemplo é a rega automática do viveiro, canteiro por canteiro.

## Perguntar, ouvir ou conversar

- 🎬 [Server-Sent Events: comunicação em tempo real](https://www.youtube.com/watch?v=XH034YGs5Pc)
- 🎬 [Polling vs SSE vs WebSockets](https://www.youtube.com/watch?v=IIhXKoomoNY)
- 📄 [Server-Sent Events](https://fastapi.tiangolo.com/tutorial/server-sent-events/) (FastAPI, em inglês)
- 📄 [WebSockets](https://fastapi.tiangolo.com/advanced/websockets/) (FastAPI, em inglês)

| | Quem fala | Reconecta sozinho | Bom para |
|---|---|---|---|
| ***Polling*** | A tela pergunta a cada X segundos | É só perguntar de novo | Algo que muda pouco |
| **SSE** | Só o servidor | **Sim**, o navegador cuida | Progresso, notificações |
| **WebSocket** | Os dois | Não, é com você | Conversa, edição em grupo |

Para progresso, o **SSE** basta: a tela só ouve, e cancelar é um `POST` à parte. O plano usa WebSocket, e vale aprender, porque você vai encontrar os dois. No Atalaia, escolha com um ADR.

O SSE no FastAPI é uma função que vai entregando:

```python title="rega.py"
import asyncio
from collections.abc import AsyncIterable
from typing import Annotated

from fastapi import FastAPI, Header
from fastapi.sse import EventSourceResponse, ServerSentEvent

app = FastAPI()
CANTEIROS = ["alface", "couve", "salsa"]


@app.get("/rega", response_class=EventSourceResponse)
async def acompanhar(
    last_event_id: Annotated[int | None, Header()] = None,
) -> AsyncIterable[ServerSentEvent]:
    inicio = 0 if last_event_id is None else last_event_id + 1
    for i, nome in enumerate(CANTEIROS[inicio:], inicio):
        await asyncio.sleep(0.01)
        yield ServerSentEvent(data={"canteiro": nome}, event="regado", id=str(i))
```

```python
from fastapi.testclient import TestClient
from rega import app

ouvinte = TestClient(app)
print(ouvinte.get("/rega").text.split("\n\n")[0])
# → event: regado
# → data: {"canteiro": "alface"}
# → id: 0
retomada = ouvinte.get("/rega", headers={"Last-Event-ID": "1"}).text
print([linha for linha in retomada.splitlines() if linha.startswith("data")])
# → ['data: {"canteiro": "salsa"}']
```

É texto comum, um aviso depois do outro. O `id` é o que faz a reconexão funcionar: ao voltar, o navegador manda o `Last-Event-ID`, e você continua dali. **Sem o `id`, quem caiu perde o que passou.**

Do lado da tela:

```ts
const fonte = new EventSource('/rega')
fonte.addEventListener('regado', (e) => console.log(JSON.parse(e.data).canteiro))
```

Uma pegadinha: o `EventSource` reconecta também quando o servidor **termina** normalmente, e começa tudo de novo. Mande um aviso de "fim", e chame `fonte.close()` ao receber.

## Avisar sem atrapalhar

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Coroutines and Tasks](https://docs.python.org/pt-br/3/library/asyncio-task.html) (Python, em português)

Quem trabalha não pode esperar por quem assiste. Se a tela for lenta, a rega não para:

- **Guarde o estado, e não só os avisos.** Quem abre a tela no meio pede primeiro "como está agora", e depois ouve o que muda.
- **Junte.** Um milhão de avisos por segundo derruba a tela. Quatro por segundo já parece contínuo.
- **Feche a fila no topo.** Se a fila de avisos de um ouvinte encher, jogue fora os do meio: só o mais novo interessa.

A execução pertence ao **servidor**, e não à aba. Fechar a janela não cancela. Só o botão cancela.

**Porcentagem honesta.** "3 de 40 testes" é verdade. "73%" de uma consulta só é um chute do banco. O DuckDB tem um número desses, o `con.query_progress()`, que às vezes trava em um valor por um bom tempo. Prefira contar etapas.

## Cancelar de verdade

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [`Connection.interrupt`](https://duckdb.org/docs/2.0/clients/python/reference/) (DuckDB, em inglês)

O asyncio sabe cancelar uma tarefa, com `tarefa.cancel()`. Mas ele só interrompe em um `await`. Uma consulta do DuckDB rodando em uma thread **não tem `await` no meio**: a tela diz "cancelado", e o processador continua a 100%.

Para parar o banco, fale com o banco:

```python
import threading
import time

import duckdb

LONGA = "SELECT COUNT(*) FROM range(3000000) a, range(100000) b WHERE (a.range * b.range) % 7 = 1"
con = duckdb.connect()
threading.Timer(0.3, con.interrupt).start()
inicio = time.perf_counter()
try:
    con.execute(LONGA)
except duckdb.InterruptException as erro:
    print(erro, "|", round(time.perf_counter() - inicio, 1), "s")
# → INTERRUPT Error: Interrupted! | 0.3 s
print(con.execute("SELECT 'a conexão continua boa'").fetchall())
# → [('a conexão continua boa',)]
```

O `interrupt` é a exceção à regra das threads: foi feito para ser chamado de **outra**.

**A armadilha que me pegou aqui:** se a consulta roda em um `con.cursor()`, chamar `con.interrupt()` **não faz nada**. Para o DuckDB, um cursor é outra conexão. Testei, e a consulta seguiu por mais de um minuto, até eu matar o programa. Guarde a referência de quem está rodando, e interrompa **ela**.

Em um código seu, de Python, o cancelamento é **cooperativo**: a cada pedaço de trabalho, pergunte se alguém pediu para parar.

```python
parar = threading.Event()
regados = 0
for canteiro in range(1_000):
    if parar.is_set():
        break
    regados += 1
    if regados == 3:
        parar.set()  # aqui, quem chama seria outra thread
print(regados)
# → 3
```

**O que sobra depois?** Cancelar é um resultado, e não um erro. O arquivo pela metade deve sumir, como na escrita atômica da semana 12. O relatório diz "cancelado, 3 de 40 rodaram", e o código de saída não é o de sucesso.

**Experimente:** a pessoa clica em Cancelar no mesmo instante em que a execução termina. O que a tela deveria mostrar?

??? tip "Resposta"
    O que o **servidor** decidir, e só ele. Se terminou antes, está terminada, e o pedido de cancelar responde isso, sem erro. A tela mostra "cancelando…" ao clicar, e só muda para "cancelado" quando o servidor confirma.

## WebSocket e a reconexão

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Escrevendo aplicações cliente WebSocket](https://developer.mozilla.org/pt-BR/docs/Web/API/WebSockets_API/Writing_WebSocket_client_applications) (MDN, em português)

No WebSocket, a reconexão é sua. A receita: espere um pouco, e cada vez mais, com um pouco de sorteio, até um teto. O sorteio existe para mil telas não voltarem no mesmo segundo.

```ts title="espera.ts"
export function proximaEspera(tentativa: number, sorteio = Math.random()): number {
  const teto = Math.min(30_000, 500 * 2 ** tentativa)
  return Math.round(teto / 2 + (teto / 2) * sorteio)
}
```

```ts
import { proximaEspera } from './espera.ts'

console.log([0, 1, 2, 3, 10].map((n) => proximaEspera(n, 0.5)))
// → [ 375, 750, 1500, 3000, 22500 ]
```

Zere a contagem quando conectar **e receber algo**, e não só ao conectar. Senão, um servidor que aceita e cai vira um ataque seu contra ele.

## Prática paralela F2: do texto à árvore

- 🎬 [Using Lark to Parse Text (PyCascades 2023)](https://www.youtube.com/watch?v=CeOtqlh0UuQ)
- 📄 [JSON parser: Tutorial](https://lark-parser.readthedocs.io/en/stable/json_tutorial.html) (Lark, em inglês)

O **Lark** lê uma gramática como a da semana passada e transforma texto em árvore. O exemplo soma medidas de cozinha:

```python
from lark import Lark, UnexpectedInput

GRAMATICA = r"""
    ?soma: parcela | soma "+" parcela -> mais | soma "-" parcela -> menos
    ?parcela: medida | parcela "*" NUMERO -> vezes
    ?medida: NUMERO UNIDADE -> medida | "(" soma ")"
    UNIDADE: "ml" | "copos" | "colheres"
    NUMERO: /\d+(\.\d+)?/
    %ignore " "
"""
leitor = Lark(GRAMATICA, start="soma", parser="lalr", propagate_positions=True)
print(leitor.parse("200 ml + 2 copos * 3").pretty().rstrip())
# → mais
# →   medida
# →     200
# →     ml
# →   vezes
# →     medida
# →       2
# →       copos
# →     3
try:
    leitor.parse("200 ml + + 2 copos")
except UnexpectedInput as erro:
    print(f"coluna {erro.column}:")
    print(erro.get_context("200 ml + + 2 copos").rstrip())
# → coluna 10:
# → 200 ml + + 2 copos
# →          ^
```

O `vezes` ficou **dentro** do `mais`: a árvore já diz a ordem das contas. Ninguém mais precisa pensar em precedência.

O `lalr` é rápido e recusa gramáticas ambíguas logo ao criar. É uma ajuda, e não um defeito.

**Entregável:** no `atalaia-formula-lang`, a gramática em Lark e um teste para cada um dos 30 exemplos. Os 10 inválidos conferem a **posição** do erro. Traduza as mensagens: "esperava um número na coluna 10" é melhor do que uma lista de nomes internos.

## 🧪 Laboratório: `lab-fastapi-progresso`

Tempo estimado: 3 horas.

1. Uma tarefa simulada de 100 passos, com WebSocket de progresso e cancelamento. Comece pelos testes:

    ```python title="tests/test_progresso.py"
    import time

    from fastapi.testclient import TestClient

    from lab_fastapi_progresso.app import criar_app


    def ouvir(ws):
        while (aviso := ws.receive_json())["estado"] == "rodando":
            pass
        return aviso


    def test_vai_ate_o_fim():
        with TestClient(criar_app(passos=5, pausa=0.01)) as cliente:
            numero = cliente.post("/tarefas").json()["id"]
            with cliente.websocket_connect(f"/tarefas/{numero}/progresso") as ws:
                assert ouvir(ws) == {"estado": "pronta", "feitos": 5, "total": 5}


    def test_cancelar_para_em_menos_de_um_segundo():
        with TestClient(criar_app(passos=1000, pausa=0.01)) as cliente:
            resposta = cliente.post("/tarefas")
            assert resposta.status_code == 202
            numero = resposta.json()["id"]
            with cliente.websocket_connect(f"/tarefas/{numero}/progresso") as ws:
                ws.receive_json()
                inicio = time.perf_counter()
                cliente.post(f"/tarefas/{numero}/cancelar")
                fim = ouvir(ws)
                assert time.perf_counter() - inicio < 1
            assert fim["estado"] == "cancelada" and fim["feitos"] < 1000


    def test_quem_chega_depois_do_fim_ve_o_resultado():
        with TestClient(criar_app(passos=2, pausa=0)) as cliente:
            numero = cliente.post("/tarefas").json()["id"]
            time.sleep(0.2)
            with cliente.websocket_connect(f"/tarefas/{numero}/progresso") as ws:
                assert ws.receive_json()["estado"] == "pronta"
    ```

    ??? tip "Pista: um estado e um sinal"
        Cada tarefa guarda o estado atual. Quem ouve manda o estado, dorme um pouquinho e manda de novo se mudou. É simples, junta os avisos sozinho e resolve quem chega tarde.

    ??? success "Uma solução possível"
        ```python title="src/lab_fastapi_progresso/app.py"
        import asyncio
        from dataclasses import dataclass, field

        from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect


        @dataclass
        class Tarefa:
            total: int
            feitos: int = 0
            estado: str = "rodando"
            parar: asyncio.Event = field(default_factory=asyncio.Event)
            trabalho: asyncio.Task | None = None

            def aviso(self) -> dict:
                return {"estado": self.estado, "feitos": self.feitos, "total": self.total}


        def criar_app(passos: int = 100, pausa: float = 0.05) -> FastAPI:
            app = FastAPI()
            tarefas: dict[int, Tarefa] = {}

            async def trabalhar(tarefa: Tarefa) -> None:
                try:
                    while tarefa.feitos < tarefa.total and not tarefa.parar.is_set():
                        await asyncio.sleep(pausa)
                        tarefa.feitos += 1
                    tarefa.estado = "pronta" if tarefa.feitos == tarefa.total else "cancelada"
                except Exception:
                    tarefa.estado = "falhou"
                    raise

            def achar(numero: int) -> Tarefa:
                if numero not in tarefas:
                    raise HTTPException(404, f"Não existe a tarefa {numero}.")
                return tarefas[numero]

            @app.post("/tarefas", status_code=202)
            async def comecar() -> dict:
                numero = len(tarefas) + 1
                tarefas[numero] = tarefa = Tarefa(passos)
                tarefa.trabalho = asyncio.create_task(trabalhar(tarefa))
                return {"id": numero}

            @app.post("/tarefas/{numero}/cancelar", status_code=202)
            async def cancelar(numero: int) -> dict:
                tarefa = achar(numero)
                tarefa.parar.set()
                return tarefa.aviso()

            @app.websocket("/tarefas/{numero}/progresso")
            async def progresso(ws: WebSocket, numero: int) -> None:
                await ws.accept()
                if numero not in tarefas:
                    await ws.close(code=4404, reason="Tarefa não encontrada")
                    return
                ultimo = None
                try:
                    while ultimo is None or ultimo["estado"] == "rodando":
                        atual = tarefas[numero].aviso()
                        if atual != ultimo:
                            await ws.send_json(atual)
                            ultimo = atual
                        await asyncio.sleep(0.1)
                except WebSocketDisconnect:
                    return
                await ws.close()

            return app
        ```

        O `trabalho` guarda a tarefa por um motivo: o asyncio só mantém uma referência fraca, e uma tarefa sem dono pode sumir no meio.

2. Faça o cliente em um HTML só, com barra, botão e a reconexão com `proximaEspera`.
3. Derrube o servidor no meio e suba de novo. O que a tela deveria dizer, se a tarefa vivia só na memória?

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-64`.

1. Decida em um ADR: SSE ou WebSocket? E onde vive o estado de uma execução, para sobreviver a uma aba fechada? Você já tem o histórico em SQLite.
2. Testes mínimos:
    - cancelar no meio de uma consulta longa **do DuckDB**, e provar que ela parou. Como? O tempo até a thread terminar, por exemplo;
    - cancelar duas vezes, e cancelar o que já acabou;
    - duas abas olhando a mesma execução;
    - ouvinte que cai e volta não perde o resultado final;
    - depois de cancelar, a próxima execução funciona.
3. Na tela, cada nó mostra o próprio estado: esperando, rodando, pronto, falhou, cancelado, **pulado**. O último é o de quem dependia de um que falhou.

    ??? tip "Pista: `useProgresso`"
        É um dos usos certos do `useEffect`: abrir a escuta e fechar na limpeza. Ponha o resultado na gaveta do TanStack Query, com `setQueryData`, e as telas nem sabem de onde veio.

4. Anuncie no `role="status"` só os marcos: começou, metade, acabou. Quem usa leitor de tela não quer ouvir 40 avisos.
