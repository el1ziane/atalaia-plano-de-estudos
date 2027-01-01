Duas ideias que parecem difíceis pelo nome e são simples por dentro: um gerador é uma função que faz pausas, e um decorador é uma função que embrulha outra.

## Iteradores

- 🎬 [Geradores, iteradores e iteráveis em Python](https://www.youtube.com/watch?v=gHrc6FLBh20)
- 📄 [Iteradores](https://docs.python.org/pt-br/3/howto/functional.html#iterators) (guia de programação funcional, documentação em português)

O `for` esconde uma conversa. Ele pede um iterador com `iter()` e chama `next()` até acabar:

<!-- rodar -->
```python
letras = iter(["a", "b"])
print(next(letras))  # → a
print(next(letras))  # → b

try:
    next(letras)
except StopIteration:
    print("acabou")  # → acabou
```

Um iterador anda só para a frente. Depois de percorrido, ele está vazio, e percorrer de novo não dá erro: só não traz nada.

<!-- rodar -->
```python
quadrados = map(lambda n: n * n, [1, 2, 3])
print(sum(quadrados))  # → 14
print(sum(quadrados))  # → 0
```

Se um total aparecer zerado sem explicação, desconfie disso.

## Geradores

- 🎬 [Geradores em Python: como usar yield para economizar memória](https://www.youtube.com/watch?v=YQAe1Z_R5RE)
- 📄 [Geradores](https://docs.python.org/pt-br/3/howto/functional.html#generators) (guia de programação funcional, documentação em português)

Uma função com `yield` entrega um item e **pausa**. Quando alguém pede o próximo, ela continua de onde parou, com as variáveis no lugar.

<!-- rodar -->
```python
def contar(ate):
    print("começou")
    for n in range(1, ate + 1):
        yield n

gerador = contar(2)
print("ainda não rodou nada")  # → ainda não rodou nada
print(next(gerador))
# → começou
# → 1
print(next(gerador))  # → 2
```

A vantagem é a memória: só existe um item por vez. É assim que se lê um arquivo maior que a memória do computador.

<!-- rodar -->
```python
import tracemalloc

def pico_de_memoria(funcao):
    tracemalloc.start()
    funcao()
    _, pico = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return pico

com_lista = pico_de_memoria(lambda: sum([n * n for n in range(200_000)]))
com_gerador = pico_de_memoria(lambda: sum(n * n for n in range(200_000)))

print(com_lista > 100 * com_gerador)  # → True
```

A única diferença entre as duas são os colchetes. Sem eles, é uma **expressão geradora**.

**Experimente:** escreva `em_lotes(linhas, tamanho)`, um gerador que entrega listas de até `tamanho` itens.

??? tip "Resposta"
    <!-- rodar -->
    ```python
    def em_lotes(linhas, tamanho):
        lote = []
        for linha in linhas:
            lote.append(linha)
            if len(lote) == tamanho:
                yield lote
                lote = []
        if lote:
            yield lote

    print(list(em_lotes(range(5), 2)))  # → [[0, 1], [2, 3], [4]]
    ```

    O último `if` é o que mais se esquece: sem ele, o lote incompleto se perde. Desde o Python 3.12, `itertools.batched` faz isso com tuplas.

## Gerenciadores de contexto

- 🎬 [O bloco with e os gerenciadores de contexto, Live de Python](https://www.youtube.com/watch?v=lGRPOiO_4_A)
- 📄 [contextlib](https://docs.python.org/pt-br/3/library/contextlib.html) (documentação oficial, em português)

O `with` garante que algo aconteça **no fim**, mesmo se der erro no meio: fechar um arquivo, soltar uma conexão, parar um cronômetro. Para criar o seu, use um gerador com um único `yield`:

<!-- rodar -->
```python
from contextlib import contextmanager
from time import perf_counter

@contextmanager
def cronometro(nome):
    inicio = perf_counter()
    try:
        yield
    finally:
        print(f"{nome}: terminou em {perf_counter() - inicio:.0f} s")

with cronometro("soma"):
    total = sum(range(1_000))
# → soma: terminou em 0 s
```

O que vem antes do `yield` é a entrada; o que está no `finally` é a saída. Sem o `try/finally`, um erro dentro do `with` pularia a limpeza.

## Decoradores

- 🎬 [Decoradores: modifique suas funções dinamicamente](https://www.youtube.com/watch?v=aDS0tfCfUt0)
- 📄 [functools](https://docs.python.org/pt-br/3/library/functools.html) (documentação oficial, em português: veja `wraps` e `lru_cache`)

Em Python, uma função é um valor como outro qualquer: dá para guardar, passar e devolver. O decorador recebe uma função e devolve outra, com algo a mais:

<!-- rodar -->
```python
from functools import wraps

def avisar(funcao):
    @wraps(funcao)
    def embrulho(*args, **kwargs):
        print(f"chamando {funcao.__name__}")
        return funcao(*args, **kwargs)
    return embrulho

@avisar
def somar(a, b):
    return a + b

print(somar(2, 3))
# → chamando somar
# → 5
print(somar.__name__)  # → somar
```

`@avisar` é um atalho para `somar = avisar(somar)`. `*args, **kwargs` repassam qualquer argumento. O `@wraps` preserva o nome e a docstring; sem ele, a última linha mostraria `embrulho`.

Quando o decorador recebe opções, como `@retry(vezes=3)`, há mais um andar: `retry(vezes=3)` roda primeiro e **devolve** o decorador.

!!! warning "O perigo do cache"
    Guardar resultados só serve para funções que dão sempre a mesma resposta para a mesma entrada. Em uma função que consulta uma API ou lê a hora, o cache devolve informação velha. E um cache sem limite cresce até acabar a memória.

## 🧪 Laboratório: `decorators-lab`

Tempo estimado: 7 horas.

1. Crie o repositório, clone e rode `uv init --package --name decorators-lab` e `uv add --dev pytest`.
2. Escreva os testes. Repare que nenhum deles espera de verdade: o tempo é trocado por um dublê.

    ```python title="tests/test_decoradores.py"
    import pytest

    from decorators_lab import retry as modulo_retry
    from decorators_lab.cache import cache
    from decorators_lab.retry import retry
    from decorators_lab.timer import timer


    @pytest.fixture
    def esperas(monkeypatch):
        anotadas = []
        monkeypatch.setattr(modulo_retry.time, "sleep", anotadas.append)
        return anotadas


    def test_timer_devolve_o_resultado_e_mostra_o_nome(capsys):
        @timer
        def dobro(n):
            """Dobra."""
            return n * 2

        assert dobro(4) == 8
        assert dobro.__name__ == "dobro"
        assert "dobro" in capsys.readouterr().out


    def test_retry_tenta_ate_dar_certo(esperas):
        tentativas = []

        @retry(vezes=3, espera=1, erros=(ConnectionError,))
        def instavel():
            tentativas.append(1)
            if len(tentativas) < 3:
                raise ConnectionError
            return "ok"

        assert instavel() == "ok"
        assert esperas == [1, 2]


    def test_retry_desiste_e_mostra_o_erro_original(esperas):
        @retry(vezes=2, espera=1, erros=(ConnectionError,))
        def quebrada():
            raise ConnectionError("fora do ar")

        with pytest.raises(ConnectionError, match="fora do ar"):
            quebrada()
        assert esperas == [1]


    def test_retry_nao_insiste_em_erro_de_programacao(esperas):
        @retry(vezes=5, espera=1, erros=(ConnectionError,))
        def com_defeito():
            raise TypeError

        with pytest.raises(TypeError):
            com_defeito()
        assert esperas == []


    def test_cache_calcula_uma_vez_por_entrada():
        chamadas = []

        @cache(maximo=2)
        def quadrado(n):
            chamadas.append(n)
            return n * n

        assert [quadrado(n) for n in (2, 2, 3)] == [4, 4, 9]
        assert chamadas == [2, 3]


    def test_cache_descarta_o_mais_antigo():
        chamadas = []

        @cache(maximo=1)
        def eco(n):
            chamadas.append(n)
            return n

        eco(1), eco(2), eco(1)
        assert chamadas == [1, 2, 1]
    ```

3. Implemente um decorador por vez: `timer`, `retry` e `cache`.
4. Gere um arquivo de texto com 1 milhão de linhas sintéticas. Conte as linhas de duas formas, com `f.readlines()` e com `for linha in f`, e compare o pico de memória.
5. No README, para cada decorador escreva: que problema resolve, um exemplo e **quando não usar**.
6. Meça o ganho do `cache` em uma função lenta e coloque a tabela no README, com a descrição da máquina.
7. Publique com a tag `v0.1.0`.

??? success "Uma solução completa (abra só depois de tentar)"
    ```python title="src/decorators_lab/timer.py"
    from functools import wraps
    from time import perf_counter


    def timer(funcao):
        """Mostra quanto tempo a função levou."""

        @wraps(funcao)
        def embrulho(*args, **kwargs):
            inicio = perf_counter()
            try:
                return funcao(*args, **kwargs)
            finally:
                print(f"{funcao.__name__}: {perf_counter() - inicio:.4f} s")

        return embrulho
    ```

    ```python title="src/decorators_lab/retry.py"
    import time
    from functools import wraps


    def retry(vezes=3, espera=1.0, erros=(Exception,)):
        """Tenta de novo quando ocorre um dos erros, dobrando a espera."""

        def decorador(funcao):
            @wraps(funcao)
            def embrulho(*args, **kwargs):
                for tentativa in range(1, vezes + 1):
                    try:
                        return funcao(*args, **kwargs)
                    except erros:
                        if tentativa == vezes:
                            raise
                        time.sleep(espera * 2 ** (tentativa - 1))

            return embrulho

        return decorador
    ```

    ```python title="src/decorators_lab/cache.py"
    from functools import wraps


    def cache(maximo=128):
        """Guarda os últimos resultados. Os argumentos precisam ser imutáveis."""

        def decorador(funcao):
            guardados = {}

            @wraps(funcao)
            def embrulho(*args):
                if args in guardados:
                    return guardados[args]
                resultado = funcao(*args)
                if len(guardados) >= maximo:
                    guardados.pop(next(iter(guardados)))
                guardados[args] = resultado
                return resultado

            return embrulho

        return decorador
    ```

    O dicionário guarda a ordem de entrada, então `next(iter(guardados))` é a chave mais antiga. Em projetos reais, use `functools.lru_cache`; aqui, o objetivo é entender como funciona.

**Desafio extra:** some um pequeno atraso sorteado à espera do `retry`. Pesquise o termo *jitter* e explique por que isso ajuda quando mil programas tentam de novo ao mesmo tempo.
