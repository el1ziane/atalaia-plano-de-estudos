Uma pessoa de 1,90 m não é estranha. Uma de 40 kg também não. Uma de 1,90 m **e** 40 kg é. Os métodos da semana 40 olham uma coluna por vez e não veem isso. Os desta semana olham a linha inteira, sem ninguém dizer antes o que procurar.

## Isolation Forest: quem é fácil de separar

- 🎬 [Anomaly detection with Isolation Forest Crash Course](https://www.youtube.com/watch?v=JGvORkwzo4I)
- 📄 [Novelty and Outlier Detection](https://scikit-learn.org/stable/modules/outlier_detection.html) (scikit-learn, em inglês)

Imagine o jogo de adivinhar uma pessoa com perguntas de sim ou não. Quem é comum precisa de muitas. Quem é raro sai em duas: "tem mais de 2 metros?", "tem cabelo azul?".

O **Isolation Forest** faz isso com cortes sorteados. Cada árvore vai cortando os dados ao acaso até deixar cada linha sozinha. Linhas que ficam sozinhas cedo são suspeitas.

Os dados do exemplo são pedidos inventados, com dois defeitos plantados: em 50 linhas o `total` ficou 10 vezes maior, e em outras 50 o `peso` foi trocado entre si.

```python
import numpy as np
from sklearn.ensemble import IsolationForest

g = np.random.default_rng(7)
n = 5_000
qtd = g.integers(1, 20, n)
preco = g.lognormal(3, 0.4, n)
dados = np.column_stack([qtd, preco, qtd * preco, qtd * g.normal(0.5, 0.05, n)])

ruins = g.choice(n, 100, replace=False)
total_errado, peso_trocado = ruins[:50], ruins[50:]
dados[total_errado, 2] *= 10
dados[peso_trocado, 3] = g.permutation(dados[peso_trocado, 3])


def achados(notas) -> tuple[int, int]:
    """Dos 100 mais suspeitos, quantos são de cada defeito."""
    suspeitos = set(np.argsort(notas)[-100:].tolist())
    return len(suspeitos & set(total_errado.tolist())), len(suspeitos & set(peso_trocado.tolist()))


floresta = IsolationForest(random_state=0).fit(dados)
print(achados(-floresta.score_samples(dados)))
# → (35, 7)
```

Achou 35 dos 50 totais errados e só 7 dos 50 pesos trocados. O peso trocado é um valor **normal**, no lugar errado: 8 kg existe, mas não para um pedido de 2 itens.

O sinal de menos está ali porque o scikit-learn dá nota **menor** para o mais estranho. É fácil inverter sem querer e passar a apontar as linhas mais comuns da tabela.

## LOF: estranho perto dos vizinhos

- 🎬 [Outlier Detection in Python: Local Outlier Factor](https://www.youtube.com/watch?v=iaYe0lWrhn8)
- 📄 [Local Outlier Factor](https://scikit-learn.org/stable/modules/outlier_detection.html) (scikit-learn, em inglês; mais abaixo na mesma página)

Uma casa isolada é normal no sertão e estranha no centro de São Paulo. O **LOF** compara cada ponto com a sua vizinhança: se os vizinhos estão muito mais juntos entre si do que com ele, ele destoa.

Como usa distância, a escala importa. Se uma coluna vai até 5 mil e a outra até 20, só a primeira conta. Por isso, logaritmo e escala antes:

```python
from sklearn.neighbors import LocalOutlierFactor
from sklearn.preprocessing import StandardScaler

ajustados = StandardScaler().fit_transform(np.log(dados))
lof = LocalOutlierFactor(n_neighbors=50).fit(ajustados)
print(achados(-lof.negative_outlier_factor_))
# → (50, 33)
```

Muito melhor: todos os totais errados e 33 dos pesos trocados. Mas o LOF compara com vizinhos e fica lento em tabelas grandes. O Isolation Forest treina com amostras e aguenta milhões de linhas.

**PyOD** é uma biblioteca com dezenas desses detectores, todos com o mesmo jeito de usar. Aqui, um chamado ECOD:

```python
from pyod.models.ecod import ECOD

print(achados(ECOD().fit(ajustados).decision_scores_))
# → (5, 0)
```

O ECOD foi mal **neste caso**: ele olha cada coluna em separado, e o defeito estava na relação entre elas. Em outra tabela poderia ganhar. Não existe o melhor detector, existe o que você mediu nos **seus** dados.

## O que você sabe vale mais do que o modelo

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [PyOD](https://github.com/yzhao062/pyod) (README oficial, em inglês)

Você sabe que `total = qtd × preço` e que cada item pesa mais ou menos o mesmo. Conte isso ao modelo, em duas colunas novas:

```python
relacoes = np.column_stack([
    np.log(dados[:, 2] / (dados[:, 0] * dados[:, 1])),
    np.log(dados[:, 3] / dados[:, 0]),
])
floresta = IsolationForest(random_state=0).fit(relacoes)
print(achados(-floresta.score_samples(relacoes)))
# → (50, 43)
```

De 42 acertos para 93, **com o mesmo modelo do começo**. Duas divisões fizeram mais do que trocar de algoritmo três vezes.

E dá para ir além: `total = qtd × preço` nem precisa de modelo. É uma regra, que cabe no `checks.yml`, não tem alarme falso e qualquer pessoa entende. **O detector serve para descobrir o que ninguém sabia. O que você já sabe vira teste.**

## PCA: enxergar muitas colunas em um gráfico

- 🎬 [Análise de componentes principais (PCA)](https://www.youtube.com/watch?v=ecExVNbR5N8)
- 📄 [PCA](https://scikit-learn.org/stable/modules/decomposition.html) (scikit-learn, em inglês)

Não dá para desenhar 4 colunas em um papel. O **PCA** cria colunas novas, chamadas componentes, misturando as antigas. A primeira guarda o máximo possível da variação; a segunda, o máximo do que sobrou; e assim por diante. É como procurar o melhor ângulo para fotografar um objeto.

```python
from sklearn.decomposition import PCA

pca = PCA().fit(ajustados)
print(pca.explained_variance_ratio_.round(3).tolist())
# → [0.704, 0.279, 0.012, 0.004]
```

Os dois primeiros guardam 98% da variação. Parece ótimo para um gráfico, e é aí que mora a armadilha:

```python
componentes = pca.transform(ajustados)
distancia = lambda c: np.abs(c / c.std(axis=0)).max(axis=1)
print("dois primeiros:", achados(distancia(componentes[:, :2])))
# → dois primeiros: (0, 0)
print("dois últimos:", achados(distancia(componentes[:, 2:])))
# → dois últimos: (50, 43)
```

Os defeitos estavam **nos 2% que o gráfico jogaria fora**. Faz sentido: em pedidos normais, o total segue a quantidade e o preço, então essa diferença quase não varia. Só varia nos errados.

## Medir um detector

- 🎬 [Descomplicando a matriz de confusão](https://www.youtube.com/watch?v=vNpD7ctJlvA) (o mesmo da semana 41)
- 📄 [Precision-Recall](https://scikit-learn.org/stable/auto_examples/model_selection/plot_precision_recall.html) (scikit-learn, em inglês)

O detector dá uma nota para cada linha. **Você** escolhe onde cortar. O parâmetro `contamination` faz esse corte: 0,02 aponta os 2% mais estranhos.

Sempre haverá 2% mais estranhos, **mesmo em uma tabela perfeita**. O detector não sabe dizer "aqui não há nada".

Por isso a injeção de defeitos: você estraga linhas de propósito, com gabarito, e mede. Com 100 linhas apontadas e 100 defeitos, precisão e revocação são o mesmo número. Se apontar mais, a revocação sobe e a precisão cai.

**Experimente:** o seu detector achou 95% dos defeitos plantados. Ele vai achar 95% dos defeitos reais?

??? tip "Resposta"
    Não. Ele achou os defeitos **que você imaginou**. Multiplicar por 10 é fácil de ver. Os reais podem ser mais discretos. Plante tipos diferentes, com intensidades diferentes, e publique o resultado por tipo, como a dupla de números desta aula.

## 🧪 Laboratório: `anomalias-tabulares`

Tempo estimado: 9 horas.

1. Escreva `gerar_defeitos.py` com pelo menos 4 tipos: valor multiplicado, colunas trocadas, texto repetido e combinação impossível. Cada linha estragada leva o nome do defeito.
2. Rode três detectores. Meça precisão e revocação **por tipo de defeito**.
3. Os testes do gerador, porque um gabarito errado estraga tudo:

    ```python title="tests/test_defeitos.py"
    import numpy as np

    from anomalias_tabulares.gerar_defeitos import gerar


    def test_quantidade_e_gabarito():
        dados, defeito = gerar(linhas=1_000, por_tipo=10, semente=1)
        assert len(dados) == len(defeito) == 1_000
        tipos, contagem = np.unique([d for d in defeito if d], return_counts=True)
        assert len(tipos) >= 4
        assert set(contagem.tolist()) == {10}


    def test_sem_defeitos_sai_limpo():
        _, defeito = gerar(linhas=1_000, por_tipo=0, semente=1)
        assert not any(defeito)
    ```

4. Varie o `contamination` de 0,5% a 10% e desenhe acertos e alarmes falsos.
5. No fim da tabela, uma linha a mais: "regras simples, escritas à mão". Os modelos ganharam dela?
6. Publique a `v0.1.0`.
