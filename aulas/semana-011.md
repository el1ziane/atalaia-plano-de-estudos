Até agora você testou com `assert` em arquivos soltos. Funciona, mas o primeiro erro interrompe tudo. O pytest roda todos os testes, mostra exatamente o que falhou e ainda evita repetição.

## Primeiros testes com pytest

- 🎬 [Testes unitários em Python com pytest: guia prático](https://www.youtube.com/watch?v=i82yiSj6wIA)
- 🎬 [Pytest: uma introdução, Live de Python 167](https://www.youtube.com/watch?v=MjQCvJmc31A)
- 📄 [Get Started](https://docs.pytest.org/en/stable/getting-started.html) e [How to write and report assertions](https://docs.pytest.org/en/stable/how-to/assert.html) (documentação do pytest, em inglês)

O pytest acha os testes pelo nome: arquivos `test_*.py` e funções `test_*`. Dentro deles, você continua usando o `assert` de sempre.

```bash
uv add --dev pytest
uv run pytest
```

O `--dev` diz que a biblioteca serve só para quem desenvolve. Quem instalar o seu pacote não precisa dela.

```python
import pytest

def media(valores):
    if not valores:
        raise ValueError("a lista está vazia")
    return sum(valores) / len(valores)

def test_media_simples():
    assert media([10, 20]) == 15

def test_lista_vazia_avisa():
    with pytest.raises(ValueError, match="vazia"):
        media([])
```

`pytest.raises` testa que o erro **acontece**. Um bom teste cobre o caso comum, os limites (vazio, zero, um único item) e o que deve dar errado.

**Experimente:** troque `== 15` por `== 16` e rode. O que o pytest mostra que o `assert` solto não mostrava?

??? tip "Resposta"
    Ele mostra o valor calculado (`assert 15.0 == 16`), a chamada que o gerou e a linha do teste. E continua rodando os outros testes.

## Fixtures: preparar os dados uma vez

- 🎬 [pytest fixtures](https://www.youtube.com/watch?v=PM4k_Y3O0Ig)
- 📄 [How to use fixtures](https://docs.pytest.org/en/stable/how-to/fixtures.html) (documentação do pytest, em inglês)

Uma *fixture* é uma função que prepara algo para os testes. O teste pede pelo nome, como quem pede um ingrediente:

```python
import csv
import pytest

@pytest.fixture
def csv_com_nulo(tmp_path):
    arquivo = tmp_path / "vendas.csv"
    arquivo.write_text("id,valor\n1,10\n2,\n", encoding="utf-8")
    return arquivo

def test_le_duas_linhas(csv_com_nulo):
    with csv_com_nulo.open(encoding="utf-8", newline="") as f:
        linhas = list(csv.DictReader(f))
    assert len(linhas) == 2
    assert linhas[1]["valor"] == ""
```

`tmp_path` é uma fixture que já vem pronta: uma pasta temporária nova para cada teste. Assim um teste não atrapalha o outro. Fixtures usadas em vários arquivos ficam em `tests/conftest.py`, e o pytest as encontra sem `import`.

## `parametrize`: um teste, várias entradas

- 🎬 [Melhorando seus testes com pytest mark parametrize](https://www.youtube.com/watch?v=bYfMD0m49_I)
- 📄 [How to parametrize fixtures and test functions](https://docs.pytest.org/en/stable/how-to/parametrize.html) (documentação do pytest, em inglês)

```python
import pytest

def eh_vazio(texto):
    return texto.strip() == ""

@pytest.mark.parametrize(
    ("texto", "esperado"),
    [("", True), ("   ", True), ("0", False), ("nulo", False)],
)
def test_eh_vazio(texto, esperado):
    assert eh_vazio(texto) is esperado
```

São quatro testes independentes. Se um falhar, você vê qual entrada causou o problema, e os outros três continuam valendo.

## TDD: o teste vem primeiro

- 🎬 [O que é TDD? Entenda a teoria do desenvolvimento guiado por testes](https://www.youtube.com/watch?v=NpfwjtYfNTM)
- 📄 [Get Started](https://docs.pytest.org/en/stable/getting-started.html) (documentação do pytest, em inglês: use os exemplos para praticar o ciclo)

O ciclo tem três passos curtos:

1. **Vermelho:** escreva um teste para algo que ainda não existe e veja falhar.
2. **Verde:** escreva o código mais simples que faz o teste passar.
3. **Refatorar:** arrume o código com a segurança de que o teste avisa se algo quebrar.

Ver o teste falhar é importante. Um teste que nunca falhou pode estar conferindo nada.

**Experimente:** com TDD, escreva `primeira_maiuscula("ana") == "Ana"`. Qual é o próximo teste que você escreveria?

??? tip "Resposta"
    Um caso de limite, como `primeira_maiuscula("") == ""`. Ele costuma quebrar a primeira versão que usa `texto[0]`.

## Dados sintéticos com Faker

- 🎬 [Randomização de dados em testes unitários com Faker e Factory-boy, Live de Python](https://www.youtube.com/watch?v=q_P-2h5L1cE) (a parte do Factory-boy é opcional)
- 📄 [Documentação do Faker](https://faker.readthedocs.io/en/stable/) e [dados do Brasil, `pt_BR`](https://faker.readthedocs.io/en/stable/locales/pt_BR.html) (em inglês)

Nunca use dados reais de clientes ou da empresa em testes. O Faker inventa nomes, datas e até CPFs com dígitos válidos:

```python
from faker import Faker

Faker.seed(42)
fake = Faker("pt_BR")
primeira = [fake.name() for _ in range(3)]

Faker.seed(42)
segunda = [fake.name() for _ in range(3)]

print(primeira == segunda)  # → True
```

A **semente** (`seed`) faz o sorteio se repetir. Sem ela, um teste pode falhar hoje e passar amanhã, e você não consegue reproduzir o erro. Fixe também a versão do Faker (o `uv.lock` já faz isso), porque uma versão nova pode mudar os nomes sorteados.

## Mocks e cobertura

- 🎬 [Mock: utilizando `unittest.mock`](https://www.youtube.com/watch?v=oITM2W6h-gg)
- 🎬 [Cobertura de testes no Python com pytest-cov](https://www.youtube.com/watch?v=ejK8IO6adZI)
- 📄 [How to monkeypatch/mock modules and environments](https://docs.pytest.org/en/stable/how-to/monkeypatch.html) (documentação do pytest, em inglês)

Teste não deve depender da internet, do relógio nem de um serviço pago. Um **dublê** (*mock*) ocupa o lugar dessa parte durante o teste:

```python
import time

def saudacao():
    hora = time.localtime().tm_hour
    return "Bom dia" if hora < 12 else "Boa tarde"

def test_de_manha(monkeypatch):
    nove_horas = time.struct_time((2026, 1, 5, 9, 0, 0, 0, 5, 0))
    monkeypatch.setattr(time, "localtime", lambda: nove_horas)
    assert saudacao() == "Bom dia"
```

Quando o teste acaba, o `monkeypatch` desfaz a troca sozinho.

A **cobertura** mostra quais linhas os testes executaram:

```bash
uv add --dev pytest-cov
uv run pytest --cov=csv_doctor --cov-report=term-missing
```

!!! warning "Cobertura não é nota"
    Uma linha executada não é uma linha conferida: um teste sem `assert` também aumenta a cobertura. Use o número para achar o que ninguém testou, não para chegar a 100%.

## 🧪 Laboratório: `csv-doctor` v0.2

Tempo estimado: 7 horas. O repositório é o da semana 10.

1. Crie a branch: `git switch -c feat/semana-11`.
2. Rode `uv add --dev pytest pytest-cov faker`.
3. Diga ao pytest onde estão os testes, no `pyproject.toml`:

    ```toml
    [tool.pytest.ini_options]
    testpaths = ["tests"]
    addopts = "-ra"
    ```

4. Coloque dados comuns em `tests/conftest.py`:

    ```python title="tests/conftest.py"
    import pytest
    from faker import Faker


    @pytest.fixture
    def cabecalho():
        return ["id", "nome"]


    @pytest.fixture
    def linhas_limpas():
        Faker.seed(42)
        fake = Faker("pt_BR")
        return [[str(i), fake.name()] for i in range(1, 51)]
    ```

5. Converta os testes antigos. Este é o começo; complete com `malformadas` e `tipos_misturados`:

    ```python title="tests/test_checks.py"
    import pytest

    from csv_doctor.verificacoes import duplicadas, malformadas, nulos, tipos_misturados

    TODAS = [nulos, duplicadas, malformadas, tipos_misturados]


    @pytest.mark.parametrize("verificacao", TODAS)
    def test_arquivo_limpo_nao_tem_problemas(verificacao, cabecalho, linhas_limpas):
        assert verificacao(cabecalho, linhas_limpas) == []


    @pytest.mark.parametrize("verificacao", TODAS)
    def test_arquivo_sem_linhas(verificacao, cabecalho):
        assert verificacao(cabecalho, []) == []


    @pytest.mark.parametrize(
        ("linhas", "esperado"),
        [
            ([["1", "Ana"]], []),
            ([["1", ""]], ["nome: 1 vazios"]),
            ([["1", " "], ["", "Bia"]], ["id: 1 vazios", "nome: 1 vazios"]),
        ],
    )
    def test_nulos(cabecalho, linhas, esperado):
        assert nulos(cabecalho, linhas) == esperado


    def test_duplicada_aponta_a_linha_do_arquivo(cabecalho):
        assert duplicadas(cabecalho, [["1", "Ana"], ["1", "Ana"]]) == ["linha 3: repetida"]
    ```

6. Apague o arquivo de testes da semana 10 quando tudo que ele conferia estiver nos novos.
7. **Pratique TDD** com uma verificação nova: `espacos_sobrando`, que aponta valores com espaço no começo ou no fim. Primeiro o teste, depois o código.
8. Quebre uma função de propósito e copie a mensagem do pytest para o README, com uma frase sobre o que ela mostra.
9. Abra o pull request, revise o próprio diff, faça o merge e publique a tag `v0.2.0`.

??? success "Uma solução para `espacos_sobrando` (abra só depois de tentar)"
    ```python title="src/csv_doctor/espacos.py"
    def espacos_sobrando(cabecalho, linhas):
        """Conta, por coluna, valores com espaço no começo ou no fim."""
        problemas = []
        for posicao, coluna in enumerate(cabecalho):
            valores = [linha[posicao] for linha in linhas if posicao < len(linha)]
            total = sum(1 for v in valores if v.strip() and v != v.strip())
            if total:
                problemas.append(f"{coluna}: {total} com espaços sobrando")
        return problemas
    ```

    ```python title="tests/test_espacos.py"
    from csv_doctor.espacos import espacos_sobrando


    def test_conta_por_coluna():
        linhas = [["1", " Ana"], ["2", "Bia "], ["3", "Caio"]]
        assert espacos_sobrando(["id", "nome"], linhas) == ["nome: 2 com espaços sobrando"]


    def test_valor_vazio_e_assunto_de_outra_verificacao():
        assert espacos_sobrando(["id", "nome"], [["1", "  "]]) == []
    ```

**Desafio extra:** no fim, rode a cobertura e escolha **uma** linha descoberta que mereça teste. Explique no pull request por que escolheu essa.
