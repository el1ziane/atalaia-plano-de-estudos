Esta é a semana de checkpoint da trilha. O tema é velocidade, e a regra número um é: meça antes de mexer.

## Esperar ou calcular?

- 🎬 [Python Multithreading vs Multiprocessing vs Asyncio](https://www.youtube.com/watch?v=QXwefd3z8IU)
- 📄 [Concurrent Execution](https://docs.python.org/3/library/concurrency.html) (documentação oficial, em inglês)

Antes de escolher a ferramenta, descubra o que o seu programa está fazendo quando demora:

| O programa está... | Nome | Exemplo | Costuma ajudar |
|---|---|---|---|
| **Esperando** resposta | I/O | Baixar páginas, consultar um banco | Threads ou `asyncio` |
| **Calculando** | CPU | Somar milhões de números em Python | Processos |

Uma pessoa pode cozinhar arroz e feijão ao mesmo tempo, porque quase tudo é espera. Mas não descasca duas batatas mais rápido trocando de batata a cada segundo: para isso, precisa de outra pessoa.

## Threads e processos

- 🎬 [Everyone Says Python Threads Are Useless, They're Wrong](https://www.youtube.com/watch?v=W9vUfpe0OPM)
- 📄 [concurrent.futures](https://docs.python.org/3/library/concurrent.futures.html) (documentação oficial, em inglês)

O módulo `concurrent.futures` oferece os dois com a mesma forma de usar:

```python
import time
from concurrent.futures import ThreadPoolExecutor

def baixar(pagina):
    time.sleep(0.1)          # finge esperar a rede
    return pagina * 10

inicio = time.perf_counter()
with ThreadPoolExecutor(max_workers=10) as executor:
    resultados = list(executor.map(baixar, range(10)))

print(resultados[:3])                        # → [0, 10, 20]
print(time.perf_counter() - inicio < 0.5)    # → True
```

Dez esperas de 0,1 s levaram pouco mais que uma. O `map` devolve na ordem dos pedidos, mesmo que as respostas cheguem fora de ordem.

Para processos, troque por `ProcessPoolExecutor`. Três cuidados:

- o código que inicia fica dentro de `if __name__ == "__main__":`;
- os dados são **copiados** entre processos, e copiar também custa tempo;
- criar um processo é lento, então não compensa para tarefas pequenas.

!!! warning "Duas threads, uma variável"
    Se várias threads alteram o mesmo valor, o resultado pode sair errado, e só às vezes. Prefira que cada tarefa **devolva** o seu resultado e junte tudo no final.

## GIL

- 🎬 [Como começar a usar a versão "sem GIL" do Python](https://www.youtube.com/watch?v=gt_Il1VSz5E)
- 📄 [Python support for free threading](https://docs.python.org/3/howto/free-threading-python.html) (documentação oficial, em inglês)

O **GIL** é uma trava do Python: em um processo, só uma thread executa código Python por vez. Durante uma espera, a thread solta a trava; por isso threads ajudam em I/O e não aceleram um cálculo feito em Python puro.

Duas ressalvas importantes:

- Bibliotecas como DuckDB, Polars e NumPy fazem o trabalho pesado fora do Python e podem usar vários núcleos sem esbarrar nisso. É uma das razões para o Atalaia deixar o processamento com elas.
- Desde o Python 3.13 existe uma versão **sem GIL**, instalada à parte. Ela é opcional e pode ser um pouco mais lenta em programas de uma thread só.

<!-- rodar -->
```python
import sys

print(sys._is_gil_enabled())  # → True
```

## `asyncio`

- 🎬 [AsyncIO: Complete Guide to Asynchronous Programming](https://www.youtube.com/watch?v=oAkLSJNr5zY)
- 📄 [Coroutines and tasks](https://docs.python.org/3/library/asyncio-task.html) e [How asyncio works](https://docs.python.org/3/howto/asyncio.html) (documentação oficial, em inglês)

Com `asyncio`, **uma** thread cuida de muitas esperas. Cada `await` diz: "vou esperar aqui, pode cuidar de outra coisa".

```python
import asyncio
import time

async def baixar(pagina):
    await asyncio.sleep(0.1)
    return pagina * 10

async def main():
    limite = asyncio.Semaphore(5)

    async def com_limite(pagina):
        async with limite:
            return await baixar(pagina)

    return await asyncio.gather(*(com_limite(p) for p in range(10)))

inicio = time.perf_counter()
print(asyncio.run(main())[:3])             # → [0, 10, 20]
print(time.perf_counter() - inicio < 0.5)  # → True
```

O semáforo limita a cinco pedidos por vez. Sem limite, mil pedidos juntos podem derrubar o serviço do outro lado, ou bloquear você.

O erro clássico é chamar algo que **não** é assíncrono dentro de uma função `async`, como `time.sleep` ou `requests.get`. O programa todo para, porque há uma thread só.

| | Threads | Processos | `asyncio` |
|---|---|---|---|
| Bom para | Dezenas de esperas | Cálculo em Python | Milhares de esperas |
| Exige | Bibliotecas comuns | Dados que possam ser copiados | Bibliotecas assíncronas |
| Cuidado | Variável dividida | Custo de criar e copiar | Um bloqueio para tudo |

## Medir: `timeit` e `cProfile`

- 🎬 [Profiling, identificando problemas de performance, Live de Python](https://www.youtube.com/watch?v=cHraQ2I0Xgk)
- 📄 [Python profilers](https://docs.python.org/3/library/profiling.html) (documentação oficial, em inglês)

**`timeit`** compara trechos pequenos, repetindo muitas vezes. **`cProfile`** mostra, em um programa inteiro, onde o tempo está indo.

```python
import cProfile
import io
import pstats

def lenta():
    return sum(i * i for i in range(200_000))

def rapida():
    return 1

def programa():
    lenta()
    rapida()

perfil = cProfile.Profile()
perfil.runcall(programa)
texto = io.StringIO()
pstats.Stats(perfil, stream=texto).sort_stats("cumulative").print_stats(5)
print("lenta" in texto.getvalue())  # → True
```

No terminal, é mais direto:

```bash
uv run python -m cProfile -s cumulative programa.py
```

Leia duas colunas: `tottime` é o tempo gasto **dentro** da função, e `cumtime` inclui as funções que ela chamou. Procure um `tottime` alto. A partir do Python 3.15, o mesmo medidor também atende por `profiling.tracing`, e `cProfile` continua funcionando.

!!! tip "O tamanho do ganho"
    Se uma etapa ocupa 5% do tempo, deixá-la instantânea melhora o total em 5%. Comece sempre pela maior fatia.

## 🧪 Laboratório: `concurrency-bench`

Tempo estimado: 7 horas.

1. Crie o repositório, clone e rode `uv init --package --name concurrency-bench`, `uv add httpx` e `uv add --dev pytest`.
2. Suba um servidor **local** que demora de propósito. Assim, a medição não depende da internet nem incomoda ninguém:

    ```python title="bench/servidor.py"
    import time
    from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


    class Lento(BaseHTTPRequestHandler):
        def do_GET(self):
            time.sleep(0.1)
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b"ok")

        def log_message(self, *args):
            pass


    def criar(porta=8000):
        return ThreadingHTTPServer(("127.0.0.1", porta), Lento)


    if __name__ == "__main__":
        criar().serve_forever()
    ```

3. Escreva as três versões do download de 20 páginas: sequencial, com threads e com `asyncio`.
4. **Antes de rodar, anote o que você espera** de cada uma. Errar a previsão é a parte que mais ensina.
5. Faça o mesmo para CPU: conte números primos até 200 mil em quatro partes, de forma sequencial, com threads e com processos.
6. Repita cada medição 5 vezes e use a **mediana**, para que uma pausa do computador não estrague o número.
7. Rode o `cProfile` no `csv-doctor` com um arquivo grande e liste as 5 funções que mais gastam tempo.
8. No README, escreva: a máquina e a versão do Python, o comando para repetir tudo, a tabela e a conclusão em até cinco linhas.
9. Publique com a tag `v0.1.0`.

??? success "Uma solução para os downloads (abra só depois de tentar)"
    ```python title="bench/io_bound.py"
    import asyncio
    import statistics
    import time
    from concurrent.futures import ThreadPoolExecutor

    import httpx

    PAGINAS = 20


    def sequencial(url):
        with httpx.Client() as cliente:
            return [cliente.get(url).status_code for _ in range(PAGINAS)]


    def com_threads(url):
        with httpx.Client() as cliente, ThreadPoolExecutor(max_workers=10) as executor:
            return [r.status_code for r in executor.map(lambda _: cliente.get(url), range(PAGINAS))]


    def com_asyncio(url):
        async def todas():
            limite = asyncio.Semaphore(10)
            async with httpx.AsyncClient() as cliente:

                async def uma():
                    async with limite:
                        return (await cliente.get(url)).status_code

                return await asyncio.gather(*(uma() for _ in range(PAGINAS)))

        return asyncio.run(todas())


    def medir(funcao, url, repeticoes=5):
        tempos = []
        for _ in range(repeticoes):
            inicio = time.perf_counter()
            assert funcao(url) == [200] * PAGINAS
            tempos.append(time.perf_counter() - inicio)
        return statistics.median(tempos)


    if __name__ == "__main__":
        for funcao in (sequencial, com_threads, com_asyncio):
            print(f"{funcao.__name__}: {medir(funcao, 'http://127.0.0.1:8000'):.2f} s")
    ```

    ```python title="tests/test_io_bound.py"
    import threading

    import pytest

    from bench import servidor
    from bench.io_bound import com_asyncio, com_threads, medir, sequencial


    @pytest.fixture(scope="module")
    def url():
        servico = servidor.criar(porta=0)
        threading.Thread(target=servico.serve_forever, daemon=True).start()
        yield f"http://127.0.0.1:{servico.server_port}"
        servico.shutdown()


    def test_versoes_concorrentes_ganham_da_sequencial(url):
        base = medir(sequencial, url, repeticoes=1)
        assert medir(com_threads, url, repeticoes=1) < base / 2
        assert medir(com_asyncio, url, repeticoes=1) < base / 2
    ```

    Com 20 páginas de 0,1 s e dez pedidos por vez, espere perto de 2 s na versão sequencial e de 0,2 s nas outras duas.

**Checkpoint da trilha:** você tem um pacote com CLI, testes e CI. Antes de seguir, responda em voz alta às "Perguntas para se testar" da página da semana.
