Até agora, a regra vinha de você: "acima de 3, é suspeito". No **aprendizado de máquina**, você mostra exemplos com a resposta, e o programa procura a regra. A parte difícil não é treinar o modelo. É saber se ele aprendeu ou só decorou.

## Ensinar por exemplos

- 🎬 [Tour prático de Machine Learning com scikit-learn](https://www.youtube.com/watch?v=SvmFqZ4cD-I)
- 📄 [Getting Started](https://scikit-learn.org/stable/getting_started.html) (scikit-learn, em inglês)

O **scikit-learn** tem centenas de modelos, todos com o mesmo jeito de usar: `fit` aprende, `predict` responde. As colunas de entrada costumam se chamar `X`; a resposta, `y`.

O exemplo da aula: prever se uma entrega vai atrasar. Os dados são inventados:

```python
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

gerador = np.random.default_rng(42)
n = 5_000
valor = gerador.lognormal(4, 0.6, n)
itens = gerador.integers(1, 10, n)
distancia = gerador.uniform(1, 500, n)
risco = -5.5 + 0.008 * distancia + 0.01 * valor + gerador.normal(0, 1, n)
atrasou = (gerador.random(n) < 1 / (1 + np.exp(-risco))).astype(int)

X = np.column_stack([valor, itens, distancia])
X_treino, X_teste, y_treino, y_teste = train_test_split(
    X, atrasou, test_size=0.25, random_state=42, stratify=atrasou
)
print(len(X_treino), len(X_teste), round(float(atrasou.mean()), 3))
# → 3750 1250 0.114
```

Por que separar? Para a nota ser justa. Avaliar com os mesmos exemplos do treino é dar a prova com o gabarito na mão. O `stratify` mantém a mesma proporção de atrasos nas duas partes, e o `random_state` faz o sorteio sair igual sempre.

## Métricas: 88% de acerto pode não valer nada

- 🎬 [Descomplicando a matriz de confusão](https://www.youtube.com/watch?v=vNpD7ctJlvA)
- 📄 [Metrics and scoring](https://scikit-learn.org/stable/modules/model_evaluation.html) (scikit-learn, em inglês)

Antes de comemorar, compare com quem não sabe nada. O `DummyClassifier` responde sempre a opção mais comum:

```python
from sklearn.dummy import DummyClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, precision_score, recall_score

chute = DummyClassifier().fit(X_treino, y_treino).predict(X_teste)
modelo = LogisticRegression(max_iter=1_000).fit(X_treino, y_treino).predict(X_teste)
print(round(accuracy_score(y_teste, chute), 3), round(accuracy_score(y_teste, modelo), 3))
# → 0.886 0.886
```

O chute acerta tanto quanto o modelo, **e nunca apontou um atraso**. Como só 11% atrasam, dizer "não vai atrasar" para tudo acerta quase 89%. Em dados com defeitos raros, que é o caso da qualidade, o acerto geral engana sempre.

As métricas que servem olham só o que interessa:

- **precisão**: do que eu apontei, quanto era mesmo? Precisão baixa = alarme falso.
- **revocação** (*recall*): do que havia para achar, quanto achei? Revocação baixa = defeito que passou.

```python
atento = LogisticRegression(max_iter=1_000, class_weight="balanced").fit(X_treino, y_treino).predict(X_teste)
for nome, resposta in [("modelo", modelo), ("atento", atento)]:
    print(nome, round(precision_score(y_teste, resposta), 2), round(recall_score(y_teste, resposta), 2))
    # → modelo 0.45 0.04
    # → atento 0.22 0.7
print(confusion_matrix(y_teste, atento).tolist())
# → [[748, 360], [43, 99]]
```

O `class_weight="balanced"` faz os erros nos casos raros pesarem mais. O modelo passou a achar 70% dos atrasos, e em troca 78% dos alarmes são falsos. Nenhum é "o certo": depende de quanto custa cada erro. Ligar para um cliente à toa é barato; perder uma entrega de remédio, não.

A **matriz de confusão** mostra os quatro casos, com a realidade nas linhas e a resposta nas colunas.

## Vazamento: a nota boa demais

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Common pitfalls: Data leakage](https://scikit-learn.org/stable/common_pitfalls.html) (scikit-learn, em inglês)

**Vazamento** é quando o modelo vê, no treino, algo que não teria na vida real. Exemplo: prever atraso usando a coluna "data da reclamação". Quem reclama já atrasou.

Há um tipo mais escondido. Aqui os dados são **puro sorteio**: não existe nada para aprender, e a nota honesta é perto de 50%.

```python
from sklearn.feature_selection import SelectKBest
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

ruido = gerador.normal(size=(100, 5_000))
sorteio = np.tile([0, 1], 50)

escolhidas = SelectKBest(k=20).fit_transform(ruido, sorteio)
print("errado:", round(cross_val_score(LogisticRegression(), escolhidas, sorteio, cv=5).mean(), 2))
# → errado: 0.93

certo = make_pipeline(SelectKBest(k=20), LogisticRegression())
print("certo:", round(cross_val_score(certo, ruido, sorteio, cv=5).mean(), 2))
# → certo: 0.44
```

No jeito errado, as 20 "melhores" colunas foram escolhidas olhando **todas** as respostas, inclusive as da prova. Saiu uma nota de 93% em dados sem nenhum sentido.

**Desconfie de nota alta.** A primeira pergunta de uma pessoa experiente diante de 99% é "onde está o vazamento?".

## Pipeline e validação cruzada

- 🎬 [Validação cruzada](https://www.youtube.com/watch?v=CWxaXyXZ-1A)
- 📄 [Cross-validation](https://scikit-learn.org/stable/modules/cross_validation.html) (scikit-learn, em inglês)

O **Pipeline** junta preparo e modelo em uma peça só. Assim, cada passo aprende **apenas** com o treino. É a defesa contra o vazamento, e não só organização.

Dados de verdade precisam de preparo: preencher vazios, transformar texto em número, pôr as colunas na mesma escala.

```python
import polars as pl
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler

entregas = pl.DataFrame({
    "distancia": [10.0, None, 300.0, 450.0],
    "transporte": ["moto", "moto", "caminhão", "avião"],
})
preparo = make_column_transformer(
    (make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), ["distancia"]),
    (OneHotEncoder(handle_unknown="ignore", sparse_output=False), ["transporte"]),
)
print(preparo.fit_transform(entregas).round(1).tolist())
# → [[-1.6, 0.0, 0.0, 1.0], [0.2, 0.0, 0.0, 1.0], [0.2, 0.0, 1.0, 0.0], [1.2, 1.0, 0.0, 0.0]]
```

O texto virou três colunas de 0 e 1, uma por categoria. O `handle_unknown="ignore"` evita que o programa quebre no dia em que aparecer "bicicleta".

A **validação cruzada** divide os dados em 5 partes e faz 5 provas, cada uma com uma parte diferente de fora. Uma prova só pode dar sorte. Cinco mostram a média **e quanto ela varia**. Use para comparar modelos e ajustar opções, e guarde o conjunto de teste para o final, uma vez só.

**Experimente:** você quer prever as vendas de amanhã. Pode embaralhar os dias na validação cruzada?

??? tip "Resposta"
    Não. O modelo treinaria com a quarta-feira para adivinhar a terça. É vazamento do futuro. Para dados no tempo existe o `TimeSeriesSplit`, que sempre treina com o passado.

## 🧪 Laboratório: `sklearn-basico`

Tempo estimado: 9 horas.

1. Gere uma tabela inventada com um problema de sim ou não. Inclua uma coluna com vazios, uma de texto e uma que **não serve para nada**.
2. Monte o Pipeline completo e a validação cruzada. Compare com o `DummyClassifier`.
3. Os testes que todo modelo deveria ter:

    ```python title="tests/test_modelo.py"
    from sklearn_basico import avaliar, gerar_dados


    def test_mesma_semente_mesmos_dados():
        assert gerar_dados(semente=1).equals(gerar_dados(semente=1))
        assert not gerar_dados(semente=1).equals(gerar_dados(semente=2))


    def test_ganha_do_chute():
        nota = avaliar(gerar_dados(semente=1))
        assert nota["modelo"]["revocacao"] > nota["chute"]["revocacao"]


    def test_dados_sem_sentido_nao_dao_nota_alta():
        nota = avaliar(gerar_dados(semente=1, embaralhar_resposta=True))
        assert nota["modelo"]["roc_auc"] < 0.6
    ```

    O último é um **detector de vazamento**: com as respostas embaralhadas, nenhum modelo honesto vai bem. A métrica `roc_auc` vale 0,5 para um chute, mesmo com casos raros.

4. Cause um vazamento de propósito em um notebook separado, veja a nota subir e explique.
5. README: o problema, os dados, o modelo, as métricas e **quando ele erra**. Publique a `v0.1.0`.

Quem quiser um certificado: os cursos *Intro to Machine Learning* e *Intermediate Machine Learning*, no Kaggle Learn, cobrem quase tudo desta semana, inclusive vazamento.
