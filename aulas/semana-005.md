Função é como dar nome a uma receita. Além de evitar repetição, ela deixa você pensar no problema em pedaços e testar cada pedaço.

## Funções, parâmetros e retorno

- 🎬 [Aprenda Python do zero absoluto, parte "Funções"](https://www.youtube.com/watch?v=XGtNomRje6o&t=7328s)
- 📄 [Definindo funções](https://docs.python.org/pt-br/3/tutorial/controlflow.html#defining-functions) (tutorial oficial, em português)

<!-- rodar -->
```python
def com_desconto(preco, percentual):
    return preco - preco * percentual / 100

print(com_desconto(200, 10))  # → 180.0
```

`preco` e `percentual` são **parâmetros**: nomes que a função usa por dentro. `200` e `10` são os **argumentos**: os valores que você entrega.

A confusão mais comum é trocar `return` por `print`. O `print` só mostra na tela; o `return` entrega o valor para quem chamou, e esse valor pode ser usado em outra conta. Sem `return`, a função devolve `None`:

<!-- rodar -->
```python
def dobro(n):
    n * 2

print(dobro(4))  # → None
```

**Experimente:** corrija a função `dobro` e use o resultado dela dentro de outra chamada, para obter o quádruplo.

??? tip "Resposta"
    <!-- rodar -->
    ```python
    def dobro(n):
        return n * 2

    print(dobro(dobro(4)))  # → 16
    ```

## Escopo

- 🎬 [Funções, parte 2](https://www.youtube.com/watch?v=etjJ_4Eqrk8)
- 📄 [Escopos e espaços de nomes](https://docs.python.org/pt-br/3/tutorial/classes.html#python-scopes-and-namespaces) (tutorial oficial, em português; leitura mais densa)

O que nasce dentro da função morre com ela. É como anotar em um papel de rascunho que vai para o lixo no fim:

<!-- rodar -->
```python
total = 10

def calcular():
    total = 99
    return total

print(calcular())  # → 99
print(total)       # → 10
```

O `total` de dentro e o de fora são variáveis diferentes. Prefira receber por parâmetro e devolver por `return`, em vez de mexer em variáveis de fora: a função fica previsível e fácil de testar.

## Docstrings e valores padrão

- 🎬 [Funções, parte 2](https://www.youtube.com/watch?v=etjJ_4Eqrk8) (o mesmo do tópico anterior)
- 📄 [Strings de documentação](https://docs.python.org/pt-br/3/tutorial/controlflow.html#documentation-strings) e [Argumentos com valor padrão](https://docs.python.org/pt-br/3/tutorial/controlflow.html#default-argument-values) (tutorial oficial, em português)
- 📄 [PEP 257](https://peps.python.org/pep-0257/) (convenções de docstring, em inglês)

A docstring é o texto entre três aspas logo abaixo do `def`. O editor a mostra quando você passa o mouse, e o `help()` a imprime.

<!-- rodar -->
```python
def saudar(nome, saudacao="Olá"):
    """Devolve uma saudação para a pessoa.

    Se nenhuma saudação for informada, usa "Olá".
    """
    return f"{saudacao}, {nome}!"

print(saudar("Ana"))                  # → Olá, Ana!
print(saudar("Ana", saudacao="Oi"))   # → Oi, Ana!
```

!!! warning "Não use lista como valor padrão"
    O valor padrão é criado uma única vez, quando a função é definida. Com `def f(itens=[])`, todas as chamadas dividem a mesma lista. Use `itens=None` e crie a lista dentro da função.

## Métodos de texto e fatiamento

- 🎬 [Curso completo de Python, parte "Como lidar com strings"](https://www.youtube.com/watch?v=EV7Idm_mkxo&t=1516s)
- 📄 [Texto](https://docs.python.org/pt-br/3/tutorial/introduction.html#text) (tutorial oficial, em português)

Textos vindos de pessoas chegam sujos: espaços sobrando, maiúsculas misturadas, pontuação. Estes métodos são o seu kit de limpeza:

<!-- rodar -->
```python
nome = "  Ana   PAULA  "
print(nome.strip())                    # → Ana   PAULA
print(nome.split())                    # → ['Ana', 'PAULA']
print(" ".join(nome.split()).title())  # → Ana Paula
print("123.456".replace(".", ""))      # → 123456
```

Um texto nunca muda; cada método devolve um **novo**. `nome.strip()` sozinho não altera `nome`: guarde o resultado.

O fatiamento pega pedaços: `texto[início:fim]`, contando do zero e sem incluir o fim.

<!-- rodar -->
```python
telefone = "11987654321"
print(telefone[:2])    # → 11
print(telefone[2:7])   # → 98765
print(telefone[-4:])   # → 4321
```

## Como funciona a validação de CPF

- 🎬 Use os vídeos de funções e de texto acima: este tópico junta os dois
- 📄 [Validação de CPF](https://wiki.postgresql.org/wiki/CPF) (wiki do PostgreSQL, em inglês: mostra a conta dos dois dígitos)

Os dois últimos números do CPF são calculados a partir dos nove primeiros. Servem para pegar erro de digitação. A conta:

1. Multiplique os 9 primeiros dígitos por 10, 9, 8, até 2, e some.
2. Pegue o resto da divisão por 11. Se for 0 ou 1, o dígito é 0. Senão, é 11 menos o resto.
3. Para o segundo dígito, repita com os 10 primeiros, multiplicando por 11, 10, até 2.

Veja o primeiro dígito do CPF fictício `111.444.777-35`:

<!-- rodar -->
```python
base = "111444777"
soma = 0
peso = 10
for digito in base:
    soma += int(digito) * peso
    peso -= 1
resto = soma % 11
print(soma, resto)                          # → 162 8
print(0 if resto < 2 else 11 - resto)       # → 3
```

Dois cuidados de quem trabalha com dados: CPFs com todos os números iguais, como `111.111.111-11`, passam na conta e devem ser recusados; e um CPF válido na conta **não prova que a pessoa existe**. Use sempre números fictícios nos seus exemplos.

## Testar com `assert`

- 🎬 [Testes unitários: Python Conceitos Rápidos](https://www.youtube.com/watch?v=CwaHM-KLKC8)
- 📄 [A instrução `assert`](https://docs.python.org/pt-br/3/reference/simple_stmts.html#the-assert-statement) (referência oficial, em português)

`assert condição` fica em silêncio quando a condição é verdadeira e interrompe o programa quando é falsa. É o teste automático mais simples que existe:

<!-- rodar -->
```python
def limpar(texto):
    return " ".join(texto.split())

assert limpar("  oi   mundo ") == "oi mundo"
assert limpar("") == ""
print("tudo certo")  # → tudo certo
```

Pense nos casos em três grupos: o comum, o vazio e o estranho. O estranho é onde moram os defeitos.

## 🧪 Laboratório: `py-03-utilidades-texto`

Tempo estimado: 5 horas. Aqui você começa **pelos testes**, e o programa cresce até passar neles.

1. Crie e clone o repositório. Crie a pasta `utilidades/`, com um arquivo vazio `__init__.py` e o arquivo `texto.py`.
2. Crie `tests/test_texto.py` com este conteúdo:

    ```python title="tests/test_texto.py"
    from utilidades.texto import formatar_telefone, remover_espacos_extras, validar_cpf

    assert remover_espacos_extras("  Ana   Paula ") == "Ana Paula"
    assert remover_espacos_extras("") == ""

    assert validar_cpf("111.444.777-35") is True
    assert validar_cpf("11144477735") is True
    assert validar_cpf("111.444.777-36") is False
    assert validar_cpf("111.111.111-11") is False
    assert validar_cpf("123") is False
    assert validar_cpf("") is False

    assert formatar_telefone("11987654321") == "(11) 98765-4321"
    assert formatar_telefone("1132654321") == "(11) 3265-4321"

    print("Todos os testes passaram.")
    ```

3. Rode a partir da pasta do projeto. Vai falhar, e é o esperado:

    ```bash
    uv run python -m tests.test_texto
    ```

4. Escreva uma função por vez em `utilidades/texto.py`. A cada teste que passar, faça um commit.
5. Escreva `exemplos.py` com 3 chamadas de cada função e monte a tabela do README.
6. Publique com a tag `v0.1.0`.

??? tip "Dica para guardar só os números"
    ```python
    def so_digitos(texto):
        resultado = ""
        for caractere in texto:
            if caractere in "0123456789":
                resultado += caractere
        return resultado

    print(so_digitos("111.444.777-35"))  # → 11144477735
    ```

??? tip "Dica para o CPF"
    Faça uma função auxiliar que recebe os dígitos e devolve o próximo dígito verificador. O peso inicial é `len(digitos) + 1`. Chame uma vez com 9 dígitos e outra com 10.

??? success "Uma solução completa (abra só depois de tentar)"
    ```python title="utilidades/texto.py"
    def so_digitos(texto):
        """Devolve apenas os números de 0 a 9 do texto."""
        resultado = ""
        for caractere in texto:
            if caractere in "0123456789":
                resultado += caractere
        return resultado


    def remover_espacos_extras(texto):
        """Tira espaços das pontas e deixa um só entre as palavras."""
        return " ".join(texto.split())


    def _digito_verificador(digitos):
        soma = 0
        peso = len(digitos) + 1
        for digito in digitos:
            soma += int(digito) * peso
            peso -= 1
        resto = soma % 11
        return "0" if resto < 2 else str(11 - resto)


    def validar_cpf(cpf):
        """Confere o tamanho e os dois dígitos verificadores."""
        numeros = so_digitos(cpf)
        if len(numeros) != 11 or numeros == numeros[0] * 11:
            return False
        primeiro = _digito_verificador(numeros[:9])
        segundo = _digito_verificador(numeros[:9] + primeiro)
        return numeros[-2:] == primeiro + segundo


    def formatar_telefone(telefone):
        """Formata um telefone brasileiro com DDD (10 ou 11 números)."""
        numeros = so_digitos(telefone)
        if len(numeros) not in (10, 11):
            raise ValueError("Informe o DDD e o número: 10 ou 11 dígitos.")
        return f"({numeros[:2]}) {numeros[2:-4]}-{numeros[-4:]}"
    ```

**Desafio extra:** o que `validar_cpf` deveria fazer se receber `None`? Decida, escreva o teste e só depois mude a função.
