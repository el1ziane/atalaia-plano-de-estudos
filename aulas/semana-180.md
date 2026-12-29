"Desenhe um sistema que detecte fraude." A vontade é responder "Kafka e Flink". Quem tem experiência responde com perguntas: quantas compras por segundo? Em quanto tempo precisa saber? O que acontece se o sistema cair por dez minutos?

Esta semana tem pouco código e muita conta de guardanapo.

## Perguntar antes

- 🎬 [System design para engenharia de dados, em 45 minutos](https://www.youtube.com/watch?v=pVVPWNGESk0)
- 📄 [Fundamentals of Data Engineering](https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/) (livro de Reis e Housley, em inglês)

Cinco perguntas mudam o desenho:

| Pergunta | Se a resposta for… | …então |
|---|---|---|
| **Volume?** | 5 GB por dia | uma máquina basta |
| **Pressa?** | "o painel das 9h" | lote |
| **Erro aceitável?** | nenhum, é dinheiro | conciliação com a origem |
| **Dado pessoal?** | sim | menos cópias, prazo para apagar |
| **Orçamento e equipe?** | duas pessoas | serviços gerenciados, poucas peças |

E uma sexta, que quase ninguém faz: **que decisão alguém toma com isso?** Se nenhuma, o melhor sistema é nenhum.

**Experimente:** pediram "todos os dados, em tempo real, sem erro". Como continuar a conversa?

??? tip "Resposta"
    Com preços. "Em um minuto custa X e uma pessoa de plantão. Em uma hora custa um décimo. O que você faria de diferente com o de um minuto?" Requisito sem preço é desejo.

## A conta de guardanapo

- 🎬 [System design math](https://www.youtube.com/watch?v=R1CYnjGJY-E)
- 📄 [Google SRE Workbook: Non-Abstract Large System Design](https://sre.google/workbook/non-abstract-design/) (livro gratuito, em inglês)

Um dia tem 86.400 segundos. Arredonde para 100 mil, e tudo dá para fazer de cabeça.

**50 milhões de eventos por dia, de 400 bytes:**

- Vazão média: 50 milhões ÷ 86.400 ≈ **580 por segundo**.
- Pico, 5 vezes a média: ≈ **2.900 por segundo**, ou 1,2 MB/s.
- Por dia, cru: 50 milhões × 400 = **20 GB**.
- Em Parquet, se comprimir 6 vezes: 3,3 GB por dia, **1,2 TB por ano**.
- Kafka com 7 dias e 3 cópias: 20 × 7 × 3 = **420 GB**.

Compare com o que você já mediu. Na semana 175, o seu computador publicou 158 mil eventos por segundo. O pico deste sistema é 50 vezes menor. A conta acabou de dizer que **não** é preciso um grupo de máquinas por causa do volume. Pode ser por causa da disponibilidade, e aí a justificativa é outra.

**Experimente:** de onde vieram o "5 vezes" e o "6 vezes"?

??? tip "Resposta"
    São suposições, e é preciso escrever isso ao lado. O pico se mede em um sistema parecido, e a compressão, gravando uma amostra de um milhão de linhas. Uma conta com suposições visíveis se corrige. Um número sem origem vira verdade.

## Lote, fluxo ou os dois

- 🎬 [Lambda, Kappa ou plataforma de streaming](https://www.youtube.com/watch?v=vOYpLg5uB2g)
- 📄 [Questioning the Lambda Architecture](https://www.oreilly.com/radar/questioning-the-lambda-architecture/) (artigo de Jay Kreps, em inglês)

- **Lote**: tudo o que chegou, de tempos em tempos. Fácil de refazer.
- **Fluxo**: cada evento, ao chegar. Rápido e trabalhoso.
- **Misto** (*lambda*): os dois ao mesmo tempo, um número rápido e outro certo. O preço é escrever a mesma regra **duas vezes**, e explicar por que os números não batem.
- ***Kappa***: só o fluxo. Refazer é reler o diário do começo.

Uma saída intermediária cobre muitos casos: **lotes pequenos**, a cada 5 ou 15 minutos, com o mesmo código do lote.

**Experimente:** fraude em cartão, estoque da loja e folha de pagamento. Qual para cada um?

??? tip "Resposta"
    Fraude é fluxo: depois de aprovar a compra, é tarde. Estoque vai bem com lotes de 5 minutos. A folha é lote, uma vez por mês, com muita conferência. Ninguém ganha nada sabendo a folha em tempo real.

## Cópias, fatias e verdades

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Designing Data-Intensive Applications](https://dataintensive.net/) (livro de Martin Kleppmann, em inglês)

- **Replicação**: o mesmo dado em várias máquinas. Protege de queda e divide a **leitura**.
- **Particionamento**: pedaços diferentes em cada máquina. Divide a **escrita** e o tamanho. O perigo é a chave desigual, que você já viu no Kafka e verá no Spark.
- **Consistência**: depois de gravar, todo mundo lê o valor novo? Nas réplicas, há um atraso.

Quando a rede entre duas máquinas cai, é preciso escolher: recusar pedidos para não errar, ou responder com um valor talvez velho. O saldo do banco recusa. A contagem de curtidas responde. Não existe a opção "nenhum dos dois".

**Experimente:** uma pessoa troca o nome no perfil, a página recarrega, e o nome antigo aparece. O que houve?

??? tip "Resposta"
    A escrita foi para a máquina principal, e a leitura, para uma réplica atrasada. Uma correção comum: por alguns segundos depois de gravar, **aquela** pessoa lê da principal.

## O que falha, e o documento

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Design Docs at Google](https://www.industrialempathy.com/posts/design-docs-at-google/) (artigo de Malte Ubl, em inglês)

Passe o dedo por cada caixa do desenho e pergunte: "e se **esta** parar?" Se a resposta é "tudo para", é um **ponto único de falha**. Às vezes tudo bem, desde que seja escolha.

Prefira falhar aos poucos. Se o serviço de recomendação cair, a loja mostra os mais vendidos. Isso é **degradação controlada**.

O desenho mora em um documento curto:

```markdown title="modelo-documento-de-desenho.md"
# Título: o problema, e não a ferramenta

**Situação:** rascunho | em revisão | aceito   **Quem:** …   **Data:** …

## Problema e quem o tem
## O que está fora
## Requisitos e contas (com as suposições)
## Desenho (uma figura e o caminho de um dado)
## Alternativas recusadas, e por quê
## Falhas: o que para, quem percebe, como volta
## Privacidade e segurança
## Custo por mês
## Entregas: a primeira útil em 2 semanas
## Perguntas em aberto
```

A seção mais lida é a das alternativas recusadas. Ela mostra que você pensou, e evita a mesma discussão daqui a um ano.

**Experimente:** o seu documento não tem nenhuma pergunta em aberto. É bom sinal?

??? tip "Resposta"
    Quase nunca. Ou o problema era pequeno demais para um documento, ou você escondeu as dúvidas. As pessoas que revisam ajudam mais quando sabem onde você não tem certeza.

## 🧪 Laboratório: `desenhos-de-sistemas`

Tempo estimado: 8 horas.

1. `01-vendas.md`: vendas diárias de 300 lojas inventadas, painel às 8h.
2. `02-fraude.md`: 200 compras por segundo, resposta em até 1 segundo.
3. `03-catalogo.md`: 5 mil tabelas, 400 pessoas procurando.
4. Em cada um, uma alternativa **mais simples**, defendida com vontade.
5. Explique um deles em 45 minutos, em voz alta. Grave e escute.
6. No README, o que mudou depois da revisão.

??? success "Uma solução possível"
    Um começo para o `01-vendas.md`. O resto é seu:

    **Contas.** 300 lojas × 2.000 itens por dia = 600 mil linhas. A 200 bytes, 120 MB por dia, 44 GB por ano, sem comprimir. Cabe em um notebook por muitos anos.

    **Desenho.** Cada loja manda um arquivo à noite. Às 5h, um programa confere, carrega e testa. Às 8h, o painel lê uma tabela já pronta.

    **Falhas.** Uma loja não mandou: o painel mostra as 299 e **diz** qual falta. O programa caiu às 5h: há 3 horas para rodar de novo, e rodar de novo não duplica.

    **Alternativa recusada: Kafka e Spark.** O volume é milhares de vezes menor que o capaz de justificá-los, e ninguém olha antes das 8h. Reavaliar se passar de 100 milhões de linhas por dia ou se alguém precisar do dado em menos de uma hora.

**Pronto quando:** cada caso tem contas, falhas previstas e uma alternativa recusada com motivo.
