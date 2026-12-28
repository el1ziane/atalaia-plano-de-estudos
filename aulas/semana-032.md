Antes de construir o motor, você define a língua que ele entende. Esta semana sai a **especificação**: como uma pessoa escreve um teste de qualidade, e como o Atalaia explica um erro de digitação sem assustar ninguém.

O exemplo da aula é um sistema de alarmes de uma casa. O formato dos **seus** testes você desenha no fim.

## Dizer o quê, e não como

- 🎬 [Programação imperativa vs declarativa](https://www.youtube.com/watch?v=qxknmtMU3mM)
- 📄 [Data tests no dbt](https://docs.getdbt.com/docs/build/data-tests) (em inglês; veja como outra ferramenta escreve testes em YAML)

Uma **DSL** é uma linguagem pequena, feita para um assunto só. Ela é **declarativa** quando você diz *o que* quer, e não o passo a passo. O SQL já é assim: você pede as linhas e o banco decide como buscar.

```yaml title="alarmes.yml"
casa: sobrado azul
alarmes:
  - tipo: fumaca
    comodo: cozinha
    sensibilidade: 7
  - tipo: porta
    comodo: sala
    ligar_as: "22:00"
```

Não há `if` nem `for`. Por isso três coisas ficam possíveis: quem não programa lê, o programa pode **reorganizar** o trabalho (na semana 34 você vai rodar vários testes em uma leitura só) e ninguém consegue esconder um comando perigoso ali dentro.

Perguntas para desenhar uma boa DSL:

- O caso mais comum cabe em **uma linha**?
- Dá para ler em voz alta e entender?
- Um erro de digitação é percebido ou passa em silêncio?
- Dá para acrescentar algo no futuro sem quebrar os arquivos antigos?

A última pede um campo de versão (`version: 1`) desde o primeiro dia. Hoje ele não serve para nada. No dia em que o formato mudar, ele salva você.

## As armadilhas do YAML

- 🎬 [YAML explicado: simples de ler, fácil de quebrar](https://www.youtube.com/watch?v=i6KP_HGGOuM) (o mesmo da semana 14)
- 📄 [PyYAML](https://pyyaml.org/wiki/PyYAMLDocumentation) (documentação oficial, em inglês)

O YAML adivinha o tipo do que você escreve. Às vezes adivinha errado:

```python
import yaml

texto = """
estado: NO
hora: 22:00
versao: 1.10
cep: 01310
"""
print(yaml.safe_load(texto))
# → {'estado': False, 'hora': 1320, 'versao': 1.1, 'cep': 712}
```

Quatro linhas, quatro surpresas:

- `NO` virou **falso**. O código da Noruega é tão famoso por isso que o problema se chama *Norway problem*.
- `22:00` virou 1320, porque o PyYAML leu como número na base 60.
- `1.10` virou `1.1`.
- `01310` virou 712, porque o zero na frente quer dizer base 8.

A regra: **na dúvida, aspas**. E, no Atalaia, a validação tem de reclamar quando esperava um texto e recebeu outra coisa.

**Nunca use `yaml.load` com o `Loader` errado em arquivo que veio de fora.** Existem carregadores que criam qualquer objeto Python, o que permite executar código. O `safe_load` só cria dados simples.

**Experimente:** o que o YAML entende em `valores: [SP, RJ, NO, ON]`?

??? tip "Resposta"
    `['SP', 'RJ', False, True]`. Imagine isso em um teste de "valores aceitos": ele reprovaria dados bons, e você passaria a tarde procurando.

## Pydantic: o porteiro

- 🎬 [Tutorial Pydantic](https://www.youtube.com/watch?v=XIdQ6gO3Anc) (o mais visto, para começar)
- 🎬 [Pydantic Crash Course](https://www.youtube.com/watch?v=PkQIREapb9o) (mais novo e mais completo)
- 📄 [Unions](https://pydantic.dev/docs/validation/latest/concepts/unions/) (Pydantic, em inglês; leia a parte "Discriminated unions")

O **Pydantic** confere se os dados têm o formato que você declarou:

```python title="alarmes.py"
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field


class Base(BaseModel):
    model_config = ConfigDict(extra="forbid")
    comodo: str


class Fumaca(Base):
    tipo: Literal["fumaca"]
    sensibilidade: int = Field(default=5, ge=1, le=10)


class Porta(Base):
    tipo: Literal["porta"]
    ligar_as: str


Alarme = Annotated[Fumaca | Porta, Field(discriminator="tipo")]


class Casa(BaseModel):
    model_config = ConfigDict(extra="forbid")
    casa: str
    alarmes: list[Alarme]
```

Dois detalhes valem a semana inteira:

**`extra="forbid"`**: recusa campos desconhecidos. Sem isso, quem digita `sensibilidde: 9` recebe o valor padrão, em silêncio, e acha que configurou.

**`discriminator="tipo"`**: o campo `tipo` decide qual modelo usar. Sem ele, o Pydantic tenta todos e devolve a lista de reclamações de cada um. Com ele, só a do certo:

```python
from pydantic import ValidationError

from alarmes import Casa

dados = {"casa": "azul", "alarmes": [
    {"tipo": "fumaca", "comodo": "cozinha", "sensibilidde": 9},
    {"tipo": "porta", "comodo": "sala", "ligar_as": 1320},
]}
try:
    Casa.model_validate(dados)
except ValidationError as erro:
    for e in erro.errors():
        print(e["loc"], e["type"])
# → ('alarmes', 0, 'fumaca', 'sensibilidde') extra_forbidden
# → ('alarmes', 1, 'porta', 'ligar_as') string_type
```

Repare que vieram **os dois erros de uma vez**. Corrigir um por rodada cansa. E o `loc` é o caminho até o problema: lista `alarmes`, item 0, campo `sensibilidde`.

## Uma mensagem de erro que ajuda

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [JSON Schema](https://pydantic.dev/docs/validation/latest/concepts/json_schema/index) (Pydantic, em inglês) e [extensão YAML do VS Code](https://github.com/redhat-developer/vscode-yaml) (em inglês)

Para quem escreveu o arquivo, `('alarmes', 0, 'fumaca', 'sensibilidde')` não diz nada. Uma boa mensagem tem três partes: **onde**, **o que está errado** e **o que fazer**.

```text
alarmes.yml, linha 5: não conheço o campo "sensibilidde" em um alarme do tipo "fumaca".
Você quis dizer "sensibilidade"?
```

A sugestão vem pronta na biblioteca padrão:

```python
import difflib

print(difflib.get_close_matches("sensibilidde", ["comodo", "sensibilidade", "tipo"], n=1))
# → ['sensibilidade']
```

A linha é mais difícil, porque o `safe_load` joga fora a posição. O `yaml.compose` guarda. Ele devolve uma árvore de **nós**, e cada nó sabe onde começa:

```python
arvore = yaml.compose("casa: azul\nalarmes:\n  - tipo: porta\n", Loader=yaml.SafeLoader)
for chave, valor in arvore.value:
    print(chave.value, "na linha", chave.start_mark.line + 1)
# → casa na linha 1
# → alarmes na linha 2
```

Juntar as duas coisas, seguindo o `loc` pela árvore até achar a linha, é o desafio do mini-projeto.

O Pydantic também gera um **JSON Schema**, uma descrição do formato que outros programas entendem:

```python
from alarmes import Fumaca

print(Fumaca.model_json_schema()["properties"]["sensibilidade"])
# → {'default': 5, 'maximum': 10, 'minimum': 1, 'title': 'Sensibilidade', 'type': 'integer'}
```

Salve em um arquivo e escreva, na primeira linha do YAML, `# yaml-language-server: $schema=./alarmes.schema.json`. Com a extensão YAML instalada, o VS Code passa a completar os campos e a sublinhar os erros **enquanto a pessoa digita**. O melhor erro é o que nem chega a ser salvo.

## Leitura paralela G7: governança de dados

- 🎬 [Como funciona a governança de dados?](https://www.youtube.com/watch?v=nI9AqYd3yyU)
- 📄 [O que é governança de dados](https://www.alura.com.br/artigos/o-que-e-governanca-de-dados) (Alura) e [DAMA-DMBOK](https://www.snowflake.com/pt_br/data-governance/frameworks/dama-dmbok/) (Snowflake)

**Governança** é combinar quem decide o quê sobre os dados, e com quais regras. O **DAMA-DMBOK** é o livro de referência da área. Ele divide a gestão de dados em 11 áreas, com a governança no centro. Qualidade de dados é uma delas; metadados é outra.

| Papel | O que faz | Exemplo |
|---|---|---|
| Dono (*data owner*) | Responde pelo dado e aprova as regras | Diretora de vendas |
| Guardião (*data steward*) | Cuida do significado e da qualidade no dia a dia | Analista que conhece a tabela |
| Custódia (*custodian*) | Cuida do lugar onde o dado mora | Time de infraestrutura |

**Maturidade** é medir em que ponto a empresa está, do "cada um por si" ao "medido e melhorado sempre". O DMBOK descreve as áreas; para dar nota, as empresas usam outros modelos junto.

**Ligue com o Atalaia:** um teste sem dono não é consertado por ninguém. Será que a sua especificação deveria ter um campo `owner`? Anote na nota `G7` em `dados-governanca-notas`.

## 🧪 Laboratório: `atalaia-schema-playground`

Tempo estimado: 3 horas.

1. Crie com `uv init --package --name atalaia-schema-playground`, `uv add pydantic pyyaml typer` e `uv add --dev pytest`.
2. Modele **um** teste de qualidade, com dois ou três tipos. Escreva 5 arquivos válidos e 5 inválidos em `exemplos/`.
3. Para os inválidos, use erros que uma pessoa cometeria: campo com letra trocada, tipo que não existe, faixa com o mínimo maior que o máximo, lista vazia, `NO` sem aspas.
4. Este teste vale para todos eles. O nome de cada arquivo diz a linha esperada, como `linha-05-campo-errado.yml`:

    ```python title="tests/test_mensagens.py"
    from pathlib import Path

    import pytest

    from atalaia_schema_playground.validar import validar

    RUINS = sorted(Path("exemplos/invalidos").glob("*.yml"))


    @pytest.mark.parametrize("arquivo", RUINS, ids=lambda a: a.stem)
    def test_diz_a_linha(arquivo):
        linha = int(arquivo.stem.split("-")[1])
        erros = validar(arquivo)
        assert erros, "um arquivo inválido precisa ter erro"
        assert any(f"linha {linha}:" in e for e in erros)


    def test_ha_exemplos():
        assert len(RUINS) >= 5
    ```

    O último teste existe porque um `parametrize` com lista vazia não reprova nada: o pytest só pula.

    ??? tip "Pista: do caminho até a linha"
        Comece na raiz da árvore do `compose`. Para cada pedaço do `loc`: se for texto, procure a chave no nó de mapa; se for número, pegue o item no nó de lista. Se não achar (por exemplo, o nome do tipo, que o Pydantic põe no meio, ou um campo que **faltou**), fique onde está. A linha do pai é melhor do que linha nenhuma.

    ??? tip "Pista: mínimo maior que o máximo"
        É uma regra entre **dois** campos. Pesquise `model_validator(mode="after")`.

5. Publique a `v0.1.0`, com um print de uma mensagem de erro no README.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-32`. Você vai criar `engine/src/atalaia/spec/models.py`.

1. **Antes do código**, escreva o mesmo conjunto de 5 regras em dois formatos diferentes de YAML. Por exemplo: a lista de testes com a coluna dentro, ou as colunas com os testes dentro. Mostre os dois para alguém e escolha. Registre em um ADR.
2. Responda no papel:
    - Como se escreve um teste que olha a **tabela** inteira, e não uma coluna?
    - Como se dá um nome a um teste? O nome é obrigatório? O que aparece no relatório sem ele?
    - Onde entrará a severidade, que só chega na semana 35?
3. Escreva os testes antes dos modelos. No mínimo: um arquivo mínimo válido, um com todos os campos, campo desconhecido, tipo de teste desconhecido, lista vazia e versão que não existe.
4. Documente em `docs/spec/testes.md` e gere o JSON Schema com um comando.

**Perguntas para a sua própria revisão do pull request:** dá para entender o `examples/checks.yml` sem ler a documentação? Todo erro diz o que fazer?
