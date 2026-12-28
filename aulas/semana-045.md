Volta ao `atalaia`. Nas semanas 30 e 35 você fez o perfil e as regras. Agora junta os dois: o Atalaia olha uma tabela desconhecida e **propõe** testes. A palavra importante é *propõe*. Quem decide é a pessoa.

O exemplo da aula é um porteiro novo, que observa o prédio por um mês e sugere regras de segurança.

## Quando o palpite engana

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Automating Large-Scale Data Quality Verification](https://www.vldb.org/pvldb/vol11/p1781-schelter.pdf) (artigo do Deequ, em inglês; leia a parte sobre sugestão de testes)

O porteiro anotou: "em 30 dias, ninguém entrou depois das 23h". A regra "ninguém entra depois das 23h" é boa? Ele viu 30 dias. O morador que viaja a trabalho volta uma vez por mês.

O palpite nasce do que foi visto, e a tabela inteira é sempre maior. Um exemplo com números:

```python
import duckdb

con = duckdb.connect()
con.execute("""
    CREATE TABLE visitas AS
    SELECT i AS id, CASE WHEN i % 2500 = 2499 THEN 'balcao' ELSE ['app', 'site'][1 + i % 2] END AS canal
    FROM range(1000000) AS t(i)
""")
print(con.execute("SELECT DISTINCT canal FROM (FROM visitas LIMIT 1000) ORDER BY canal").fetchall())
# → [('app',), ('site',)]
print(con.execute("SELECT canal, COUNT(*) FROM visitas GROUP BY canal ORDER BY canal").fetchall())
# → [('app', 500000), ('balcao', 400), ('site', 499600)]
```

Nas mil primeiras linhas só havia `app` e `site`. A regra "o canal é um destes dois" acusaria 400 visitas **corretas**.

Existe uma conta de guardanapo para isso, a **regra dos três**: se você viu *n* casos sorteados e nenhum problema, a taxa real pode chegar a cerca de `3 ÷ n`, com 95% de confiança.

| Linhas sem nenhum vazio | Ainda pode haver até |
|---|---|
| 100 | 3% |
| 1.000 | 0,3% |
| 1 milhão | 0,0003% |

"Zero vazios" em 100 linhas e em 1 milhão são evidências muito diferentes. O seu nível de confiança pode nascer daí, em vez de um número inventado. A conta vale para linhas **sorteadas**. Para as primeiras do arquivo, não vale.

**Experimente:** a coluna `idade` vai de 18 a 74 na tabela inteira. Você sugere "deve ficar entre 18 e 74"?

??? tip "Resposta"
    Não. Amanhã entra uma pessoa de 75 e o teste reprova. O mínimo e o máximo vistos quase nunca são o limite de verdade. Dá para sugerir com folga, como 0 a 120, ou perguntar. Já "nenhuma idade negativa" é um bom palpite: vem do **sentido** da coluna, e não do acaso.

## Avaliar sem gabarito

- 🎬 [PyDeequ: Introduction](https://www.youtube.com/watch?v=StmNhkChgRs) (mostra outra ferramenta de testes)
- 📄 [Test data quality at scale with Deequ](https://aws.amazon.com/blogs/big-data/test-data-quality-at-scale-with-deequ) (AWS, em inglês)

Como saber se o sugestor é bom, se ninguém escreveu a lista de testes certos? Três caminhos, e nenhum sozinho resolve:

1. **Guardar um pedaço**. Sugira com os dados de janeiro a junho e rode os testes em julho, um mês bom. Teste que reprova é palpite apertado demais. É a separação de treino e teste da semana 41.
2. **Injetar defeitos** em julho, como na semana 42. Quantos os testes sugeridos pegam?
3. **Perguntar**. De cada 10 sugestões, quantas a pessoa aceitaria?

O primeiro mede o alarme falso; o segundo, o que escapa; o terceiro, se serve para alguém. Um sugestor que propõe 200 testes corretos e inúteis passa nos dois primeiros e ninguém usa.

## Do palpite ao produto

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [People + AI Guidebook: Explainability + Trust](https://pair.withgoogle.com/chapter/explainability-trust/) (Google, em inglês)

Compare os dois recados do porteiro:

> ❌ "Sugiro a regra 14. Confiança: 0,93."

> ✅ "Sugiro trancar a garagem às 23h. Em 30 dias, ninguém entrou depois disso. Se alguém chega tarde de vez em quando, esta regra vai atrapalhar."

O segundo tem **a regra**, **a evidência** e **quando ela estaria errada**. A pessoa decide em cinco segundos, sem confiar cegamente.

Mais três cuidados que separam uma demonstração de um produto:

- **A recusa vale tanto quanto o aceite.** Guarde. Se o porteiro sugerir a mesma regra toda semana depois de um "não", ninguém mais lê.
- **Editar é a resposta mais comum.** "Sim, mas à meia-noite."
- **O padrão é não.** Uma sugestão que se ativa sozinha vira um alarme que ninguém pediu.

## 🧪 Laboratório: `atalaia-suggest-rules`

Tempo estimado: 3 horas.

1. Crie com `uv init --package --name atalaia-suggest-rules`, `uv add duckdb pyyaml` e `uv add --dev pytest`.
2. Comece pelo perfil da semana 30. Escolha 5 palpites. Para cada um, escreva em uma frase: **quando sugere** e **quando fica quieto**.
3. Os testes valorizam o silêncio:

    ```python title="tests/test_sugestoes.py"
    import duckdb
    import pytest

    from atalaia_suggest_rules import sugerir


    @pytest.fixture
    def con():
        with duckdb.connect() as con:
            con.execute("""
                CREATE TABLE vendas AS SELECT
                    i AS id,
                    ['PE', 'RN', 'PA'][1 + i % 3] AS uf,
                    'cliente ' || i AS nome,
                    CASE WHEN i % 10 = 0 THEN NULL ELSE i END AS obs
                FROM range(5000) AS t(i)
            """)
            yield con


    def regras(sugestoes, coluna):
        return {s["regra"] for s in sugestoes if s["coluna"] == coluna}


    def test_palpites_bons(con):
        s = sugerir(con, "vendas")
        assert {"not_null", "unique"} <= regras(s, "id")
        assert "accepted_values" in regras(s, "uf")


    def test_fica_quieto_quando_nao_sabe(con):
        s = sugerir(con, "vendas")
        assert "accepted_values" not in regras(s, "nome")
        assert "not_null" not in regras(s, "obs")


    def test_toda_sugestao_tem_evidencia(con):
        assert all("5.000" in s["evidencia"] for s in sugerir(con, "vendas"))


    def test_tabela_pequena_nao_gera_certeza(con):
        con.execute("CREATE TABLE pequena AS FROM vendas LIMIT 5")
        assert sugerir(con, "pequena") == []
    ```

    ??? tip "Pista: `unique` com o valor aproximado"
        Na semana 34, o aproximado viu 100 mil repetições que não existiam. Use-o para descartar as colunas que estão longe de ser únicas. Nas que sobrarem, confirme com a conta exata.

4. Gere o YAML no formato do seu `checks.yml`. Leia de volta com o validador da semana 32.
5. Avalie com os três caminhos da aula e publique os números, inclusive os ruins.
6. Publique a `v0.1.0`.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-45`: `profile/` e `suggest/`.

1. Antes de codar, responda em um ADR: a confiança é um número, um nível (alta, média) ou só a evidência? O que a pessoa faz de diferente em cada caso?
2. Cada palpite é uma função pequena, na mesma ideia da prateleira da semana 35: recebe o perfil da coluna, devolve uma sugestão ou nada.
3. `atalaia suggest arquivo.parquet` escreve um YAML **com a evidência em comentário**, e nunca por cima de um arquivo que já existe.
4. Testes mínimos: tabela vazia; coluna toda vazia; coluna com um valor só; o YAML gerado passa no validador; e os testes sugeridos **passam** na própria tabela de onde saíram.
5. Guarde as recusas. Onde? Em um arquivo do projeto, para a equipe toda ver, ou no SQLite de cada pessoa?
6. A tela em Streamlit fica fora do motor, em `examples/`. Ela só chama as mesmas funções da CLI.

**Meça com você mesma:** rode em 3 tabelas inventadas, com jeitos diferentes, e conte quantas sugestões aceitaria. Se for menos da metade, corte palpites antes de criar novos.
