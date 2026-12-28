Chegaram 400 linhas hoje. É pouco? Depende. Se for domingo, está ótimo. Se for terça, metade dos dados sumiu. Uma **série temporal** é um número acompanhado no tempo, e o que é normal muda com o calendário.

## As três partes de uma série

- 🎬 [Tendência, sazonalidade e decomposição](https://www.youtube.com/watch?v=RSOgBXMMrNw)
- 📄 [Time series decomposition](https://otexts.com/fpppy/03-decomposition.html) (*Forecasting: Principles and Practice*, em inglês, gratuito)

Toda série pode ser separada em:

- **tendência**: para onde vai, sem a agitação do dia a dia;
- **sazonalidade**: o que se repete em um ritmo fixo, como a semana;
- **resíduo**: o que sobra. É aqui que você procura defeitos.

A série do exemplo tem 180 dias de linhas recebidas, com crescimento, semana e um pouco de barulho. Dois dias receberam 400 linhas: um domingo e uma terça.

```python title="serie.py"
import numpy as np
import pandas as pd


def gerar_serie() -> pd.Series:
    g = np.random.default_rng(1)
    dias = pd.date_range("2026-01-05", periods=180)
    tendencia = 1_000 + 2 * np.arange(180)
    semana = np.array([1, 1, 1, 1, 1.1, 0.6, 0.3])[dias.dayofweek]
    serie = pd.Series(tendencia * semana + g.normal(0, 25, 180), index=dias)
    serie["2026-04-12"] = 400  # domingo
    serie["2026-05-05"] = 400  # terça
    return serie
```

A regra da semana 40 consegue achar?

```python
from serie import gerar_serie

serie = gerar_serie()
z = (serie - serie.mean()) / serie.std()
print(int((z.abs() > 3).sum()))
# → 0
```

Zero. Para a tabela inteira, 400 é um número comum: todo domingo tem um parecido.

## STL: separar as partes

- 🎬 [Robust Anomaly Detection + Seasonal-Trend Decomposition](https://www.youtube.com/watch?v=1NXryMoU7Ho)
- 📄 [STL no statsmodels](https://www.statsmodels.org/stable/examples/notebooks/generated/stl_decomposition.html) (em inglês)

O **STL** faz a separação. Você diz o tamanho do ciclo: 7, para dados diários com ritmo de semana.

```python
import numpy as np
from statsmodels.tsa.seasonal import STL

partes = STL(serie, period=7, robust=True).fit()
residuo = partes.resid
mediana = np.median(residuo)
mad = np.median(np.abs(residuo - mediana))
nota = 0.6745 * (residuo - mediana) / mad

for dia in ["2026-04-12", "2026-05-05"]:
    print(dia, serie[dia], round(float(nota[dia]), 1))
    # → 2026-04-12 400.0 0.7
    # → 2026-05-05 400.0 -69.5
```

O **mesmo valor**, 400, com notas totalmente diferentes. O domingo é normal. A terça grita.

O `robust=True` é essencial: sem ele, o dia estragado puxa a tendência para baixo e contamina os vizinhos. É o mascaramento da semana 40, agora no tempo.

Falta escolher o limite. O 3,5 de antes serve?

```python
for limite in [3.5, 10, 20]:
    print(limite, int((nota.abs() > limite).sum()))
    # → 3.5 18
    # → 10 1
    # → 20 1
```

Com 3,5 seriam 18 dias apontados, e só um tem defeito. O modo robusto deixa o resíduo dos dias normais bem pequeno, e a nota dos outros sobe. O limite 3,5 nasceu para outra conta. **Limite não se copia, se calibra**: rode em um período que você sabe que é bom e suba até o silêncio.

## Prever com uma faixa

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [The forecaster's toolbox](https://otexts.com/fpppy/05-toolbox.html) (*Forecasting: Principles and Practice*, em inglês)

O STL olha a série pronta, com o passado e o futuro. Na vida real, você está no dia de hoje e só tem o que veio antes.

A previsão mais simples que respeita a semana: **repetir o mesmo dia da semana passada**. Ela tem nome, *seasonal naive*, e muitos modelos caros perdem para ela. Uma versão mais firme usa a mediana das últimas 4 semanas:

```python
import pandas as pd

mesmo_dia = pd.concat([serie.shift(7 * k) for k in range(1, 5)], axis=1)
previsto = mesmo_dia.median(axis=1).where(mesmo_dia.notna().all(axis=1))
erro = (serie - previsto) / previsto
print(erro["2026-05-05"].round(2), erro["2026-04-12"].round(2))
# → -0.67 0.17
print(int((erro.abs() > 0.3).sum()), "dia passou de 30%")
# → 1 dia passou de 30%
```

Uma linha de aritmética achou o único defeito, sem alarme falso, e qualquer pessoa entende: "veio 67% menos do que nas últimas terças".

Uma previsão sem **faixa** não serve para alarme. "Espero 1.240, entre 1.150 e 1.330" diz quando se preocupar. A faixa sai dos erros do passado: se em 95% dos dias o erro ficou abaixo de 8%, use 8%.

**Experimente:** 1º de maio, feriado, chegam 300 linhas. O que o método diz? Está certo?

??? tip "Resposta"
    Ele alarma. O dado não está errado; é o calendário que o método não conhece. As saídas: uma lista de feriados, ou aceitar um alarme falso por feriado e deixar a pessoa marcar "era esperado". No Brasil, o Carnaval ainda muda de data todo ano.

## Pouco histórico

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Some practical forecasting issues](https://otexts.com/fpppy/13-practical.html) (*Forecasting: Principles and Practice*, em inglês)

Uma tabela criada anteontem não tem semana passada. O seu programa precisa de uma resposta para cada caso:

| Histórico | O que fazer |
|---|---|
| Menos de 2 semanas | Só regras fixas, como "não pode ser zero". Diga "aprendendo" |
| 2 a 4 semanas | Comparar com o mesmo dia, com faixa larga |
| Mais de 8 semanas | STL ou faixa calculada pelos erros |

E **buracos**: se o processo não rodou na quarta, a linha não existe. Um `shift(7)` em dados com dias faltando compara dia errado com dia errado, em silêncio. Complete o calendário antes, com vazio no dia que faltou.

## 🧪 Laboratório: `series-temporais-qualidade`

Tempo estimado: 9 horas.

1. Gere a sua série, com tendência, semana, dois feriados e um buraco.
2. Injete três defeitos: uma queda, um dia dobrado e uma mudança de nível que **fica**, a partir de uma data.
3. Escreva o detector que só olha o passado:

    ```python title="tests/test_detector.py"
    import pandas as pd

    from series_temporais_qualidade import detectar


    def serie(valores):
        return pd.Series(valores, index=pd.date_range("2026-01-05", periods=len(valores)), dtype=float)


    SEMANA = [100, 100, 100, 100, 110, 60, 30]


    def test_acha_a_terca_e_perdoa_o_domingo():
        dados = serie(SEMANA * 8)
        dados.iloc[50] = 30  # terça com valor de domingo
        assert list(detectar(dados)) == [dados.index[50]]


    def test_nao_olha_o_futuro():
        dados = serie(SEMANA * 8)
        dados.iloc[30] = 5
        assert list(detectar(dados)) == list(detectar(dados.iloc[:40]))


    def test_pouco_historico_fica_quieto():
        assert list(detectar(serie(SEMANA))) == []
    ```

    O segundo teste é a defesa contra o vazamento da semana 41: a resposta de ontem não pode mudar por causa do que chega amanhã.

    ??? tip "Pista: a semana seguinte ao defeito"
        Com `shift(7)` simples, a terça estragada vira a referência da próxima, e você ganha um alarme falso. A mediana de 4 semanas ignora um valor ruim.

4. Desenhe a série, a faixa esperada e os pontos fora dela.
5. O que o seu detector faz com a mudança que fica? Alarma para sempre? Escreva no README. É o assunto da próxima semana.
6. Publique a `v0.1.0`.
