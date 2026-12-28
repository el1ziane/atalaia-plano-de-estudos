Programas quebram. Nesta semana você aprende a ler o que o erro diz, a decidir o que fazer com ele e a deixar rastros para investigar depois.

## Ler um *traceback*

- 🎬 [Traceback: Python's tracebacks explained](https://www.youtube.com/watch?v=Qmj5UQRkL4s) (em inglês)
- 📄 [Erros e exceções](https://docs.python.org/pt-br/3/tutorial/errors.html) (tutorial oficial, em português)

Quando algo dá errado, o Python mostra o caminho percorrido até o erro. **Comece pela última linha**: ela traz o tipo e a mensagem. Depois suba, procurando a última linha que é do **seu** arquivo.

```text
Traceback (most recent call last):
  File "vendas.py", line 6, in <module>
    print(media([]))
  File "vendas.py", line 3, in media
    return sum(valores) / len(valores)
ZeroDivisionError: division by zero
```

De baixo para cima: houve divisão por zero; foi na linha 3, dentro de `media`; e quem chamou foi a linha 6, com uma lista vazia. A linha 3 é onde **quebrou**, mas a causa está na linha 6.

| Erro | Costuma ser |
|---|---|
| `NameError` | Nome digitado errado ou variável que ainda não existe |
| `TypeError` | Tipos misturados, como texto com número |
| `ValueError` | Tipo certo, conteúdo impossível: `int("abc")` |
| `KeyError` | Chave que não está no dicionário |
| `FileNotFoundError` | Caminho errado: confira o `pwd` |

## Exceções: `try` e `except`

- 🎬 [Tratamento de erros e exceções](https://www.youtube.com/watch?v=xz2B3bfNjEk) (Curso em Vídeo, aula 23)
- 📄 [Tratamento de exceções](https://docs.python.org/pt-br/3/tutorial/errors.html#handling-exceptions) (tutorial oficial, em português)

```python
def para_numero(texto):
    try:
        return float(texto.replace(",", "."))
    except ValueError:
        return None

print(para_numero("7,5"))  # → 7.5
print(para_numero("abc"))  # → None
```

Três hábitos que evitam muita dor:

1. **Capture o erro específico.** Um `except:` sem nome esconde até erros de digitação seus.
2. **Deixe pouco código no `try`**, só a linha que pode falhar.
3. **Só capture se souber o que fazer.** Se não souber, deixe o erro subir: um programa que para é melhor do que um que entrega número errado em silêncio.

Você também pode avisar que algo está errado com `raise`:

```python
def media(valores):
    if not valores:
        raise ValueError("Não dá para calcular a média de uma lista vazia.")
    return sum(valores) / len(valores)

try:
    media([])
except ValueError as erro:
    print(erro)  # → Não dá para calcular a média de uma lista vazia.
```

**Experimente:** na semana 4, a validação com `isdigit()` recusava `-5`. Reescreva usando `try` e `int()`.

??? tip "Resposta"
    ```python
    def ler_inteiro(texto):
        try:
            return int(texto)
        except ValueError:
            return None

    print(ler_inteiro("-5"), ler_inteiro("abc"))  # → -5 None
    ```

## Depurar no VS Code

- 🎬 [VS Code e Python: como debugar](https://www.youtube.com/watch?v=gbZ_mfP0uto) (Academia Hopper)
- 📄 [Python debugging in VS Code](https://code.visualstudio.com/docs/python/debugging) (documentação oficial, em inglês)

O depurador congela o programa na linha que você escolher e deixa você olhar as variáveis. É melhor do que espalhar `print`, porque você faz perguntas novas sem mexer no código.

1. Clique à esquerda do número da linha. Aparece um ponto vermelho, o **ponto de parada**.
2. Aperte `F5` e escolha **Python File**.
3. Quando parar, veja os valores no painel **Variables**.
4. `F10` anda uma linha; `F11` entra na função; `F5` segue até a próxima parada.

**Experimente:** este programa deveria somar os pares e dar 6. Use o depurador para achar o defeito.

```python
def soma_pares(numeros):
    total = 0
    for n in numeros:
        if n % 2 == 0:
            total = n
    return total

print(soma_pares([1, 2, 3, 4]))  # → 4
```

??? tip "Resposta"
    `total = n` troca o valor em vez de somar. O certo é `total += n`. No depurador, você vê `total` ir de 2 para 4, e não de 2 para 6.

## Registros com `logging`

- 🎬 [Logging no Python, do básico ao avançado, aula 1](https://www.youtube.com/watch?v=OyKYVnNeFSE) (Otávio Miranda)
- 🎬 [Como criar logs em Python? Live de Python 198](https://www.youtube.com/watch?v=PGAOqAWuwC0) (Eduardo Mendes; para aprofundar)
- 📄 [Tutorial de logging](https://docs.python.org/pt-br/3/howto/logging.html) (documentação oficial, em português)

O `print` fala com quem **usa** o programa. O log fala com quem **investiga** depois. Ele traz horário e gravidade, e pode ser ligado e desligado sem mexer no código.

| Nível | Quando usar |
|---|---|
| `DEBUG` | Detalhes para investigar |
| `INFO` | Tudo correu como esperado |
| `WARNING` | Algo estranho, mas o programa segue |
| `ERROR` | Uma parte não pôde ser feita |
| `CRITICAL` | O programa talvez não consiga continuar |

Sem configuração, só aparecem avisos de `WARNING` para cima.

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
)
linha = 7
logging.info("Começando a leitura")
logging.warning("Linha %s ignorada: faltam colunas", linha)
```

Nunca registre senhas, chaves ou dados pessoais. O log costuma ser lido por mais gente do que o banco de dados.

## Expressões regulares

- 🎬 [Expressões regulares em Python, parte 1](https://www.youtube.com/watch?v=wBI0yv2FG6U) (Otávio Miranda)
- 📄 [Expressões regulares HOWTO](https://docs.python.org/pt-br/3/howto/regex.html) (documentação oficial)

Expressão regular é a descrição de um formato: "quatro números, um traço, dois números". Serve para reconhecer e recortar textos.

| Símbolo | Significa |
|---|---|
| `\d` | Um algarismo |
| `\w` | Letra, algarismo ou `_` |
| `+` | Um ou mais do anterior |
| `{4}` | Exatamente quatro do anterior |
| `(?P<nome>...)` | Guarda este pedaço com um nome |

```python
import re

padrao = re.compile(r"(?P<data>\d{4}-\d{2}-\d{2}) (?P<nivel>[A-Z]+) (?P<mensagem>.+)")
achou = padrao.fullmatch("2026-12-22 ERROR arquivo não encontrado")
print(achou["nivel"])                      # → ERROR
print(padrao.fullmatch("linha estranha"))  # → None
```

O `r` antes das aspas evita que o Python interprete as barras. Use `fullmatch` para validar, porque ele exige que o texto **inteiro** siga o formato; o `search` se contenta com um pedaço.

O formato não garante o sentido: `2026-99-99` passa nesse padrão. Para datas, confirme também com `datetime`.

## 🧪 Laboratório: `py-06-analisador-de-logs`

Tempo estimado: 5 horas.

1. Crie e clone o repositório.
2. Crie `exemplos/app.log`:

    ```text title="exemplos/app.log"
    2026-12-22 08:15:01 INFO serviço iniciado
    2026-12-22 08:47:10 ERROR arquivo não encontrado
    linha quebrada
    2026-12-22 09:02:33 WARNING tentativa 2 de 3
    2026-12-22 09:05:00 ERROR conexão recusada
    2026-12-22 09:41:12 ERROR conexão recusada
    ```

3. Conte à mão: quantas linhas de cada nível, quantos erros por hora e quantas linhas inválidas.
4. Escreva `resumir(caminho)` e confira:

    ```python title="tests/test_analisador.py"
    from analisador import resumir

    r = resumir("exemplos/app.log")
    assert r["niveis"] == {"INFO": 1, "ERROR": 3, "WARNING": 1}
    assert r["erros_por_hora"] == {"08": 1, "09": 2}
    assert r["invalidas"] == 1
    print("Todos os testes passaram.")
    ```

    Rode com `uv run python -m tests.test_analisador`.

5. Troque os `print` por `logging`: cada linha inválida gera um `WARNING` com o número da linha.
6. Quando o arquivo não existir, mostre uma mensagem clara em uma linha, sem *traceback*.
7. Provoque um defeito, ache-o com o depurador e conte no README o que você viu.
8. Publique com a tag `v0.1.0`.

??? tip "Dica"
    Use um grupo nomeado também para a hora: `(?P<hora>\d{2}):\d{2}:\d{2}`. E o `Counter` da semana 6 faz as duas contagens.

??? success "Uma solução completa (abra só depois de tentar)"
    ```python title="analisador.py"
    import logging
    import re
    import sys
    from collections import Counter

    PADRAO = re.compile(
        r"\d{4}-\d{2}-\d{2} (?P<hora>\d{2}):\d{2}:\d{2} (?P<nivel>[A-Z]+) (?P<mensagem>.+)"
    )


    def resumir(caminho):
        """Conta níveis, erros por hora e linhas fora do formato."""
        niveis, erros_por_hora, invalidas = Counter(), Counter(), 0
        with open(caminho, encoding="utf-8") as arquivo:
            for numero, linha in enumerate(arquivo, start=1):
                achou = PADRAO.fullmatch(linha.strip())
                if achou is None:
                    invalidas += 1
                    logging.warning("Linha %s fora do formato", numero)
                    continue
                niveis[achou["nivel"]] += 1
                if achou["nivel"] == "ERROR":
                    erros_por_hora[achou["hora"]] += 1
        return {
            "niveis": dict(niveis),
            "erros_por_hora": dict(erros_por_hora),
            "invalidas": invalidas,
        }


    def main():
        logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
        if len(sys.argv) != 2:
            sys.exit("Uso: python analisador.py ARQUIVO")
        try:
            print(resumir(sys.argv[1]))
        except FileNotFoundError:
            sys.exit(f"Arquivo não encontrado: {sys.argv[1]}")


    if __name__ == "__main__":
        main()
    ```
