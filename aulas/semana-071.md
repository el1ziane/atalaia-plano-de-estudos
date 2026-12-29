A pessoa muda **uma** caixa e clica em Executar. Refazer as outras vinte é desperdício. Guardar o que já foi feito é fácil. Difícil é ter certeza de que o guardado **ainda vale**.

O exemplo desta semana é o caldo da cozinha: dá para usar o de ontem, se nada mudou na receita.

## A impressão digital: hash

- 🎬 [hashlib: algoritmos de hash em Python](https://www.youtube.com/watch?v=RXWTvI7kBeU)
- 📄 [hashlib](https://docs.python.org/pt-br/3/library/hashlib.html) (Python, em português)

Um ***hash*** transforma qualquer conteúdo em um código curto, de tamanho fixo. O mesmo conteúdo dá sempre o mesmo código, e uma vírgula a mais muda tudo:

```python
import hashlib


def digital(texto: str) -> str:
    return hashlib.sha256(texto.encode()).hexdigest()[:12]


print(digital("sal: 1 colher"), digital("sal: 1 colher"))
print(digital("sal: 2 colheres"))
# → 3b0799d26c28 3b0799d26c28
# → 4dbd09658304
```

Não use o `hash()` do Python para isso. Para textos, ele muda **a cada execução** do programa, de propósito, por segurança. O cache de ontem nunca seria achado.

Para uma configuração, há um cuidado: dois dicionários iguais podem estar escritos em ordem diferente. Escreva sempre do mesmo jeito antes:

```python
import json


def digital_da_receita(receita: dict) -> str:
    return digital(json.dumps(receita, sort_keys=True, ensure_ascii=False, separators=(",", ":")))


print(digital_da_receita({"sal": 1, "agua": 2}) == digital_da_receita({"agua": 2, "sal": 1}))
print(digital_da_receita({"sal": 1}) == digital_da_receita({"sal": 1.0}))
# → True
# → False
```

A segunda linha dá um código diferente para `1` e `1.0`. Aqui, o erro é para o lado seguro: refaz sem precisar. O perigo é o contrário.

## A chave: tudo o que muda a resposta

- 🎬 [Cache Invalidation Strategies Explained](https://www.youtube.com/watch?v=oXiCPiWBRbw)
- 📄 [Caching](https://turborepo.dev/docs/crafting-your-repository/caching) (Turborepo, em inglês)

O que entra na chave de um nó? **Tudo o que pode mudar o resultado dele**, e nada mais:

| Entra | Por quê |
|---|---|
| A configuração do nó | Mudou o filtro, muda a saída |
| A chave de cada entrada, **na ordem** | Mudou o começo, muda o fim |
| A versão do código do nó | Você consertou um defeito nele |
| A versão do dado na origem | Chegou linha nova |
| Data de hoje, fuso, semente | Se o nó usa |

E **fora**: posição da caixa, título e cor. Com eles dentro, arrastar uma caixa refaz tudo.

O pulo do gato está na segunda linha. Como a chave de um nó inclui a chave dos anteriores, a mudança **escorre** sozinha:

```python
def chaves(receita: dict[str, tuple[str, list[str]]]) -> dict[str, str]:
    prontas: dict[str, str] = {}
    for nome, (preparo, entradas) in receita.items():  # já em ordem topológica
        prontas[nome] = digital(json.dumps([preparo, [prontas[e] for e in entradas]]))
    return prontas


antes = {
    "caldo": ("ferver ossos", []),
    "legumes": ("picar fino", []),
    "sopa": ("juntar", ["caldo", "legumes"]),
    "prato": ("servir", ["sopa"]),
}
depois = antes | {"legumes": ("picar grosso", [])}
a, b = chaves(antes), chaves(depois)
print([nome for nome in antes if a[nome] != b[nome]])
# → ['legumes', 'sopa', 'prato']
```

O caldo ficou. Ninguém escreveu uma regra de "quem invalidar". Não se apaga nada: a chave nova simplesmente **não é encontrada**. E, se a pessoa desfizer a mudança, a chave antiga volta, e o resultado antigo está lá.

**Experimente:** você mudou "picar fino" para "picar bem fino", e o resultado saiu **igual**. A sopa precisa ser refeita?

??? tip "Resposta"
    Por esta chave, sim. Outra ideia é usar o hash do **resultado** das entradas, e não da receita delas. Aí a sopa se salva. O preço é calcular o hash de dados grandes a cada nó. Comece pela receita.

## E o dado na origem?

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [HTTP caching](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Guides/Caching) (MDN, em português)

É a parte difícil. A receita não mudou, e o mercado entregou outro peixe.

- **Um arquivo:** tamanho e data de modificação são baratos, e às vezes enganam. O hash do conteúdo é certo, e lê o arquivo todo.
- **Uma tabela do PostgreSQL:** não há uma data confiável de "última mudança". Dá para olhar a maior `atualizado_em`, mas uma linha **apagada** não aparece ali.
- **Uma API:** pergunte se ela tem `ETag`, que é justamente um hash feito por ela.

Quando não dá para saber, não finja. Mostre na tela "dados de 14h32" e um botão "Buscar de novo". Em uma ferramenta de **qualidade**, responder "tudo certo" com o dado de ontem é pior do que demorar.

**O nó que nunca deve ir para o cache:** o que envia um e-mail, grava em uma tabela ou usa a hora. Pular o cálculo é bom. Pular um **efeito** é um defeito.

## Guardar, limitar e rodar junto

- 🎬 [LRU Eviction Explained](https://www.youtube.com/watch?v=i5WMim1zc8o)
- 📄 [concurrent.futures](https://docs.python.org/pt-br/3/library/concurrent.futures.html) (Python, em português)

Cada resultado é um Parquet, com a chave no nome. Grave em um nome temporário e renomeie no fim, como na semana 12. Senão, uma queda no meio deixa um arquivo pela metade com um nome **válido**.

O disco acaba. Apague primeiro o que não é usado há mais tempo. A regra se chama **LRU**, *least recently used*:

```python
from collections import OrderedDict


class Prateleira:
    def __init__(self, cabem: int) -> None:
        self.cabem, self.potes = cabem, OrderedDict()

    def usar(self, nome: str) -> str:
        achou = nome in self.potes
        self.potes[nome] = True
        self.potes.move_to_end(nome)
        while len(self.potes) > self.cabem:
            self.potes.popitem(last=False)
        return "já tinha" if achou else "fiz agora"


prateleira = Prateleira(2)
print([prateleira.usar(p) for p in ["caldo", "molho", "caldo", "creme", "molho"]])
# → ['fiz agora', 'fiz agora', 'já tinha', 'fiz agora', 'fiz agora']
```

O molho foi refeito: quando o creme chegou, ele era o mais esquecido. Nos arquivos, conte o **tamanho**, e não a quantidade. E não apague o que a execução atual ainda vai ler.

**Ramos em paralelo.** Com o `graphlib`, da semana 67, envie cada nó pronto a um grupo de threads. Mas olhe o DuckDB: uma consulta só já usa todos os processadores. Dois ramos de SQL juntos dividem a mesma máquina, e o ganho pode ser zero. Ganha quem **espera**, como dois bancos remotos. Meça.

**Experimente:** duas execuções do mesmo fluxo começam juntas. As duas não acham a chave. O que acontece?

??? tip "Resposta"
    As duas calculam e gravam o mesmo. Com o nome temporário **único** e a troca no fim, ninguém estraga ninguém: só houve trabalho repetido. Uma trava por chave evita a repetição, e traz os problemas dela. Comece sem.

## Prática paralela F6: erros que ajudam

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Example: Autocompletion](https://codemirror.net/examples/autocompletion/) (CodeMirror, em inglês)

O Python traz uma função que acha palavras parecidas:

```python
from difflib import get_close_matches

colunas = ["preco_unitario", "quantidade", "cliente_id"]
for digitado in ["quantidad", "Preco_Unitario", "xyz"]:
    print(digitado, get_close_matches(digitado, colunas, n=1))
# → quantidad ['quantidade']
# → Preco_Unitario ['preco_unitario']
# → xyz []
```

O segundo passou por pouco. Compare tudo em minúsculas e sem acento, e devolva o nome de verdade. E quando nada é parecido, não chute: liste as colunas que existem.

**Entregável:** no `atalaia-formula-lang`, todo erro com posição, frase simples e sugestão. Depois, uma página com o **CodeMirror 6**, que completa colunas depois de `[` e funções no resto. A lista de colunas vem do esquema do nó anterior. Os nomes das funções vêm do registro da F4, para não haver duas listas.

## 🧪 Laboratório: `atalaia-node-cache`

Tempo estimado: 3 horas.

1. Uma função de chave, um cache em disco e um fluxo de brinquedo que conta quantas vezes cada nó rodou.
2. Testes mínimos:
    - rodar duas vezes: na segunda, ninguém roda;
    - mudar um nó: ele e os seguintes rodam, e o irmão não;
    - desfazer a mudança: ninguém roda;
    - trocar a esquerda pela direita em uma junção muda a chave;
    - a chave é **igual em outro processo**;
    - um arquivo de cache estragado não derruba a execução: refaz;
    - um nó que falha **não** é guardado.

    ??? tip "Pista: a chave em outro processo"
        Um teste com o valor escrito, `assert chave(no) == "3f2a…"`, avisa se você mudar o cálculo sem querer. Outro, com `subprocess` e `PYTHONHASHSEED` diferentes, pega quem usou `hash()` ou a ordem de um `set`.

3. Mostre no terminal, para cada nó: "do cache" ou "rodou", com o tempo.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-71`.

1. Escreva o `docs/cache.md` primeiro: a tabela do que entra na chave e, para cada conector, como você sabe que a origem mudou.
2. **Um conflito para resolver:** a semana 69 fundiu seis nós em uma consulta, e não há resultado de cada um para guardar. O que vai para o cache?

    ??? tip "Pista"
        Guardar tudo desfaz a fusão, e ela vale cem vezes. Pense nas fronteiras da semana 70, no fim do fluxo e nos nós que a pessoa abriu para olhar. E um nó caro no meio? Deixe a pessoa pedir: "guardar aqui".

3. Testes mínimos: os do laboratório, no motor, mais um que muda a **origem** e confere que o cache percebeu.
4. A pasta do cache guarda **dados** de verdade. Quem pode ler? Como a pessoa apaga tudo? Um `atalaia cache limpar` é pequeno e importante.
5. Na tela, mostre quais nós vieram do cache e de quando são os dados.
