O arquivo chegou no horário, com todas as colunas, sem vazios. Todos os testes passaram. E está errado: a idade média dos clientes pulou de 35 para 52, porque alguém trocou a origem dos dados. Isso é **drift**: o formato está certo, mas a realidade descrita é outra.

## PSI: comparar dois histogramas

- 🎬 [Population Stability Index for Monitoring Machine Learning Models](https://www.youtube.com/watch?v=XLiidDU6c_Y)
- 📄 [A critical review of existing and new population stability testing procedures](https://arxiv.org/pdf/2303.01227) (arXiv, em inglês; leia a introdução)

O **PSI** (*population stability index*) nasceu nos bancos. A receita:

1. divida a carga de referência em 10 faixas com a mesma quantidade de linhas;
2. conte quanto da carga nova cai em **cada uma daquelas faixas**;
3. some as diferenças, com `(nova − antiga) × ln(nova ÷ antiga)`.

```python title="medidas.py"
import numpy as np


def psi(antiga, nova, faixas: int = 10) -> float:
    cortes = np.quantile(antiga, np.linspace(0, 1, faixas + 1)[1:-1])
    partes = []
    for dados in (antiga, nova):
        contagem = np.bincount(np.searchsorted(cortes, dados), minlength=faixas)
        partes.append(np.clip(contagem / len(dados), 1e-4, None))
    a, b = partes
    return float(((b - a) * np.log(b / a)).sum())
```

Dois detalhes: os cortes vêm **só da referência**, senão as duas mudam juntas; e o `clip` evita `log(0)` quando uma faixa fica vazia.

A régua que todo mundo repete: abaixo de 0,1, estável; entre 0,1 e 0,25, atenção; acima, mudou. Veja com dados inventados, de média 100 e desvio 20:

```python
import numpy as np
from medidas import psi

g = np.random.default_rng(42)
antiga = g.normal(100, 20, 100_000)
for mudanca in [0, 2, 10, 20]:
    print(mudanca, round(psi(antiga, g.normal(100 + mudanca, 20, 100_000)), 3))
    # → 0 0.0
    # → 2 0.011
    # → 10 0.242
    # → 20 0.925
```

E agora o que a régua não conta. Cargas de **100 linhas, sem nenhuma mudança**:

```python
notas = [psi(g.normal(100, 20, 100), g.normal(100, 20, 100)) for _ in range(500)]
print(round(float(np.mean(notas)), 2))
# → 0.19
```

A média já cai em "atenção", sem nada ter mudado! Com poucas linhas, a contagem por faixa balança sozinha. O limite precisa considerar o tamanho das cargas. Os números 0,1 e 0,25 são costume, e não lei.

## KS: a maior distância

- 🎬 [Kolmogorov-Smirnov (KS) Testing](https://www.youtube.com/watch?v=alUhB3ht2P4)
- 📄 [scipy.stats.ks_2samp](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ks_2samp.html) (SciPy, em inglês)

O teste **KS** (Kolmogorov-Smirnov) põe as duas cargas em fila e pergunta, para cada valor, que parte de cada uma está abaixo dele. A maior diferença entre as duas é a **estatística D**, de 0 a 1.

Não precisa de faixas e serve para números contínuos. Para texto e categorias, use outro caminho: comparar a participação de cada valor, ou o PSI com uma faixa por categoria.

## P-valor: diferença que existe ou que importa?

- 🎬 [Valor de p explicado de forma simples](https://www.youtube.com/watch?v=Z0nZ9JJvveM)
- 📄 [“P < 0.05” Might Not Mean What You Think](https://pmc.ncbi.nlm.nih.gov/articles/PMC5017929) (Beatrice Grabowski, em inglês; resume a declaração da associação americana de estatística sobre o p-valor)

O KS também devolve um **p-valor**. Ele responde uma pergunta bem específica: **se as duas cargas viessem do mesmo lugar**, qual a chance de ver uma diferença deste tamanho ou maior, só por sorte?

P-valor pequeno quer dizer "sorte não explica bem". Ele **não** é a chance de os dados estarem certos, nem o tamanho da mudança. Veja o que acontece com uma mudança minúscula, de 100 para 100,2:

```python
from scipy import stats

for linhas in [1_000, 1_000_000]:
    a, b = g.normal(100, 20, linhas), g.normal(100.2, 20, linhas)
    r = stats.ks_2samp(a, b)
    print(linhas, "D =", round(float(r.statistic), 3), "mudou?", bool(r.pvalue < 0.05))
    # → 1000 D = 0.048 mudou? False
    # → 1000000 D = 0.004 mudou? True
```

Com mil linhas, nada. Com um milhão, "mudou!". A mudança é a mesma, 0,2%, e não importa para ninguém. Com dados suficientes, **qualquer** diferença é detectada.

Por isso, em tabelas grandes, decida pelo **tamanho do efeito** (a estatística D, a diferença da mediana em reais, o PSI) e deixe o p-valor de lado ou em segundo plano. A pergunta de negócio é "quanto mudou?".

**Experimente:** você testa 200 colunas todo dia, com limite 0,05, e nada mudou em nenhuma. Quantos alarmes espera?

??? tip "Resposta"
    Perto de 10 por dia: 5% de 200. O 0,05 **é** a taxa de alarme falso que você aceitou. Com muitas colunas, use um limite bem menor, ou só alarme quando o efeito também for grande.

## Quando mudou? Pontos de mudança

- 🎬 [Ruptures for Outlier Detection and Time Series Segmentation](https://www.youtube.com/watch?v=l12CvaG2gDE)
- 🎬 [Change Point Detection with Ruptures](https://www.youtube.com/watch?v=F9DvpHK3Kec)
- 📄 [Pelt, no ruptures](https://ctruong.perso.math.cnrs.fr/ruptures-docs/build/html/detection/pelt.html) (em inglês)

PSI e KS comparam duas cargas. Às vezes você tem a linha do tempo e quer saber **o dia** em que mudou. A biblioteca `ruptures` corta a série em pedaços parecidos por dentro:

```python
import ruptures as rpt

g = np.random.default_rng(3)
serie = np.concatenate([g.normal(50, 3, 60), g.normal(58, 3, 60)])
for multa in [5, 100]:
    print(multa, rpt.Pelt(model="l2").fit(serie).predict(pen=multa))
    # → 5 [15, 35, 40, 45, 50, 60, 65, 80, 85, 95, 105, 110, 120]
    # → 100 [60, 120]
```

A mudança real é no dia 60 (o último número é só o fim da série). A **multa** (`pen`) é o preço de cada corte. Barata, ele vê mudança em qualquer barulho. Cara demais, não vê nenhuma. É o mesmo botão do limite, com outro nome.

Saber a data vale ouro: "mudou no dia 60" leva você direto à versão que entrou naquele dia.

## O que fazer com o alarme

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Data drift, no Evidently](https://docs.evidentlyai.com/metrics/explainer_drift) (em inglês; veja como uma ferramenta escolhe o teste)

Drift não é sinônimo de erro. Pode ser:

- **defeito**: trocaram a unidade, de reais para centavos;
- **mudança real**: a empresa abriu lojas em outro estado;
- **calendário**: dezembro nunca se parece com novembro.

Um bom alarme ajuda a distinguir. Em vez de "PSI = 0,31", mostre "a mediana de `idade` foi de 35 para 52, e quase toda a mudança está na faixa de 60 anos ou mais". Depois, a pessoa escolhe: corrigir, ou **aceitar a nova referência**. Sem essa segunda opção, o alarme toca todo dia até alguém desligar.

E com o que comparar: a carga de ontem ou uma referência fixa? Com ontem, uma mudança **lenta** nunca aparece. Com a fixa, a sazonalidade incomoda. Muita gente usa as duas.

## 🧪 Laboratório: `drift-detector`

Tempo estimado: 9 horas.

1. Escreva o PSI e o KS **do zero**, sem o SciPy. Ele fica como gabarito nos testes.

    ??? tip "Pista: o KS em três linhas"
        Junte e ordene todos os valores. Para cada um, use `np.searchsorted(carga_ordenada, valores, side="right") / len(carga)` nas duas cargas. O maior módulo da diferença é o D.

2. Os testes:

    ```python title="tests/test_drift.py"
    import numpy as np
    import pytest
    from scipy import stats

    from drift_detector import ks, psi


    @pytest.fixture
    def g():
        return np.random.default_rng(0)


    def test_ks_igual_ao_scipy(g):
        a, b = g.normal(size=300), g.normal(0.3, 1, size=500)
        assert ks(a, b) == pytest.approx(stats.ks_2samp(a, b).statistic)


    def test_carga_igual_a_ela_mesma(g):
        a = g.normal(size=1_000)
        assert psi(a, a) == pytest.approx(0) and ks(a, a) == 0


    def test_faixa_vazia_nao_quebra(g):
        assert np.isfinite(psi(g.normal(0, 1, 1_000), g.normal(50, 1, 1_000)))


    def test_nao_alarma_sem_mudanca(g):
        alarmes = sum(psi(g.normal(size=5_000), g.normal(size=5_000)) > 0.1 for _ in range(100))
        assert alarmes == 0
    ```

3. Descubra, por simulação, a menor carga em que o limite 0,1 é seguro. Desenhe PSI por tamanho de carga, sem nenhuma mudança.
4. Trate as categorias: uma nova que aparece e uma antiga que some.
5. README com a tabela "PSI × KS × quando usar" e o aviso do p-valor. Publique a `v0.1.0`.
