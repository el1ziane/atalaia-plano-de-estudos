Entre o desenho da tela e o SQL, falta uma peça. Ela não sabe de cor nem de posição, e também não sabe de SQL. Ela diz só **o que deve ser feito**. É a representação intermediária, a **IR**.

O exemplo é uma padaria: a farinha entra, passa pelas etapas e vira pão.

## Para que serve a peça do meio

- 🎬 [Compilers: intermediate representations](https://www.youtube.com/watch?v=D19P2l6WotA)
- 📄 [A Map of the Territory](https://craftinginterpreters.com/a-map-of-the-territory.html) (Crafting Interpreters, em inglês)

Um compilador é uma montanha. De um lado, sobe-se do texto até o **significado**. Do outro, desce-se até algo que a máquina roda. A IR é o topo.

O que se ganha com o topo:

- **Muitas entradas.** Hoje, a tela. Amanhã, um YAML ou uma sugestão de IA. Todas viram a mesma IR.
- **Muitas saídas.** DuckDB, Postgres, um desenho em Mermaid, uma documentação.
- **Um lugar para conferir.** Os erros aparecem ali, antes de gastar tempo.

Com 3 entradas e 3 saídas, sem o topo você escreveria 9 caminhos. Com ele, 6.

**O que não entra na IR:** posição, cor, zoom e se a caixa está dobrada. É a separação da semana 60. O teste é simples: mexi na caixa sem mudar o sentido. A IR mudou? Então algo vazou.

## Os nós como tipos

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Discriminated Unions](https://pydantic.dev/docs/validation/latest/concepts/unions/) (Pydantic, em inglês)

Cada tipo de etapa tem os seus campos. É a união da semana 52, agora no Pydantic. O campo `tipo` diz qual é:

```python
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, TypeAdapter


class Etapa(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)
    id: str


class Pegar(Etapa):
    tipo: Literal["pegar"] = "pegar"
    ingrediente: str


class Assar(Etapa):
    tipo: Literal["assar"] = "assar"
    entrada: str
    minutos: int = Field(gt=0)


Passo = Annotated[Pegar | Assar, Field(discriminator="tipo")]
leitor = TypeAdapter(list[Passo])

receita = leitor.validate_python(
    [
        {"tipo": "pegar", "id": "massa", "ingrediente": "farinha"},
        {"tipo": "assar", "id": "pao", "entrada": "massa", "minutos": 40},
    ]
)
print(receita[1])
# → id='pao' tipo='assar' entrada='massa' minutos=40
```

O `discriminator` melhora os erros. Sem ele, o Pydantic tenta todos os tipos e reclama de todos. Com ele, vai direto:

```python
from pydantic import ValidationError

for errada in [{"tipo": "fritar", "id": "x"}, {"tipo": "assar", "id": "x", "entrada": "y", "minuto": 3}]:
    try:
        leitor.validate_python([errada])
    except ValidationError as erro:
        for e in erro.errors():
            print(e["type"], e["loc"])
# → union_tag_invalid (0,)
# → missing (0, 'assar', 'minutos')
# → extra_forbidden (0, 'assar', 'minuto')
```

O `extra="forbid"` pegou o `minuto` sem o S. Sem ele, o campo errado seria ignorado, e a pessoa só veria "falta `minutos`".

**Experimente:** onde ficam as ligações? Na própria etapa, como `entrada` acima, ou em uma lista separada de arestas, como o React Flow faz?

??? tip "Resposta"
    As duas formas são válidas. Na etapa, fica impossível assar sem dizer o quê, e a esquerda e a direita de uma junção têm nome. A lista separada é parecida com a tela. Escolha uma para a IR e **converta** na fronteira. Guardar as duas é pedir para elas discordarem.

## Inferência: o que sai de cada etapa

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [DESCRIBE](https://duckdb.org/docs/2.0/guides/meta/describe) (DuckDB, em inglês)

Para saber se a coluna `preco` existe no quinto nó, o motor precisa saber o que sai do quarto. Então ele anda na ordem topológica, levando o **esquema**: nomes e tipos, **sem nenhuma linha**.

Cada etapa é uma função: recebe esquemas e devolve um esquema.

```python
Esquema = dict[str, str]


def escolher(entrada: Esquema, colunas: list[str]) -> Esquema:
    faltam = [c for c in colunas if c not in entrada]
    if faltam:
        raise LookupError(f"não achei {faltam}. Há: {', '.join(entrada)}")
    return {c: entrada[c] for c in colunas}


def contar_por(entrada: Esquema, coluna: str) -> Esquema:
    return escolher(entrada, [coluna]) | {"quantos": "BIGINT"}


paes = {"nome": "VARCHAR", "preco": "DECIMAL(9,2)", "assado_em": "TIMESTAMP"}
print(contar_por(paes, "nome"))
try:
    contar_por(contar_por(paes, "nome"), "preco")
except LookupError as erro:
    print(erro)
# → {'nome': 'VARCHAR', 'quantos': 'BIGINT'}
# → não achei ['preco']. Há: nome, quantos
```

O segundo erro é típico: a coluna existia no começo, e o agrupamento a deixou para trás. Sem a inferência, a pessoa só descobriria ao rodar.

**E de onde vem o tipo de `preco * 1.1`?** Você tem três caminhos:

- **Suas regras**, da prática F4. Rápidas, e com mensagens suas. Podem discordar do banco.
- **O `annotate_types` do SQLGlot.** Aprende o esquema e calcula os tipos.
- **Perguntar ao banco**, com `DESCRIBE`. Sempre certo, porque é ele quem vai rodar:

```python
import duckdb

con = duckdb.connect()
con.execute("CREATE TABLE paes (nome VARCHAR, preco DECIMAL(9, 2))")
for coluna, tipo, *_ in con.execute("DESCRIBE SELECT preco * 2 AS dobro, preco / 3 AS terco FROM paes").fetchall():
    print(coluna, tipo)
# → dobro DECIMAL(18,2)
# → terco DOUBLE
```

A tabela está vazia, e a resposta veio. Um bom uso dos três: as suas regras dão a mensagem bonita, e um **teste** compara o que elas dizem com o `DESCRIBE`.

**Todos os erros de uma vez.** Se três nós estão errados, mostre os três. Mas, quando um falha, os que vêm depois dele não têm esquema: marque como "não conferido". Senão, um erro no começo vira vinte.

## 🧪 Laboratório: `atalaia-workflow-ir`

Tempo estimado: 3 horas.

Um pacote pequeno: nós, ligações e a conferência. Não roda nada.

1. Três tipos de nó bastam: ler, filtrar e juntar.
2. Testes mínimos:
    - ida e volta: `Fluxo.model_validate_json(fluxo.model_dump_json()) == fluxo`;
    - dois nós com o mesmo `id`; ligação para um nó que não existe; um ciclo;
    - coluna inexistente: a mensagem cita o nó, a coluna e as que existem;
    - um erro no começo aparece **uma vez**, e não em cada nó seguinte;
    - a junção de duas tabelas com uma coluna de mesmo nome. O que você decidiu?

    ??? tip "Pista: a conferência não deve parar no primeiro erro"
        Devolva uma lista de problemas, cada um com o `id` do nó, em vez de levantar uma exceção. A tela da semana 60 já sabe mostrar uma lista assim.

3. Escreva `para_mermaid(fluxo)`. É uma "saída" a mais da mesma IR, e prova que ela não depende do SQL.
4. Cuide do que entra no desenho. Um nó chamado `fim"]; x[` quebra o Mermaid.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-68`, em `engine/src/atalaia/ir/`.

1. Comece pelo `docs/ir.md`, com três fluxos escritos **à mão** em JSON. Se é ruim de escrever, vai ser ruim de manter.
2. Responda ali:
    - a IR tem um número de versão? O que acontece ao abrir um fluxo antigo?
    - os seus testes de qualidade, da trilha do motor, são nós também?
    - quem lê o esquema das tabelas: a conferência, ou alguém entrega para ela?

    ??? tip "Pista: a última pergunta"
        Se a conferência abre conexões, os testes dela precisam de banco. Se recebe um dicionário com os esquemas, os testes são instantâneos.

3. Os 10 fluxos errados do exercício viram testes parametrizados: um JSON e a mensagem esperada.
4. Ligue à tela: o editor manda o fluxo, a API devolve os problemas, e cada nó mostra o seu. Compare os tipos inferidos com o `DESCRIBE` em pelo menos um teste por nó.
