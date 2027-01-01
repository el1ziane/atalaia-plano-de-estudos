Um valor por variável não basta quando você tem mil contatos. As coleções guardam muitos valores, e escolher a certa deixa o programa mais simples e mais rápido.

| Preciso de... | Use | Exemplo |
|---|---|---|
| Ordem, e posso repetir | Lista | `[10, 20, 20]` |
| Um registro que não muda | Tupla | `("SP", 11)` |
| Achar pelo nome | Dicionário | `{"ana": "9999-0000"}` |
| Sem repetidos | Conjunto | `{10, 20}` |

## Listas

- 🎬 [Aprenda Python do zero absoluto, parte "Listas"](https://www.youtube.com/watch?v=XGtNomRje6o&t=4361s)
- 📄 [Mais sobre listas](https://docs.python.org/pt-br/3/tutorial/datastructures.html#more-on-lists) (tutorial oficial, em português)

A contagem das posições começa em **zero**, e posições negativas contam do fim:

<!-- rodar -->
```python
precos = [30, 10, 20]
precos.append(40)
print(precos[0], precos[-1])  # → 30 40
print(len(precos))            # → 4
```

Para percorrer, use `for preco in precos`. Se também precisar da posição, `enumerate` entrega os dois:

<!-- rodar -->
```python
for posicao, nome in enumerate(["ana", "bia"], start=1):
    print(posicao, nome)
# → 1 ana
# → 2 bia
```

**Experimente:** o que acontece com `precos[4]` em uma lista de 4 itens?

??? tip "Resposta"
    `IndexError`. As posições vão de 0 a 3.

## Tuplas

- 🎬 [Aprenda Python do zero absoluto, parte "Tuplas"](https://www.youtube.com/watch?v=XGtNomRje6o&t=5122s)
- 📄 [Tuplas e sequências](https://docs.python.org/pt-br/3/tutorial/datastructures.html#tuples-and-sequences) (tutorial oficial, em português)

A tupla é uma sequência que não pode ser alterada. Serve para coisas que andam juntas, como cidade e estado, e permite "desempacotar":

<!-- rodar -->
```python
local = ("Recife", "PE")
cidade, estado = local
print(f"{cidade}/{estado}")  # → Recife/PE
```

## Dicionários

- 🎬 [Aprenda Python do zero absoluto, parte "Dicionários"](https://www.youtube.com/watch?v=XGtNomRje6o&t=5391s)
- 🎬 [Dicionários e estruturas de dados](https://www.youtube.com/watch?v=fYEQ1hH87Io)
- 📄 [Dicionários](https://docs.python.org/pt-br/3/tutorial/datastructures.html#dictionaries) (tutorial oficial, em português)

O dicionário liga uma **chave** a um **valor**, como uma agenda liga um nome a um telefone:

<!-- rodar -->
```python
agenda = {"ana": "11 99999-0000"}
agenda["bia"] = "21 98888-0000"
print(agenda["ana"])                  # → 11 99999-0000
print(agenda.get("caio", "não tem"))  # → não tem
print("bia" in agenda)                # → True
```

`agenda["caio"]` daria `KeyError`; o `get` devolve um valor reserva.

**Por que é rápido?** Em uma lista, achar "bia" exige olhar item por item. O dicionário calcula a partir da chave o lugar onde ela deve estar e vai direto. Com milhões de itens, a diferença é enorme; na leitura C1 da semana 12 você vai medir.

**Experimente:** conte quantas vezes cada letra aparece em "banana" usando um dicionário.

??? tip "Resposta"
    <!-- rodar -->
    ```python
    contagem = {}
    for letra in "banana":
        contagem[letra] = contagem.get(letra, 0) + 1
    print(contagem)  # → {'b': 1, 'a': 3, 'n': 2}
    ```

## Conjuntos

- 🎬 [Sets em Python (conjuntos)](https://www.youtube.com/watch?v=MGGGgrtlu4o)
- 📄 [Conjuntos](https://docs.python.org/pt-br/3/tutorial/datastructures.html#sets) (tutorial oficial, em português)

O conjunto guarda cada valor uma vez só e responde bem a perguntas de comparação:

<!-- rodar -->
```python
esperadas = {"id", "nome", "valor"}
recebidas = {"id", "nome", "preco"}
print(sorted(esperadas - recebidas))  # → ['valor']
print(sorted(recebidas - esperadas))  # → ['preco']
print(sorted(esperadas & recebidas))  # → ['id', 'nome']
```

Isto já é um teste de qualidade: descobrir quais colunas faltam em um arquivo. O `sorted` está ali porque o conjunto não garante ordem. Para criar um conjunto vazio, use `set()`, pois `{}` cria um dicionário.

## Compreensões

- 🎬 [Entenda compreensão de lista no Python](https://www.youtube.com/watch?v=fTZKQ8xpb50)
- 📄 [Compreensões de lista](https://docs.python.org/pt-br/3/tutorial/datastructures.html#list-comprehensions) (tutorial oficial, em português)

É um jeito curto de criar uma coleção a partir de outra. Leia da seguinte forma: "quero **isto**, para cada item, **se** a condição valer".

<!-- rodar -->
```python
precos = [5, 120, 80]
com_taxa = [p * 2 for p in precos if p >= 80]
print(com_taxa)  # → [240, 160]
```

Se precisar de duas condições e três contas, volte ao `for` comum. O objetivo é ficar mais claro, não mais curto.

## Ordenar e contar: `sorted` e `Counter`

- 🎬 [Aprenda Python do zero absoluto, parte "Métodos de dicionários"](https://www.youtube.com/watch?v=XGtNomRje6o&t=5814s)
- 📄 [Ordenação](https://docs.python.org/pt-br/3/howto/sorting.html) e [`collections.Counter`](https://docs.python.org/pt-br/3/library/collections.html#collections.Counter) (documentação oficial, em português)

<!-- rodar -->
```python
from collections import Counter

ufs = ["SP", "RJ", "SP", "PE", "SP", "RJ"]
print(Counter(ufs).most_common(2))  # → [('SP', 3), ('RJ', 2)]

pessoas = [("Ana", 31), ("Bia", 25)]
print(sorted(pessoas, key=lambda p: p[1]))  # → [('Bia', 25), ('Ana', 31)]
```

`lambda p: p[1]` é uma função pequena e sem nome: recebe `p` e devolve o segundo item. Ela diz ao `sorted` **por qual valor** ordenar.

## Quando a cópia não é cópia

- 🎬 [Your Lists Are Being Copied Wrong in Python](https://www.youtube.com/watch?v=pyZmtVB7ofY)
- 📄 [Módulo `copy`](https://docs.python.org/pt-br/3/library/copy.html) (documentação oficial, em português)

Lembre: variável é um nome ligado a um valor. Com `b = a`, você cria um **segundo nome para a mesma lista**:

<!-- rodar -->
```python
a = [1, 2]
b = a
c = a.copy()
b.append(3)
print(a)  # → [1, 2, 3]
print(c)  # → [1, 2]
```

O `copy` copia só a camada de fora. Se houver listas dentro da lista, elas continuam compartilhadas, e aí entra o `copy.deepcopy`.

**Experimente:** antes de rodar, diga o que aparece: `x = [[1], [2]]`, `y = x.copy()`, `y[0].append(9)`, `print(x)`.

??? tip "Resposta"
    `[[1, 9], [2]]`. A lista de fora é nova, mas a lista `[1]` de dentro é a mesma nas duas.

## 🧪 Laboratório: `py-04-agenda-contatos`

Tempo estimado: 5 horas.

1. Crie e clone o repositório.
2. Decida antes de programar: a chave será o nome? O que fazer com duas pessoas de mesmo nome? Escreva a decisão no README.
3. Em `agenda.py`, escreva três funções **sem `print` e sem `input`**: `adicionar(agenda, nome, telefone)`, `buscar(agenda, parte)` e `remover(agenda, nome)`.
4. Teste as funções com `assert` antes de fazer o menu:

    ```python title="tests/test_agenda.py"
    from agenda import adicionar, buscar, remover

    agenda = {}
    assert adicionar(agenda, "Ana Lima", "11 99999-0000") is True
    assert adicionar(agenda, "  ana lima ", "11 90000-0000") is False
    assert len(agenda) == 1
    assert buscar(agenda, "LIMA") == [("ana lima", "11 99999-0000")]
    assert buscar(agenda, "zzz") == []
    assert remover(agenda, "Ana Lima") is True
    assert remover(agenda, "Ana Lima") is False
    print("Todos os testes passaram.")
    ```

    Rode com `uv run python -m tests.test_agenda`.

5. Faça o menu com `while True`, chamando as funções. Coloque-o dentro de `def main():` e termine o arquivo assim, para o menu não abrir durante os testes:

    ```python
    def main():
        print("menu")

    if __name__ == "__main__":
        main()
    ```

6. Copie uma sessão de uso para `exemplos/sessao.md` e publique com a tag `v0.1.0`.

??? tip "Dica para os nomes repetidos"
    Crie uma função `normalizar(nome)` que tira espaços das pontas e passa para minúsculas, e use-a nas três operações.

??? success "Uma solução completa (abra só depois de tentar)"
    ```python title="agenda.py"
    def normalizar(nome):
        return " ".join(nome.split()).lower()


    def adicionar(agenda, nome, telefone):
        """Guarda o contato. Devolve False se o nome já existir."""
        chave = normalizar(nome)
        if chave in agenda:
            return False
        agenda[chave] = telefone
        return True


    def buscar(agenda, parte):
        """Devolve os contatos cujo nome contém o trecho, em ordem."""
        procurado = normalizar(parte)
        return sorted((nome, fone) for nome, fone in agenda.items() if procurado in nome)


    def remover(agenda, nome):
        """Apaga o contato. Devolve False se ele não existir."""
        return agenda.pop(normalizar(nome), None) is not None
    ```
