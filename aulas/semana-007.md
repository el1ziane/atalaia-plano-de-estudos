Esta é a semana em que você começa a trabalhar com dados de verdade: ler um arquivo, entender o que veio e guardar o resultado.

## Ler e gravar arquivos

- 🎬 [Como criar, ler e escrever arquivos com Python](https://www.youtube.com/watch?v=UCOJWSnKCT0)
- 📄 [Lendo e escrevendo arquivos](https://docs.python.org/pt-br/3/tutorial/inputoutput.html#reading-and-writing-files) (tutorial oficial, em português)

<!-- rodar -->
```python
with open("notas.txt", "w", encoding="utf-8") as arquivo:
    arquivo.write("ana;8\n")
    arquivo.write("bia;9\n")

with open("notas.txt", encoding="utf-8") as arquivo:
    for linha in arquivo:
        print(linha.strip())
# → ana;8
# → bia;9
```

O `with` fecha o arquivo sozinho, mesmo se der erro no meio. O modo `"w"` **apaga o conteúdo anterior**; `"a"` acrescenta no fim; sem modo, só lê.

O `for` lê **uma linha por vez**. Assim, um arquivo maior que a memória também funciona, o que não acontece quando você carrega tudo com `read()`.

## Caminhos com `pathlib`

- 🎬 [Manipulando caminhos, pastas e arquivos com pathlib](https://www.youtube.com/watch?v=T17BTNKBeJY)
- 🎬 [pathlib: Live de Python 199](https://www.youtube.com/watch?v=E_hox7iZjOE) (aula longa, para aprofundar)
- 📄 [Módulo `pathlib`](https://docs.python.org/pt-br/3/library/pathlib.html) (documentação oficial, em português)

`Path` representa um caminho e funciona igual em Windows, Mac e Linux. O sinal `/` junta as partes:

<!-- rodar -->
```python
from pathlib import Path

pasta = Path("saida")
pasta.mkdir(exist_ok=True)
arquivo = pasta / "resumo.txt"
arquivo.write_text("pronto", encoding="utf-8")
print(arquivo.exists(), arquivo.suffix, arquivo.stem)  # → True .txt resumo
```

Nunca escreva no código um caminho como `C:\Users\Ana\...`: ele só existe no seu computador.

## Receber o arquivo pelo terminal: `sys.argv`

- 🎬 [Argumentos via linha de comando, parte 1](https://www.youtube.com/watch?v=RpUaZSOtbwY)
- 📄 [Argumentos de linha de comando](https://docs.python.org/pt-br/3/tutorial/stdlib.html#command-line-arguments) (tutorial oficial, em português)

Em `python leitor_csv.py pedidos.csv`, tudo depois de `python` chega ao programa em uma lista de textos chamada `sys.argv`. A posição 0 é o nome do programa, e a 1 é o primeiro argumento.

```python
import sys

if len(sys.argv) != 2:
    print("Uso: python leitor_csv.py ARQUIVO")
else:
    print("Vou ler", sys.argv[1])
```

## CSV

- 🎬 [Como ler e criar arquivos CSV com Python](https://www.youtube.com/watch?v=huxF43B5_U4)
- 📄 [Módulo `csv`](https://docs.python.org/pt-br/3/library/csv.html) (documentação oficial, em português)

CSV parece simples: valores separados por vírgula. Dá vontade de usar `linha.split(",")`, mas isso quebra quando o valor contém uma vírgula entre aspas:

<!-- rodar -->
```python
import csv
import io

texto = 'id,cidade\n1,"São Paulo, SP"\n2,\n'
print(texto.splitlines()[1].split(","))   # → ['1', '"São Paulo', ' SP"']

leitor = csv.DictReader(io.StringIO(texto))
linhas = list(leitor)
print(linhas[0]["cidade"])        # → São Paulo, SP
print(linhas[1]["cidade"] == "")  # → True
```

O `io.StringIO` finge ser um arquivo, o que é prático para treinar. Três fatos para guardar:

1. **Tudo chega como texto**, inclusive números. Converter é trabalho seu.
2. Um valor vazio chega como `""`; se a linha tiver colunas a menos, o que falta chega como `None`.
3. Com arquivo de verdade, abra com `newline=""`, como a documentação recomenda. Isso evita problemas com quebras de linha dentro de aspas.

## CSV à brasileira

- 🎬 [Como ler e criar arquivos CSV com Python](https://www.youtube.com/watch?v=huxF43B5_U4) (o mesmo do tópico anterior; a parte brasileira está no texto abaixo)
- 📄 [Parâmetros de formatação do `csv`](https://docs.python.org/pt-br/3/library/csv.html#dialects-and-formatting-parameters) (documentação oficial, em português)

Como no Brasil a vírgula separa os centavos, muitas planilhas exportam colunas separadas por `;`. É preciso avisar o leitor e converter os números:

<!-- rodar -->
```python
import csv
import io

texto = "produto;preco\ncaneta;1.234,50\n"
linha = next(csv.DictReader(io.StringIO(texto), delimiter=";"))
preco = float(linha["preco"].replace(".", "").replace(",", "."))
print(preco)  # → 1234.5
```

A ordem importa: primeiro tire os pontos de milhar, depois troque a vírgula. E só faça isso se tiver certeza de que o arquivo usa o padrão brasileiro. No padrão americano, `1.234` viraria mil duzentos e trinta e quatro.

## Codificação: de onde vem o `Ã§`

- 🎬 [O que é codificação de caracteres? ASCII, Latin, Unicode e UTF-8](https://www.youtube.com/watch?v=q5teAs_158o)
- 📄 [Unicode HOWTO](https://docs.python.org/pt-br/3/howto/unicode.html) (documentação oficial, parte em português e parte em inglês)

Um arquivo guarda só números de 0 a 255, chamados *bytes*. A **codificação** é a tabela que diz qual número vira qual letra. Em UTF-8, o `ç` ocupa dois bytes; em Latin-1, ocupa um. Se você grava com uma tabela e lê com outra, a letra sai trocada:

<!-- rodar -->
```python
dados = "ação".encode("utf-8")
print(dados.decode("latin-1"))  # → aÃ§Ã£o
print(dados.decode("utf-8"))    # → ação
```

No caminho contrário, ler Latin-1 como UTF-8 costuma dar `UnicodeDecodeError`, o que é melhor: o erro aparece na hora. O Latin-1 aceita qualquer byte, e por isso **ler sem erro não prova que leu certo**.

## JSON

- 🎬 [Como trabalhar com dados JSON em Python: leitura, escrita e consumo de APIs](https://www.youtube.com/watch?v=z04UFxhm2w8)
- 📄 [Gravando dados estruturados com `json`](https://docs.python.org/pt-br/3/tutorial/inputoutput.html#saving-structured-data-with-json) (tutorial oficial, em português)

O JSON guarda listas e dicionários em texto, e quase toda linguagem sabe ler.

<!-- rodar -->
```python
import json

resumo = {"linhas": 3, "nulos": {"preço": 1}, "aprovado": False, "nota": None}
texto = json.dumps(resumo, ensure_ascii=False)
print(texto)  # → {"linhas": 3, "nulos": {"preço": 1}, "aprovado": false, "nota": null}
print(json.loads(texto) == resumo)  # → True
```

`ensure_ascii=False` mantém os acentos legíveis. Para arquivos, use `json.dump` e `json.load`, sem o "s" final. O `indent=2` deixa o arquivo bonito para pessoas.

## Datas

- 🎬 [Datetime: manipulando datas com Python](https://www.youtube.com/watch?v=oIwRnMT6A6o)
- 🎬 [Datetime: Live de Python 203](https://www.youtube.com/watch?v=BImF-dZYass) (aula longa, para aprofundar)
- 📄 [Módulo `datetime`](https://docs.python.org/pt-br/3/library/datetime.html) (documentação oficial, em português)

`03/04/2026` é 3 de abril no Brasil e 4 de março nos Estados Unidos. Guarde sempre no formato ISO, ano-mês-dia: ele não tem dúvida e fica em ordem certa até como texto.

<!-- rodar -->
```python
from datetime import date, datetime

data = datetime.strptime("03/04/2026", "%d/%m/%Y").date()
print(data.isoformat())               # → 2026-04-03
print((date(2026, 4, 10) - data).days)  # → 7
```

`strptime` **lê** um texto e devolve uma data; `strftime` faz o contrário.

## 🧪 Laboratório: `py-05-leitor-csv`

Tempo estimado: 5 horas.

1. Crie e clone o repositório.
2. Crie `exemplos/pedidos.csv` com este conteúdo, que tem defeitos de propósito:

    ```text title="exemplos/pedidos.csv"
    id,cliente,cidade,valor
    1,Ana,"São Paulo, SP",10.50
    2,Bia,,20.00
    3,,Recife,
    4,Caio,Belém,15.00
    ```

3. **Antes de programar**, responda à mão: quantas linhas de dados, quantas colunas e quantos vazios em cada coluna? Esse é o seu gabarito.
4. Escreva a função `analisar(caminho)`, que devolve um dicionário com `linhas`, `colunas` e `nulos`.
5. Confira com o gabarito:

    ```python title="tests/test_leitor.py"
    from leitor_csv import analisar

    r = analisar("exemplos/pedidos.csv")
    assert r["linhas"] == 4
    assert r["colunas"] == ["id", "cliente", "cidade", "valor"]
    assert r["nulos"] == {"id": 0, "cliente": 1, "cidade": 1, "valor": 1}
    print("Todos os testes passaram.")
    ```

    Rode com `uv run python -m tests.test_leitor`.

6. Receba o caminho pelo terminal e grave o relatório em JSON.
7. Teste com um segundo CSV, de colunas diferentes, **sem mudar o código**.
8. Publique com a tag `v0.1.0`.

??? tip "Dica"
    Comece o dicionário de nulos com zero para cada nome em `leitor.fieldnames`. Depois, para cada linha e coluna, some 1 quando o valor for `None` ou só tiver espaços.

??? success "Uma solução completa (abra só depois de tentar)"
    ```python title="leitor_csv.py"
    import csv
    import json
    import sys
    from pathlib import Path


    def analisar(caminho, separador=","):
        """Conta linhas, colunas e valores vazios de um CSV."""
        with open(caminho, encoding="utf-8", newline="") as arquivo:
            leitor = csv.DictReader(arquivo, delimiter=separador)
            colunas = leitor.fieldnames or []
            nulos = {coluna: 0 for coluna in colunas}
            linhas = 0
            for linha in leitor:
                linhas += 1
                for coluna in colunas:
                    valor = linha[coluna]
                    if valor is None or valor.strip() == "":
                        nulos[coluna] += 1
        return {"linhas": linhas, "colunas": colunas, "nulos": nulos}


    def main():
        if len(sys.argv) != 2:
            print("Uso: python leitor_csv.py ARQUIVO")
            return
        entrada = Path(sys.argv[1])
        relatorio = json.dumps(analisar(entrada), ensure_ascii=False, indent=2)
        entrada.with_suffix(".relatorio.json").write_text(relatorio, encoding="utf-8")
        print(relatorio)


    if __name__ == "__main__":
        main()
    ```

**Desafio extra:** aceite um segundo argumento com o separador e teste com um CSV que use `;`.
