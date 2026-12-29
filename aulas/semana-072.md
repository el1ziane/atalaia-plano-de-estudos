Enquanto desenha, a pessoa quer uma olhada rápida, e não a verdade completa. Uma amostra em um segundo permite testar dez ideias no tempo de uma. Mas a amostra também mente, e é seu dever avisar.

## Amostras: três jeitos de pegar um punhado

- 🎬 [Tudo sobre amostragem aleatória simples](https://www.youtube.com/watch?v=Wc6rFK19jKc)
- 🎬 [Reservoir Sampling Algorithm](https://www.youtube.com/watch?v=DWZqBN9efGg)
- 📄 [Samples](https://duckdb.org/docs/2.0/sql/samples) (DuckDB, em inglês)
- 📄 [Reservoir Sampling](https://samwho.dev/reservoir-sampling/) (Sam Rose, em inglês, com animações)

O jeito mais usado é o pior: `LIMIT 1000`. Ele pega o que aparece **primeiro**. Se o arquivo está em ordem de data, a sua prévia só tem janeiro.

Medi aqui, com 20 milhões de linhas, a média de uma coluna:

| | Tempo | Como escolhe |
|---|---|---|
| Tudo | 14 ms | |
| `USING SAMPLE 1% (system)` | **1,4 ms** | Sorteia blocos inteiros |
| `USING SAMPLE 1% (bernoulli)` | 35 ms | Uma moeda para cada linha |
| `USING SAMPLE reservoir(10000 ROWS)` | 34 ms | Um número exato de linhas |

Surpresa: duas das amostras demoraram **mais** do que ler tudo. Uma média é barata, e o sorteio linha a linha não é. A amostra compensa quando o que vem **depois** dela é caro.

O **system** é rápido porque pula blocos. O preço: vizinhos vêm juntos. Se cada bloco tem um dia, 1% dos blocos é 1% dos **dias**.

O **reservatório** resolve um problema bonito: escolher 3 pessoas de uma fila, sem saber o tamanho dela, com chance igual para todas:

```python
import random


def sortear(fila, quantas, sorteio):
    guardadas = []
    for numero, pessoa in enumerate(fila):
        if numero < quantas:
            guardadas.append(pessoa)
        elif (lugar := sorteio.randrange(numero + 1)) < quantas:
            guardadas[lugar] = pessoa
    return guardadas


sorteio = random.Random(7)
vezes = [0] * 10
for _ in range(30_000):
    for pessoa in sortear(range(10), 3, sorteio):
        vezes[pessoa] += 1
print([round(v / 30_000, 2) for v in vezes])
# → [0.3, 0.3, 0.3, 0.31, 0.3, 0.3, 0.29, 0.3, 0.3, 0.3]
```

Todas perto de 0,30, que é 3 em 10. A primeira da fila não leva vantagem, e a última também não.

**Repetir.** Uma prévia que muda a cada clique confunde: "sumiu a linha que eu estava olhando". Fixe a semente com `REPEATABLE`.

**Experimente:** em qual lugar do fluxo a amostra entra, antes ou depois do filtro?

??? tip "Resposta"
    Antes é mais rápido, e perigoso: se só 1 em 10 mil passa pelo filtro, mil linhas de amostra dão **zero** na prévia. A pessoa acha que o filtro está errado. Uma saída: filtrar primeiro, quando o filtro desce até a leitura, e só então limitar.

## O que a amostra esconde

- 🎬 [Amostragem estratificada na prática com Python](https://www.youtube.com/watch?v=FJi23G380b4)
- 📄 [Amostragem](https://pt.wikipedia.org/wiki/Amostragem_(estat%C3%ADstica)) (Wikipédia, em português)

```python
import duckdb

con = duckdb.connect()
con.execute("""
    CREATE TABLE pedidos AS
    SELECT i AS id, IF(i = 77777, NULL, 'ok') AS email, i % 5000 AS cliente FROM range(100000) t(i)
""")
con.execute("INSERT INTO pedidos VALUES (42, 'ok', 1)")
MEDIDAS = "COUNT(*) - COUNT(email) AS vazios, COUNT(*) - COUNT(DISTINCT id) AS repetidos"
print("tudo:   ", con.execute(f"SELECT {MEDIDAS} FROM pedidos").fetchall())
amostra = "(SELECT * FROM pedidos USING SAMPLE reservoir(1000 ROWS) REPEATABLE (1))"
print("amostra:", con.execute(f"SELECT {MEDIDAS} FROM {amostra}").fetchall())
# → tudo:    [(1, 1)]
# → amostra: [(0, 0)]
```

Um vazio e um repetido, e a amostra diz que está tudo limpo. Guarde quem a amostra engana:

- **O raro.** Um erro em 100 mil quase nunca cai em mil linhas.
- **A unicidade.** O par repetido só aparece se **os dois** forem sorteados.
- **A junção.** 1% de um lado com 1% do outro quase não se encontram. Sorteie **um** lado só, o maior, e deixe o cadastro inteiro.
- **Totais.** A soma da amostra não é a soma. Não mostre como se fosse.

A regra do Atalaia fica assim: **a amostra serve para desenhar, e nunca para aprovar**. O selo de "passou" exige o dado inteiro.

## Rodar até aqui

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [nx.ancestors](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.dag.ancestors.html) (NetworkX, em inglês)

A pessoa clica em um nó no meio. Rode os **ancestrais** dele, e ele. Mais nada. Você já tem a peça, da semana 67:

```python
def ate_aqui(esperas: dict[str, list[str]], alvo: str) -> dict[str, list[str]]:
    precisa, pilha = set(), [alvo]
    while pilha:
        if (no := pilha.pop()) not in precisa:
            precisa.add(no)
            pilha += esperas[no]
    return {no: quem for no, quem in esperas.items() if no in precisa}


FLUXO = {"ler": [], "limpar": ["ler"], "resumo": ["limpar"], "modelo": ["limpar"], "gravar": ["modelo"]}
print(list(ate_aqui(FLUXO, "resumo")))
# → ['ler', 'limpar', 'resumo']
```

O resultado é outro fluxo, válido e menor. O compilador nem sabe que é parcial. Quando uma ideia nova usa as peças que já existem, é um bom sinal do desenho.

**Atenção:** uma prévia **nunca** pode gravar. Se o alvo for um nó que envia ou apaga, mostre o que ele *faria*.

**Rápido de verdade.** O alvo do plano é menos de 1 segundo entre o clique e a tela. Três ajudas: pedir só as linhas que aparecem; aproveitar o cache dos ancestrais; e **esperar a pessoa parar de digitar** antes de rodar.

## Cancelar a prévia velha

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [threading.Event](https://docs.python.org/pt-br/3/library/threading.html#event-objects) (Python, em português)

A pessoa muda o filtro cinco vezes em três segundos. São cinco prévias, e só a última interessa. É a corrida da semana 65, agora no servidor.

Dê a cada pedido um **número crescente**, por fluxo. Ao chegar um novo, cancele o anterior com o que você construiu na semana 64. E, antes de responder, confira: ainda sou o mais novo?

Em um fluxo misto, o cancelamento passa por três lugares: o `interrupt` na ilha SQL, a pergunta entre um lote e outro na ilha Python, e a conferência entre um nó e o seguinte.

**Experimente:** a execução **completa** está rodando, e a pessoa pede uma prévia. Cancela a completa?

??? tip "Resposta"
    Não! São filas separadas. A completa foi pedida de propósito, e só um clique em Cancelar a para. A prévia é descartável. Se as duas disputarem o processador, dê menos threads para a prévia, ou avise.

## 🧪 Laboratório: `atalaia-sample-run`

Tempo estimado: 3 horas.

1. Um fluxo pequeno com três modos: tudo, amostra e "até aqui".
2. Testes mínimos:
    - a mesma semente dá as mesmas linhas;
    - "até aqui" não roda o irmão nem o seguinte. Conte as execuções;
    - um nó que grava não roda na prévia;
    - um pedido novo cancela o velho, e só o novo responde.
3. Meça: a amostra deve ser pelo menos **10 vezes** mais rápida. Use um fluxo com uma conta cara, e não uma média simples. Você viu por quê.

    ??? tip "Pista: a amostra não ficou mais rápida?"
        Olhe o `EXPLAIN ANALYZE`. Se o sorteio está depois da leitura completa, você só mudou o final. O `system` em Parquet, ou um filtro pelo número da linha, evita ler. E a semente fixa pode ter um custo: em alguns casos, o DuckDB roda em uma thread só para garantir a repetição.

4. No README, o caso em que a amostra escondeu um problema.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-72`.

1. Decida quem escolhe a amostra: a pessoa, ou o motor pelo tamanho da tabela? Escreva o motivo.
2. O resultado precisa **carregar** a informação de que é amostra. Se for só um texto na tela, alguém vai copiar o número para um slide.
3. Testes mínimos: os do laboratório; um teste de qualidade em amostra **não** devolve "passou"; e a junção com o cadastro inteiro encontra os pares.
4. `RodarAteAqui.tsx`: um botão no nó e um atalho. Os nós que não rodaram ficam apagados.
5. Meça do clique até a tela em 5 fluxos. Liste os 2 mais lentos, com a causa. Não conserte ainda: a semana 74 é para isso.
