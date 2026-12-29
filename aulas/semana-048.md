O HTML disse o que cada coisa é. O CSS diz onde ela fica e como aparece. Esta semana é sobre **posição e tamanho**, a parte que mais irrita quem começa, quase sempre por falta de duas ideias simples.

## A caixa de cada elemento

- 🎬 [Entenda o Box Model](https://www.youtube.com/watch?v=W_HppbRhl3g)
- 🎬 [Box-sizing](https://www.youtube.com/watch?v=ENewYUEMC7c)
- 📄 [Box model](https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Styling_basics/Box_model) (MDN, em português)

Uma regra de CSS tem um **seletor** (quem) e **declarações** (como):

```css
.cartao {
  width: 200px;
  padding: 20px;
  border: 5px solid green;
  margin: 10px;
}
```

Tudo na página é uma caixa, de dentro para fora: conteúdo, **padding** (respiro interno), **borda** e **margin** (distância dos vizinhos).

Pergunta: qual a largura desse cartão na tela? Quase todo mundo diz 200. O navegador diz **250**: os 200 são só do conteúdo, mais 20 de padding e 5 de borda de cada lado.

Por isso quase todo projeto começa assim:

```css
*, *::before, *::after {
  box-sizing: border-box;
}
```

Agora `width: 200px` inclui o padding e a borda, e o cartão mede 200. A margem continua do lado de fora.

**Quando duas regras brigam**, vence a mais específica: `id` ganha de classe, que ganha de etiqueta. No empate, vence a que foi escrita por último. Use só classes, e quase nunca vai haver briga. O `!important` ganha à força, e a próxima pessoa vai precisar de outro `!important`.

**Experimente:** dois parágrafos, um em cima do outro. O de cima tem `margin-bottom: 30px`, e o de baixo tem `margin-top: 20px`. Qual a distância entre eles?

??? tip "Resposta"
    30, e não 50. Margens verticais de blocos vizinhos **se juntam**, e a maior fica. Dentro de um flex ou de um grid isso não acontece: lá daria 50. Usar `gap` evita a dúvida.

## Flexbox: uma direção

- 🎬 [FlexBox CSS: guia atualizado](https://www.youtube.com/watch?v=nAZW6ynuYyE)
- 📄 [Conceitos básicos de flexbox](https://developer.mozilla.org/pt-BR/docs/Web/CSS/Guides/Flexible_box_layout/Basic_concepts) (MDN, em português)

O flexbox arruma os filhos em **uma linha ou uma coluna**:

```css
.topo {
  display: flex;
  justify-content: space-between; /* ao longo da linha */
  align-items: center;            /* no outro sentido */
  gap: 16px;
}
```

Duas propriedades fazem o resto: `flex: 1` no filho que deve ocupar o espaço que sobra, e `flex-wrap: wrap` no pai, para quebrar a linha quando não couber.

Uma pegadinha pega todo mundo em telas de dados. Um filho de flex **não encolhe abaixo do seu conteúdo**. Uma tabela larga ou um nome de coluna enorme empurra a página inteira para o lado. A correção é avisar que ele pode encolher:

```css
.conteudo {
  flex: 1;
  min-width: 0;
}
```

## Grid: duas direções

- 🎬 [CSS Grid e Flexbox: quando utilizar?](https://www.youtube.com/watch?v=0mupCznyGqE)
- 📄 [Learn CSS: Layout](https://web.dev/learn/css/layout) (web.dev, em inglês)

O grid desenha linhas **e** colunas no pai, e os filhos ocupam os lugares:

```css
.pagina {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  grid-template-rows: auto 1fr;
  grid-template-areas:
    "topo topo"
    "menu conteudo";
  min-height: 100vh;
}
.topo { grid-area: topo; }
.menu { grid-area: menu; }
.conteudo { grid-area: conteudo; }
```

`1fr` é "uma parte do que sobrou". O `minmax(0, 1fr)` é o `min-width: 0` do grid: deixa a coluna encolher.

E esta linha resolve grade de cartões quase sozinha:

```css
.cartoes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}
```

Leia assim: "ponha quantas colunas couberem, cada uma com pelo menos 200 px, e divida a sobra". Com 4 cartões e sem mais nenhuma regra, medi no navegador:

| Espaço disponível | Colunas |
|---|---|
| 1000 px | 4 |
| 700 px | 3 |
| 340 px | 1 |

**Qual usar?** Pergunte quem manda. Se o **conteúdo** decide o tamanho, como em um menu ou uma barra de botões, use flex. Se o **desenho** decide, como em uma página ou uma grade de cartões, use grid. Os dois convivem: grid por fora e flex dentro de cada pedaço é o mais comum.

## O inspetor é seu melhor amigo

- 🎬 [Debugger de JavaScript no DevTools](https://www.youtube.com/watch?v=ReL1M9m2wqc) (para rever na semana 50)
- 📄 [Chrome DevTools](https://developer.chrome.com/docs/devtools/) (Chrome for Developers, em inglês)

Aperte F12, ou clique com o botão direito e escolha Inspecionar. Quatro usos que economizam horas:

1. **passar o mouse** sobre o elemento: as cores mostram conteúdo, padding, borda e margem;
2. aba **Styles**: regras riscadas são as que perderam a briga;
3. aba **Computed**: o tamanho final, com o desenho da caixa;
4. a etiqueta **grid** ou **flex** ao lado do elemento: clique e veja as linhas desenhadas na página.

Dá para mudar tudo ali, ao vivo. Só não esqueça de copiar para o arquivo: recarregou, perdeu.

## Prática paralela P2: wireframes e fluxos

- 🎬 [Wireframe no Figma](https://www.youtube.com/watch?v=O7jXn04UTGA)
- 🎬 [10 Heurísticas de Nielsen](https://www.youtube.com/watch?v=f0-PSQNJ-so)
- 📄 [10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) (Nielsen Norman Group, em inglês)

**Wireframe** é o rascunho da tela, em caixas cinza e sem cor. Serve para discutir **o que** aparece antes de gastar tempo com **como** aparece. Papel e caneta funcionam muito bem. No computador, há o Figma e o Penpot, que é open source.

Antes da tela, desenhe o **fluxo**: "abri a página, vi uma falha, quero saber quais linhas falharam". Cada seta é uma chance de a pessoa se perder.

O Jakob Nielsen resumiu em 10 heurísticas o que costuma dar errado. Cinco delas, no caso do Atalaia:

| Heurística | Na tela |
|---|---|
| Mostrar o estado do sistema | "Rodando 12 de 40 testes" |
| Falar a língua de quem usa | "3 linhas sem e-mail", e não `not_null: 3` |
| Permitir voltar atrás | Desfazer a exclusão de uma conexão |
| Prevenir erros | "Testar conexão" antes de salvar |
| Ajudar a sair do erro | "Senha recusada. Confira a variável `PG_SENHA`" |

**Entregável:** em `docs/wireframes.md`, no `atalaia-ux-research`, ponha o fluxo "ver e entender uma falha", 3 telas rascunhadas e uma avaliação delas pelas 10 heurísticas. Escreva o problema, a gravidade de 1 a 4 e a correção. Use só dados inventados.

## 🧪 Laboratório: `web-02-css-layout`

Tempo estimado: 3 horas.

1. Monte o HTML de um painel: barra do topo, menu lateral, 4 cartões com números e uma área maior embaixo.
2. Em `css/layout.css`, faça o esqueleto com **flex**. Guarde em um commit.
3. Refaça com **grid**. No README, conte quantas regras cada um usou e qual foi mais fácil de ler.
4. Ponha uma tabela com 15 colunas na área maior. Ela deve rolar **dentro** da própria caixa, sem empurrar a página.

    ??? tip "Pista"
        `overflow-x: auto` em uma `div` em volta da tabela, e `min-width: 0` ou `minmax(0, 1fr)` em quem está por fora.

5. Teste em 360, 768 e 1440 px. No inspetor, o ícone de celular muda a largura. Depois, cole no console:

    ```js
    const passou = [...document.querySelectorAll('body *')].filter(
      (e) => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1,
    )
    console.log(document.documentElement.scrollWidth <= innerWidth ? 'sem rolagem lateral' : passou)
    ```

    Se houver rolagem lateral, ele lista os suspeitos.

    ??? success "Um esqueleto possível"
        ```css title="css/layout.css"
        *, *::before, *::after { box-sizing: border-box; }
        body { margin: 0; }
        .pagina { display: grid; grid-template-columns: minmax(0, 1fr); }
        .topo { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 16px; }
        .menu { display: flex; gap: 8px; overflow-x: auto; padding: 8px 16px; }
        .conteudo { padding: 16px; display: grid; gap: 16px; grid-template-columns: minmax(0, 1fr); }
        .cartoes { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
        .rolagem { overflow-x: auto; }

        @media (min-width: 800px) {
          .pagina { grid-template-columns: 220px minmax(0, 1fr); }
          .topo { grid-column: 1 / -1; }
          .menu { flex-direction: column; }
        }
        ```

        O `@media` é assunto da semana que vem. Se o seu ficou bom sem ele, melhor ainda.

6. Escolha um cartão e explique no README o tamanho real dele, com um print do desenho da caixa.
