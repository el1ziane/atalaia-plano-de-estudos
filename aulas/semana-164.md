Uma pessoa procura "faturamento" no catálogo. A coluna se chama `receita_liquida`. A busca por palavras da semana 121 não acha nada, porque nenhuma letra combina. Você precisa procurar pelo **significado**, e isso virou uma conta com vetores.

## Um endereço para cada frase

- 🎬 [Embeddings e bancos vetoriais explicados](https://www.youtube.com/watch?v=jzPV_s-qN-E)
- 📄 [Google Machine Learning: Embeddings](https://developers.google.com/machine-learning/crash-course/embeddings?hl=pt-br) (curso gratuito, em português)

Um **embedding** é uma lista de números, com umas 700 posições, que um modelo dá a um texto. Ele foi treinado para que textos de sentido parecido fiquem perto. É como um endereço em um mapa de 700 direções.

A distância que se usa é o **cosseno** do ângulo entre os dois. Em uma linha de NumPy:

```python
import numpy as np

def semelhanca(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

print(round(semelhanca(np.array([1, 0]), np.array([1, 1])), 2))
# → 0.71
```

1 é o mesmo sentido, 0 não tem relação. Se todos os vetores tiverem comprimento 1, basta multiplicar: `a @ b`.

Testamos três frases com o EmbeddingGemma, um modelo pequeno e aberto:

| | "receita do mês" |
|---|---|
| "faturamento do mês" | 0,69 |
| "receita de **bolo de fubá**" | **0,75** |

O bolo ganhou. O modelo aproxima pelo sentido, e **também** pelas palavras. Ele não sabe que você trabalha com dados.

**Experimente:** como fazer "receita do mês" se afastar do bolo?

??? tip "Resposta"
    Dê contexto. Em vez de só `receita`, transforme em vetor "tabela vendas, coluna receita: dinheiro recebido pelas vendas do mês". Uma boa descrição no catálogo melhora a busca mais que trocar de modelo.

## Três buscas, uma prova

- 🎬 [Busca híbrida ou vetorial: medido em Python](https://www.youtube.com/watch?v=uacvXkKk3JA)
- 📄 [DuckDB: Full-Text Search](https://duckdb.org/docs/current/core_extensions/full_text_search) (documentação oficial, em inglês)

Fizemos um catálogo inventado de 200 colunas, de 8 bibliotecas, e 20 perguntas com a resposta certa anotada. Algumas perguntas não têm nenhuma palavra da descrição, como "quantidade de folhas" para `paginas`.

| Busca | Certa em 1º lugar | Certa entre as 5 primeiras |
|---|---|---|
| Por palavra (BM25) | 11 de 20 | 15 de 20 |
| Por significado | **18 de 20** | **19 de 20** |
| Híbrida | 14 de 20 | 18 de 20 |

Você vai ler em muitos lugares que a híbrida é sempre a melhor. **Aqui, não foi.** A busca por palavra errou bastante, e puxou a mistura para baixo.

E a pergunta que as três erraram: "usuário bloqueado no oeste", quando a coluna é `cadastro_ativo`, "se a pessoa ainda pode pegar livros". É o sentido **contrário**, e vetores são ruins com negação.

**Experimente:** a pessoa digita o código `COD_0471`. Qual das buscas acha?

??? tip "Resposta"
    A por palavra. Um código não tem significado, e o vetor dele fica perto de qualquer outro código. É para isso que a híbrida existe. Se as suas perguntas misturam códigos e frases, meça de novo: a ordem da tabela pode virar.

## Juntar duas listas

- 🎬 [Reciprocal rank fusion na busca híbrida](https://www.youtube.com/watch?v=6dDvfGrxFns)
- 📄 [Reciprocal Rank Fusion](https://learn.microsoft.com/pt-br/azure/search/hybrid-search-ranking) (Microsoft Learn, em português)

A busca por palavra dá notas como 7,3. A por significado, distâncias como 0,31. Somar as duas não faz sentido. O **RRF** joga as notas fora e usa só a **posição**:

```python
pontos[i] += 1 / (60 + posicao)
```

Quem aparece bem nas duas listas sobe. O 60 evita que o primeiro lugar de uma lista ganhe sozinho. É simples, e difícil de superar sem muitos dados.

**Experimente:** dá para dar mais peso à busca por significado, já que ela acertou mais?

??? tip "Resposta"
    Sim: multiplique cada parcela por um peso. Mas escolher o peso olhando as mesmas 20 perguntas é decorar a prova. Separe outras 20 para conferir.

## Achar perto, sem olhar tudo

- 🎬 [Como funcionam os bancos vetoriais: HNSW](https://www.youtube.com/watch?v=4eCj3GOhpW4)
- 📄 [DuckDB: Vector Similarity Search](https://duckdb.org/docs/current/core_extensions/vss) (documentação oficial, em inglês)

Comparar com todos os vetores é a busca **exata**. O índice **HNSW** faz uma rede de atalhos, como bairros e ruas: pula para a região certa e anda pelos vizinhos. Ele pode deixar passar algum, e por isso se chama busca **aproximada**.

Com 100 mil vetores de 256 posições:

| | Tempo por busca | Achou os mesmos 10 |
|---|---|---|
| Exata | 48 ms | — |
| Com HNSW | 3 ms | 100% |

O índice levou 18 segundos para ficar pronto e mora na memória. Os nossos vetores eram inventados e bem separados, um caso fácil: com dados reais, espere perder alguns.

```sql
INSTALL vss;
LOAD vss;
CREATE INDEX perto ON trechos USING HNSW (v) WITH (metric = 'cosine');
SELECT id FROM trechos ORDER BY array_cosine_distance(v, ?::FLOAT[256]) LIMIT 10;
```

!!! warning "Gravar em disco ainda é experimental"
    O DuckDB só salva esse índice com `SET hnsw_enable_experimental_persistence = true`, e avisa que uma queda pode corrompê-lo. Guarde os **vetores** na tabela, e recrie o índice ao abrir.

**Experimente:** o seu catálogo tem 5 mil colunas. Vale o índice?

??? tip "Resposta"
    Não. A exata levaria uns 2 ms, acha sempre o certo e não tem nada para manter. A parte lenta será transformar a **pergunta** em vetor, que leva dezenas de milissegundos.

## Os vetores envelhecem

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Hugging Face: MTEB](https://huggingface.co/spaces/mteb/leaderboard) (comparação pública de modelos, em inglês)

Vetores de dois modelos **não** se comparam. Trocou de modelo, é preciso refazer todos. Guarde, junto de cada um, o nome do modelo e o hash do texto. Quando uma descrição muda, só aquele vetor é refeito.

Para escolher o modelo, três perguntas: ele fala **português**? Cabe na máquina? Pede algum prefixo? O EmbeddingGemma, por exemplo, foi treinado com `task: search result | query: …` na pergunta e `title: none | text: …` no documento. Sem os prefixos, funciona, e pior. E você não recebe aviso nenhum.

**Experimente:** a tabela pública diz que o modelo A é melhor que o B. Você escolhe o A?

??? tip "Resposta"
    Ele vai para a sua prova de 20 perguntas, com o B. A tabela mede outros textos, quase sempre em inglês.

## 🧪 Laboratório: `busca-semantica-catalogo`

Tempo estimado: 5 horas.

1. Um gerador de catálogo sintético, com 200 colunas e descrições.
2. 20 perguntas, escritas **antes** de ver os resultados. Inclua as que não usam nenhuma palavra da descrição e as que usam o nome exato.
3. As três buscas, com a mesma forma de chamar.
4. A tabela de acertos, com um comando.
5. Uma tela em Streamlit, com as três lado a lado.

??? success "Uma solução possível"
    ```python title="src/busca.py"
    """Três buscas no mesmo catálogo: por palavra, por significado e as duas juntas."""

    import os
    import re
    import unicodedata

    import duckdb
    import httpx
    import numpy as np

    ENDERECO = os.environ.get("VETORES", "http://localhost:11434")
    MODELO = os.environ.get("MODELO_VETORES", "embeddinggemma")


    def vetores(textos: list[str]) -> np.ndarray:
        resposta = httpx.post(f"{ENDERECO}/v1/embeddings", json={"model": MODELO, "input": textos}, timeout=120)
        resposta.raise_for_status()
        v = np.array([d["embedding"] for d in resposta.json()["data"]], dtype=np.float32)
        return v / np.linalg.norm(v, axis=1, keepdims=True)


    def simples(texto: str) -> str:
        sem_acento = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
        return " ".join(re.findall(r"[a-z0-9]+", sem_acento.lower()))


    class Busca:
        def __init__(self, colunas: list[dict]) -> None:
            self.ids = [c["id"] for c in colunas]
            # O EmbeddingGemma foi treinado com estes prefixos; sem eles, ele acerta menos.
            v = vetores([f"title: none | text: {c['id']}: {c['descricao']}" for c in colunas])
            self.con = duckdb.connect()
            self.con.execute(f"CREATE TABLE cat (id TEXT, texto TEXT, v FLOAT[{v.shape[1]}])")
            self.con.executemany(
                "INSERT INTO cat VALUES (?, ?, ?)",
                [(c["id"], simples(f"{c['id']} {c['descricao']}"), x.tolist()) for c, x in zip(colunas, v, strict=True)],
            )
            self.con.execute("PRAGMA create_fts_index('cat', 'id', 'texto', stemmer = 'portuguese', stopwords = 'none')")

        def palavra(self, pergunta: str, n: int = 5) -> list[str]:
            sql = """SELECT id FROM (SELECT id, fts_main_cat.match_bm25(id, ?) AS nota FROM cat)
                     WHERE nota IS NOT NULL ORDER BY nota DESC, id LIMIT ?"""
            return [i for (i,) in self.con.execute(sql, [simples(pergunta), n]).fetchall()]

        def significado(self, pergunta: str, n: int = 5) -> list[str]:
            v = vetores([f"task: search result | query: {pergunta}"])[0]
            sql = f"SELECT id FROM cat ORDER BY array_cosine_distance(v, ?::FLOAT[{len(v)}]), id LIMIT ?"
            return [i for (i,) in self.con.execute(sql, [v.tolist(), n]).fetchall()]

        def hibrida(self, pergunta: str, n: int = 5) -> list[str]:
            """Soma as posições nas duas listas, e não as notas, que têm escalas diferentes."""
            pontos: dict[str, float] = {}
            for lista in (self.palavra(pergunta, 50), self.significado(pergunta, 50)):
                for posicao, i in enumerate(lista):
                    pontos[i] = pontos.get(i, 0) + 1 / (60 + posicao)
            return sorted(pontos, key=lambda i: (-pontos[i], i))[:n]
    ```

    Antes de usar, `INSTALL fts` e `LOAD fts`, uma vez. A prova é um laço: para cada pergunta, a resposta certa está entre as 5 primeiras? E a tela:

    ```python title="app.py"
    import streamlit as st
    from busca import Busca
    from catalogo import colunas

    st.title("Busca no catálogo")
    busca = st.cache_resource(lambda: Busca(colunas()))()
    if pergunta := st.text_input("O que você procura?"):
        for coluna, nome in zip(st.columns(3), ["palavra", "significado", "hibrida"], strict=True):
            coluna.subheader(nome)
            coluna.write(getattr(busca, nome)(pergunta))
    ```

**Pronto quando:** a avaliação roda com um comando e compara os três tipos de busca. Conte no README um caso em que a busca por significado erra.
