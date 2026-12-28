Até aqui o Atalaia confere regras que alguém escreveu. Nesta trilha ele aprende a notar o que ninguém pensou em escrever. O primeiro passo é saber descrever uma coluna com poucos números, sem ser enganada por eles.

## Média, mediana e desvio-padrão

- 🎬 [Média, mediana, moda, variância e desvio-padrão](https://www.youtube.com/watch?v=FYzGUkm6Prs)
- 📄 [Estatística descritiva](https://www.alura.com.br/artigos/estatistica-descritiva) (Alura) e [A mediana](https://educa.ibge.gov.br/jovens/materias-especiais/17870-a-mediana.html) (IBGE Educa)

Cinco pessoas em um bar ganham perto de 3 mil reais. Entra uma pessoa que ganha 1 milhão. O que acontece com o salário "típico" da sala?

```python
import numpy as np

salarios = np.array([2_800, 2_900, 3_000, 3_100, 3_200])
print(np.mean(salarios), np.median(salarios))
# → 3000.0 3000.0

com_visita = np.append(salarios, 1_000_000)
print(round(np.mean(com_visita)), np.median(com_visita))
# → 169167 3050.0
```

A **média** divide o total por todos, então um valor enorme puxa tudo. A **mediana** é quem está no meio da fila, e quase não se mexe. Diz-se que a mediana é **robusta**.

O **desvio-padrão** mede o espalhamento: em geral, a que distância da média os valores ficam. Como usa a média, também é puxado por valores enormes.

Um detalhe que faz contas "erradas" aparecerem: existem dois desvios-padrão. Um divide por *n*, quando você tem **todos** os dados. O outro divide por *n − 1*, quando tem uma **amostra**. Cada ferramenta escolheu um:

```python
import duckdb
import polars as pl

notas = pl.DataFrame({"nota": [4.0, 6.0, 8.0]})
print(round(float(np.std(notas["nota"].to_numpy())), 3), round(notas["nota"].std(), 3))
# → 1.633 2.0
print(duckdb.sql("SELECT round(stddev(nota), 3), round(stddev_pop(nota), 3) FROM notas").fetchall())
# → [(2.0, 1.633)]
```

O NumPy divide por *n*; o Polars e o `stddev` do SQL, por *n − 1*. Com milhões de linhas a diferença some. Com três, assusta.

**Experimente:** calcule a média de `[10, 20, NULL]` em SQL. Dá 15 ou 10?

??? tip "Resposta"
    15. O SQL ignora o vazio na soma **e na contagem**. Se vazio quer dizer zero, a média certa seria 10. Só quem conhece o dado sabe. É por isso que a contagem de vazios aparece ao lado de qualquer média.

## Quantis: a fila em pedaços

- 🎬 [Separatrizes: quartil, decil e percentil](https://www.youtube.com/watch?v=3Iphf0UB9MQ)
- 📄 [Aggregate Functions: quantile_cont](https://duckdb.org/docs/2.0/sql/functions/aggregates) (DuckDB, em inglês)

Ponha os valores em fila, do menor ao maior. O **quantil** 0,25 é quem está a um quarto do caminho; o 0,5 é a mediana. O nome **percentil** é a mesma ideia de 0 a 100.

```python
import duckdb

print(duckdb.sql("""
    SELECT quantile_cont(x, [0.25, 0.5, 0.75, 0.99]) FROM range(1, 101) AS t(x)
""").fetchall())
# → [([25.75, 50.5, 75.25, 99.01],)]
```

Ninguém tem o valor 25,75: o programa calculou um ponto entre o 25º e o 26º. O `quantile_disc` devolve um valor que existe de verdade. As ferramentas têm mais de um jeito de fazer essa conta, então pequenas diferenças entre elas são normais. O README do seu projeto deve dizer qual usou.

Quantis contam o que a média esconde. "O pedido demora 2 segundos em média" parece bom. "O percentil 99 é 40 segundos" diz que uma em cada cem pessoas desistiu.

## O desenho dos dados

- 🎬 [Como analisar histograma e boxplot](https://www.youtube.com/watch?v=03fl7XOvkZ4)
- 📄 [Histograma, no guia do Altair](https://altair-viz.github.io/gallery/simple_histogram.html) (em inglês)

A **distribuição** é o formato dos dados: onde se amontoam e para que lado se esticam. Quatro formatos aparecem o tempo todo:

| Formato | Exemplo | Cuidado |
|---|---|---|
| Sino (normal) | Altura | O mais ensinado, e não o mais comum em tabelas |
| Assimétrica | Valor de venda, salário | A média fica acima da maioria |
| Dois montes | Entregas na capital e no interior | A média cai onde **não há ninguém** |
| Poucos valores | Quantidade de filhos | Gráfico de barras é melhor |

Três gráficos para começar:

- **histograma**: junta os valores em faixas e mostra quantos há em cada. Bom para ver o formato;
- **caixa** (*boxplot*): mostra mediana, quartis e pontos distantes. Bom para comparar grupos, mas **esconde os dois montes**;
- **dispersão**: um ponto por linha, com duas colunas. Bom para ver relação.

O número de faixas muda a história. Com 5 faixas, dois montes viram um. Experimente sempre mais de um tamanho.

Com 10 milhões de linhas, não mande tudo para o gráfico. Conte por faixa no DuckDB e desenhe as contagens: são 50 números em vez de 10 milhões.

## Amostra, população e o que os dados não dizem

- 🎬 [Correlação espúria: definição e exemplos](https://www.youtube.com/watch?v=FTne3iQjho0)
- 📄 [Spurious Correlations](https://www.tylervigen.com/spurious-correlations) (Tyler Vigen, em inglês; exemplos engraçados)

**População** é tudo o que interessa. **Amostra** é o pedaço que você viu. Uma amostra sorteada costuma parecer com o todo; as "primeiras mil linhas" de um arquivo, não, porque arquivos têm ordem.

**Correlação** vai de −1 a 1 e mede se duas colunas andam juntas em linha reta. Duas armadilhas:

```python
x = np.arange(-5, 6)
print(round(float(np.corrcoef(x, x**2)[0, 1]), 3))
# → 0.0
```

Zero! E `x**2` depende **totalmente** de `x`. A correlação só enxerga linha reta. Olhe o gráfico antes de acreditar no número.

A outra: **andar junto não é causar**. A venda de sorvete e os afogamentos sobem juntos, porque os dois sobem no verão. Proibir sorvete não salva ninguém.

## Jupyter: um caderno que mente

- 🎬 [Instalação e configuração do Jupyter Notebook no VS Code](https://www.youtube.com/watch?v=vKXEI6hogfA)
- 📄 [Jupyter Notebooks no VS Code](https://code.visualstudio.com/docs/datascience/jupyter-notebooks) (documentação oficial, em inglês)

O **notebook** mistura texto, código e gráfico. É ótimo para explorar e ruim para programas de verdade.

O perigo: você pode rodar as células fora de ordem. O resultado na tela pode vir de uma célula que você **já apagou**. Ele funciona para você e quebra para todo mundo. Antes de publicar, rode tudo do zero:

```bash
uv add --dev jupyter
uv run jupyter nbconvert --to notebook --execute --inplace notebooks/01-descritiva.ipynb
```

Se der erro, o notebook estava mentindo. Outra regra: função que você usa em dois lugares sai do notebook e vira um arquivo `.py`, com teste.

## 🧪 Laboratório: `estatistica-para-dados`

Tempo estimado: 9 horas.

1. Gere três tabelas inventadas, uma por formato: sino, assimétrica e dois montes. Guarde o script, com a semente fixa.

    ??? tip "Pista: de onde tirar os formatos"
        No NumPy: `gerador = np.random.default_rng(42)`; depois `gerador.normal(170, 8, 10_000)`, `gerador.lognormal(4, 0.8, 10_000)`, e dois normais juntos com `np.concatenate`.

2. Para cada tabela, calcule média, mediana, desvio-padrão e quantis em SQL e em Polars. Um teste confere se os dois concordam:

    ```python title="tests/test_medidas.py"
    import duckdb
    import polars as pl
    import pytest


    @pytest.mark.parametrize("valores", [[1.0, 2.0, 3.0, 10.0], [5.0, 5.0], [1.0, None, 3.0]])
    def test_sql_e_polars_concordam(valores):
        tabela = pl.DataFrame({"x": valores})
        media, mediana, desvio = duckdb.sql(
            "SELECT avg(x), median(x), stddev(x) FROM tabela"
        ).fetchall()[0]
        assert media == pytest.approx(tabela["x"].mean())
        assert mediana == pytest.approx(tabela["x"].median())
        assert desvio == pytest.approx(tabela["x"].std())
    ```

    Repare no `pytest.approx`: números com vírgula nunca se comparam com `==`.

3. Desenhe histograma e caixa de cada uma. Qual gráfico esconde os dois montes?
4. Faça a tela em Streamlit: a pessoa escolhe a coluna e o número de faixas.

    ??? success "Uma solução (abra só depois de tentar)"
        ```python title="painel.py"
        import altair as alt
        import numpy as np
        import polars as pl
        import streamlit as st

        gerador = np.random.default_rng(42)
        dados = pl.DataFrame({
            "altura": gerador.normal(170, 8, 5_000),
            "venda": gerador.lognormal(4, 0.8, 5_000),
            "entrega": np.concatenate([gerador.normal(2, 0.5, 2_500), gerador.normal(9, 1, 2_500)]),
        })

        coluna = st.selectbox("Coluna", dados.columns)
        faixas = st.slider("Número de faixas", 5, 100, 30)

        esquerda, direita = st.columns(2)
        esquerda.metric("Média", f"{dados[coluna].mean():.1f}")
        direita.metric("Mediana", f"{dados[coluna].median():.1f}")

        grafico = alt.Chart(dados).mark_bar().encode(
            x=alt.X(coluna, bin=alt.Bin(maxbins=faixas)), y=alt.Y("count()", title="Linhas"),
        )
        st.altair_chart(grafico)
        ```

5. Escreva no README um exemplo em que a média engana e outro em que a caixa engana. Rode os notebooks do zero e publique a `v0.1.0`.
