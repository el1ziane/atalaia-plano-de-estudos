Outlier é o valor que destoa. Esta semana você ensina o banco a apontá-lo, com três métodos, e descobre que **cada um erra de um jeito**. O mais famoso tem um defeito que quase ninguém conta.

## Z-score: a distância até a média

- 🎬 [Detecção e remoção de outliers com Python](https://www.youtube.com/watch?v=CLN-y_4ZySw)
- 📄 [Detection of Outliers](https://itl.nist.gov/div898/handbook/eda/section3/eda35h.htm) (NIST, em inglês)

O **z-score** diz a quantos desvios-padrão da média um valor está. A regra comum: acima de 3, é suspeito.

```python
import numpy as np

pedidos = np.array([10, 11, 9, 10, 12, 10, 11, 9, 10, 500])
z = (pedidos - pedidos.mean()) / pedidos.std()
print(round(float(z.max()), 3))
# → 3.0
```

O 500 é absurdo, e a nota dele **não passa de 3**. O método não apontou nada!

O que houve: o próprio 500 puxou a média para perto dele e aumentou o desvio-padrão. Ele se escondeu atrás da bagunça que causou. Isso se chama **mascaramento**. Com 10 valores é ainda pior: a conta mostra que a nota máxima possível é 3, seja o valor 500 ou 5 bilhões. **Em tabela pequena, o z-score com limite 3 nunca dispara.**

## MAD: a mesma ideia, sem se deixar levar

- 🎬 [Modified Z-score method for outlier detection](https://www.youtube.com/watch?v=mKcPWYefA8Q)
- 📄 [Detection of Outliers](https://itl.nist.gov/div898/handbook/eda/section3/eda35h.htm) (NIST, em inglês; a parte "Modified Z-Score")

Troque o que é puxado pelo que é robusto: mediana no lugar da média, e **MAD** no lugar do desvio-padrão. O MAD é a mediana das distâncias até a mediana.

```python
mediana = np.median(pedidos)
mad = np.median(np.abs(pedidos - mediana))
print(mediana, mad)
# → 10.0 1.0
print(np.round(0.6745 * (pedidos - mediana) / mad, 1).tolist())
# → [0.0, 0.7, -0.7, 0.0, 1.3, 0.0, 0.7, -0.7, 0.0, 330.5]
```

O 500 agora tem nota maior que 300. O `0.6745` ajusta a escala, para a nota ser parecida com a do z-score quando os dados têm formato de sino. O limite sugerido pelo NIST é 3,5.

**Pegadinha:** se mais da metade dos valores for igual, o MAD é **zero**, e a conta divide por zero. Acontece muito em tabela de verdade, como em uma coluna de desconto quase sempre 0.

```python
descontos = np.array([0, 0, 0, 0, 0, 0, 5, 10])
print(np.median(np.abs(descontos - np.median(descontos))))
# → 0.0
```

O seu SQL precisa de um plano para isso. O `NULLIF(mad, 0)` evita o erro, mas então ninguém é apontado. Decida e escreva.

## IQR: a caixa do gráfico

- 🎬 [Boxplot: como interpretar?](https://www.youtube.com/watch?v=qU2lANG4hYQ)
- 🎬 [Python e IQR: detecção de outliers](https://www.youtube.com/watch?v=1hMt-X2VYBk)
- 📄 [Boxplot: What are box plots?](https://itl.nist.gov/div898/handbook/eda/section3/boxplot.htm) (NIST, em inglês)

O **IQR** é a distância entre o quantil 0,25 e o 0,75: o tamanho da caixa do boxplot. É suspeito quem passar de 1,5 caixa para fora.

```python
import duckdb

con = duckdb.connect()
con.execute("CREATE TABLE pedidos AS SELECT unnest([10, 11, 9, 10, 12, 10, 11, 9, 10, 500]) AS itens")
print(con.execute("""
    WITH q AS (
        SELECT quantile_cont(itens, 0.25) AS q1, quantile_cont(itens, 0.75) AS q3 FROM pedidos
    )
    SELECT itens FROM pedidos, q
    WHERE itens NOT BETWEEN q1 - 1.5 * (q3 - q1) AND q3 + 1.5 * (q3 - q1)
""").fetchall())
# → [(500,)]
```

Não supõe o formato de sino, e qualquer pessoa entende olhando o gráfico. O preço: aponta demais. Em dados com formato de sino **perfeitos**, sem nenhum defeito, ele aponta cerca de 7 em cada mil. Em uma tabela de 10 milhões de linhas, são 70 mil alarmes falsos.

## Qual usar?

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [What are outliers in the data?](https://itl.nist.gov/div898/handbook/prc/section1/prc16.htm) (NIST, em inglês)

Criei 10 mil valores em formato de sino e estraguei 100 de propósito:

| Método | Apontou | Dos apontados, quantos eram defeito? | Dos defeitos, quantos achou? |
|---|---|---|---|
| z-score (3) | 99 | 98% | 97% |
| MAD (3,5) | 103 | 96% | 99% |
| IQR (1,5) | 190 | 53% | 100% |

Até aqui, todos servem. Agora, 10 mil valores **assimétricos**, como valores de venda, **sem nenhum defeito**:

| Método | Apontou nos valores | Apontou depois do logaritmo |
|---|---|---|
| z-score | 197 | 23 |
| MAD | **593** | 5 |
| IQR | **652** | 58 |

Os métodos robustos, que ganharam antes, agora acusam centenas de vendas grandes e **normais**. A saída é o logaritmo, que transforma "10 vezes maior" em "mais um degrau" e deixa a venda com cara de sino. Ele só funciona com valores acima de zero.

**Lição:** olhe o formato antes de escolher o método. Foi para isso a semana 39.

**E o que fazer com o outlier?** Apontar, e não apagar. Uma venda de 1 milhão pode ser um zero a mais ou o melhor dia da empresa. Quem decide é uma pessoa.

## Prática paralela P1: pesquisa com usuários

- 🎬 [Asking the Right User Interview Questions](https://www.youtube.com/watch?v=H_SjVyKNXHE)
- 📄 [How Many Test Users in a Usability Study?](https://nngroup.com/articles/how-many-test-users) (Nielsen Norman Group, em inglês)

Você está construindo o Atalaia para quem? Esta prática troca o seu palpite por conversas com 5 pessoas que trabalham com dados.

A regra de ouro: pergunte sobre **o que aconteceu**, e não sobre o que a pessoa faria.

| ❌ Evite | ✅ Prefira |
|---|---|
| "Você usaria uma ferramenta de qualidade?" | "Me conta a última vez que um número saiu errado." |
| "Acha difícil criar testes?" | "O que você fez depois? Quanto tempo levou?" |
| "Prefere YAML ou uma tela?" | "Me mostra como confere um arquivo hoje." |

As pessoas são gentis e dizem que usariam. O que elas **já fizeram** não mente.

Antes de começar, peça consentimento, diga para que serve e como a pessoa pode desistir. No relatório, sem nomes, sem empresa e sem detalhes que identifiquem alguém. **Não pergunte sobre dados internos nem use exemplos do seu trabalho.** Depois, procure o que se repetiu em pelo menos 3 conversas e guarde uma frase marcante de cada tema.

Cinco conversas mostram problemas comuns. Não servem para dizer "80% das pessoas".

## 🧪 Laboratório: `outliers-sql`

Tempo estimado: 7 horas, mais 2 da prática paralela.

1. Escreva `data/sintetico.py`: 10 mil valores com semente fixa e 100 defeitos. **Guarde quais linhas estragou**, em uma coluna `defeito`. É o seu gabarito.
2. Escreva os três métodos em SQL, cada um devolvendo os `id` suspeitos.

    ??? tip "Pista: a mediana dentro da mediana"
        O MAD precisa de dois passos: primeiro a mediana, depois a mediana das distâncias. Uma CTE para cada. O DuckDB também tem a função `mad()`; use para conferir a sua.

3. Os testes:

    ```python title="tests/test_metodos.py"
    from pathlib import Path

    import duckdb
    import pytest


    def rodar(metodo, valores):
        with duckdb.connect() as con:
            con.execute("CREATE TABLE dados (id INTEGER, valor DOUBLE)")
            con.executemany("INSERT INTO dados VALUES (?, ?)", list(enumerate(valores)))
            return {linha[0] for linha in con.execute(Path(f"sql/{metodo}.sql").read_text()).fetchall()}


    PEDIDOS = [10, 11, 9, 10, 12, 10, 11, 9, 10, 500]


    @pytest.mark.parametrize("metodo", ["mad", "iqr"])
    def test_robustos_acham_o_absurdo(metodo):
        assert rodar(metodo, PEDIDOS) == {9}


    def test_zscore_nao_acha_por_causa_do_mascaramento():
        assert rodar("zscore", PEDIDOS) == set()


    @pytest.mark.parametrize("metodo", ["zscore", "mad", "iqr"])
    def test_todos_iguais_nao_quebra(metodo):
        assert rodar(metodo, [7] * 20) == set()
    ```

    O segundo teste guarda um **defeito conhecido**. Assim ninguém "conserta" sem perceber, e a limitação fica documentada.

4. Compare com o gabarito e refaça com a coluna assimétrica, com e sem logaritmo.
5. README com a tabela e a sua recomendação: quando usar cada um. Publique a `v0.1.0`.
