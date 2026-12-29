Comunidade não aparece sozinha. Um projeto acolhedor explica como ajudar, responde e agradece. Esta semana tem pouco código e muito texto, e é o que decide se alguém vai voltar.

## O que a pessoa encontra ao chegar

- 🎬 [Como começar a contribuir para projetos open source](https://www.youtube.com/watch?v=TZN8aYmbLdA) (veja o outro lado: o que quem chega procura)
- 📄 [Starting an Open Source Project](https://opensource.guide/starting-a-project/) (Open Source Guides, em inglês)

Quem abre o repositório decide em poucos minutos. Cada arquivo responde a uma pergunta:

| Arquivo | A pergunta |
|---|---|
| `README.md` | O que é, e serve para mim? |
| `LICENSE` | Posso usar? |
| `CONTRIBUTING.md` | Como ajudo, passo a passo? |
| `CODE_OF_CONDUCT.md` | Vou ter um bom acolhimento? |
| `ROADMAP.md` | Para onde isto vai? |
| `GOVERNANCE.md` | Quem decide? |

O último assusta, mas em um projeto de uma pessoa cabem quatro linhas: "Eu decido. Propostas grandes começam por uma issue. Se eu sumir por 90 dias, fulano tem acesso." Dizer a verdade é melhor do que inventar um comitê.

O **código de conduta** só vale se alguém o fizer valer. Use o [Contributor Covenant](https://www.contributor-covenant.org/), que tem tradução para o português, e coloque um contato que **você lê**. Não use o seu e-mail pessoal: ele ficará público para sempre. Crie um só para o projeto.

**Experimente:** em **Insights → Community Standards**, o GitHub mostra o que falta no seu repositório. Quanto deu?

??? tip "Cuidado com a lista"
    Ela confere se o arquivo **existe**, não se presta. Um CONTRIBUTING copiado, com comandos que não funcionam, ganha o mesmo visto verde.

## Um CONTRIBUTING que funciona

- 🎬 [How to Contribute to Open Source for Beginners](https://www.youtube.com/watch?v=YaToH3s_-nQ)
- 📄 [Best Practices for Maintainers](https://opensource.guide/best-practices/) (Open Source Guides, em inglês)

A melhor revisão é **seguir o próprio texto do zero**. Sem o seu cache, sem as suas variáveis:

```bash
cd "$(mktemp -d)"
git clone https://github.com/voce/viveiro
cd viveiro
# daqui em diante, só o que está escrito no CONTRIBUTING
```

Um bom roteiro tem cinco passos, com o comando e **o que deve aparecer**:

```markdown title="CONTRIBUTING.md"
## Preparar o ambiente (uns 5 minutos)

1. Instale o [uv](https://docs.astral.sh/uv/).
2. `uv sync`
3. `uv run pytest` → deve terminar com `passed`, em menos de 30 segundos.

Não funcionou? O problema é nosso, não seu. Abra uma issue com a mensagem.

## Enviar a mudança

4. Crie uma branch: `git switch -c fix/nome-curto`
5. Abra o pull request cedo, mesmo incompleto. Respondemos em até 7 dias.
```

Diga também **o que você não aceita**. "Não aceitamos dependências novas sem conversar antes" poupa o fim de semana de alguém.

**Experimente:** peça para rodar esse roteiro em um Codespace, que nasce vazio. O que faltou?

??? tip "O que costuma faltar"
    A versão do Python ou do Node, uma biblioteca do sistema que você instalou há um ano e um arquivo `.env` que nunca foi para o Git. São coisas que só aparecem em máquina limpa.

## Formulários que evitam cinco perguntas

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Sintaxe dos formulários de issue](https://docs.github.com/pt/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms) (GitHub, em português)

"Não funciona" não dá para consertar. Um formulário pede o que você perguntaria de qualquer jeito:

```yaml title=".github/ISSUE_TEMPLATE/bug.yml"
name: 🐛 Algo deu errado
description: Conte o que aconteceu para a gente consertar
labels: [bug, triagem]
body:
  - type: markdown
    attributes:
      value: |
        Valeu por avisar! **Não cole senhas nem dados reais.**
        Achou uma falha de segurança? Use a aba Security, em particular.
  - type: textarea
    id: passos
    attributes:
      label: Como fazer acontecer de novo?
      placeholder: |
        1. Abri a planilha de exemplo
        2. Cliquei em Importar
    validations:
      required: true
  - type: textarea
    id: esperado
    attributes:
      label: O que você esperava, e o que apareceu?
    validations:
      required: true
  - type: input
    id: versao
    attributes:
      label: Versão
      placeholder: "0.5.0"
    validations:
      required: true
  - type: dropdown
    id: sistema
    attributes:
      label: Sistema
      options: [Windows, macOS, Linux]
```

Poucos campos obrigatórios. Cada um a mais afasta gente que só queria avisar.

O modelo de pull request é mais curto ainda: o que muda, por quê, como testar. Uma lista de 15 caixinhas vira decoração.

**Experimente:** por que o aviso "não cole dados reais" importa tanto em um projeto de qualidade de dados?

??? tip "Resposta"
    Porque o jeito natural de mostrar um erro é colar a tabela que deu erro. Uma issue pública com CPF de cliente continua na internet mesmo depois de editada. Ofereça uma saída: um comando que gera dados sintéticos com o mesmo formato.

## Uma boa primeira issue

- 🎬 [Contributing to open source: a full example](https://www.youtube.com/watch?v=Qa0ZgJJjJVI)
- 📄 [Rótulos que incentivam contribuições](https://docs.github.com/pt/communities/setting-up-your-project-for-healthy-contributions/encouraging-helpful-contributions-to-your-project-with-labels) (GitHub, em português)

O rótulo `good first issue` faz a tarefa aparecer para quem procura por onde começar, no GitHub inteiro. Mas ele é uma promessa: **dá para fazer sem conhecer o projeto**.

=== "Assim não"

    > **Melhorar mensagens de erro**
    >
    > As mensagens estão ruins.

=== "Assim sim"

    > **Mostrar o nome da coluna quando o arquivo não tem cabeçalho**
    >
    > **Hoje:** aparece `coluna inválida`. **O que queremos:** `A coluna "especie" não existe. As que existem: planta, altura.`
    >
    > **Onde:** `viveiro/importar.py`, função `conferir_colunas`. O teste vizinho é o `test_coluna_repetida`: copie e adapte.
    >
    > **Pronto quando:** o teste novo passa e a mensagem lista as colunas.
    >
    > **Tamanho:** umas 10 linhas. Dúvidas? Pergunte aqui mesmo.

Escrever isso leva quase o tempo de consertar. É investimento: você não está pagando pelas 10 linhas, e sim pela **segunda** contribuição daquela pessoa.

**Triagem**, uma vez por semana, com hora para acabar: responder às novas, pôr rótulo, pedir o que falta e fechar com educação o que não cabe. "Agradeço a ideia. Ela foge do que o projeto quer ser, por este motivo" é uma resposta gentil. Deixar aberta por dois anos não é.

**Experimente:** a primeira contribuição chegou, e o código está meio torto, mas funciona. E agora?

??? tip "Um caminho"
    Agradeça e diga o que ficou bom, sem exagero. Peça **só** as mudanças que importam e conserte você os detalhes depois. O formatador automático deveria cuidar do estilo, e não você. Quem recebe 20 comentários na estreia raramente volta.

!!! note "Você não deve nada a ninguém"
    Manter projeto cansa. Pode responder em uma semana, pode dizer não e pode tirar férias: basta avisar no README. O guia sobre [equilíbrio para quem mantém projetos](https://opensource.guide/maintaining-balance-for-open-source-maintainers/) é leitura curta e boa.

## 🧪 Laboratório: `lab-oss-template`

Tempo estimado: 3 horas.

1. Um repositório com os formulários (erro e ideia), o modelo de pull request, CONTRIBUTING, código de conduta e um README que explica como usar.
2. Guarde os rótulos em um arquivo e crie todos com um comando, para repetir nos próximos projetos:

    ```bash title="rotulos.sh"
    #!/usr/bin/env bash
    # uso: ./rotulos.sh usuario/repositorio
    set -euo pipefail
    while IFS='|' read -r nome cor descricao; do
      gh label create "$nome" --color "$cor" --description "$descricao" --repo "$1" --force
    done < rotulos.txt
    ```

    ```text title="rotulos.txt"
    triagem|ededed|Ainda ninguém olhou
    good first issue|7057ff|Boa para a primeira contribuição
    precisa de informação|d876e3|Falta algo para conseguirmos ajudar
    não vamos fazer|ffffff|Foge do objetivo, com o motivo escrito
    ```

3. Em **Settings**, marque **Template repository**.
4. Use o modelo para criar outro repositório. O que você precisou trocar à mão? Liste no README.

**Pronto quando:** o repositório é um template e você já o usou em outro projeto.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-88`.

1. Siga o seu CONTRIBUTING em uma pasta nova. Cada passo que falhar vira uma correção.
2. O repositório tem Python, TypeScript e Rust. Uma pessoa que só sabe Python consegue ajudar **sem** instalar os outros dois? Separe o caminho.
3. Escreva 10 `good first issue`. Boas candidatas: um teste de qualidade novo no catálogo, uma tradução, um exemplo na galeria.
4. Escreva o `ROADMAP.md` em três colunas: agora, depois e talvez. Sem datas que você não pode cumprir.
5. Escreva o `GOVERNANCE.md` com quatro linhas honestas.

??? tip "Pista: a melhor porta de entrada"
    Criar um teste de qualidade novo é pequeno, útil e parecido com os vizinhos. Um guia "Como criar um teste em 30 minutos" pode virar a página mais importante do projeto.
