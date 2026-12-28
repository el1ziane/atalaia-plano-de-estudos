O Git parece uma lista de comandos para decorar, mas é um modelo simples: fotos do projeto, ligadas umas às outras. Entenda a imagem e os comandos passam a fazer sentido.

## O ciclo do Git: `init`, `add` e `commit`

- 🎬 [Curso completo de Git e GitHub, parte sobre o primeiro commit](https://www.youtube.com/watch?v=LeAEMvHEx4o)
- 📄 [Gravando alterações no repositório](https://git-scm.com/book/pt-br/v2/Fundamentos-do-Git-Gravando-Altera%C3%A7%C3%B5es-no-Reposit%C3%B3rio) (Pro Git, em português)

Pense em uma sessão de fotos. Você arruma quem vai aparecer (`git add`) e depois tira a foto (`git commit`). O lugar onde as pessoas se arrumam se chama **área de preparação** (*staging*). Ela existe para você escolher o que entra em cada foto.

```text
pasta de trabalho  --git add-->  preparação  --git commit-->  histórico
```

O `git status` diz em que etapa cada arquivo está. Rode-o antes e depois de cada comando até isso virar hábito.

**Experimente:** altere dois arquivos e prepare só um. Depois do commit, o que acontece com o outro?

??? tip "Resposta"
    Ele continua modificado na pasta, fora do commit. O commit guarda apenas o que foi preparado.

## `.gitignore`

- 🎬 [Curso completo de Git e GitHub, parte sobre o arquivo .gitignore](https://www.youtube.com/watch?v=LeAEMvHEx4o)
- 📄 [Gravando alterações, parte "Ignorando arquivos"](https://git-scm.com/book/pt-br/v2/Fundamentos-do-Git-Gravando-Altera%C3%A7%C3%B5es-no-Reposit%C3%B3rio) (Pro Git, em português)

O `.gitignore` lista o que o Git deve fingir que não viu: arquivos gerados pelo computador, segredos e dados pesados.

```text
.venv/
__pycache__/
.env
```

!!! warning "Ele não apaga o passado"
    O `.gitignore` só vale para arquivos que o Git ainda não acompanha. Se uma senha já entrou em um commit, troque a senha: ela continua no histórico.

**Experimente:** crie um arquivo `segredo.env`, rode `git status`, acrescente `*.env` ao `.gitignore` e rode de novo. O arquivo some da lista.

## Branches e merge

- 🎬 [Curso completo de Git e GitHub, parte sobre branches e merge](https://www.youtube.com/watch?v=LeAEMvHEx4o)
- 🎬 [Git Branches de forma fácil e com exemplo](https://www.youtube.com/watch?v=xAOBQtSVI_k)
- 📄 [Branches em poucas palavras](https://git-scm.com/book/pt-br/v2/Ramifica%C3%A7%C3%A3o-Branching-no-Git-Branches-em-Poucas-Palavras) (Pro Git, em português)
- 📄 [Ramificação e mesclagem básicas](https://git-scm.com/book/pt-br/v2/Ramifica%C3%A7%C3%A3o-Branching-no-Git-Ramifica%C3%A7%C3%A3o-Branching-e-Mesclagem-Merging-B%C3%A1sicas) (Pro Git, em português)

Uma branch é uma linha de trabalho paralela. Tecnicamente, é só uma **etiqueta que aponta para um commit**, e por isso criar uma é instantâneo: nada é copiado.

```bash
git switch -c melhora-readme
# edite, prepare e faça o commit
git switch main
git merge melhora-readme
```

O `git merge` traz para a branch **em que você está** o trabalho da branch citada. Antes do merge, confira onde está com `git branch`.

**Experimente:** crie uma branch, mude um arquivo, faça o commit e volte para a `main`. Abra o arquivo. A mudança sumiu?

??? tip "Resposta"
    Ela está guardada na outra branch. O Git troca os arquivos da pasta para refletir a branch atual.

## Resolver conflitos

- 🎬 [Como resolver e evitar conflitos de merge](https://www.youtube.com/watch?v=vvAnhZ4Mo34)
- 📄 [Conflitos básicos de merge](https://git-scm.com/book/pt-br/v2/Ramifica%C3%A7%C3%A3o-Branching-no-Git-Ramifica%C3%A7%C3%A3o-Branching-e-Mesclagem-Merging-B%C3%A1sicas) (Pro Git, em português)

Conflito é o Git dizendo: "duas pessoas mudaram a mesma linha, e eu não vou escolher por vocês". Ele marca o trecho no arquivo:

```text
<<<<<<< HEAD
Título: Meu caderno
=======
Título: Meu diário
>>>>>>> muda-titulo
```

Acima do `=======` está a versão da sua branch atual; abaixo, a que está chegando. Para resolver, deixe o texto como deve ficar, **apague as três marcas**, prepare e faça o commit. Se se perder, `git merge --abort` volta ao estado de antes.

**Experimente:** na `main`, mude a primeira linha de um arquivo e faça o commit. Em uma branch criada **antes** disso, mude a mesma linha e faça outro commit. Volte para a `main` e faça o merge.

## Pull request e fork

- 🎬 [Como fazer um pull request no GitHub (e como aceitar)](https://www.youtube.com/watch?v=xM-bZSDGjzA)
- 🎬 [Como fazer fork no GitHub](https://www.youtube.com/watch?v=jSFkCqMCuLE)
- 📄 [Contribuindo para um projeto](https://git-scm.com/book/pt-br/v2/GitHub-Contribuindo-para-um-Projeto) (Pro Git, em português)

O **pull request** é um convite: "olhem esta branch antes de juntá-la". Ele existe no GitHub, não no Git. O **fork** é a sua cópia de um repositório alheio, usada quando você não tem permissão para escrever no original.

Mesmo trabalhando sozinha, abrir pull requests ajuda: você revê o próprio trabalho com outros olhos e deixa o motivo de cada mudança registrado.

**Experimente:** abra um pull request no seu repositório. Na descrição, responda: o que mudou, por quê e como conferir.

## Markdown

- 🎬 [Como fazer uma boa documentação (README.md) nos seus projetos](https://www.youtube.com/watch?v=ef-78uxqFig)
- 📄 [Sintaxe básica de escrita e formatação](https://docs.github.com/pt/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax) (GitHub, em português)

Markdown é texto comum com sinais simples: `#` para título, `-` para lista, `**` para negrito. Esta página inteira foi escrita assim.

**Experimente:** escreva um título, uma lista com 3 itens, um link e um bloco de código. No VS Code, `Ctrl+Shift+V` mostra o resultado.

## Desfazer com segurança

- 🎬 [Como reverter commits com git revert](https://www.youtube.com/watch?v=6FS0I4CUbK4)
- 📄 [Desfazendo coisas](https://git-scm.com/book/pt-br/v2/Fundamentos-do-Git-Desfazendo-Coisas) (Pro Git, em português)

| Situação | Comando | O que acontece |
|---|---|---|
| Mudei um arquivo e quero descartar | `git restore arquivo` | Volta à última versão guardada. **A mudança se perde** |
| Preparei um arquivo por engano | `git restore --staged arquivo` | Sai da preparação, e a mudança continua |
| Publiquei um commit errado | `git revert CODIGO` | Cria um commit novo que desfaz o antigo |

O `revert` é o mais seguro para o que já foi publicado, porque acrescenta história em vez de apagar. O `git reset --hard` descarta mudanças não guardadas e pode sumir com commits da branch; evite-o por enquanto.

**Experimente:** faça um commit com uma frase errada, reverta com `git revert --no-edit HEAD` e veja no `git log --oneline` que os dois commits aparecem.

## Stash, tags e rebase

- 🎬 [Como utilizar o git stash e o git stash pop](https://www.youtube.com/watch?v=OtyNfSxpgoI)
- 🎬 [Como o rebase funciona?](https://www.youtube.com/watch?v=sowW5RgMjqA)
- 📄 [Fazendo stash e limpando](https://git-scm.com/book/pt-br/v2/Ferramentas-do-Git-Fazendo-Stash-e-Limpando), [Criando tags](https://git-scm.com/book/pt-br/v2/Fundamentos-do-Git-Criando-Tags) e [Rebase](https://git-scm.com/book/pt-br/v2/Ramifica%C3%A7%C3%A3o-Branching-no-Git-Rebase-Rebasing) (Pro Git, em português)

- **Stash** é uma gaveta: `git stash` guarda o trabalho pela metade e limpa a mesa; `git stash pop` devolve.
- **Tag** é um marco com nome, como `v0.1.0`. Diferente da branch, ela não anda.
- **Rebase** refaz os seus commits sobre a versão mais nova da outra branch, deixando o histórico em linha reta.

!!! warning "A regra do rebase"
    Rebase cria commits novos no lugar dos antigos. Não faça isso com commits que outras pessoas já usam.

## 🧪 Laboratório: `git-pratica`

Tempo estimado: 3 horas.

1. Crie o repositório público `git-pratica` no GitHub, com README e licença MIT, e clone.
2. Crie `notas/comandos.md` com os 10 comandos que você mais usou. Faça um commit.
3. Crie a branch `exercicio/lista` **e não entre nela ainda**: `git branch exercicio/lista`.
4. Na `main`, mude a primeira linha de `notas/comandos.md` e faça o commit.
5. Entre na branch (`git switch exercicio/lista`), mude a mesma linha de outro jeito e faça o commit.
6. Volte para a `main` e provoque o conflito com `git merge exercicio/lista`. Resolva.
7. Conte em `notas/conflito.md` o que o Git mostrou e como você decidiu.
8. Crie mais duas branches com melhorias pequenas. Junte uma por linha de comando e outra por pull request.
9. Rode e cole o resultado no README:

    ```bash
    git log --graph --oneline --all
    ```

10. Marque a versão e publique:

    ```bash
    git tag v0.1.0
    git push
    git push --tags
    ```

??? tip "Abriu uma tela estranha no terminal?"
    É o editor de texto do Git pedindo a mensagem do commit. No Vim, digite `:wq` e aperte Enter para salvar e sair. Para usar o VS Code no lugar dele, rode uma vez `git config --global core.editor "code --wait"`.

??? success "Como saber se deu certo"
    - O gráfico mostra uma linha que se divide e volta a se juntar.
    - `grep -r "<<<<<<<" notas/` só encontra a marca se você a colou de propósito no relato do conflito.
    - A página do repositório mostra a tag `v0.1.0`.
