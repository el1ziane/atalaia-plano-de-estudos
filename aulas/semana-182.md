Última semana. Você tem as peças: eventos, CDC, lago de dados, transformação, agendamento, qualidade e painel. Agora elas viram **uma** plataforma, que sobe com um comando e percebe quando algo quebra.

A outra metade da semana não tem código. É sobre propor, ouvir, explicar e ajudar outras pessoas a avançar. É o que mais distingue uma pessoa sênior.

## Propor antes de construir

- 🎬 [O que são design docs e como criar um](https://www.youtube.com/watch?v=q5EoKCntCbw)
- 📄 [Rust RFCs](https://github.com/rust-lang/rfcs) (propostas reais, em inglês)

Uma **RFC** é um pedido de comentários: "o problema é este, pensei em fazer assim, o que não vi?" O ADR, que você já escreve, registra uma decisão tomada. A RFC vem antes, quando ainda dá para mudar de ideia.

Escreva quando a mudança afeta outras pessoas ou é difícil de desfazer. Para trocar o nome de uma função, basta o pull request.

Um truque: mande primeiro para a pessoa que mais deve discordar. É melhor ouvi-la com o texto pela metade do que na reunião.

**Experimente:** a RFC recebeu 40 comentários e parou. Como destravar?

??? tip "Resposta"
    Junte os comentários em dois ou três pontos, escreva o que foi aceito, e leve só os que sobraram para uma conversa de 30 minutos. Alguém precisa ter o nome de quem **decide**, desde o começo. Consenso ajuda, mas não é obrigatório.

## Revisar com respeito

- 🎬 [Como fazer um bom code review](https://www.youtube.com/watch?v=jq4AxdaCID0)
- 📄 [Google: How to do a code review](https://google.github.io/eng-practices/review/reviewer/) (guia oficial, em inglês)

| Em vez de | Experimente |
|---|---|
| "Isso está errado." | "Se a lista vier vazia, esta linha falha. Você viu esse caso?" |
| "Eu faria de outro jeito." | (não comente, se os dois jeitos funcionam) |
| "Por que você fez isso??" | "Não entendi esta parte. Pode me contar o motivo?" |

Diga o peso do comentário: **precisa** mudar, sugestão, ou só curiosidade. E elogie o que está bom, com o motivo: também ensina.

**Experimente:** o pull request tem 2 mil linhas. Como você revisa?

??? tip "Resposta"
    Peça para dividir, com gentileza e uma sugestão de onde cortar. Ninguém revisa bem 2 mil linhas: a pessoa cansa e aprova. Se não der, combine uma conversa e percorram juntos, começando pelos testes.

## Dividir o que é grande

- 🎬 [Por que seniores ficam estagnados](https://www.youtube.com/watch?v=waHXK7V9fdc)
- 📄 [Shape Up](https://basecamp.com/shapeup) (livro gratuito da Basecamp, em inglês)

"Construir a plataforma" não cabe em uma tarefa. Divida em fatias que **funcionam**, de ponta a ponta, mesmo que finas:

1. Um tipo de evento chega ao painel, sem Kafka, com um arquivo.
2. O mesmo, com testes de qualidade e um alerta.
3. Agora com o Kafka no lugar do arquivo.
4. O segundo tipo de evento.

Compare com "semana 1: Kafka; semana 2: lago; semana 3: painel". Nesse, nada funciona até a última semana, e os problemas aparecem todos nela.

**Experimente:** as cinco falhas que você vai injetar entram em que fatia?

??? tip "Resposta"
    Uma em cada fatia, desde a segunda. Uma plataforma que só é testada no fim mostra no fim que não percebe nada.

## Explicar para quem não programa

- 🎬 [Metodologia STAR: contar bem o que você fez](https://www.youtube.com/watch?v=O-NQUP4kqGU)
- 📄 [Google: Technical Writing](https://developers.google.com/tech-writing) (curso gratuito, em inglês)

"O consumidor perdeu o offset e reprocessou a partição." Certo, e inútil para a diretora. Ela precisa de três coisas: **o que aconteceu com o número, o que ela deve fazer, e se vai repetir**.

> "As vendas de ontem apareceram em dobro entre 5h e 8h. Já está certo. Se você copiou o número antes das 8h, troque por 500 mil. Criamos uma conferência que segura o painel se isso acontecer de novo."

Nenhum termo técnico, e nenhuma mentira.

**Experimente:** ela pergunta: "Mas isso pode acontecer de novo?" A resposta honesta é "talvez".

??? tip "Resposta"
    "Esse erro, muito dificilmente. Outros vão acontecer, como em qualquer sistema. O que mudou é que agora nós percebemos antes de você." Prometer "nunca mais" gasta a confiança que você acabou de recuperar.

## Fazer outras pessoas avançarem

- 🎬 [O papel de uma pessoa staff engineer](https://www.youtube.com/watch?v=7-ELnjgbS-o)
- 📄 [Being Glue](https://www.noidea.dog/glue) (palestra de Tanya Reilly, em inglês)

- Quando perguntarem a mesma coisa pela **segunda** vez, escreva a resposta e mande o link.
- Quem está começando aprende mais com uma pergunta sua ("o que o erro diz?") do que com a correção pronta.
- O trabalho de juntar pessoas e resolver o que está no meio do caminho é valioso e pouco visto. Faça, **conte que fez**, e divida.

Em uma entrevista, as histórias valem mais que as listas de ferramentas. Conte cada uma em quatro partes: a **situação**, a sua **tarefa**, a **ação**, e o **resultado com número**. E tenha uma pronta sobre algo que deu errado.

**Experimente:** escreva, em quatro frases, a história de um defeito que você encontrou nestas 182 semanas.

??? tip "Resposta"
    Um exemplo, tirado desta aula: "O meu consumidor do Kafka terminava dizendo que não havia nada para ler, com um milhão de mensagens esperando (situação). Eu precisava que ele só parasse no fim de verdade (tarefa). Descobri que ele contava como vazias as leituras feitas antes de receber as partições, corrigi, e testei derrubando o programa no meio (ação). Um milhão de pedidos, nenhum perdido, nenhum em dobro (resultado)."

## 🧪 Laboratório: `plataforma-de-dados-completa`

Tempo estimado: 20 horas ou mais. Esta é a única sem solução: o desenho é seu.

O caminho de um pedido, do começo ao fim:

```text
PostgreSQL ──CDC──► Kafka ──► lago (Iceberg) ──dbt──► tabelas ──► painel (Streamlit)
                                    │                    │
                                    └──── Atalaia ◄──────┘      Airflow agenda tudo
```

1. Primeiro o documento de desenho, com contas e alternativas. Peça a revisão de **duas** pessoas, e responda a cada comentário.
2. A primeira fatia, fina e inteira.
3. As outras, uma por vez.
4. As cinco falhas, cada uma com um script em `falhas/`:

| Falha | Como causar | Quem deveria perceber |
|---|---|---|
| Carga duplicada | rodar o mesmo lote duas vezes | teste de id único |
| Coluna que sumiu | publicar um evento sem um campo | contrato |
| Queda de volume | descartar 60% de uma hora | detector de anomalias |
| Dado atrasado | parar o CDC por 2 horas | teste de frescor |
| Valor impossível | gravar um preço negativo na origem | teste de intervalo |

5. Para cada falha, anote o **tempo até perceber** e o **tempo até consertar**.
6. Um vídeo de até 3 minutos, e uma apresentação de 15 para quem não programa.

??? tip "Pista: a máquina não aguenta tudo ligado"
    Use os perfis do Docker Compose. `eventos` liga o Kafka e o CDC, `lote` liga o Airflow e o dbt. Dê um limite de memória a cada serviço. E escreva no README quanta memória é preciso.

??? tip "Pista: \"sobe com um comando\" em outra máquina"
    Peça a alguém para clonar e tentar, enquanto você só olha, sem ajudar. Cada pergunta que a pessoa fizer é uma linha que falta no README. Se não houver ninguém por perto, use uma máquina limpa do GitHub Codespaces.

**Pronto quando:** sobe com um comando, percebe as 5 falhas, e o desenho foi revisado por outra pessoa.

**Checkpoint:** `plataforma-de-dados-completa`, o fim do plano.

**Perguntas para se testar**

- Quando Spark é a escolha errada?
- O que garante que reprocessar um dia não duplica dados?
- Como você explicaria a uma diretora por que um painel ficou errado?
- Que parte do seu desenho falha primeiro se o volume crescer 10 vezes?

**Post no blog:** "Do primeiro comando a uma plataforma de dados completa: decisões, falhas e números".

E olhe para trás. Na semana 1, você abriu um terminal. Hoje, tem uma plataforma com testes, publicada, com o seu nome. A senioridade que falta vem do tempo com sistemas de verdade, com gente dependendo deles. Você chega lá sabendo perguntar, medir e explicar, que é a parte difícil de aprender sozinho.
