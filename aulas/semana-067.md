O desenho da tela é um monte de caixas ligadas por setas. Para rodar, o motor precisa responder: **qual vai primeiro?** Esta semana ensina a teoria pequena, e muito útil, por trás disso.

O exemplo é uma receita de moqueca.

📘 [*Crafting Interpreters*](https://craftinginterpreters.com/contents.html) acompanha esta trilha inteira. É gratuito na web, em inglês.

## Grafos e DAGs

- 🎬 [What is a DAG?](https://www.youtube.com/watch?v=1Yh5S-S6wsI)
- 📄 [Directed Acyclic Graphs & Topological Sort](https://networkx.org/nx-guides/content/algorithms/dag/index.html) (NetworkX, em inglês)

Um **grafo** é um conjunto de coisas e de ligações entre elas. As coisas são os **nós**, e as ligações são as **arestas**. O mapa do metrô é um grafo.

Se as ligações têm sentido, como uma seta, o grafo é **dirigido**. E se, seguindo as setas, você nunca volta ao começo, ele é **acíclico**. Junte tudo, em inglês, e dá a sigla **DAG**.

Toda receita é um DAG: "refogar" depende de "picar", e "picar" não pode depender de "refogar".

No Python, um dicionário já guarda um grafo. A chave é a tarefa, e o valor é **de quem ela depende**:

```python
RECEITA = {
    "picar": set(),
    "marinar": set(),
    "refogar": {"picar"},
    "cozinhar": {"refogar", "marinar"},
    "arroz": set(),
    "servir": {"cozinhar", "arroz"},
}
```

Escolher o sentido importa. "De quem eu dependo" responde bem à pergunta "já posso começar?". "Quem depende de mim" responde a "o que estraga, se eu falhar?". Você vai precisar das duas.

## Ordenação topológica

- 🎬 [Grafos: ordenação topológica](https://www.youtube.com/watch?v=ZLtLaOGbhzE)
- 🎬 [Algoritmos em Python: ordenação topológica](https://www.youtube.com/watch?v=Q_qwwIId1bk)
- 📄 [graphlib](https://docs.python.org/pt-br/3/library/graphlib.html) (Python, em português)

**Ordenação topológica** é uma fila em que ninguém aparece antes de quem precisa. O algoritmo de **Kahn** é o que você faria na cozinha:

1. Ache as tarefas que não esperam ninguém. Faça.
2. Risque essas da lista de espera das outras.
3. Repita.

```python
def em_ordem(esperas: dict[str, set[str]]) -> list[str]:
    faltam = {tarefa: set(quem) for tarefa, quem in esperas.items()}
    ordem = []
    while prontas := sorted(t for t, quem in faltam.items() if not quem):
        ordem += prontas
        for tarefa in prontas:
            del faltam[tarefa]
        for quem in faltam.values():
            quem.difference_update(prontas)
    if faltam:
        raise ValueError(f"há uma volta entre: {sorted(faltam)}")
    return ordem


print(em_ordem(RECEITA))
# → ['arroz', 'marinar', 'picar', 'refogar', 'cozinhar', 'servir']
```

Há mais de uma ordem certa. O `sorted` escolhe sempre a mesma, e isso é valioso: um programa que muda de ordem a cada execução é difícil de testar.

O Python já traz isso pronto, no `graphlib`. E ele vai além: conta **o que pode ser feito ao mesmo tempo**.

```python
from graphlib import TopologicalSorter

fila = TopologicalSorter(RECEITA)
fila.prepare()
while fila.is_active():
    juntas = fila.get_ready()
    print(sorted(juntas))
    fila.done(*juntas)
# → ['arroz', 'marinar', 'picar']
# → ['refogar']
# → ['cozinhar']
# → ['servir']
```

Cada linha é um grupo sem dependência entre si. Com quatro mãos na cozinha, dá para fazer em paralelo.

Mas grupo a grupo desperdiça tempo: o "refogar" só depende de "picar", e ficou esperando o "marinar" acabar. Avisar o `done` **de cada tarefa, assim que ela termina**, libera as seguintes antes.

**Experimente:** quantas ordens certas existem para `{"a": set(), "b": set(), "c": {"a"}}`?

??? tip "Resposta"
    Três: a b c, a c b e b a c. Por isso, um teste não deve comparar com uma lista fixa, a não ser que você garanta o desempate. O teste geral é: toda tarefa aparece **depois** de quem ela espera.

## Ciclos

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [`CycleError`](https://docs.python.org/pt-br/3/library/graphlib.html#graphlib.CycleError) (Python, em português)

Se A espera B, e B espera A, ninguém começa. É um **ciclo**.

O nosso `em_ordem` percebe, porque sobra gente na fila. Mas olhe o que ele diz:

```python
COM_VOLTA = RECEITA | {"picar": {"servir"}}
try:
    em_ordem(COM_VOLTA)
except ValueError as erro:
    print(erro)
# → há uma volta entre: ['cozinhar', 'picar', 'refogar', 'servir']
```

Quem está na volta mesmo? O "cozinhar" está. E se houvesse um "lavar a louça" depois de "servir", ele apareceria na lista só por **esperar** alguém do ciclo. A mensagem culparia um inocente.

O `graphlib` mostra o caminho exato:

```python
from graphlib import CycleError

try:
    list(TopologicalSorter(COM_VOLTA).static_order())
except CycleError as erro:
    print(" → ".join(erro.args[1]))
# → picar → refogar → cozinhar → servir → picar
```

É essa a mensagem que ajuda. Na tela, dá para pintar só essas ligações.

Uma dica: dois nós podem ter ciclos diferentes. Mostre **um** de cada vez. A pessoa conserta e tenta de novo.

## NetworkX

- 🎬 [Manipulação de grafos em Python com NetworkX](https://www.youtube.com/watch?v=PfT8_2sKReo)
- 📄 [NetworkX: Tutorial](https://networkx.org/documentation/stable/tutorial.html) (documentação oficial, em inglês)

O **NetworkX** é a caixa de ferramentas dos grafos. O que mais ajuda aqui são as perguntas sobre parentes:

```python
import networkx as nx

grafo = nx.DiGraph((quem, tarefa) for tarefa, espera in RECEITA.items() for quem in espera)
print(sorted(nx.ancestors(grafo, "cozinhar")))
print(sorted(nx.descendants(grafo, "refogar")))
print(nx.dag_longest_path(grafo))
# → ['marinar', 'picar', 'refogar']
# → ['cozinhar', 'servir']
# → ['picar', 'refogar', 'cozinhar', 'servir']
```

- **Ancestrais**: o que preciso rodar para ver este nó. Vai ser o "rodar até aqui", da semana 72.
- **Descendentes**: o que ficou velho, se este mudou. Vai ser o cache, da semana 71.
- **Caminho mais longo**: o menor tempo possível, mesmo com infinitas mãos.

`graphlib` ou NetworkX? Para só pôr em ordem, o `graphlib`: já vem com o Python. Para o resto, o NetworkX, ou dez linhas suas. Um motor que instala rápido escolhe cada dependência com carinho.

**Experimente:** a tarefa "arroz" aparece no `grafo`? E uma tarefa que não espera ninguém e que ninguém espera?

??? tip "Resposta"
    O arroz aparece, porque "servir" o espera. A solitária **some**, já que o grafo foi montado só com as ligações. Acrescente os nós com `add_nodes_from`. No editor visual, é a caixa que a pessoa soltou e ainda não ligou.

## Prática paralela F4: tipos e funções

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Pattern Matching](https://docs.python.org/pt-br/3/tutorial/controlflow.html#match-statements) (Python, em português)

Em uma fórmula, `[preco] + "abc"` é um erro. Quando avisar? Se só ao rodar, a pessoa espera dez minutos por um erro de digitação. O melhor é antes: percorra a árvore perguntando o **tipo** de cada pedaço, sem olhar nenhum dado.

```python
SOMA = {
    ("numero", "numero"): "numero",
    ("data", "numero"): "data",
}


def tipo_da_soma(a: str, b: str) -> str:
    try:
        return SOMA[a, b]
    except KeyError:
        raise TypeError(f"não sei somar {a} com {b}") from None


print(tipo_da_soma("data", "numero"))
# → data
```

Uma tabela dessas é fácil de ler, de testar e de mostrar na documentação.

**Entregável:** no `atalaia-formula-lang`, a função que dá o tipo de uma fórmula, dado o tipo das colunas, e as primeiras funções: `maiuscula`, `tamanho`, `ano`, `arredondar`, `se`. Cada função se registra com nome, tipos de entrada e tipo de saída, como o registro da semana 35. Decida, com um teste: `se(x, 1, "a")` tem que tipo? E o vazio, soma com tudo?

## 🧪 Laboratório: `dag-lab`

Tempo estimado: 5 horas.

Um executor de DAG em que cada nó é uma função do Python. É o **executor ingênuo**: sem SQL e sem pressa. Ele será o juiz do seu compilador, na semana 69.

1. Escreva `src/dag.py` e `src/executor.py`, até passar:

    ```python title="tests/test_dag.py"
    import pytest
    from dag import CicloEncontrado, grupos, ordem
    from executor import executar

    LOSANGO = {"a": [], "b": ["a"], "c": ["a"], "d": ["b", "c"]}


    def test_ninguem_roda_antes_de_quem_espera():
        posicao = {no: i for i, no in enumerate(ordem(LOSANGO))}
        for no, espera in LOSANGO.items():
            assert all(posicao[quem] < posicao[no] for quem in espera)


    def test_grupos_que_podem_rodar_juntos():
        assert grupos(LOSANGO) == [["a"], ["b", "c"], ["d"]]


    def test_o_erro_mostra_so_quem_esta_na_volta():
        com_volta = {"a": ["c"], "b": ["a"], "c": ["b"], "inocente": ["c"]}
        with pytest.raises(CicloEncontrado) as erro:
            ordem(com_volta)
        assert set(erro.value.nos) == {"a", "b", "c"}


    def test_dependencia_que_nao_existe():
        with pytest.raises(KeyError, match="fantasma"):
            ordem({"a": ["fantasma"]})


    def test_vazio():
        assert ordem({}) == []


    def test_executa_e_passa_os_resultados_na_ordem_das_entradas():
        funcoes = {
            "a": lambda: [3, 1, 2],
            "b": sorted,
            "c": len,
            "d": lambda lista, tamanho: (lista, tamanho),
        }
        assert executar(LOSANGO, funcoes)["d"] == ([1, 2, 3], 3)


    def test_quando_um_falha_os_seguintes_sao_pulados():
        def quebrar(_):
            raise RuntimeError("ops")

        resultado = executar(
            LOSANGO | {"e": ["a"]},
            {"a": lambda: 1, "b": quebrar, "c": str, "d": print, "e": str},
        )
        assert isinstance(resultado["b"], RuntimeError)
        assert "d" not in resultado
        assert resultado["c"] == resultado["e"] == "1"
    ```

    ??? tip "Pista: por que listas, e não conjuntos?"
        Em uma junção, a entrada da esquerda não é a mesma da direita. A ordem faz parte do grafo.

    ??? tip "Pista: a dependência fantasma"
        O `graphlib` aceita sem reclamar: ele cria o nó que falta. Confira antes.

2. Exercício do paralelo: ponha um `time.sleep(1)` em `b` e `c`, e use um `ThreadPoolExecutor`. O losango deve levar 1 segundo, e não 2.
3. No README, desenhe o losango em **Mermaid**. O GitHub mostra o desenho.
