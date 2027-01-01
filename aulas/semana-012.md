Suas verificações eram funções soltas. Quando elas ganham nome, gravidade e configuração, faz sentido juntar tudo em um objeto. Esta semana nasce o desenho que o Atalaia vai usar depois.

## Classes e objetos

- 🎬 [POO para iniciantes: classes, objetos e atributos, aula 3](https://www.youtube.com/watch?v=BQsv_BkoBCU)
- 🎬 [Criando classes e objetos na prática, aula 4](https://www.youtube.com/watch?v=dJyZmwLpxnE)
- 📄 [Classes](https://docs.python.org/pt-br/3/tutorial/classes.html) (tutorial oficial, em português; por agora, leia da seção 9.3 até a 9.5)

A classe é o molde; o objeto é a peça. O molde diz quais **atributos** (dados) e **métodos** (ações) cada peça tem.

<!-- rodar -->
```python
class Faixa:
    def __init__(self, coluna, minimo, maximo):
        self.coluna = coluna
        self.minimo = minimo
        self.maximo = maximo

    def aceita(self, valor):
        return self.minimo <= valor <= self.maximo

idade = Faixa("idade", 0, 120)
nota = Faixa("nota", 0, 10)

print(idade.aceita(37))  # → True
print(nota.aceita(37))   # → False
```

`__init__` roda quando o objeto é criado. `self` é "este objeto aqui": é por ele que `idade` e `nota` guardam limites diferentes.

!!! warning "Lista compartilhada sem querer"
    Um atributo escrito direto na classe, fora do `__init__`, é o mesmo para todos os objetos. Se for uma lista, mexer em um objeto muda todos. Crie listas dentro do `__init__`.

**Experimente:** crie o método `descrever()`, que devolve `"idade entre 0 e 120"`.

??? tip "Resposta"
    <!-- rodar -->
    ```python
    class Faixa:
        def __init__(self, coluna, minimo, maximo):
            self.coluna, self.minimo, self.maximo = coluna, minimo, maximo

        def descrever(self):
            return f"{self.coluna} entre {self.minimo} e {self.maximo}"

    print(Faixa("idade", 0, 120).descrever())  # → idade entre 0 e 120
    ```

## Herança

- 🎬 [Herança em Python explicada, aula 7](https://www.youtube.com/watch?v=wZT-nuBMW7o)
- 📄 [Herança](https://docs.python.org/pt-br/3/tutorial/classes.html#inheritance) (tutorial oficial, em português)

Herança diz que uma coisa **é um tipo de** outra. O que é comum fica na classe base, e cada filha completa o que falta:

<!-- rodar -->
```python
class Check:
    def __init__(self, coluna):
        self.coluna = coluna

    def falhas(self, valores):
        raise NotImplementedError

    def run(self, valores):
        total = self.falhas(valores)
        estado = "passou" if total == 0 else f"{total} falha(s)"
        return f"{type(self).__name__} em {self.coluna}: {estado}"

class NotNullCheck(Check):
    def falhas(self, valores):
        return sum(1 for v in valores if v is None)

class UniqueCheck(Check):
    def falhas(self, valores):
        return len(valores) - len(set(valores))

for check in [NotNullCheck("id"), UniqueCheck("id")]:
    print(check.run([1, 2, 2, None]))
# → NotNullCheck em id: 1 falha(s)
# → UniqueCheck em id: 1 falha(s)
```

O laço não sabe qual check está rodando, e nem precisa: todos têm `run()`. Isso se chama **polimorfismo**, e é o que permite criar um check novo sem mexer em quem executa.

## Composição

- 🎬 [Composição em POO com Python, minicurso](https://www.youtube.com/watch?v=wVBPDWmVIF4)
- 📄 [Classes](https://docs.python.org/pt-br/3/tutorial/classes.html) (tutorial oficial, em português: releia os exemplos pensando em "é um" e "tem um")

Composição diz que uma coisa **tem** outra. Em vez de criar uma classe filha por regra, você entrega a regra pronta:

<!-- rodar -->
```python
class Check:
    def __init__(self, nome, coluna, contar_falhas):
        self.nome = nome
        self.coluna = coluna
        self.contar_falhas = contar_falhas

    def run(self, valores):
        return f"{self.nome}: {self.contar_falhas(valores)} falha(s)"

def contar_nulos(valores):
    return sum(1 for v in valores if v is None)

print(Check("sem nulos", "id", contar_nulos).run([1, None]))  # → sem nulos: 1 falha(s)
```

| Pergunta | Se a resposta for sim |
|---|---|
| "B **é um** A" em toda situação? | Herança pode servir |
| "A **usa** ou **tem** um B"? | Composição |
| Preciso trocar a peça com o programa rodando? | Composição |
| A árvore de classes já tem três andares? | Repense: composição costuma ser mais simples |

Na dúvida, comece pela composição. É mais fácil de mudar depois.

## Refatorar em passos pequenos

- 🎬 [Clean Code: refatorando e esqueletizando funções e métodos](https://www.youtube.com/watch?v=BuBky8KCJcA)
- 📄 [Extract Function](https://refactoring.com/catalog/extractFunction.html) e o [catálogo de refatorações](https://refactoring.com/catalog/) (Martin Fowler, em inglês)

Refatorar é melhorar o código **sem mudar o que ele faz**. O método é sempre igual: testes verdes, uma mudança pequena, testes de novo, commit.

Três sinais de que vale a pena:

- a função precisa de um comentário para separar suas partes (cada parte pode virar uma função);
- o nome não diz o que a função faz, ou usa "e" (`ler_e_validar`);
- a mesma correção precisa ser feita em dois lugares.

Não misture refatoração com funcionalidade nova no mesmo commit. Quando algo quebrar, você vai querer saber qual das duas foi.

## C1: complexidade e estruturas de dados

- 🎬 [Estrutura de dados e algoritmos em Python 2: notação Big O](https://www.youtube.com/watch?v=UO4MtRh3abw)
- 📄 [Time complexity of operations on built-in types](https://docs.python.org/3/builtins/time-complexity.html) (documentação oficial, em inglês)

Big-O responde a uma pergunta: **se os dados dobrarem, o que acontece com o trabalho?**

| Notação | Se os dados dobram | Exemplo |
|---|---|---|
| O(1) | nada muda | `x in conjunto`, `dicionario[chave]` |
| O(n) | dobra | `x in lista`, `sum(lista)` |
| O(n log n) | pouco mais que dobra | `sorted(lista)` |
| O(n²) | quadruplica | um laço dentro do outro |

O dicionário e o conjunto são rápidos por causa do **hash**: uma conta transforma a chave em um número, e o número diz a gaveta onde olhar. A lista não tem gavetas, então o Python confere item por item. O O(1) é o caso médio: na semana 14, você vai ver o que acontece quando muitas chaves caem na mesma gaveta.

<!-- rodar -->
```python
from timeit import timeit

quantidade = 100_000
lista = list(range(quantidade))
conjunto = set(lista)

tempo_lista = timeit(lambda: -1 in lista, number=100)
tempo_conjunto = timeit(lambda: -1 in conjunto, number=100)

print(tempo_lista > 10 * tempo_conjunto)  # → True
```

**Entrega em `algo-lab/c1-complexidade`:** repita a medição com 1 mil, 10 mil, 100 mil e 1 milhão de itens e monte uma tabela. Explique em três linhas por que uma coluna cresce e a outra quase não muda.

## 🧪 Laboratório: `atalaia-oop-checks`

Tempo estimado: 7 horas.

1. Crie o repositório, clone e rode dentro dele:

    ```bash
    uv init --package --name atalaia-oop-checks
    uv add --dev pytest
    ```

2. Desenhe as classes no papel antes do código. No README, use um diagrama Mermaid, que o GitHub mostra como figura:

    ```text
    classDiagram
        Check <|-- NotNull
        Check <|-- Unique
        Check <|-- Range
        Check --> Result : devolve
        Result --> Severity : tem
    ```

3. Escreva os testes primeiro:

    ```python title="tests/test_checks.py"
    import pytest

    from atalaia_oop_checks.checks import NotNull, Range, Unique
    from atalaia_oop_checks.models import Severity


    @pytest.mark.parametrize(
        ("check", "valores", "falhas"),
        [
            (NotNull("id"), [1, 2, 3], 0),
            (NotNull("id"), [1, None, None], 2),
            (Unique("id"), [1, 2, 2, 2], 2),
            (Unique("id"), [None, None], 0),
            (Range("idade", 0, 120), [0, 120, 121, -1], 2),
            (Range("idade", 0, 120), [None], 0),
        ],
    )
    def test_conta_falhas(check, valores, falhas):
        resultado = check.run(valores)
        assert resultado.falhas == falhas
        assert resultado.passou is (falhas == 0)


    def test_gravidade_acompanha_o_resultado():
        check = NotNull("apelido", severity=Severity.AVISO)
        assert check.run([None]).severity == Severity.AVISO


    def test_texto_do_resultado():
        assert str(NotNull("id").run([None])) == "[erro] NotNull(id): 1 de 1 com problema"
    ```

4. Repare nas decisões que os testes contam: `Unique` e `Range` ignoram nulos, porque isso já é trabalho do `NotNull`. Escreva essa regra no README.
5. Implemente `models.py` e depois `checks.py`, um check por commit.
6. Crie um quarto check em menos de 15 linhas. Se passar disso, a classe base ainda não está ajudando.
7. Refaça um check com composição e escreva cinco linhas sobre qual versão ficou mais simples.
8. Publique com a tag `v0.1.0`.

??? success "Uma solução completa (abra só depois de tentar)"
    ```python title="src/atalaia_oop_checks/models.py"
    class Severity:
        AVISO = "aviso"
        ERRO = "erro"


    class Result:
        def __init__(self, check, coluna, total, falhas, severity):
            self.check = check
            self.coluna = coluna
            self.total = total
            self.falhas = falhas
            self.severity = severity

        @property
        def passou(self):
            return self.falhas == 0

        def __str__(self):
            return (
                f"[{self.severity}] {self.check}({self.coluna}): "
                f"{self.falhas} de {self.total} com problema"
            )
    ```

    ```python title="src/atalaia_oop_checks/checks.py"
    from atalaia_oop_checks.models import Result, Severity


    class Check:
        """Base: cada check só precisa dizer quantas falhas encontrou."""

        def __init__(self, coluna, severity=Severity.ERRO):
            self.coluna = coluna
            self.severity = severity

        def contar_falhas(self, valores):
            raise NotImplementedError

        def run(self, valores):
            falhas = self.contar_falhas(valores)
            return Result(type(self).__name__, self.coluna, len(valores), falhas, self.severity)


    class NotNull(Check):
        def contar_falhas(self, valores):
            return sum(1 for v in valores if v is None)


    class Unique(Check):
        def contar_falhas(self, valores):
            preenchidos = [v for v in valores if v is not None]
            return len(preenchidos) - len(set(preenchidos))


    class Range(Check):
        def __init__(self, coluna, minimo, maximo, severity=Severity.ERRO):
            super().__init__(coluna, severity)
            self.minimo = minimo
            self.maximo = maximo

        def contar_falhas(self, valores):
            return sum(
                1 for v in valores if v is not None and not self.minimo <= v <= self.maximo
            )
    ```

    `@property` faz `resultado.passou` parecer um atributo, mas calcular na hora. `super().__init__` chama o `__init__` da classe base.

**Desafio extra:** crie o check `InSet`, que recebe uma lista de valores aceitos. Que estrutura você guarda dentro dele, lista ou conjunto? Justifique com o que viu em C1.
