Nesta aula você aprende a conversar com o computador por escrito e deixa tudo pronto para publicar. No fim, terá dois repositórios públicos.

## O que é um programa

- 🎬 [Lógica da programação, parte "O que é programação?"](https://www.youtube.com/watch?v=Og8dQstQcf0&t=1527s)
- 🎬 [Como um programa é executado pelo computador?](https://www.youtube.com/watch?v=OQMbePzJSHs)
- 📄 [Abrindo seu apetite](https://docs.python.org/pt-br/3/tutorial/appetite.html) (tutorial oficial do Python, em português)

Um programa é uma lista de instruções guardada em um arquivo. O computador segue as instruções **na ordem**, sem adivinhar o que você quis dizer. Se faltar um passo, ele não completa sozinho.

Você escreve em uma linguagem que pessoas conseguem ler, como o Python. Outro programa, o **interpretador**, lê esse texto e faz o computador executá-lo. Por isso instalamos o Python: ele é o tradutor.

**Experimente:** escreva em um papel o passo a passo para fazer café, como se a pessoa nunca tivesse visto uma cozinha. Peça para alguém seguir ao pé da letra.

??? tip "O que observar"
    Quase sempre falta algo: encher a chaleira, ligar o fogo, quanto pó usar. Programar é treinar esse olhar para o passo que parecia óbvio.

## Terminal: os primeiros comandos

- 🎬 [Como usar o terminal: comandos básicos no Windows, Linux e Mac](https://www.youtube.com/watch?v=KGsXL1subjw)
- 🎬 [30 comandos do terminal Linux](https://www.youtube.com/watch?v=QZ2nyxzZXPY) (para ver mais comandos)
- 📄 [The Linux command line for beginners](https://ubuntu.com/tutorials/command-line-for-beginners) (Ubuntu, em inglês)

O terminal é uma conversa por texto: você escreve um comando, aperta Enter e lê a resposta. Quase todo comando tem a forma **verbo, opções e alvo**. Em `ls -a estudos`, o verbo é "listar", a opção `-a` pede "inclusive os arquivos ocultos" e o alvo é a pasta `estudos`.

| Comando | O que faz | De onde vem o nome |
|---|---|---|
| `pwd` | Mostra em que pasta você está | *print working directory* |
| `ls` | Lista o que há na pasta | *list* |
| `cd pasta` | Entra na pasta | *change directory* |
| `mkdir nova` | Cria uma pasta | *make directory* |
| `cat arquivo.txt` | Mostra o conteúdo do arquivo | *concatenate* |
| `cp origem destino` | Copia | *copy* |
| `mv origem destino` | Move ou muda o nome | *move* |
| `rm arquivo.txt` | Apaga | *remove* |

!!! warning "O `rm` não tem lixeira"
    O que o `rm` apaga não vai para a lixeira. Antes de apagar, rode `pwd` para conferir a pasta e `ls` para conferir o alvo. No começo, prefira `rm -i`, que pergunta antes.

No Windows, use o **Git Bash**, que vem com o Git, para que todos os comandos desta aula funcionem igual.

**Experimente:** crie a pasta `treino`, entre nela, crie `a.txt` com `echo "oi" > a.txt`, copie para `b.txt`, liste, apague só o `a.txt` e liste de novo.

??? tip "Resposta"
    ```bash
    mkdir treino
    cd treino
    echo "oi" > a.txt
    cp a.txt b.txt
    ls
    rm -i a.txt
    ls
    ```
    O último `ls` mostra apenas `b.txt`.

## Caminhos: onde cada coisa está

- 🎬 [Terminal para iniciantes 4: ls, cd, caminho absoluto e relativo](https://www.youtube.com/watch?v=B6wQDGRSQ08)
- 📄 [The Linux command line for beginners, seção 3](https://ubuntu.com/tutorials/command-line-for-beginners) (Ubuntu, em inglês)

Um caminho é o endereço de um arquivo. O **absoluto** é o endereço completo e vale de qualquer lugar: `/home/ana/estudos/notas.txt`. O **relativo** parte de onde você está, como "segunda porta à direita": `estudos/notas.txt`.

Três atalhos aparecem o tempo todo:

- `.` é a pasta atual
- `..` é a pasta de cima
- `~` é a sua pasta pessoal

Boa parte dos erros de "arquivo não encontrado" acontece porque o programa partiu de uma pasta diferente da que você imaginava. O primeiro teste é sempre o `pwd`.

**Experimente:** você está em `/home/ana/estudos/python`. Qual caminho relativo leva a `/home/ana/estudos/sql/aula.sql`?

??? tip "Resposta"
    `../sql/aula.sql`: sobe uma pasta e entra em `sql`.

## Juntar comandos com `>`, `>>`, `|` e `grep`

- 🎬 [Redirecionamento de entrada e saída](https://www.youtube.com/watch?v=Ofg2WlrSLfs)
- 🎬 [Aprendendo de verdade a usar o grep](https://www.youtube.com/watch?v=MDADbtNLLnI)
- 📄 [The Linux command line for beginners, seção 6](https://ubuntu.com/tutorials/command-line-for-beginners) (Ubuntu, em inglês)

Cada comando faz uma coisa pequena, e a força está em combiná-los:

- `>` guarda a saída em um arquivo e **apaga o que havia nele**
- `>>` acrescenta no fim do arquivo
- `|` entrega a saída de um comando como entrada do próximo

```bash
echo "erro: arquivo vazio" > registro.txt
echo "ok: 10 linhas" >> registro.txt
echo "erro: coluna faltando" >> registro.txt
grep "erro" registro.txt | wc -l
```

O `grep` separa as linhas que contêm "erro", e o `wc -l` conta quantas chegaram. O resultado é `2`. Você acabou de montar um pequeno fluxo de dados: ler, filtrar e contar. O Atalaia fará o mesmo com tabelas.

**Experimente:** o que muda se você trocar o segundo `>>` por `>`?

??? tip "Resposta"
    O terceiro `echo` apagaria as linhas anteriores. Sobraria uma linha, e o resultado seria `1`.

## VS Code

- 🎬 [Como instalar e configurar Python no VS Code](https://www.youtube.com/watch?v=6WTl_AFDDcE)
- 📄 [Getting Started with Python in VS Code](https://code.visualstudio.com/docs/python/python-tutorial) (documentação oficial, em inglês)

O VS Code é um editor de texto feito para código: colore as palavras, completa nomes e aponta erros enquanto você digita. **Abra sempre a pasta do projeto**, e não um arquivo solto. Assim o editor e o terminal integrado começam no mesmo lugar.

Três atalhos que compensam decorar (no Mac, troque Ctrl por Cmd nos dois últimos):

- ``Ctrl+` `` abre o terminal
- `Ctrl+P` encontra um arquivo pelo nome
- `Ctrl+Shift+P` procura qualquer função do editor

**Experimente:** no terminal, entre na pasta `treino` e digite `code .`. O ponto quer dizer "esta pasta".

## Instalar Git e Python com `uv`

- 🎬 [Ambientes virtuais com uv: instalar e usar na prática](https://www.youtube.com/watch?v=06VPjPEd2uo)
- 📄 [Installing and managing Python](https://docs.astral.sh/uv/guides/install-python/) (documentação do uv, em inglês)

Siga [Preparando o computador](../comece/preparar-computador.md) e volte aqui. O `uv` faz dois trabalhos: instala o Python e guarda as bibliotecas de cada projeto em uma caixa separada. Assim, atualizar um projeto não quebra outro.

**Experimente:** rode os três comandos. Cada um deve mostrar um número de versão.

```bash
git --version
uv --version
uv run --python 3.13 python --version
```

## Conta no GitHub e chave SSH

- 🎬 [Gerando e adicionando chave SSH no GitHub, em 4 minutos](https://www.youtube.com/watch?v=yJwD2ii4pEY)
- 📄 [Gerando uma nova chave SSH](https://docs.github.com/pt/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent) (GitHub, em português)

A chave SSH é um par. A parte **pública** (termina em `.pub`) é um cadeado que você entrega ao GitHub. A parte **privada** é a chave que abre esse cadeado e nunca sai do seu computador. O GitHub reconhece você porque só a sua chave abre o cadeado.

**Experimente:** rode `ssh -T git@github.com`. A resposta deve trazer o seu nome de usuário e dizer que o GitHub não oferece acesso ao terminal deles. Isso é o esperado.

## 🧪 Laboratório: seus dois primeiros repositórios

Tempo estimado: 2 horas.

1. No GitHub, clique em **New repository**. Nome: `terminal-cheatsheet`. Marque **Public**, **Add a README file** e a licença **MIT**.
2. Traga o repositório para o seu computador:

    ```bash
    cd ~
    mkdir -p estudos
    cd estudos
    git clone git@github.com:SEU-USUARIO/terminal-cheatsheet.git
    cd terminal-cheatsheet
    code .
    ```

3. Escreva no `README.md` uma tabela com 20 comandos: comando, o que faz e um exemplo **que você rodou**.
4. A cada 5 comandos, salve uma versão:

    ```bash
    git status
    git add README.md
    git commit -m "docs: adiciona comandos de navegação"
    ```

5. Envie com `git push` e abra a página do repositório para conferir.
6. Repita com um repositório `estudo-diario`. Crie `semanas/semana-01.md` respondendo: o que aprendi, o que travou, como resolvi.

??? tip "Se o `git push` falhar"
    - `Permission denied (publickey)`: a chave não foi cadastrada. Volte ao tópico da chave SSH.
    - `rejected`: há algo no GitHub que não está no seu computador. Rode `git pull` e tente de novo.

**Desafio extra:** use `grep` e `wc -l` para contar quantas linhas do seu README têm a palavra `pasta`.
