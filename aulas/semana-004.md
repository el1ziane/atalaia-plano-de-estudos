Até aqui o programa andava em linha reta. Agora ele decide e repete.

## Condicionais: `if`, `elif` e `else`

- 🎬 [Aprenda Python do zero absoluto, parte "If, else e elif"](https://www.youtube.com/watch?v=XGtNomRje6o&t=2474s)
- 📄 [Instruções `if`](https://docs.python.org/pt-br/3/tutorial/controlflow.html#if-statements) (tutorial oficial, em português)

O Python testa as condições de cima para baixo e entra **só na primeira verdadeira**. Por isso a ordem importa:

<!-- rodar -->
```python
nota = 9
if nota >= 7:
    situacao = "aprovada"
elif nota >= 5:
    situacao = "recuperação"
else:
    situacao = "reprovada"
print(situacao)  # → aprovada
```

Os 4 espaços no começo da linha não são enfeite: eles dizem o que pertence ao `if`. E lembre: `=` guarda um valor, `==` compara.

**Experimente:** troque a ordem das duas primeiras condições e teste com nota 9. O que acontece?

??? tip "Resposta"
    `nota >= 5` é verdade para 9, então o resultado vira "recuperação", e a condição seguinte nem é testada. Comece pela condição mais exigente.

## Operadores lógicos: `and`, `or` e `not`

- 🎬 [Lógica da programação, parte "Operadores lógicos"](https://www.youtube.com/watch?v=Og8dQstQcf0&t=8932s)
- 📄 [Mais sobre condições](https://docs.python.org/pt-br/3/tutorial/datastructures.html#more-on-conditions) (tutorial oficial, em português)

`and` exige que tudo seja verdade; `or` aceita que uma parte seja; `not` inverte.

<!-- rodar -->
```python
idade = 25
print(idade >= 18 and idade <= 60)  # → True
print(18 <= idade <= 60)            # → True
```

Um erro clássico é escrever `if cor == "azul" or "verde"`. Um texto não vazio conta como verdadeiro, então essa condição **sempre** passa. O certo é `if cor == "azul" or cor == "verde"`, ou `if cor in ("azul", "verde")`.

O `and` e o `or` param assim que sabem a resposta. Isso protege contas perigosas:

<!-- rodar -->
```python
total = 0
if total > 0 and 100 / total > 5:
    print("alto")
else:
    print("sem dados suficientes")  # → sem dados suficientes
```

Com `total` igual a zero, a divisão nunca é feita.

## `for` e `range`

- 🎬 [Aprenda Python do zero absoluto, parte "Loop for"](https://www.youtube.com/watch?v=XGtNomRje6o&t=3511s)
- 📄 [Instruções `for`](https://docs.python.org/pt-br/3/tutorial/controlflow.html#for-statements) e [a função `range()`](https://docs.python.org/pt-br/3/tutorial/controlflow.html#the-range-function) (tutorial oficial, em português)

Use `for` quando souber **sobre o que** repetir. O `range(1, 4)` produz 1, 2 e 3: o fim fica de fora.

<!-- rodar -->
```python
for n in range(1, 4):
    print(f"5 x {n} = {5 * n}")
# → 5 x 1 = 5
# → 5 x 2 = 10
# → 5 x 3 = 15
```

Um padrão que você usará a vida inteira é o **acumulador**: começar de um valor, percorrer e ir atualizando.

<!-- rodar -->
```python
soma = 0
for n in range(1, 101):
    if n % 2 == 0:
        soma += n
print(soma)  # → 2550
```

**Experimente:** mude o programa para contar **quantos** pares existem, em vez de somá-los.

??? tip "Resposta"
    Troque `soma += n` por `soma += 1` (e o nome para `quantidade`). O resultado é 50.

## `while`

- 🎬 [Aprenda Python do zero absoluto, parte "Loop while"](https://www.youtube.com/watch?v=XGtNomRje6o&t=3290s)
- 📄 [Primeiros passos para a programação](https://docs.python.org/pt-br/3/tutorial/introduction.html#first-steps-towards-programming) (tutorial oficial, em português)

Use `while` quando não souber quantas vezes vai repetir, só **até quando**. Toda volta precisa aproximar o fim; se nada muda, o laço não termina.

<!-- rodar -->
```python
saldo = 100
meses = 0
while saldo < 200:
    saldo = saldo * 1.10
    meses += 1
print(meses)  # → 8
```

Se o programa travar repetindo sem parar, interrompa com `Ctrl+C`.

## `break` e `continue`

- 🎬 [Aprenda Python do zero absoluto, parte "Controles de loop"](https://www.youtube.com/watch?v=XGtNomRje6o&t=3911s)
- 📄 [Instruções `break` e `continue`](https://docs.python.org/pt-br/3/tutorial/controlflow.html#break-and-continue-statements) (tutorial oficial, em português)

`break` sai do laço. `continue` pula para a próxima volta. Juntos, eles resolvem a validação de entrada:

<!-- rodar -->
```python
while True:
    texto = input("Digite um número inteiro: ")
    if not texto.isdigit():
        print("Isso não é um número. Tente de novo.")
        continue
    numero = int(texto)
    break
print(f"Você digitou {numero}")
```

O `while True` parece perigoso, mas o `break` garante a saída quando a entrada é boa. O `isdigit()` recusa números negativos; na semana 8 você aprende uma forma mais completa.

## Sortear com `random`

- 🎬 [Utilizando módulos](https://www.youtube.com/watch?v=oOUyhGNib2Q)
- 📄 [Módulo `random`](https://docs.python.org/pt-br/3/library/random.html) (documentação oficial, em português)

`import random` traz uma caixa de ferramentas que já vem com o Python. `random.randint(1, 100)` inclui os **dois** extremos, diferente do `range`.

Os números parecem aleatórios, mas vêm de uma conta que parte de uma **semente**. Com a mesma semente, a sequência se repete:

<!-- rodar -->
```python
import random

random.seed(42)
primeira = [random.randint(1, 100) for _ in range(3)]
random.seed(42)
segunda = [random.randint(1, 100) for _ in range(3)]
print(primeira == segunda)  # → True
```

Isso é valioso em testes e em dados sintéticos: outra pessoa consegue repetir o seu resultado. Para senhas, não use `random`; a documentação indica o módulo `secrets`.

## 🧪 Laboratório: `py-02-adivinha-numero`

Tempo estimado: 4 horas.

1. Crie e clone o repositório `py-02-adivinha-numero`.
2. Escreva no README o pseudocódigo do jogo: sortear, perguntar, comparar, dar a dica e repetir.
3. Faça a versão mais simples de `adivinha.py`: número fixo e um palpite só. Rode e faça o commit.
4. Acrescente uma coisa por vez, com um commit para cada: repetição, dicas "maior" e "menor", sorteio, contador de tentativas e validação.
5. Faça `tabuada.py`, com validação de entrada, e `pares.py`, que conta os pares de 1 a 100.
6. Teste digitando `abc`, deixando vazio e digitando `0`. O jogo não pode quebrar.
7. Publique com a tag `v0.1.0`.

??? tip "Dica para o jogo"
    Comece por este esqueleto e complete as partes que faltam:
    ```python
    import random

    segredo = random.randint(1, 100)
    tentativas = 0
    while True:
        palpite = int(input("Seu palpite: "))
        tentativas += 1
        if palpite == segredo:
            break
        # diga se o número secreto é maior ou menor
    print(f"Acertou em {tentativas} tentativas!")
    ```

**Desafio extra:** qual é o menor número de tentativas que **sempre** basta para acertar entre 1 e 100?

??? success "Resposta do desafio"
    Sete. Chutando sempre o meio, cada resposta elimina metade das opções: 100, 50, 25, 12, 6, 3, 1. Essa é a **busca binária**, que volta na leitura paralela C2 da semana 14.
