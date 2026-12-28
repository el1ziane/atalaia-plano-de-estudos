Chegou o checkpoint da trilha. O `mini-profiler` olha uma tabela que ninguém conhece e diz, em segundos, como ela é. É o primeiro pedaço de verdade do motor do Atalaia.

## O que é um perfil de dados

- 🎬 [Using DuckDB to analyze the data quality of Apache Parquet files](https://www.youtube.com/watch?v=rzIP5Ud8FGw)
- 📄 [SUMMARIZE](https://duckdb.org/docs/2.0/sql/statements/summarize) (DuckDB, em inglês)

Um **perfil** é o exame de sangue da tabela: não diz qual é a doença, mas mostra o que está fora do normal. Para cada coluna: quantos vazios, quantos valores diferentes, o menor, o maior e o valor do meio.

Dele saem as sugestões de teste:

| O perfil mostra | O teste sugerido |
|---|---|
| Nenhum vazio | "não pode ser vazio" |
| Únicos perto do total de linhas | "não pode repetir", depois de conferir com a conta exata |
| Só 4 valores diferentes | "deve estar nesta lista" |
| Mínimo 0 e máximo 999 | "deve ficar nesta faixa" |

O DuckDB já tem um perfil pronto:

```python
import duckdb

con = duckdb.connect()
con.execute("CREATE TABLE notas AS SELECT i AS id, nullif(i % 5, 0) AS nota FROM range(100) AS t(i)")
print(con.execute("SELECT column_name, min, max, null_percentage::DOUBLE FROM (SUMMARIZE notas)").fetchall())
# → [('id', '0', '99', 0.0), ('nota', '1', '4', 20.0)]
```

Por que fazer o seu? Para aprender, para escolher o que medir e para devolver o resultado no formato que o Atalaia precisa. Use o `SUMMARIZE` como **gabarito**.

## Uma leitura só

- 🎬 [Using DuckDB to analyze the data quality of Apache Parquet files](https://www.youtube.com/watch?v=rzIP5Ud8FGw) (o mesmo do tópico anterior)
- 📄 [Aggregate Functions](https://duckdb.org/docs/2.0/sql/functions/aggregates) (DuckDB, em inglês)

O jeito ingênuo faz uma consulta por coluna e por medida. Com 50 colunas e 5 medidas, são 250 leituras do arquivo. O jeito certo pede **tudo em uma consulta**:

```python
print(con.execute("""
    SELECT COUNT(*), COUNT(id), MIN(id), MAX(id), COUNT(nota), MIN(nota), MAX(nota)
    FROM notas
""").fetchall())
# → [(100, 100, 0, 99, 80, 1, 4)]
```

O seu programa monta esse texto a partir da lista de colunas. Aqui entra o cuidado da semana 26: o nome da coluna não pode ir como `?`, então proteja com aspas duplas. Colunas com espaço, acento e até aspas existem de verdade.

## Aproximado, mas sabendo o erro

- 🎬 [HyperLogLog Explained](https://www.youtube.com/watch?v=MOkm__T2jUg)
- 📄 [Approximate Aggregates](https://duckdb.org/docs/2.0/sql/functions/aggregates) (DuckDB, em inglês; na mesma página, mais abaixo)

O `approx_count_distinct` e o `approx_quantile` trocam exatidão por memória. No meu teste com 10 milhões de `id` diferentes, em um processo novo para cada consulta:

| | Resposta | Tempo | Pico de memória do processo |
|---|---|---|---|
| `COUNT(DISTINCT id)` | 10.000.000 | 125 ms | 215 MB |
| `approx_count_distinct(id)` | 9.895.083 | 14 ms | 87 MB |

Só abrir o DuckDB já gasta uns 60 MB. Descontando isso, a diferença é ainda maior.

O erro foi de 1%. Parece ótimo, mas veja outro caso do **mesmo teste**: uma coluna com 4 estados, em que o aproximado respondeu **3**. Com poucos valores, errar por um é um erro de 25%.

A regra para o Atalaia: **aproximado para olhar, exato para decidir**. O perfil usa o aproximado. Se ele sugerir "esta coluna é única" ou "só há 4 valores", uma conta exata confirma antes de virar teste.

## Medir e registrar benchmarks

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Benchmarking](https://duckdb.org/docs/2.0/guides/performance/benchmarks) (DuckDB, em inglês)

Um número sem contexto não vale nada. Registre sempre:

- máquina: processador, núcleos, memória e tipo de disco;
- versões do Python e das bibliotecas;
- tamanho e origem dos dados, com o comando que os gera;
- quantas repetições, e se a medida é mediana, menor ou média;
- se o arquivo já estava na memória do sistema.

Inclua um caso em que o seu programa vai mal. Quem lê confia mais nos outros números.

## Streamlit: uma tela sem HTML

- 🎬 [Tutorial: do zero ao app com Streamlit](https://www.youtube.com/watch?v=N2URwj2fbZg)
- 📄 [Basic concepts of Streamlit](https://docs.streamlit.io/get-started/fundamentals/main-concepts) e [st.file_uploader](https://docs.streamlit.io/develop/api-reference/widgets/st.file_uploader) (documentação oficial, em inglês)

O **Streamlit** transforma um script Python em página. A ideia que confunde todo mundo no começo: **a cada clique, o script roda inteiro de novo, de cima para baixo**.

```python title="contador.py"
import streamlit as st

vezes = 0
if st.button("Somar"):
    vezes += 1
st.write(vezes)
```

Rode com `uv run streamlit run contador.py`. Você clica dez vezes e o número nunca passa de 1, porque `vezes = 0` roda de novo a cada clique. Para lembrar entre uma execução e outra, use `st.session_state`:

```python title="contador_certo.py"
import streamlit as st

st.session_state.setdefault("vezes", 0)
if st.button("Somar"):
    st.session_state["vezes"] += 1
st.write(st.session_state["vezes"])
```

Para não repetir um trabalho demorado, existe o `@st.cache_data`, que guarda o resultado de uma função. Cuidado: em um site público, o cache é dividido entre todas as pessoas.

## 🧪 Laboratório: `mini-profiler`

Tempo estimado: 9 horas. É o checkpoint da trilha.

1. Crie o repositório com `uv init --package --name mini-profiler`, `uv add duckdb typer rich streamlit` e `uv add --dev pytest`.
2. Comece pelos testes. O nome de coluna com espaço está aí de propósito:

    ```python title="tests/test_profile.py"
    import duckdb
    import pytest

    from mini_profiler.profile import perfilar


    @pytest.fixture
    def parquet(tmp_path):
        destino = tmp_path / "exemplo.parquet"
        with duckdb.connect() as con:
            con.execute(f"""
                COPY (SELECT * FROM (VALUES
                    (1, 'Ana', 10.0), (2, NULL, 20.0), (3, 'Ana', 90.0)
                ) AS t(id, "nome do cliente", valor)) TO '{destino}'
            """)
        return destino


    def test_conta_linhas_e_nulos(parquet):
        perfil = perfilar(parquet)
        assert perfil["linhas"] == 3
        assert [c["nulos"] for c in perfil["colunas"]] == [0, 1, 0]


    def test_minimo_maximo_e_mediana(parquet):
        valor = perfilar(parquet)["colunas"][2]
        assert (float(valor["minimo"]), float(valor["maximo"])) == (10, 90)
        assert valor["mediana_aprox"] == pytest.approx(20)


    def test_arquivo_sem_linhas(tmp_path):
        vazio = tmp_path / "vazio.csv"
        vazio.write_text("id,nome\n", encoding="utf-8")
        assert perfilar(vazio)["linhas"] == 0


    def test_formato_desconhecido(tmp_path):
        with pytest.raises(ValueError, match="formato"):
            perfilar(tmp_path / "dados.xlsx")
    ```

3. Escreva o `profile.py`. Peça a lista de colunas com `DESCRIBE`, monte uma consulta só e transforme a linha enorme do resultado em uma lista por coluna.

    ??? success "Uma solução (abra só depois de tentar)"
        ```python title="src/mini_profiler/profile.py"
        from pathlib import Path

        import duckdb

        NUMERICOS = ("INT", "DECIMAL", "DOUBLE", "FLOAT")


        def citar(nome: str) -> str:
            """Protege nomes de colunas com espaços ou aspas."""
            return '"' + nome.replace('"', '""') + '"'


        def fonte(arquivo: Path) -> str:
            """Escolhe o leitor pelo final do nome."""
            leitores = {".parquet": "read_parquet", ".csv": "read_csv"}
            try:
                return leitores[arquivo.suffix.lower()] + "(?)"
            except KeyError:
                raise ValueError(f"formato não aceito: {arquivo.suffix or arquivo.name}") from None


        def montar_sql(colunas: list[tuple[str, str]], origem: str) -> str:
            partes = ["COUNT(*)"]
            for nome, tipo in colunas:
                c = citar(nome)
                partes += [f"COUNT({c})", f"approx_count_distinct({c})", f"MIN({c})::VARCHAR", f"MAX({c})::VARCHAR"]
                numerica = "[" not in tipo and any(t in tipo for t in NUMERICOS)
                partes.append(f"approx_quantile({c}, 0.5)::DOUBLE" if numerica else "NULL")
            return f"SELECT {', '.join(partes)} FROM {origem}"


        def perfilar(arquivo: Path) -> dict:
            """Perfil completo com uma única leitura dos dados."""
            origem = fonte(arquivo)
            with duckdb.connect() as con:
                descricao = con.execute(f"DESCRIBE SELECT * FROM {origem}", [str(arquivo)]).fetchall()
                colunas = [(nome, tipo) for nome, tipo, *_ in descricao]
                linha = con.execute(montar_sql(colunas, origem), [str(arquivo)]).fetchall()[0]

            total, *valores = linha
            perfil = []
            for i, (nome, tipo) in enumerate(colunas):
                preenchidos, unicos, minimo, maximo, mediana = valores[i * 5 : i * 5 + 5]
                perfil.append({
                    "coluna": nome, "tipo": tipo, "nulos": total - preenchidos,
                    "unicos_aprox": unicos, "minimo": minimo, "maximo": maximo, "mediana_aprox": mediana,
                })
            return {"linhas": total, "colunas": perfil}
        ```

        Os nomes das colunas vão entre aspas; o caminho do arquivo vai como `?`.

4. Compare com o `SUMMARIZE` do DuckDB em um arquivo de verdade. Os vazios, o menor e o maior têm de ser iguais. Os aproximados podem variar um pouco.
5. Faça a CLI em `cli.py`, com saída em tabela e em JSON, como na semana 16.
6. Gere 10 milhões de linhas, com o script da semana 29, e meça. A solução acima levou 0,7 segundo para 6 colunas em uma máquina com 4 núcleos. Registre a **sua** medida.
7. Faça a tela:

    ??? success "Uma tela simples (abra só depois de tentar)"
        ```python title="app.py"
        import tempfile
        from pathlib import Path

        import streamlit as st

        from mini_profiler.profile import perfilar

        st.title("Mini-profiler")
        enviado = st.file_uploader("Escolha um arquivo", type=["csv", "parquet"])

        if enviado is None:
            st.info("Envie um CSV ou Parquet para ver o perfil.")
            st.stop()

        with tempfile.TemporaryDirectory() as pasta:
            copia = Path(pasta) / ("dados" + Path(enviado.name).suffix.lower())
            copia.write_bytes(enviado.getbuffer())
            perfil = perfilar(copia)

        st.metric("Linhas", f"{perfil['linhas']:,}".replace(",", "."))
        st.dataframe(perfil["colunas"])
        ```

        O arquivo enviado fica na memória. A tela grava uma cópia temporária, porque o DuckDB lê do disco, e apaga no fim. O nome da cópia é nosso: nunca use o nome que veio de fora como caminho.

    Rode com `uv run streamlit run app.py`.

8. Teste com arquivos difíceis: vazio, uma coluna só, nomes com aspas, tudo `NULL`.
9. Escreva o README com exemplo de saída, benchmarks e "como funciona". Publique a `v0.1.0` e o post "Parquet, Arrow, DuckDB e Polars: o que medi com 10 milhões de linhas".

**Desafio extra:** acrescente ao perfil os 5 valores mais comuns de cada coluna. Dá para manter uma leitura só? Pesquise `approx_top_k`.
