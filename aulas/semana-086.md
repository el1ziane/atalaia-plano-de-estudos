Documentação é a diferença entre um projeto que só você usa e um que outras pessoas adotam. Você está lendo um exemplo: este curso é um site feito com MkDocs, e o [código dele](https://github.com/el1ziane/atalaia-plano-de-estudos) está aberto para consulta.

## Quatro tipos, quatro perguntas

- 🎬 [Better docs with Diátaxis](https://www.youtube.com/watch?v=0BqucaRwHhA)
- 📄 [Diátaxis](https://diataxis.fr/) (Daniele Procida, em inglês)

O erro mais comum é misturar tudo em uma página só. O **Diátaxis** separa por aquilo que a pessoa quer **naquele momento**:

| Tipo | A pessoa pensa | Exemplo no viveiro |
|---|---|---|
| **Tutorial** | "Nunca usei. Me leve pela mão" | Sua primeira estufa em 10 minutos |
| **Guia prático** | "Sei usar. Como faço *isto*?" | Como importar plantas de uma planilha |
| **Referência** | "Qual é o nome exato da opção?" | Todos os campos do arquivo de plantas |
| **Explicação** | "Por que é assim?" | Por que a rega é calculada à noite |

Como saber o tipo de uma página:

- **Tutorial** não oferece escolhas. "Você pode usar A ou B" é frase de guia. No tutorial, há um caminho, e ele **sempre funciona**.
- **Guia** começa com um verbo e supõe que a pessoa já sabe o básico.
- **Referência** é seca e completa, e vale a pena gerá-la do código.
- **Explicação** é a única que pode ser lida longe do computador.

**Experimente:** "Instale o programa. Existem três formas de instalar, cada uma com vantagens. A primeira usa…" Que problema há nisso, em um tutorial?

??? tip "Resposta"
    Quem está começando não sabe escolher, e para ali. Escolha **uma** forma, a que funciona para mais gente, e ponha um link: "outras formas de instalar". As três cabem no guia.

## Um site a partir de arquivos `.md`

- 🎬 [Crie sua documentação com MkDocs, passo a passo](https://www.youtube.com/watch?v=MVEAOfHmocA)
- 🎬 [How to create beautiful documentation: Material for MkDocs](https://www.youtube.com/watch?v=OOxL-r1L334)
- 📄 [Primeiros passos do Material for MkDocs](https://squidfunk.github.io/mkdocs-material/getting-started/) (documentação oficial, em inglês)

O MkDocs lê uma pasta de Markdown e devolve um site pronto, com menu e busca:

```yaml title="mkdocs.yml"
site_name: Viveiro
theme:
  name: material
  language: pt-BR
  features:
    - navigation.sections
    - content.code.copy
plugins:
  - search:
      lang: pt
validation:
  links:
    anchors: warn
    absolute_links: warn
nav:
  - Início: index.md
  - Tutorial: tutorial.md
  - Guias:
      - Importar uma planilha: guias/importar.md
  - Referência: referencia.md
  - Por que é assim: explicacao.md
```

`uv run mkdocs serve` abre o site no seu computador e atualiza a cada gravação.

!!! warning "Confira qual ferramenta usar"
    A equipe do Material for MkDocs parou de criar novidades e promete correções **até 05/05/2027**. O sucessor, da mesma equipe, é o **[Zensical](https://zensical.org/)**. Ele lê o mesmo `mkdocs.yml`, mas ainda não aceita todos os plugins. Quando você chegar aqui, teste os dois com o seu projeto:

    ```bash
    uv add --dev zensical
    uv run zensical build
    ```

    O que não muda é o que mais dá trabalho: os seus textos, em Markdown.

**Experimente:** por que a referência pode ser gerada do código, e o tutorial não?

??? tip "Resposta"
    A referência descreve o que **existe**: nomes, tipos e valores padrão já estão no código, e a cópia à mão envelhece. O tutorial descreve um **caminho**, e escolher o caminho é trabalho de quem ensina.

## Links que não quebram

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Validação de links](https://www.mkdocs.org/user-guide/configuration/#validation) (documentação oficial, em inglês)

Você renomeia uma página, e cinco links param de funcionar sem nenhum aviso. O modo rigoroso transforma o aviso em erro:

```bash
uv run mkdocs build --strict
```

```text
WARNING -  Doc file 'tutorial.md' contains a link 'guia/importar.md', but the target
           is not found among documentation files.
WARNING -  Doc file 'index.md' contains a link 'guias/importar.md#planilhas', but the
           doc 'guias/importar.md' does not contain an anchor '#planilhas'.

Aborted with 2 warnings in strict mode!
```

O segundo erro, o da **âncora**, só aparece por causa do `anchors: warn` no arquivo de configuração. Sem ele, o MkDocs apenas comenta e segue.

O site publica sozinho, e só se passar:

```yaml title=".github/workflows/docs.yml"
name: docs
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  construir:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: astral-sh/setup-uv@36300bab3f61b84e19f32b6bd26b7897f3c7e951 # v10.4.2
      - run: uv run mkdocs build --strict
      - uses: actions/upload-pages-artifact@v5
        with:
          path: site

  publicar:
    if: github.ref == 'refs/heads/main'
    needs: construir
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
    steps:
      - uses: actions/deploy-pages@v5
```

No pull request, só o primeiro trabalho roda: confere, e não publica. Em **Settings → Pages**, escolha **GitHub Actions** como origem.

**Experimente:** o modo rigoroso confere os links para **outros** sites?

??? tip "Resposta"
    Não. Só os de dentro. Os de fora dependem da internet, e deixar um pull request vermelho porque um site alheio caiu seria injusto. Confira esses de vez em quando, em uma tarefa agendada que só avisa.

## Testar o tutorial

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Tutoriais, segundo o Diátaxis](https://diataxis.fr/tutorials/) (em inglês)

Um tutorial quebrado é pior do que nenhum: a pessoa acha que a culpa é dela. Duas defesas:

1. **Os exemplos são executados.** Guarde o código em um arquivo de verdade, com teste, e inclua o arquivo na página com o `pymdownx.snippets`. O texto e o código nunca se separam.
2. **Alguém segue os passos em uma máquina limpa.** Um contêiner vazio ou um Codespace serve. "Na minha máquina funciona" vale também para textos.

**Experimente:** cronometre o seu início rápido, do zero até o primeiro resultado na tela. Quanto deu?

??? tip "Como melhorar"
    A meta é 5 minutos. Se passou, veja o que dá para adiar: criar conta, configurar banco, ler conceitos. Entregue dados de exemplo junto. O primeiro resultado vem antes da explicação.

## 🧪 Laboratório: `lab-mkdocs`

Tempo estimado: 3 horas.

1. Escolha um projeto pequeno que você já publicou, como um dos laboratórios em Python.
2. Escreva 5 páginas: início, tutorial, um guia, a referência e uma explicação. Anote o tipo de cada uma em um comentário no topo.
3. Ligue a busca e confira se ela acha "importação" quando a pessoa digita "importacao".
4. Ponha os dois workflows: o que confere e o que publica.
5. Quebre um link de propósito em um pull request. Ele deve ficar vermelho.
6. Peça a alguém para seguir o tutorial sem a sua ajuda. Anote onde a pessoa parou.

**Pronto quando:** o site está no ar e se atualiza a cada push.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-86`.

1. Liste as páginas que já existem em `docs/` e classifique cada uma. Qual dos quatro tipos está vazio? Quase sempre é o tutorial.
2. Escreva o início rápido. Com qual arquivo de dados **sintéticos** a pessoa começa, e que problema ela descobre nele? O primeiro resultado precisa ser um "olha só, achou".
3. Monte a galeria de fluxos de exemplo, em `docs/workflows-exemplo/`. Que teste garante que **todos** ainda abrem e rodam na versão atual?
4. A referência dos testes de qualidade sai do código? Você já tem o catálogo e os parâmetros descritos com Pydantic.
5. Confira se os endereços das decisões de arquitetura e do `performance.md` aparecem no menu.

??? tip "Pista: a galeria"
    Um teste com `parametrize` sobre `pasta.glob("*.qflow")`. Quem puser um exemplo novo ganha o teste sem escrever nada.
