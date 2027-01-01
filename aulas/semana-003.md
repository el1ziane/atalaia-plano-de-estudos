Hoje você escreve o primeiro programa útil. A ideia central: um programa **recebe** algo, **transforma** e **devolve** um resultado.

## Lógica: entrada, processamento e saída

- 🎬 [Lógica da programação, parte "O que são algoritmos?"](https://www.youtube.com/watch?v=Og8dQstQcf0&t=1560s)
- 📄 [Primeiros passos para a programação](https://docs.python.org/pt-br/3/tutorial/introduction.html#first-steps-towards-programming) (tutorial oficial, em português)

Antes do código, escreva o passo a passo em português. Isso se chama **pseudocódigo** e separa dois problemas: saber o que fazer e saber como dizer isso em Python.

```text
ENTRADA: três notas
PROCESSAMENTO: somar as três e dividir por 3
SAÍDA: mostrar a média com uma casa decimal
```

**Experimente:** faça o mesmo para "dividir a conta do restaurante com 10% de serviço".

??? tip "Uma resposta possível"
    Entrada: valor da conta e número de pessoas. Processamento: multiplicar o valor por 1,10 e dividir pelas pessoas. Saída: valor por pessoa. Falta uma decisão: o que fazer se o número de pessoas for zero?

## Variáveis

- 🎬 [Aprenda Python do zero absoluto, parte "Variáveis"](https://www.youtube.com/watch?v=XGtNomRje6o&t=76s)
- 🎬 [Primeiros comandos em Python 3](https://www.youtube.com/watch?v=31llNGKWDdo)
- 📄 [Usando Python como uma calculadora](https://docs.python.org/pt-br/3/tutorial/introduction.html#using-python-as-a-calculator) (tutorial oficial, em português)

Variável é um **nome ligado a um valor**. O sinal `=` não é o "igual" da matemática: ele quer dizer "calcule o lado direito e ponha este nome no resultado".

<!-- rodar -->
```python
saldo = 100
saldo = saldo + 50
print(saldo)  # → 150
```

A segunda linha seria absurda em matemática. Em Python ela diz: pegue o saldo atual, some 50 e chame o resultado de `saldo`.

Use nomes que contem a história: `preco_unitario` explica mais que `x`. A convenção é letras minúsculas separadas por `_`.

**Experimente:** com `a = 1` e `b = 2`, troque os valores entre as duas.

??? tip "Resposta"
    <!-- rodar -->
    ```python
    a = 1
    b = 2
    a, b = b, a
    print(a, b)  # → 2 1
    ```

## Tipos: `int`, `float`, `str` e `bool`

- 🎬 [Aprenda Python do zero absoluto, parte "Inteiros"](https://www.youtube.com/watch?v=XGtNomRje6o&t=631s)
- 📄 [Números](https://docs.python.org/pt-br/3/tutorial/introduction.html#numbers) e [Texto](https://docs.python.org/pt-br/3/tutorial/introduction.html#text) (tutorial oficial, em português)

O tipo define o que dá para fazer com o valor. O mesmo sinal `+` soma números e junta textos:

<!-- rodar -->
```python
print(2 + 3)      # → 5
print("2" + "3")  # → 23
print(type(2.5))  # → <class 'float'>
```

Quando você mistura os dois, o Python para e avisa, em vez de adivinhar:

<!-- rodar -->
```python
# demonstra erro
print("Idade: " + 30)  # TypeError
```

**Isto é qualidade de dados.** Uma coluna de preços lida como texto junta `"10"` e `"20"` e devolve `"1020"`, sem erro nenhum. Descobrir isso cedo é um dos trabalhos do Atalaia.

**Experimente:** qual é o resultado de `int("7") * 2` e de `"7" * 2`?

??? tip "Resposta"
    `14` e `77`. Multiplicar um texto por um número repete o texto.

## `print` e `input`

- 🎬 [Aprenda Python do zero absoluto, parte "Input e output"](https://www.youtube.com/watch?v=XGtNomRje6o&t=453s)
- 📄 [Funções embutidas](https://docs.python.org/pt-br/3/library/functions.html) (documentação oficial, em português: procure `input` e `print`)

O `input` faz uma pergunta e **sempre devolve texto**, mesmo que a pessoa digite um número. Por isso é preciso converter:

<!-- rodar -->
```python
nota = float(input("Digite a nota: "))
print(nota + 1)
```

Se a pessoa digitar `7,5` com vírgula, o `float` falha: em Python, a casa decimal usa ponto. Dá para aceitar os dois assim:

<!-- rodar -->
```python
texto = "7,5"
nota = float(texto.replace(",", "."))
print(nota)  # → 7.5
```

## Operadores

- 🎬 [Lógica da programação, parte "Operadores aritméticos"](https://www.youtube.com/watch?v=Og8dQstQcf0&t=4863s)
- 🎬 [Operadores aritméticos em Python](https://www.youtube.com/watch?v=Vw6gLypRKmY)
- 📄 [Usando Python como uma calculadora](https://docs.python.org/pt-br/3/tutorial/introduction.html#using-python-as-a-calculator) (tutorial oficial, em português)

Além de `+`, `-` e `*`, há quatro que costumam surpreender:

<!-- rodar -->
```python
print(7 / 2)   # → 3.5
print(7 // 2)  # → 3
print(7 % 2)   # → 1
print(2 ** 3)  # → 8
```

O `//` é a divisão sem casas decimais, o `%` é o **resto** e o `**` é a potência. O resto é mais útil do que parece: número par tem resto zero na divisão por 2, e o dígito do CPF é calculado com resto da divisão por 11.

A ordem segue a matemática: potência, depois multiplicação e divisão, depois soma e subtração. Na dúvida, use parênteses.

**Experimente:** transforme 135 minutos em horas e minutos usando `//` e `%`.

??? tip "Resposta"
    <!-- rodar -->
    ```python
    total = 135
    print(total // 60, "h", total % 60, "min")  # → 2 h 15 min
    ```

## `f-strings`

- 🎬 [Curso completo de Python, parte "Como colocar variáveis dentro de textos"](https://www.youtube.com/watch?v=EV7Idm_mkxo&t=2429s)
- 📄 [Literais de string formatados](https://docs.python.org/pt-br/3/tutorial/inputoutput.html#formatted-string-literals) (tutorial oficial, em português)

Com um `f` antes das aspas, tudo o que estiver entre chaves é calculado e encaixado no texto. Depois de `:` você diz como mostrar:

<!-- rodar -->
```python
nome = "Ana"
media = 7.6666
print(f"{nome} ficou com média {media:.1f}")  # → Ana ficou com média 7.7
print(f"{0.256:.0%}")                          # → 26%
```

O `.1f` muda **só o que aparece**. A variável continua valendo 7.6666.

## Por que `0.1 + 0.2` não é `0.3`

- 🎬 [0,1 + 0,2 = 0,30000000004? Por que o Python erra a conta](https://www.youtube.com/watch?v=e0xJbH3sEz4)
- 📄 [Aritmética de ponto flutuante: problemas e limitações](https://docs.python.org/pt-br/3/tutorial/floatingpoint.html) (tutorial oficial, em português)

O computador guarda números decimais em base 2. Assim como 1/3 não tem fim em base 10 (0,3333...), 0,1 não tem fim em base 2. Ele guarda o vizinho mais próximo, e o errinho aparece na soma:

<!-- rodar -->
```python
import math
from decimal import Decimal

print(0.1 + 0.2)                          # → 0.30000000000000004
print(0.1 + 0.2 == 0.3)                   # → False
print(math.isclose(0.1 + 0.2, 0.3))       # → True
print(Decimal("0.1") + Decimal("0.2"))    # → 0.3
```

Regra prática: para medidas, use `float` e compare com `math.isclose`. Para dinheiro, use `Decimal`, criado **a partir de texto**. `Decimal(0.1)` já nasce com o errinho.

## 🧪 Laboratório: `py-01-calculadora`

Tempo estimado: 4 horas. Tente cada programa por 30 minutos antes de abrir a dica.

1. Crie o repositório `py-01-calculadora` no GitHub, com `.gitignore` de Python e licença MIT, e clone.
2. Escreva o pseudocódigo dos três programas no README, na seção "Como pensei".
3. Faça `media_notas.py`: lê três notas e mostra a média com uma casa. Rode com `uv run media_notas.py` e faça o commit.
4. Faça `conversor.py`: Celsius para Fahrenheit (`F = C × 9/5 + 32`) e quilômetros para milhas (1 milha = 1,609344 km).
5. Faça `calculadora.py`: lê dois números e mostra soma, subtração, multiplicação e divisão.
6. Confira com a tabela abaixo e registre no README os testes que fez.

| Programa | Entrada | Saída esperada |
|---|---|---|
| Média | 7, 8 e 8 | 7.7 |
| Conversor | 100 °C | 212.0 °F |
| Conversor | 1.609344 km | 1.0 milha |
| Calculadora | 7 e 2 | 9, 5, 14 e 3.5 |

??? tip "Dica para a média"
    ```python
    a = float(input("Nota 1: "))
    b = float(input("Nota 2: "))
    c = float(input("Nota 3: "))
    media = (a + b + c) / 3
    print(f"Média: {media:.1f}")
    ```
    Tire os parênteses e veja o que muda. Por quê?

**Desafio extra:** o que a calculadora faz quando o segundo número é zero? Anote a mensagem. Na semana 4 você aprende a evitar isso.
