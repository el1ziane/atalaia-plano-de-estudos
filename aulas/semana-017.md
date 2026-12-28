Seu programa funciona no seu computador. Esta semana ele passa a funcionar no computador dos outros, e um robô confere isso a cada mudança.

## `pyproject.toml` e build

- 🎬 [Entendendo o arquivo pyproject.toml, Live de Python](https://www.youtube.com/watch?v=6p1HKaHrk0Y)
- 📄 [Building and publishing a package](https://docs.astral.sh/uv/guides/package/) (documentação do uv, em inglês) e [Packaging Python Projects](https://packaging.python.org/en/latest/tutorials/packaging-projects/) (guia oficial, em inglês)

O `pyproject.toml` é o documento de identidade do pacote: nome, versão, o que ele precisa e quem o constrói.

```bash
uv build
ls dist
```

Aparecem dois arquivos:

| Arquivo | O que é |
|---|---|
| `.whl` (*wheel*) | O pacote pronto para instalar. É o que o `pip` prefere |
| `.tar.gz` (*sdist*) | O código-fonte, para quem quiser montar por conta própria |

A versão segue o **versionamento semântico**, `MAIOR.MENOR.CORREÇÃO`: correção de defeito sobe o último número, novidade compatível sobe o do meio, e mudança que quebra o uso atual sobe o primeiro. Enquanto a versão começa com `0`, tudo ainda pode mudar.

**Experimente:** instale o seu `.whl` em um ambiente limpo e rode a CLI.

??? tip "Resposta"
    ```bash
    cd /tmp
    uv venv teste
    uv pip install --python teste ~/projetos/atalaia-cli-skeleton/dist/*.whl
    teste/bin/atalaia-cli --help
    ```

    No Windows, o programa fica em `teste\Scripts\atalaia-cli.exe`. Fazer isso fora da pasta do projeto é o que prova que o pacote está completo.

## Publicar no TestPyPI

- 🎬 [Publicar um pacote no PyPI com uv](https://www.youtube.com/watch?v=nMSPOFUfD0E) (pouco visto, escolhido porque mostra o uv, como nesta aula)
- 📄 [Building and publishing a package](https://docs.astral.sh/uv/guides/package/) (documentação do uv, em inglês)

O PyPI é de onde o `pip` baixa pacotes. O **TestPyPI** é uma cópia para treinar. As contas são separadas.

1. Crie uma conta em `test.pypi.org`, ative a verificação em duas etapas e gere um *token* de API.
2. Escolha um nome único, como `atalaia-cli-seunome`. O nome vale para o site inteiro.
3. Acrescente ao `pyproject.toml`:

    ```toml
    [[tool.uv.index]]
    name = "testpypi"
    url = "https://test.pypi.org/simple/"
    publish-url = "https://test.pypi.org/legacy/"
    explicit = true
    ```

4. Publique. O `uv` lê o token da variável `UV_PUBLISH_TOKEN`:

    ```bash
    uv build
    uv publish --index testpypi
    ```

!!! warning "Uma versão publicada não muda"
    O PyPI não aceita outro arquivo para a mesma versão, nem depois de apagar. Errou? Suba o número e publique de novo. E o token nunca vai para o Git.

## Ruff: um padrão sem discussão

- 🎬 [Python Tutorial: Ruff](https://www.youtube.com/watch?v=828S-DMQog8)
- 🎬 [Ambiente Python moderno: uv, Ruff, Pyright, pyproject.toml e VS Code](https://www.youtube.com/watch?v=HuAc85cLRx0) (em português)
- 📄 [Tutorial do Ruff](https://docs.astral.sh/ruff/tutorial/) (documentação oficial, em inglês)

O Ruff faz dois trabalhos: o **linter** aponta defeitos prováveis (variável que ninguém usa, import esquecido) e o **formatador** arruma espaços e quebras de linha.

```bash
uv add --dev ruff
uv run ruff check . --fix
uv run ruff format .
```

Escolha as regras no `pyproject.toml`:

```toml
[tool.ruff]
line-length = 100

[tool.ruff.lint]
select = ["E", "F", "I", "B", "UP"]
```

`E` e `F` são erros de estilo e de lógica, `I` ordena os imports, `B` pega armadilhas comuns e `UP` moderniza a sintaxe. Comece com poucas: regra demais no primeiro dia só ensina a ignorar avisos.

## `pre-commit`: conferir antes de gravar

- 🎬 [Tutorial de pre-commit com uv e Ruff](https://www.youtube.com/watch?v=xhg1dJHLqSM)
- 📄 [pre-commit](https://pre-commit.com/) (site oficial, em inglês) e [integração do Ruff](https://docs.astral.sh/ruff/integrations/)

O `pre-commit` roda conferências rápidas a cada `git commit`. Se alguma falhar, o commit não acontece. Crie o `.pre-commit-config.yaml`:

```yaml
repos:
  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.17.8
    hooks:
      - id: ruff-check
        args: [--fix]
      - id: ruff-format
  - repo: local
    hooks:
      - id: pyright
        name: pyright
        entry: uv run pyright
        language: system
        types: [python]
        pass_filenames: false
```

```bash
uv add --dev pre-commit
uv run pre-commit install
uv run pre-commit run --all-files
```

Quando o Ruff corrige um arquivo, o commit para mesmo assim, para você ver o que mudou. Rode `git add` e tente de novo. Deixe os testes demorados para a CI: conferência lenta acaba sendo desligada.

## GitHub Actions

- 🎬 [GitHub Actions: primeiros passos](https://www.youtube.com/watch?v=ecXzb6az1rg)
- 🎬 [Pipeline de qualidade de código Python com uv e Ruff](https://www.youtube.com/watch?v=Y6D2XaFV3Cc)
- 📄 [Using uv in GitHub Actions](https://docs.astral.sh/uv/guides/integration/github/) (documentação do uv) e [Building and testing Python](https://docs.github.com/en/actions/tutorials/build-and-test-code/python) (GitHub Docs), em inglês

A **CI** (integração contínua) roda em um computador novo, sem nada do que você instalou no seu. Se passa lá, passa em qualquer lugar.

```yaml title=".github/workflows/ci.yml"
name: CI

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  conferir:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        python: ["3.13", "3.14"]
    steps:
      - uses: actions/checkout@v7
      - uses: astral-sh/setup-uv@1db35dd8eee11c5894872e0b383ae6c406cf738d # v10.4.0
        with:
          python-version: ${{ matrix.python }}
      - run: uv sync --locked --dev
      - run: uv run ruff check .
      - run: uv run ruff format --check .
      - run: uv run pyright
      - run: uv run pytest
```

- `matrix` repete tudo para cada versão do Python.
- `--locked` falha se o `uv.lock` estiver desatualizado, em vez de mudar as versões em silêncio.
- `permissions` dá à action só o que ela precisa: ler o código.
- O código comprido depois de `setup-uv@` é o **commit exato** da action. Um nome como `v10` pode passar a apontar para outro código; o commit, não.

É aqui que os códigos de saída da semana 16 aparecem: a CI fica vermelha porque um comando devolveu um número diferente de zero.

## Revisão de código

- 🎬 [Como fazer um bom code review](https://www.youtube.com/watch?v=jq4AxdaCID0)
- 📄 [How to write code review comments](https://google.github.io/eng-practices/review/reviewer/comments.html) e [How to handle reviewer comments](https://google.github.io/eng-practices/review/developer/handling-comments.html) (guia do Google, em inglês)

Revisar é uma das atividades que mais ocupam uma pessoa sênior. Leia nesta ordem: a descrição (o que muda e por quê), os testes (o que está garantido) e só então o código.

| Em vez de | Escreva |
|---|---|
| "Isso está errado." | "Com a lista vazia, esta linha divide por zero. Que tal um teste para esse caso?" |
| "Por que você fez assim?" | "Não entendi a escolha do dicionário aqui. É pela velocidade da busca?" |
| "Mude o nome." | "Detalhe, não bloqueia: `total_nulos` deixaria mais claro que é uma contagem." |

Comente o código, não a pessoa. Diga o que é obrigatório e o que é sugestão. Do outro lado, responda a todos os comentários, nem que seja com "feito", e, se discordar, explique o motivo.

## 🧪 Laboratório: CI e pacote no `atalaia-cli-skeleton`

Tempo estimado: 7 horas.

1. Crie a branch `feat/semana-17` e adicione `ruff`, `pyright` e `pre-commit` como dependências de desenvolvimento.
2. Rode `uv run ruff check .` e leia cada aviso antes de usar `--fix`.
3. Configure o `pre-commit` e a CI, em commits separados.
4. Abra o pull request e veja as conferências rodarem nas duas versões do Python.
5. **Quebre de propósito:** mude um texto que um teste confere, envie, veja a CI ficar vermelha, leia o log, corrija e veja ficar verde.
6. Em Settings > Rules, crie uma regra que só permite merge na `main` com a CI verde.
7. Revise o próprio pull request como se fosse de outra pessoa. Deixe três comentários úteis e responda a eles.
8. Suba a versão para `0.1.1`, atualize o `CHANGELOG.md`, publique no TestPyPI e instale a partir de lá em um ambiente novo:

    ```bash
    uv tool run --index https://pypi.org/simple/ \
      --default-index https://test.pypi.org/simple/ \
      --from atalaia-cli-seunome atalaia-cli version
    ```

    O PyPI verdadeiro vem primeiro para que o Typer e o Rich sejam os originais. Só o seu pacote vem do TestPyPI.

9. Coloque o selo da CI no topo do README:

    ```markdown
    ![CI](https://github.com/SEU_USUARIO/atalaia-cli-skeleton/actions/workflows/ci.yml/badge.svg)
    ```

??? success "Como saber se deu certo"
    - Um commit com um import sobrando é barrado no seu computador.
    - Um teste quebrado deixa o pull request vermelho, e o botão de merge fica bloqueado.
    - Em outra pasta, sem o código por perto, a CLI instalada do TestPyPI mostra a versão certa.

**Desafio extra:** publique a partir do GitHub Actions, sem token guardado. O [guia oficial](https://packaging.python.org/en/latest/guides/publishing-package-distribution-releases-using-github-actions-ci-cd-workflows/) chama isso de *Trusted Publishing*.
