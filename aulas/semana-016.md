Na semana 10, você fez uma CLI com `argparse`. Agora ela ganha comandos, cores e um jeito padronizado de dizer se deu certo. É o esqueleto do comando `atalaia`.

## Typer

- 🎬 [Criando aplicações de linha de comando com Typer, Live de Python](https://www.youtube.com/watch?v=m1_48lmAX-Y)
- 📄 [Typer](https://typer.tiangolo.com/) e [ajuda dos comandos](https://typer.tiangolo.com/tutorial/commands/help/) (documentação oficial, em inglês)

O Typer lê os type hints da sua função e monta a CLI. Cada função vira um comando; a docstring vira a ajuda.

```python title="exemplo_typer.py"
from typing import Annotated

import typer

app = typer.Typer(no_args_is_help=True)


@app.command()
def saudar(
    nome: str,
    vezes: Annotated[int, typer.Option(min=1, help="Quantas vezes repetir")] = 1,
):
    """Cumprimenta uma pessoa."""
    for _ in range(vezes):
        print(f"Olá, {nome}!")


@app.command()
def version():
    """Mostra a versão."""
    print("0.1.0")


if __name__ == "__main__":
    app()
```

```bash
uv run exemplo_typer.py saudar Ana --vezes 2
uv run exemplo_typer.py saudar --help
```

Parâmetro sem valor padrão vira **argumento** (obrigatório, pela posição). Com valor padrão, vira **opção** (com `--`). Digite `--vezes zero` e veja a mensagem de erro que você ganhou de graça.

## Rich

- 🎬 [Cores, barras de progresso e tabelas no terminal do Python](https://www.youtube.com/watch?v=GSXHpTKSONA)
- 🎬 [Rich: fazendo prints incríveis, Live de Python](https://www.youtube.com/watch?v=gadMAObZ_1Y) (para aprofundar)
- 📄 [Progress Bar](https://typer.tiangolo.com/tutorial/progressbar/) (documentação do Typer, em inglês) e [repositório do Rich](https://github.com/Textualize/rich)

O Rich desenha tabelas, cores e barras de progresso no terminal:

```python
from rich.console import Console
from rich.table import Table

tabela = Table(title="Resultado")
tabela.add_column("Check")
tabela.add_column("Falhas", justify="right")
tabela.add_row("not_null(id)", "0")
tabela.add_row("unique(id)", "[red]3[/red]")

Console().print(tabela)
```

Três cuidados de quem faz CLI para outras pessoas:

- **Cor não basta.** Escreva também "falhou" ou "passou", porque nem todo mundo enxerga a diferença, e em um arquivo de log a cor some.
- **Resultado e aviso são coisas separadas.** O resultado vai para a saída padrão; barra de progresso, avisos e logs vão para a saída de erro, com `Console(stderr=True)`. Assim, `programa > resultado.json` gera um arquivo limpo.
- **Texto de fora pode ter colchetes.** O Rich entende `[red]` como cor. Use `rich.markup.escape` em nomes de colunas e arquivos.

## Códigos de saída

- 🎬 [Build Python CLI Apps With Typer](https://www.youtube.com/watch?v=9VVYMXaZ0d4) (sobre comandos do Typer em geral; o código de saída está no texto abaixo)
- 📄 [Terminating](https://typer.tiangolo.com/tutorial/terminating/) (documentação do Typer, em inglês)

Todo programa devolve um número ao terminar. **Zero é sucesso; qualquer outro é falha.** Pessoas leem a tela, mas a CI, o Airflow e outros programas leem esse número.

```bash
uv run atalaia-cli run exemplos/ruim.csv
echo $?
```

No PowerShell, use `$LASTEXITCODE`. No Typer, saia com `raise typer.Exit(code=1)`.

Vale separar dois tipos de falha: `1` quando os dados têm problema e `2` quando o próprio programa foi usado errado. Quem recebe um alerta de madrugada precisa saber a diferença.

## Logging estruturado

- 🎬 [Como criar um Formatter JSON do zero para Python Logging, aula 11](https://www.youtube.com/watch?v=jX4Ai-ZWkj4)
- 📄 [Logging guide](https://docs.python.org/pt-br/3/howto/logging.html) (documentação oficial, parte em português)

Um log em texto é fácil para uma pessoa e difícil para um programa. No log estruturado, cada linha é um JSON, e aí dá para filtrar: "todos os erros do check `unique` de ontem".

<!-- rodar -->
```python
import json
import logging

class FormatoJson(logging.Formatter):
    def format(self, record):
        dados = {"nivel": record.levelname, "mensagem": record.getMessage()}
        dados.update(getattr(record, "extra", {}))
        return json.dumps(dados, ensure_ascii=False)

saida = logging.StreamHandler()
saida.setFormatter(FormatoJson())
log = logging.getLogger("atalaia")
log.addHandler(saida)
log.setLevel("INFO")

log.info("check terminou", extra={"extra": {"check": "unique", "falhas": 3}})
```

A linha sai assim: `{"nivel": "INFO", "mensagem": "check terminou", "check": "unique", "falhas": 3}`.

Nunca registre senhas, chaves nem o conteúdo das linhas de dados. Logs costumam ser copiados para lugares com menos proteção que o banco.

## Recursão

- 🎬 [Funções recursivas em Python](https://www.youtube.com/watch?v=0PwFwqiNfAI)
- 📄 [Funções](https://docs.python.org/pt-br/3/tutorial/controlflow.html#defining-functions) (tutorial oficial, em português: a base para entender a chamada)

Uma função recursiva chama a si mesma com um problema **menor**. Ela precisa de duas partes: o **caso base**, que para, e o **passo**, que se aproxima dele.

<!-- rodar -->
```python
def contar_arquivos(pasta):
    total = 0
    for conteudo in pasta.values():
        if conteudo is None:             # caso base: é um arquivo
            total += 1
        else:                            # passo: é uma pasta menor
            total += contar_arquivos(conteudo)
    return total

projeto = {
    "README.md": None,
    "src": {"main.py": None, "util": {"log.py": None}},
}
print(contar_arquivos(projeto))  # → 3
```

Use recursão quando os **dados** têm esse formato: pastas dentro de pastas, JSON dentro de JSON. Para repetir uma conta mil vezes, um `for` é mais simples, e o Python interrompe recursões muito profundas com `RecursionError`.

## C3: árvores e grafos

- 🎬 [Grafos: ordenação topológica](https://www.youtube.com/watch?v=ZLtLaOGbhzE)
- 📄 [Algoritmo genérico de busca em grafos](https://www.ime.usp.br/~pf/algoritmos_em_grafos/aulas/busca.html) (Paulo Feofiloff, IME-USP, em português) e [graphlib](https://docs.python.org/3/library/graphlib.html) (documentação oficial, em inglês)

Um **grafo** são pontos ligados por setas. Um workflow é um grafo: "limpar" depende de "ler", e "salvar" depende de "limpar". Se não há volta ao começo, ele se chama **DAG**, a palavra que você vai ouvir o tempo todo no Airflow.

- **BFS** (busca em largura) visita os vizinhos primeiro. Usa uma fila.
- **DFS** (busca em profundidade) segue um caminho até o fim e volta. Usa uma pilha ou recursão.
- **Ordenação topológica** põe as tarefas em uma ordem em que nenhuma roda antes do que ela precisa.

<!-- rodar -->
```python
from graphlib import CycleError, TopologicalSorter

depende_de = {"salvar": {"limpar"}, "limpar": {"ler"}, "ler": set()}
print(list(TopologicalSorter(depende_de).static_order()))  # → ['ler', 'limpar', 'salvar']

depende_de["ler"] = {"salvar"}
try:
    list(TopologicalSorter(depende_de).static_order())
except CycleError:
    print("há um ciclo: nenhuma tarefa pode começar")
# → há um ciclo: nenhuma tarefa pode começar
```

**Entrega em `algo-lab/c3-grafos`:** escreva a sua ordenação topológica sem o `graphlib`. A receita:

1. Conte de quantas tarefas cada uma depende.
2. Ponha na fila as que não dependem de ninguém.
3. Tire uma da fila, coloque no resultado e desconte 1 de quem dependia dela. Quem chegar a zero entra na fila.
4. Se sobrar tarefa fora do resultado, há um ciclo.

Teste com um caso simples, um em losango (duas tarefas dependem da mesma e se juntam depois) e um com ciclo.

??? tip "Uma solução"
    <!-- rodar -->
    ```python
    from collections import deque

    def ordenar(depende_de):
        faltam = {tarefa: len(antes) for tarefa, antes in depende_de.items()}
        seguintes = {tarefa: [] for tarefa in depende_de}
        for tarefa, antes in depende_de.items():
            for anterior in antes:
                seguintes[anterior].append(tarefa)

        fila = deque(t for t, n in faltam.items() if n == 0)
        ordem = []
        while fila:
            tarefa = fila.popleft()
            ordem.append(tarefa)
            for seguinte in seguintes[tarefa]:
                faltam[seguinte] -= 1
                if faltam[seguinte] == 0:
                    fila.append(seguinte)

        if len(ordem) != len(depende_de):
            raise ValueError("há um ciclo")
        return ordem

    losango = {"ler": [], "a": ["ler"], "b": ["ler"], "juntar": ["a", "b"]}
    print(ordenar(losango))  # → ['ler', 'a', 'b', 'juntar']
    ```

## 🧪 Laboratório: `atalaia-cli-skeleton`

Tempo estimado: 7 horas.

1. Crie o repositório, clone e rode dentro dele:

    ```bash
    uv init --package --name atalaia-cli
    uv add typer rich
    uv add --dev pytest
    ```

    No `pyproject.toml`, aponte o comando para a sua CLI:

    ```toml
    [project.scripts]
    atalaia-cli = "atalaia_cli.main:app"
    ```

2. Planeje três comandos: `version`, `init` (cria um `atalaia.yml` de exemplo, sem apagar um que já exista) e `run ARQUIVO` (procura células vazias em um CSV).
3. Escreva os testes com o `CliRunner`, que executa a CLI sem abrir outro programa:

    ```python title="tests/test_cli.py"
    import json

    import pytest
    from typer.testing import CliRunner

    from atalaia_cli.main import app

    runner = CliRunner()


    @pytest.fixture
    def csv_ruim(tmp_path):
        arquivo = tmp_path / "ruim.csv"
        arquivo.write_text("id,nome\n1,Ana\n2,\n", encoding="utf-8")
        return arquivo


    @pytest.fixture
    def csv_limpo(tmp_path):
        arquivo = tmp_path / "limpo.csv"
        arquivo.write_text("id,nome\n1,Ana\n", encoding="utf-8")
        return arquivo


    def test_ajuda_lista_os_comandos():
        resultado = runner.invoke(app, ["--help"])
        assert resultado.exit_code == 0
        for comando in ("version", "init", "run"):
            assert comando in resultado.stdout


    def test_arquivo_limpo_sai_com_zero(csv_limpo):
        assert runner.invoke(app, ["run", str(csv_limpo)]).exit_code == 0


    def test_dados_com_problema_saem_com_um(csv_ruim):
        assert runner.invoke(app, ["run", str(csv_ruim)]).exit_code == 1


    def test_arquivo_que_nao_existe_e_erro_de_uso():
        assert runner.invoke(app, ["run", "nao-existe.csv"]).exit_code == 2


    def test_json_e_so_json(csv_ruim):
        resultado = runner.invoke(app, ["run", str(csv_ruim), "--formato", "json"])
        assert json.loads(resultado.stdout) == {"id": 0, "nome": 1}


    def test_init_nao_apaga_o_que_existe(tmp_path, monkeypatch):
        monkeypatch.chdir(tmp_path)
        assert runner.invoke(app, ["init"]).exit_code == 0
        (tmp_path / "atalaia.yml").write_text("meu", encoding="utf-8")
        assert runner.invoke(app, ["init"]).exit_code == 2
        assert (tmp_path / "atalaia.yml").read_text(encoding="utf-8") == "meu"
    ```

4. Implemente um comando por commit.
5. Acrescente o log em JSON em `log.py`, ligado por uma opção `--verbose`. Confira que ele vai para a saída de erro e que o teste do JSON continua passando.
6. Coloque a saída do `--help` e uma captura de tela no README.
7. Publique com a tag `v0.1.0`.

??? success "Uma solução para `main.py` (abra só depois de tentar)"
    ```python title="src/atalaia_cli/main.py"
    import csv
    import json
    from enum import StrEnum
    from pathlib import Path
    from typing import Annotated

    import typer
    from rich.console import Console
    from rich.markup import escape
    from rich.table import Table

    app = typer.Typer(no_args_is_help=True, help="Vigia a qualidade dos seus dados.")
    tela = Console()
    avisos = Console(stderr=True)

    EXEMPLO = "arquivo: vendas.csv\nchecks:\n  - tipo: not_null\n    coluna: id\n"


    class Formato(StrEnum):
        TABELA = "tabela"
        JSON = "json"


    def contar_vazios(arquivo: Path) -> dict[str, int]:
        with arquivo.open(encoding="utf-8", newline="") as f:
            leitor = csv.DictReader(f)
            vazios = {coluna: 0 for coluna in leitor.fieldnames or []}
            for linha in leitor:
                for coluna in vazios:
                    if not (linha[coluna] or "").strip():
                        vazios[coluna] += 1
        return vazios


    @app.command()
    def version() -> None:
        """Mostra a versão."""
        print("0.1.0")


    @app.command()
    def init() -> None:
        """Cria um atalaia.yml de exemplo."""
        destino = Path("atalaia.yml")
        try:
            with destino.open("x", encoding="utf-8") as f:
                f.write(EXEMPLO)
        except FileExistsError:
            avisos.print("atalaia.yml já existe. Nada foi alterado.")
            raise typer.Exit(code=2) from None
        print("atalaia.yml criado.")


    @app.command()
    def run(
        arquivo: Annotated[Path, typer.Argument(exists=True, dir_okay=False)],
        formato: Annotated[Formato, typer.Option(help="Como mostrar o resultado")] = Formato.TABELA,
    ) -> None:
        """Procura células vazias em um CSV."""
        vazios = contar_vazios(arquivo)
        if formato is Formato.JSON:
            print(json.dumps(vazios, ensure_ascii=False))
        else:
            tabela = Table("Coluna", "Vazios", "Resultado")
            for coluna, total in vazios.items():
                tabela.add_row(escape(coluna), str(total), "falhou" if total else "passou")
            tela.print(tabela)
        if any(vazios.values()):
            raise typer.Exit(code=1)
    ```

    `open("x")` só cria se o arquivo não existir. É mais seguro que conferir antes e escrever depois.

**Desafio extra:** acrescente uma barra de progresso para arquivos grandes, na saída de erro. Confira que `atalaia-cli run grande.csv --formato json > saida.json` gera um JSON válido.
