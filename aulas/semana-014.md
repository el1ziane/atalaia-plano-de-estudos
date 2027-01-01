Os tipos da semana 13 protegem o **seu** código. O que vem de fora (arquivos, APIs, formulários) não leu as suas anotações. O Pydantic confere esses dados na porta de entrada.

## YAML

- 🎬 [YAML explicado: simples de ler, fácil de quebrar](https://www.youtube.com/watch?v=i6KP_HGGOuM)
- 📄 [Learn YAML in Y Minutes](https://learnxinyminutes.com/yaml/) e [documentação do PyYAML](https://pyyaml.org/wiki/PyYAMLDocumentation) (em inglês)

YAML guarda as mesmas estruturas do JSON (dicionários, listas, textos, números), mas é mais agradável para pessoas escreverem. A indentação, feita com espaços, mostra o que está dentro do quê.

```python
import yaml

texto = """
arquivo: vendas.csv
checks:
  - tipo: not_null
    coluna: id
pais: no
versao: 1.10
"""
dados = yaml.safe_load(texto)
print(dados["checks"])  # → [{'tipo': 'not_null', 'coluna': 'id'}]
print(dados["pais"])    # → False
print(dados["versao"])  # → 1.1
```

Repare nas duas surpresas: `no` virou `False`, e a versão `1.10` virou o número `1.1`. Quando for texto, use aspas: `pais: "no"`.

!!! warning "Sempre `safe_load`"
    O PyYAML também sabe criar objetos Python a partir do arquivo, e um arquivo malicioso pode usar isso para executar código. `safe_load` só aceita dados simples.

## Modelos do Pydantic

- 🎬 [Python Pydantic Tutorial: Complete Data Validation Course](https://www.youtube.com/watch?v=M81pfi64eeM)
- 📄 [Models](https://pydantic.dev/docs/validation/latest/concepts/models/) (documentação do Pydantic, em inglês)

Um modelo parece uma `dataclass`, mas confere os dados na hora de criar o objeto:

```python
from pydantic import BaseModel, Field

class Check(BaseModel):
    coluna: str
    minimo: int = Field(default=0, ge=0)

print(Check(coluna="idade", minimo="18"))  # → coluna='idade' minimo=18
```

O texto `"18"` virou o número `18`. O Pydantic **converte** quando a conversão é segura e recusa quando não é. `Field(ge=0)` acrescenta uma regra: maior ou igual a zero (*greater or equal*).

| Quando usar | Ferramenta |
|---|---|
| Dado criado pelo seu próprio código | `dataclass` |
| Dado que veio de fora | Pydantic |

## Mensagens de erro claras

- 🎬 [Python Pydantic Tutorial](https://www.youtube.com/watch?v=M81pfi64eeM) (o mesmo do tópico anterior)
- 📄 [Models, seção sobre erros](https://pydantic.dev/docs/validation/latest/concepts/models/) (documentação do Pydantic, em inglês)

O Pydantic junta **todos** os problemas em vez de parar no primeiro. Quem corrige o arquivo agradece.

```python
from pydantic import BaseModel, ConfigDict, Field, ValidationError

class Check(BaseModel):
    model_config = ConfigDict(extra="forbid")
    coluna: str
    minimo: int = Field(default=0, ge=0)

try:
    Check.model_validate({"minimo": -5, "colnua": "idade"})
except ValidationError as erro:
    for item in erro.errors():
        print(".".join(str(p) for p in item["loc"]), "|", item["type"])
# → coluna | missing
# → minimo | greater_than_equal
# → colnua | extra_forbidden
```

`extra="forbid"` pega erros de digitação. Sem isso, `colnua` seria ignorado em silêncio, e a pessoa passaria a tarde procurando por que a configuração não funciona.

Cada erro traz `loc` (onde), `type` (que tipo de problema) e `msg` (texto em inglês). Com o `type`, você escreve as mensagens em português.

## Validadores próprios

- 🎬 [Python Pydantic Tutorial](https://www.youtube.com/watch?v=M81pfi64eeM) (o mesmo do tópico anterior)
- 📄 [Validators](https://pydantic.dev/docs/validation/2.12/concepts/validators/) (documentação do Pydantic, em inglês)

Algumas regras envolvem dois campos ao mesmo tempo. Para elas, use `model_validator`:

```python
from typing import Self

from pydantic import BaseModel, ValidationError, model_validator

class Faixa(BaseModel):
    minimo: float
    maximo: float

    @model_validator(mode="after")
    def ordem_correta(self) -> Self:
        if self.minimo >= self.maximo:
            raise ValueError("'minimo' precisa ser menor que 'maximo'")
        return self

try:
    Faixa(minimo=10, maximo=1)
except ValidationError as erro:
    print(erro.errors()[0]["msg"])  # → Value error, 'minimo' precisa ser menor que 'maximo'
```

`mode="after"` quer dizer "depois que cada campo já foi conferido". Assim, você sabe que os dois são números. Não esqueça o `return self`.

**Experimente:** o que muda se você trocar `>=` por `>`?

??? tip "Resposta"
    Uma faixa com mínimo igual ao máximo passaria a ser aceita. Pode ser certo ou errado: depende da regra. Escreva um teste que deixe a escolha clara.

## C2: busca, ordenação e tabela hash

- 🎬 [Como implementar busca binária?](https://www.youtube.com/watch?v=EgLE5HwRy_M)
- 🎬 [Tabela hash em Python: introdução e inserção, parte 1](https://www.youtube.com/watch?v=juPjfZ5B5Y8)
- 📄 [bisect: array bisection algorithm](https://docs.python.org/3/library/bisect.html) (documentação oficial, em inglês)

**Busca binária** é procurar no dicionário de papel: abre no meio, descarta metade, repete. Só funciona se os dados estiverem ordenados.

<!-- rodar -->
```python
def busca_binaria(ordenada, alvo):
    inicio, fim, passos = 0, len(ordenada) - 1, 0
    while inicio <= fim:
        passos += 1
        meio = (inicio + fim) // 2
        if ordenada[meio] == alvo:
            return meio, passos
        if ordenada[meio] < alvo:
            inicio = meio + 1
        else:
            fim = meio - 1
    return None, passos

posicao, passos = busca_binaria(range(1_000_000), 999_999)
print(posicao, passos)  # → 999999 20
```

Um milhão de itens, 20 passos. É por isso que índices de banco de dados são tão rápidos, como você vai ver na semana 24.

**Tabela hash** é um armário de gavetas. O hash da chave escolhe a gaveta. Quando duas chaves caem na mesma, há uma **colisão**, e é preciso conferir dentro da gaveta.

**Entrega em `algo-lab/c2-busca-e-hash`:**

1. Sua busca binária, com testes para lista vazia, primeiro item, último item e item ausente.
2. Uma tabela hash com `guardar(chave, valor)` e `buscar(chave)`, usando uma lista de listas como gavetas.
3. Uma medição: guarde 10 mil chaves em 10 gavetas e depois em 10 mil gavetas. Compare o tempo das buscas e explique a diferença.

??? tip "Dica para a tabela hash"
    <!-- rodar -->
    ```python
    class TabelaHash:
        def __init__(self, gavetas=8):
            self.gavetas = [[] for _ in range(gavetas)]

        def _gaveta(self, chave):
            return self.gavetas[hash(chave) % len(self.gavetas)]

        def guardar(self, chave, valor):
            gaveta = self._gaveta(chave)
            for par in gaveta:
                if par[0] == chave:
                    par[1] = valor
                    return
            gaveta.append([chave, valor])

        def buscar(self, chave):
            for guardada, valor in self._gaveta(chave):
                if guardada == chave:
                    return valor
            raise KeyError(chave)

    tabela = TabelaHash(gavetas=1)
    tabela.guardar("a", 1)
    tabela.guardar("b", 2)
    tabela.guardar("a", 3)
    print(tabela.buscar("a"), tabela.buscar("b"))  # → 3 2
    ```

## 🧪 Laboratório: `config-validator`

Tempo estimado: 7 horas. Este formato é um ensaio do arquivo de configuração do Atalaia.

1. Crie o repositório, clone e rode dentro dele:

    ```bash
    uv init --package --name config-validator
    uv add pydantic pyyaml
    uv add --dev pytest
    ```

2. Crie `exemplos/valido.yml`:

    ```yaml
    arquivo: vendas.csv
    checks:
      - tipo: not_null
        coluna: id
      - tipo: range
        coluna: valor
        minimo: 0
        maximo: 10000
        gravidade: aviso
    ```

3. Combine as regras: `tipo` só pode ser `not_null`, `unique` ou `range`; `gravidade` é `erro` por padrão; `range` exige `minimo` menor que `maximo`; chave desconhecida é erro.
4. Escreva os testes:

    ```python title="tests/test_models.py"
    import pytest
    import yaml

    from config_validator.models import ler_config

    VALIDO = """
    arquivo: vendas.csv
    checks:
      - {tipo: not_null, coluna: id}
      - {tipo: range, coluna: valor, minimo: 0, maximo: 10}
    """


    def test_config_valida():
        config, erros = ler_config(yaml.safe_load(VALIDO))
        assert erros == []
        assert config is not None
        assert config.checks[0].gravidade == "erro"


    @pytest.mark.parametrize(
        ("texto", "esperado"),
        [
            ("checks: []", "arquivo: campo obrigatório"),
            ("arquivo: a.csv\nchecks: []", "checks: precisa de pelo menos 1 item"),
            (
                "arquivo: a.csv\nchecks: [{tipo: not_null, colnua: id}]",
                "checks.0.not_null.colnua: campo desconhecido",
            ),
            (
                "arquivo: a.csv\nchecks: [{tipo: range, coluna: x, minimo: 9, maximo: 1}]",
                "checks.0.range: 'minimo' precisa ser menor que 'maximo'",
            ),
        ],
    )
    def test_mensagem_diz_o_campo_e_o_motivo(texto, esperado):
        config, erros = ler_config(yaml.safe_load(texto))
        assert config is None
        assert esperado in erros


    @pytest.mark.parametrize("conteudo", [None, "um texto", []])
    def test_arquivo_sem_dicionario(conteudo):
        config, erros = ler_config(conteudo)
        assert config is None
        assert len(erros) == 1
    ```

5. Crie cinco arquivos inválidos em `exemplos/` e coloque no README a mensagem que cada um gera.
6. Peça a alguém para corrigir um dos arquivos lendo só a mensagem. Se a pessoa travar, a mensagem precisa melhorar.
7. Publique com a tag `v0.1.0`.

??? success "Uma solução completa (abra só depois de tentar)"
    ```python title="src/config_validator/models.py"
    from typing import Annotated, Literal, Self

    from pydantic import BaseModel, ConfigDict, Field, ValidationError, model_validator


    class _Base(BaseModel):
        model_config = ConfigDict(extra="forbid")


    class _CheckBase(_Base):
        coluna: str
        gravidade: Literal["aviso", "erro"] = "erro"


    class CheckSimples(_CheckBase):
        tipo: Literal["not_null", "unique"]


    class CheckFaixa(_CheckBase):
        tipo: Literal["range"]
        minimo: float
        maximo: float

        @model_validator(mode="after")
        def ordem_correta(self) -> Self:
            if self.minimo >= self.maximo:
                raise ValueError("'minimo' precisa ser menor que 'maximo'")
            return self


    # O campo "tipo" decide qual dos dois modelos vale.
    Check = Annotated[CheckSimples | CheckFaixa, Field(discriminator="tipo")]


    class Config(_Base):
        arquivo: str
        checks: list[Check] = Field(min_length=1)


    MENSAGENS = {
        "missing": "campo obrigatório",
        "extra_forbidden": "campo desconhecido",
        "too_short": "precisa de pelo menos 1 item",
        "model_type": "o arquivo precisa ter chaves e valores",
    }


    def _traduzir(item) -> str:
        campo = ".".join(str(parte) for parte in item["loc"]) or "arquivo"
        motivo = MENSAGENS.get(item["type"], item["msg"].removeprefix("Value error, "))
        return f"{campo}: {motivo}"


    def ler_config(dados: object) -> tuple[Config | None, list[str]]:
        """Devolve a configuração, ou None e a lista de problemas."""
        try:
            return Config.model_validate(dados), []
        except ValidationError as erro:
            return None, [_traduzir(item) for item in erro.errors()]
    ```

    `Literal` aceita só os valores listados. O **discriminador** faz o Pydantic olhar o `tipo` primeiro e mostrar apenas os erros do modelo certo.

**Desafio extra:** gere o esquema com `Config.model_json_schema()`, salve em um arquivo e configure o VS Code para completar os campos do seu YAML.
