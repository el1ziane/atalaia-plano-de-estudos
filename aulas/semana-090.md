Chegou o fim da primeira grande fase: um motor, uma interface e um aplicativo que se instala. Lançar é contar essa história para quem ainda não sabe que precisa dele.

## Uma frase, um parágrafo, uma página

- 🎬 [How to write technical blog posts](https://www.youtube.com/watch?v=YODPgBadj80)
- 📄 [Technical Writing One](https://developers.google.com/tech-writing/one) (curso gratuito do Google, em inglês)

Descreva o projeto em três tamanhos. Do menor para o maior, porque o menor obriga a escolher:

- **Uma frase**, para o topo do README e o "About": o que é, para quem e o que muda. "Um controle de estufa que avisa antes de a planta secar, sem precisar de internet."
- **Um parágrafo**, para um anúncio: o problema, a ideia e o que já funciona hoje.
- **Uma página**, para o post do blog.

Como testar a frase: leia para alguém de fora e peça que explique com as próprias palavras. Se a pessoa disser "é tipo um aplicativo?", tente de novo.

Um **post técnico** bom não é a lista de funções. É uma dificuldade real e como você saiu dela:

1. **O problema**, com um exemplo que a pessoa reconhece.
2. **A primeira tentativa, e por que não deu certo.** É a parte que mais ensina e a que mais gente corta.
3. **O que funcionou**, com código curto e um número medido.
4. **O que ainda falta.** Dizer os limites aumenta a confiança no resto.
5. **Como experimentar**, em um comando.

**Experimente:** corte 30% do seu primeiro rascunho. O que saiu?

??? tip "O que costuma sair"
    O primeiro parágrafo inteiro ("No mundo de hoje, os dados…"), os adjetivos ("poderoso", "simples") e as frases que explicam o que o código ao lado já mostra. Troque "muito rápido" por "10 milhões de linhas em X segundos, neste computador".

## Uma demonstração de 20 segundos

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [VHS](https://github.com/charmbracelet/vhs) (projeto open source, em inglês)

Muita gente decide pelo GIF do README, sem ler nada. Escreva o roteiro **antes** de gravar:

| Segundos | O que aparece |
|---|---|
| 0 a 3 | O arquivo com problema. Só o suficiente para entender |
| 3 a 12 | A ação principal, sem erros de digitação e sem menus no caminho |
| 12 a 18 | O resultado: o problema encontrado |
| 18 a 20 | Parado, para dar tempo de ler |

Para linha de comando, o **VHS** grava a partir de um texto. Mudou a versão? Rode de novo, sem regravar à mão:

```text title="demo.tape"
Output docs/img/demo.gif
Set FontSize 22
Set Width 1000
Set Height 500

Type "viveiro conferir plantas.csv"
Enter
Sleep 4s
```

Para a janela do aplicativo, use um gravador de tela comum.

- **Dados sintéticos sempre.** Confira também o que aparece em volta: abas, nomes de arquivos, notificações.
- **Texto legível no celular.** Aumente a letra e grave uma janela pequena.
- **Abaixo de 5 MB.** Acima disso, a página abre antes do GIF.
- **Descreva em texto** no `alt` da imagem, para quem não pode vê-la.

**Experimente:** mostre o GIF, sem som e sem explicação, para alguém que não conhece o projeto. O que a pessoa acha que ele faz?

??? tip "Se ela errar"
    O começo não mostrou o problema. Sem ver o dado errado antes, o alerta no fim não significa nada.

## Onde contar

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Finding Users for Your Project](https://opensource.guide/finding-users/) (Open Source Guides, em inglês)

Poucos lugares, com um texto próprio para cada um:

| Lugar | O que funciona ali |
|---|---|
| LinkedIn | A sua história: o que aprendeu construindo, com o GIF |
| TabNews e outras comunidades em português | O post técnico, com a dificuldade e o número |
| [Show HN](https://news.ycombinator.com/showhn.html) | Algo que dá para **experimentar na hora**, em inglês, sem tom de propaganda |
| Comunidades de engenharia de dados | Primeiro participar. Depois contar, seguindo as regras de cada uma |

- **Leia as regras antes.** Várias comunidades removem autopromoção.
- **Não peça votos** a amigos. Em muitos lugares é proibido, e aparece.
- **Reserve o dia seguinte.** As primeiras perguntas pedem resposta rápida, e o que confundiu três pessoas vira correção no README.
- **Comentário duro acontece.** Agradeça o que for útil e deixe o resto passar. Ninguém ganha discussão em lançamento.

E combine com você, antes, o que é sucesso. "Mil estrelas" não depende de você. "Três pessoas de fora instalaram e me contaram como foi" é possível, e ensina mais.

**Experimente:** que número você olharia depois de um mês: estrelas ou issues abertas por desconhecidos?

??? tip "Resposta"
    Issues. A estrela é um aceno, e a issue é alguém que instalou, usou e se importou o bastante para escrever.

## Olhar para trás

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Retrospectivas](https://www.atlassian.com/br/team-playbook/plays/retrospective) (Atlassian, em português)

São 60 semanas de Atalaia. Antes de seguir, uma hora, três listas:

- **Manter:** o que funcionou e quero repetir?
- **Mudar:** o que custou mais do que devia?
- **Cortar:** o que eu faço por costume, e ninguém sente falta?

Use fatos, e não só memória. O histórico mostra quais pull requests demoraram, quais arquivos mudam toda hora e quanto tempo houve entre uma versão e outra:

```bash
git log --since="1 year ago" --name-only --format= | sort | uniq -c | sort -rn | head
```

O arquivo que lidera a lista costuma ser o que faz coisas demais. Escolha **no máximo três** mudanças para a próxima fase. Dez resoluções viram zero.

**Experimente:** o que você sabe hoje que teria mudado a decisão mais cara do projeto?

??? tip "Para que serve a resposta"
    Ela vira uma decisão de arquitetura nova, em `docs/adr/`, que substitui a antiga. A antiga não se apaga: quem chegar depois vai querer saber por que mudou.

## 🧪 Laboratório: `atalaia-launch-kit`

Tempo estimado: 3 horas.

1. `checklist.md`: antes, no dia e na semana seguinte. Comece pelos itens que já deram errado em lançamentos seus.
2. `modelos/post.pt-BR.md` e `modelos/post.en.md`, com as cinco partes e lacunas para preencher.
3. `modelos/anuncio.md`, com a frase, o parágrafo e uma versão para cada lugar.
4. `demo/roteiro.md` e o `demo.tape` de exemplo.
5. `onde.md`: cada lugar, com a regra principal e a data em que você a conferiu.

??? success "Uma solução possível: o coração do checklist"
    **Antes**

    - [ ] Instalei em uma máquina limpa, a partir do link público, e não da minha pasta
    - [ ] O início rápido funciona em 5 minutos, cronometrado
    - [ ] O README tem a frase, o GIF e como instalar, antes de qualquer rolagem
    - [ ] Todos os dados que aparecem são sintéticos
    - [ ] Há pelo menos 5 `good first issue` abertas

    **No dia**

    - [ ] Publiquei a versão com as notas
    - [ ] Abri os links do anúncio em uma janela anônima
    - [ ] Tenho duas horas livres para responder

    **Na semana seguinte**

    - [ ] Cada dúvida repetida virou uma mudança no README
    - [ ] Agradeci a quem relatou problemas
    - [ ] Anotei os números e o que eu faria diferente

**Pronto quando:** você usa o kit para lançar a v0.5.5.

## 🗼 No `atalaia`: sua vez, até a `v0.5.5`

Trabalhe em `feat/semana-90`.

1. Preencha o kit. Faça o checklist de verdade, sem marcar de memória.
2. O `CHANGELOG.md` fala com quem usa: "Agora dá para montar um fluxo só com o teclado", e não "refatora o painel".
3. O GIF: qual é o problema de dados que qualquer pessoa entende em 3 segundos?
4. Escreva o `docs/blog/lancamento.md` e publique também no seu blog.
5. Faça a retrospectiva da Fase 1 e guarde em `docs/retrospectivas/fase-1.md`.
6. Publique a **v0.5.5** e conte em dois lugares.

**Checkpoint:** o Atalaia é um produto que outra pessoa encontra, entende, instala e melhora. Confira o aprendizado:

- O que precisa estar escrito para uma pessoa nova contribuir sem falar com você?
- Quais são os três maiores riscos de segurança do aplicativo hoje?
- O que você faria diferente na Fase 1?

E escreva o post do blog da trilha: **"Lançando a versão desktop: o que aprendi"**. Depois, descanse uma semana. A próxima fase começa com contêineres.
