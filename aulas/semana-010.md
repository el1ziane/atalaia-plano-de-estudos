Esta semana não tem assunto novo pesado. O trabalho é juntar o que você já sabe em uma ferramenta que outra pessoa consiga usar.

## Estruturar um projeto

- 🎬 [Entendendo o arquivo pyproject.toml](https://www.youtube.com/watch?v=6p1HKaHrk0Y) (aula longa)
- 📄 [src layout vs flat layout](https://packaging.python.org/en/latest/discussions/src-layout-vs-flat-layout/) (guia oficial de empacotamento, em inglês)

Separe por responsabilidade. Quando cada arquivo tem um motivo só para mudar, você acha as coisas e testa sem esforço:

```text
csv-doctor/
├── pyproject.toml
├── README.md
├── CHANGELOG.md
├── exemplos/          # CSVs com defeitos
├── src/csv_doctor/
│   ├── __init__.py
│   ├── leitura.py     # abre o arquivo
│   ├── verificacoes.py # encontra problemas
│   └── cli.py         # conversa com a pessoa
└── tests/
```

A pasta `src/` obriga os testes a usar o pacote **instalado**, como quem usa a ferramenta faria. Isso revela arquivos esquecidos.

O comando `uv init --package csv-doctor` já cria essa base. O nome do projeto usa hífen, e o do pacote, `_`, porque hífen não pode aparecer em um `import`.

## Linha de comando com `argparse`

- 🎬 [Python e argparse: do zero a uma CLI profissional](https://www.youtube.com/watch?v=Ad6934NXn4A)
- 📄 [Tutorial de argparse](https://docs.python.org/pt-br/3/howto/argparse.html) (documentação oficial, em português)

O `sys.argv` entrega textos crus. O `argparse` confere os argumentos, converte os tipos e escreve o `--help` por você:

<!-- rodar -->
```python
import argparse

parser = argparse.ArgumentParser(description="Encontra problemas em arquivos CSV.")
parser.add_argument("arquivo", help="caminho do CSV")
parser.add_argument("--separador", default=",", help="padrão: vírgula")

args = parser.parse_args(["pedidos.csv", "--separador", ";"])
print(args.arquivo, args.separador)  # → pedidos.csv ;
```

No programa de verdade, chame `parser.parse_args()` sem a lista, e ele lê o terminal.

## Mensagens que ajudam

- 🎬 [Python e argparse: do zero a uma CLI profissional](https://www.youtube.com/watch?v=Ad6934NXn4A) (o mesmo do tópico anterior)
- 📄 [Redirecionamento de erros e encerramento do programa](https://docs.python.org/pt-br/3/tutorial/stdlib.html#error-output-redirection-and-program-termination) (tutorial oficial, em português)

Uma boa mensagem diz **o que houve, onde e o que fazer**:

| Ruim | Boa |
|---|---|
| `Erro!` | `Linha 7: esperava 4 colunas e achei 3. Confira se falta um separador.` |
| `UnicodeDecodeError...` | `O arquivo não está em UTF-8. Tente --codificacao latin-1.` |

Programas também falam com outros programas, por um número de saída: **0 quer dizer sucesso**, qualquer outro quer dizer problema. Se o `csv-doctor` sair com 1 quando achar defeitos, um fluxo automático pode parar antes de usar o arquivo ruim.

## Detectar tipos misturados

- 🎬 [Sets em Python (conjuntos)](https://www.youtube.com/watch?v=MGGGgrtlu4o) (revisão: aqui o conjunto guarda os tipos encontrados)
- 📄 [Tratamento de exceções](https://docs.python.org/pt-br/3/tutorial/errors.html#handling-exceptions) (tutorial oficial, em português)

Tudo chega do CSV como texto. Para descobrir o tipo, tente converter:

<!-- rodar -->
```python
def tipo_de(valor):
    for nome, conversor in (("inteiro", int), ("decimal", float)):
        try:
            conversor(valor)
            return nome
        except ValueError:
            pass
    return "texto"

coluna = ["10", "20", "vinte"]
print(sorted({tipo_de(v) for v in coluna}))  # → ['inteiro', 'texto']
```

Uma coluna com `inteiro` e `texto` ao mesmo tempo merece um aviso. Pense nos casos de fronteira: `inteiro` com `decimal` é problema? E o CEP `01310-100`, que tem números, mas não é número? A ferramenta aponta; quem conhece o dado decide.

## Detectar duplicados e linhas malformadas

- 🎬 [Aprenda Python do zero absoluto, parte "Listas"](https://www.youtube.com/watch?v=XGtNomRje6o&t=4361s) (revisão)
- 📄 [Módulo `csv`](https://docs.python.org/pt-br/3/library/csv.html) (documentação oficial, em português)

Para achar repetidos sem comparar todos com todos, guarde o que já viu em um conjunto. Listas não podem entrar em conjuntos, mas tuplas podem:

<!-- rodar -->
```python
linhas = [["1", "ana"], ["2", "bia"], ["1", "ana"]]
vistas = set()
for numero, linha in enumerate(linhas, start=2):
    chave = tuple(linha)
    if chave in vistas:
        print("Linha repetida:", numero)  # → Linha repetida: 4
    vistas.add(chave)
```

A contagem começa em 2 porque a linha 1 do arquivo é o cabeçalho. Se houver quebras de linha dentro de aspas, use `leitor.line_num`, que acompanha a linha real do arquivo.

Para linhas malformadas, use `csv.reader` e compare `len(linha)` com o número de colunas do cabeçalho.

## Testar com exemplos pequenos

- 🎬 [Testes unitários em Python com pytest: guia prático](https://www.youtube.com/watch?v=i82yiSj6wIA)
- 📄 [Get Started](https://docs.pytest.org/en/stable/getting-started.html) (documentação do pytest, em inglês)

Para cada verificação, escreva três testes: um caso **com** o defeito, um **sem** e um de fronteira, como o arquivo só com cabeçalho. Um detector que grita sempre passa no primeiro teste; é o segundo que prova que ele sabe ficar quieto.

## 🧪 Laboratório: `csv-doctor`

Tempo estimado: 8 horas. Este é o repositório que você vai mostrar primeiro.

1. Crie o repositório `csv-doctor` no GitHub, clone e rode dentro dele:

    ```bash
    uv init --package --name csv-doctor
    ```

2. Combine o formato do resultado: cada verificação devolve uma lista de textos, e lista vazia quer dizer "nada encontrado".
3. Escreva os testes antes de cada verificação:

    ```python title="tests/test_verificacoes.py"
    from csv_doctor.verificacoes import duplicadas, malformadas, nulos, tipos_misturados

    CABECALHO = ["id", "valor"]

    assert nulos(CABECALHO, [["1", "10"]]) == []
    assert nulos(CABECALHO, [["1", ""], ["2", " "]]) == ["valor: 2 vazios"]

    assert duplicadas(CABECALHO, [["1", "a"], ["2", "a"]]) == []
    assert duplicadas(CABECALHO, [["1", "a"], ["1", "a"]]) == ["linha 3: repetida"]

    assert malformadas(CABECALHO, [["1", "a"]]) == []
    assert malformadas(CABECALHO, [["1"]]) == ["linha 2: 1 coluna(s), esperava 2"]

    assert tipos_misturados(CABECALHO, [["1", "10"], ["2", "20"]]) == []
    assert tipos_misturados(CABECALHO, [["1", "10"], ["2", "dez"]]) == ["valor: inteiro, texto"]

    for verificacao in (nulos, duplicadas, malformadas, tipos_misturados):
        assert verificacao(CABECALHO, []) == []

    print("Todos os testes passaram.")
    ```

    Rode com `uv run tests/test_verificacoes.py`.

4. Faça uma verificação por commit: nulos, duplicadas, malformadas e tipos misturados.
5. Escreva `cli.py` com `argparse`. Saia com código 1 quando houver problemas.
6. Crie 5 arquivos em `exemplos/`, um por defeito e um limpo.
7. No README, mostre um relatório real, explique como instalar e liste os próximos passos.
8. Peça para alguém seguir o README sem a sua ajuda. Conserte o que a pessoa não entendeu.
9. Escreva o `CHANGELOG.md` e publique com a tag `v0.1.0` e uma Release.

??? tip "Dica para começar"
    ```python
    def nulos(cabecalho, linhas):
        problemas = []
        for posicao, coluna in enumerate(cabecalho):
            vazios = sum(
                1 for linha in linhas
                if posicao < len(linha) and linha[posicao].strip() == ""
            )
            if vazios:
                problemas.append(f"{coluna}: {vazios} vazios")
        return problemas

    print(nulos(["id", "valor"], [["1", ""], ["2", " "]]))  # → ['valor: 2 vazios']
    ```

??? success "As quatro verificações (abra só depois de tentar)"
    ```python title="src/csv_doctor/verificacoes.py"
    def _tipo(valor):
        for nome, conversor in (("inteiro", int), ("decimal", float)):
            try:
                conversor(valor)
                return nome
            except ValueError:
                pass
        return "texto"


    def _valores(linhas, posicao):
        return [linha[posicao] for linha in linhas if posicao < len(linha)]


    def nulos(cabecalho, linhas):
        """Conta valores vazios por coluna."""
        problemas = []
        for posicao, coluna in enumerate(cabecalho):
            vazios = sum(1 for v in _valores(linhas, posicao) if v.strip() == "")
            if vazios:
                problemas.append(f"{coluna}: {vazios} vazios")
        return problemas


    def duplicadas(cabecalho, linhas):
        """Aponta linhas idênticas a uma anterior."""
        vistas, problemas = set(), []
        for numero, linha in enumerate(linhas, start=2):
            chave = tuple(linha)
            if chave in vistas:
                problemas.append(f"linha {numero}: repetida")
            vistas.add(chave)
        return problemas


    def malformadas(cabecalho, linhas):
        """Aponta linhas com número errado de colunas."""
        return [
            f"linha {numero}: {len(linha)} coluna(s), esperava {len(cabecalho)}"
            for numero, linha in enumerate(linhas, start=2)
            if len(linha) != len(cabecalho)
        ]


    def tipos_misturados(cabecalho, linhas):
        """Aponta colunas com mais de um tipo, sem contar os vazios."""
        problemas = []
        for posicao, coluna in enumerate(cabecalho):
            tipos = {_tipo(v) for v in _valores(linhas, posicao) if v.strip()}
            if len(tipos) > 1:
                problemas.append(f"{coluna}: {', '.join(sorted(tipos))}")
        return problemas
    ```

**Desafio extra:** gere um CSV sintético com 1 milhão de linhas e meça o tempo com `time.perf_counter()`. Guarde o número: na semana 30, você vai compará-lo com o DuckDB.
