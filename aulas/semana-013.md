O Python não exige que você diga o tipo das coisas. Dizer mesmo assim ajuda três leitores: o editor, a ferramenta que confere os tipos e você daqui a seis meses.

## Type hints

- 🎬 [Type Hints no Python: aprenda do jeito certo, aula 1](https://www.youtube.com/watch?v=7id535KPHK8)
- 📄 [Type concepts](https://github.com/microsoft/pyright/blob/main/docs/type-concepts.md) (documentação do Pyright, em inglês)

<!-- rodar -->
```python
def media(valores: list[float]) -> float | None:
    if not valores:
        return None
    return sum(valores) / len(valores)

print(media([10, 20]))  # → 15.0
print(media([]))        # → None
```

- `valores: list[float]` diz o que entra.
- `-> float | None` diz o que sai: um número **ou** nada.

!!! warning "O Python não confere"
    As anotações não barram nada quando o programa roda. `media("abc")` ainda chega até o `sum` e quebra lá. Quem confere é uma ferramenta à parte, antes de rodar. Para conferir dados que chegam de fora, você vai usar o Pydantic, na semana 14.

**Experimente:** anote `def repetir(texto, vezes=2)`, que devolve o texto repetido.

??? tip "Resposta"
    <!-- rodar -->
    ```python
    def repetir(texto: str, vezes: int = 2) -> str:
        return texto * vezes

    print(repetir("oi"))  # → oioi
    ```

## Pyright: conferir os tipos

- 🎬 [Ambiente Python moderno: uv, Ruff, Pyright, pyproject.toml e VS Code](https://www.youtube.com/watch?v=HuAc85cLRx0)
- 📄 [Mypy comparison e conceitos avançados](https://github.com/microsoft/pyright/blob/main/docs/type-concepts-advanced.md) (documentação do Pyright, em inglês)

O Pyright lê o código sem executar e aponta o que não combina. É o mesmo motor por trás da extensão Pylance do VS Code.

```bash
uv add --dev pyright
uv run pyright
```

Veja o erro mais comum, e um dos mais úteis:

```text
error: Operator "+" not supported for "None"
```

Ele aparece quando uma função pode devolver `None` e você usa o resultado sem conferir. A correção é tratar o caso:

<!-- rodar -->
```python
def media(valores: list[float]) -> float | None:
    return sum(valores) / len(valores) if valores else None

resultado = media([])
if resultado is None:
    print("sem dados")  # → sem dados
else:
    print(resultado + 1)
```

Depois do `if`, o Pyright sabe que `resultado` é um número. Isso se chama **estreitamento** (*narrowing*).

Quando ele reclamar, tente entender antes de calar com `# type: ignore`. Muitas vezes há um defeito de verdade ali.

## `dataclass`: classes que guardam dados

- 🎬 [Python Dataclasses: pare de criar classes desnecessárias](https://www.youtube.com/watch?v=zUwZNb5Vc1U)
- 📄 [dataclasses](https://docs.python.org/pt-br/3/library/dataclasses.html) (documentação oficial, em português)

Na semana 12, você escreveu cinco linhas de `self.x = x`. A `dataclass` faz isso por você, e ainda cria a comparação e um texto legível:

<!-- rodar -->
```python
from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Result:
    check: str
    falhas: int = 0

a = Result("NotNull", 2)
print(a)                         # → Result(check='NotNull', falhas=2)
print(a == Result("NotNull", 2))  # → True
print(replace(a, falhas=0))      # → Result(check='NotNull', falhas=0)
```

`frozen=True` deixa o objeto **imutável**: tentar trocar um campo dá erro. Isso combina com resultado de teste, que é um registro do que aconteceu e não deveria mudar depois.

Para uma lista como valor padrão, use `field(default_factory=list)`. A `dataclass` recusa `= []`, e protege você do problema da lista compartilhada.

## `Enum`: uma lista fechada de opções

- 🎬 [Utilizando Enum em Python](https://www.youtube.com/watch?v=SBV5QxoNUkw)
- 📄 [Guia de Enum](https://docs.python.org/pt-br/3/howto/enum.html) (documentação oficial, com partes em inglês)

Com texto solto, `"erro"`, `"Erro"` e `"eror"` são todos aceitos. Um `Enum` só aceita o que está na lista:

<!-- rodar -->
```python
from enum import StrEnum

class Severity(StrEnum):
    AVISO = "aviso"
    ERRO = "erro"

print(Severity("erro") is Severity.ERRO)  # → True
print(f"[{Severity.AVISO}]")              # → [aviso]

try:
    Severity("eror")
except ValueError as erro:
    print(erro)  # → 'eror' is not a valid Severity
```

`StrEnum` se comporta também como texto, o que facilita na hora de gravar em JSON ou YAML.

## `Protocol`: basta ter o formato certo

- 🎬 [Protocol e ABC em Python, aula 10](https://www.youtube.com/watch?v=-pO-iwM2wBE)
- 🎬 [Protocol e ABC: entenda e aprenda, aula 12](https://www.youtube.com/watch?v=0-kT4rKE914) (para aprofundar)
- 📄 [Type concepts](https://github.com/microsoft/pyright/blob/main/docs/type-concepts.md) (documentação do Pyright, em inglês)

O Python tem um ditado: se anda como pato e grasna como pato, é pato. O `Protocol` escreve isso como tipo. Qualquer classe com o método certo serve, **sem herdar de nada**:

<!-- rodar -->
```python
from typing import Protocol

class Verificavel(Protocol):
    def run(self, valores: list) -> bool: ...

class SemNulos:
    def run(self, valores: list) -> bool:
        return None not in valores

def executar(checks: list[Verificavel], valores: list) -> list[bool]:
    return [check.run(valores) for check in checks]

print(executar([SemNulos()], [1, None]))  # → [False]
```

Compare com a herança: lá, quem cria o check precisa conhecer a sua classe base. Aqui, não. Para um sistema de plugins como o do Atalaia, isso faz diferença, porque outras pessoas vão escrever checks em pacotes separados.

## 🧪 Laboratório: `atalaia-oop-checks` com tipos

Tempo estimado: 7 horas. O repositório é o da semana 12.

1. Crie a branch `feat/semana-13` e rode `uv add --dev pyright`.
2. Rode `uv run pyright` **antes** de mexer e anote quantos erros apareceram.
3. Configure no `pyproject.toml`:

    ```toml
    [tool.pyright]
    include = ["src", "tests"]
    typeCheckingMode = "standard"
    ```

4. Transforme `Severity` em `StrEnum` e `Result` em `dataclass` imutável. Os testes da semana 12 precisam continuar passando **sem mudança**: é assim que você sabe que foi refatoração.
5. Acrescente estes testes:

    ```python title="tests/test_models.py"
    from dataclasses import FrozenInstanceError

    import pytest

    from atalaia_oop_checks.models import Result, Severity


    @pytest.fixture
    def resultado() -> Result:
        return Result("NotNull", "id", total=10, falhas=1, severity=Severity.ERRO)


    def test_resultado_nao_muda(resultado: Result):
        with pytest.raises(FrozenInstanceError):
            setattr(resultado, "falhas", 0)


    def test_resultados_iguais_sao_iguais(resultado: Result):
        assert resultado == Result("NotNull", "id", 10, 1, Severity.ERRO)


    def test_severity_recusa_valor_desconhecido():
        with pytest.raises(ValueError):
            Severity("eror")
    ```

6. Anote os tipos em `checks.py`, até o Pyright não apontar nada.
7. Crie o arquivo vazio `src/atalaia_oop_checks/py.typed`. Ele avisa a quem instalar o pacote que os tipos podem ser usados.
8. Cause três erros de tipo de propósito. Para cada um, escreva no diário o que o Pyright disse e como você corrigiu.
9. Abra o pull request e faça o merge.

??? success "Uma solução completa (abra só depois de tentar)"
    ```python title="src/atalaia_oop_checks/models.py"
    from dataclasses import dataclass
    from enum import StrEnum


    class Severity(StrEnum):
        AVISO = "aviso"
        ERRO = "erro"


    @dataclass(frozen=True)
    class Result:
        check: str
        coluna: str
        total: int
        falhas: int
        severity: Severity

        @property
        def passou(self) -> bool:
            return self.falhas == 0

        def __str__(self) -> str:
            return (
                f"[{self.severity}] {self.check}({self.coluna}): "
                f"{self.falhas} de {self.total} com problema"
            )
    ```

    ```python title="src/atalaia_oop_checks/checks.py"
    from collections.abc import Hashable, Sequence

    from atalaia_oop_checks.models import Result, Severity


    class Check:
        """Base: cada check só precisa dizer quantas falhas encontrou."""

        def __init__(self, coluna: str, severity: Severity = Severity.ERRO) -> None:
            self.coluna = coluna
            self.severity = severity

        def contar_falhas(self, valores: Sequence) -> int:
            raise NotImplementedError

        def run(self, valores: Sequence) -> Result:
            falhas = self.contar_falhas(valores)
            return Result(type(self).__name__, self.coluna, len(valores), falhas, self.severity)


    class NotNull(Check):
        def contar_falhas(self, valores: Sequence[object]) -> int:
            return sum(1 for v in valores if v is None)


    class Unique(Check):
        def contar_falhas(self, valores: Sequence[Hashable | None]) -> int:
            preenchidos = [v for v in valores if v is not None]
            return len(preenchidos) - len(set(preenchidos))


    class Range(Check):
        def __init__(
            self,
            coluna: str,
            minimo: float,
            maximo: float,
            severity: Severity = Severity.ERRO,
        ) -> None:
            super().__init__(coluna, severity)
            self.minimo = minimo
            self.maximo = maximo

        def contar_falhas(self, valores: Sequence[float | None]) -> int:
            return sum(
                1 for v in valores if v is not None and not self.minimo <= v <= self.maximo
            )
    ```

    `Sequence` aceita lista, tupla e o que mais tiver ordem e tamanho. `Hashable` diz que o valor pode entrar em um conjunto.

**Desafio extra:** troque `standard` por `strict`. Leia três das novas reclamações e decida se vale a pena corrigi-las agora.
