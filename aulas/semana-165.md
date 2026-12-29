Pergunte a um modelo "qual é o prazo de um livro infantil?", e ele inventa um. Dê a ele a página certa do regulamento, e ele lê. **RAG** é isso: uma prova com consulta. O segredo não está no modelo. Está em achar a página.

## As cinco etapas

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Hugging Face Cookbook: Simple RAG](https://huggingface.co/learn/cookbook/rag_zephyr_langchain) (guia, em inglês)

```text
antes:   documentos → dividir → transformar em vetores → guardar
na hora: pergunta → buscar os trechos → montar o pedido → responder com a fonte
```

A sigla quer dizer *Retrieval-Augmented Generation*: geração com o apoio de uma busca. Você já tem quase tudo, da semana passada.

O nosso exemplo é um dicionário de dados inventado, de uma rede de bibliotecas: 30 tabelas, cada uma com um arquivo e quatro seções. Os prazos e valores também são inventados, e isso é de propósito. Se o modelo acertar, foi porque **leu**.

**Experimente:** o modelo tem uma janela enorme, e os 30 arquivos cabem inteiros no pedido. Precisa de RAG?

??? tip "Resposta"
    Talvez não! Para um material pequeno, mandar tudo é mais simples, e a busca não erra. Mas cada pergunta fica lenta, e modelos prestam menos atenção ao meio de um texto longo. Com 3 mil arquivos, não há escolha.

## Dividir

- 🎬 [RAG chunking: como dividir documentos](https://www.youtube.com/watch?v=WAiscGs8Yr4)
- 📄 [LlamaIndex: Node Parsers](https://developers.llamaindex.ai/python/framework/module_guides/loading/node_parsers/) (documentação oficial, em inglês)

O trecho é a unidade da busca. Grande demais, mistura assuntos, e o vetor vira uma média de tudo. Pequeno demais, perde o sentido.

O melhor corte costuma ser o do **próprio documento**: uma seção, uma tabela. O corte cego, a cada 500 letras, parte frases ao meio. Quando não há seções, a **sobreposição** (repetir as últimas frases no trecho seguinte) ameniza.

E o detalhe que mais ajuda: leve o contexto junto. Sozinho, este trecho não serve para nada:

> O prazo normal é de 14 dias.

De quê? Por isso, cada trecho nosso começa com `Tabela emprestimos.`

Comparamos dois cortes, com 20 perguntas:

| Corte | Trechos | Certo em 1º | Certo entre os 4 |
|---|---|---|---|
| Uma seção por trecho | 120 | 19 de 20 | 20 de 20 |
| O arquivo inteiro | 30 | 19 de 20 | 20 de 20 |

Empate, porque os arquivos são curtos. Com arquivos longos, a diferença aparece. Meça no **seu** material antes de complicar.

**Experimente:** nos nossos arquivos, a seção "Regras" pode ter uma tabela em Markdown com 40 linhas. Como dividir?

??? tip "Resposta"
    Uma linha por trecho, repetindo o cabeçalho em cada uma. "| 15,00 | 30 |" sozinho não diz nada. Com os nomes das colunas, vira uma frase que dá para achar.

## Responder com a fonte

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Ollama: Structured outputs](https://docs.ollama.com/capabilities/structured-outputs) (documentação oficial, em inglês)

A fonte não é um pedido educado. É um **campo obrigatório**, e o programa confere:

```python
class Resposta(BaseModel):
    trecho: int = Field(ge=0, le=9)      # 0 quer dizer "nenhum"
    resposta: str = Field(max_length=400)

if not 1 <= dada.trecho <= len(achados):
    return "Não encontrei nos documentos.", None
```

O modelo devolve o **número** do trecho, e o programa escreve o nome do arquivo. Se ele escrevesse o nome, poderia inventar um que parece certo.

O campo `trecho` vem **antes** da `resposta`. O modelo escreve em ordem: assim, primeiro ele escolhe onde está, e depois fala.

Com o Qwen3 1.7B, das 20 perguntas com resposta:

- 20 citaram o arquivo certo;
- 19 responderam certo, em uns 2,5 segundos cada.

A que falhou: "Por que o total de visitas é dividido por dois?" Resposta: "Porque o total do dia é dividido por 2". A explicação, "o sensor conta entradas e saídas", estava no mesmo trecho.

**Experimente:** a resposta citou o arquivo certo. Isso prova que ela está certa?

??? tip "Resposta"
    Não. Prova que dá para **conferir**, em um clique. Mostre o trecho ao lado da resposta. É a melhor parte do RAG: a pessoa não precisa acreditar.

## Saber dizer "não encontrei"

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Ragas: Metrics](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/) (documentação oficial, em inglês)

Fizemos 10 perguntas que **não têm** resposta nos documentos. O pedido dizia, com todas as letras, para usar o trecho 0 nesse caso.

| O que ele fez | Vezes |
|---|---|
| Admitiu, do jeito combinado | 6 |
| Escreveu "não encontrei", mas citou uma fonte | 2 |
| **Inventou** | 2 |

Uma das invenções:

> **Pergunta:** Qual é a multa por riscar um livro?
>
> **Resposta:** R$ 0,50 por dia, com teto de R$ 15,00 por livro. *(multas.md)*

O valor existe, a fonte existe, e a resposta é falsa: aquela é a multa por **atraso**. É o erro mais perigoso do RAG, porque passa por qualquer olhada rápida.

O que ajuda: um modelo maior; uma segunda pergunta ("este trecho responde a esta pergunta? sim ou não"); um limite mínimo de semelhança na busca. Nenhum zera. Por isso, o número vai no README.

**Experimente:** um limite de semelhança de 0,5 resolveria o caso da multa?

??? tip "Resposta"
    Não. "Multa por riscar" e "multa por atraso" são muito parecidas. O limite barra perguntas de **outro** assunto, como a do cachorro. Contra o quase igual, só lendo.

## Duas provas separadas

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [DataTalks.Club: LLM Zoomcamp](https://github.com/DataTalksClub/llm-zoomcamp) (curso gratuito, em inglês)

Quando a resposta sai errada, de quem é a culpa? Da **busca**, que trouxe a página errada, ou da **leitura**? Meça as duas:

1. **A busca:** o trecho certo está entre os 4? Não precisa do modelo, e roda em segundos.
2. **A leitura:** com o trecho certo na mão, a resposta está certa?

Quase todo problema de RAG é de busca. Trocar de modelo não conserta uma página que não veio.

E inclua a comparação honesta: as mesmas perguntas **sem** os documentos. As nossas 20, sem nada, deram **3** certas. Com os trechos, 19. E as erradas vinham com a mesma segurança: "guardamos o que você pesquisou por até 30 dias", disse ele, sobre uma biblioteca que não existe.

**Experimente:** o acerto da busca é 100%, e o da resposta, 70%. Onde mexer?

??? tip "Resposta"
    No pedido e no modelo. Leia os 30% errados primeiro. Muitas vezes, metade tem a mesma causa, como trechos contraditórios ou uma pergunta com duas partes.

## Cada pessoa, a sua página

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [OWASP: LLM08 Vector and Embedding Weaknesses](https://genai.owasp.org/llmrisk/llm082025-vector-and-embedding-weaknesses/) (guia da comunidade, em inglês)

O índice junta tudo, inclusive o documento da folha de pagamento. Se a busca trouxer um trecho que a pessoa não pode ler, o modelo conta para ela.

O filtro é na **busca**, com as permissões da semana 97, e antes de montar o pedido:

```sql
SELECT id, texto FROM trechos
WHERE equipe IN (SELECT equipe FROM acessos WHERE pessoa = ?)
ORDER BY array_cosine_distance(v, ?::FLOAT[768]) LIMIT 4;
```

Pedir ao modelo "não mostre salários" não é um filtro. E o vetor também é dado: a partir dele, dá para recuperar uma parte do texto. Proteja a tabela de vetores como o documento original.

**Experimente:** o acesso de uma pessoa foi retirado hoje. A resposta de ontem está em cache. E agora?

??? tip "Resposta"
    O cache precisa guardar **quem** podia ver, ou ser separado por grupo de permissões. Um cache só pela pergunta entrega a resposta de quem pode a quem não pode.

## 🧪 Laboratório: `rag-dicionario-de-dados`

Tempo estimado: 6 horas.

1. Um dicionário inventado de 30 tabelas, com regras que ninguém adivinharia.
2. 20 perguntas com resposta e 10 sem.
3. A busca, avaliada sozinha.
4. A resposta, com a fonte obrigatória.
5. Mude o tamanho dos trechos e registre o efeito.
6. Uma tabela com e sem RAG, e as **piores** respostas no README.

??? success "Uma solução possível"
    ```python title="src/responder.py"
    """Procura os trechos, monta o pedido e exige a fonte."""

    import os
    import re
    from pathlib import Path

    import httpx
    import numpy as np
    from pydantic import BaseModel, Field

    LLM = os.environ.get("LLM", "http://localhost:11434")
    VETORES = os.environ.get("VETORES", "http://localhost:11434")

    INSTRUCAO = """Responda à pergunta usando SOMENTE os trechos numerados.
    Em "trecho", ponha o número do trecho que contém a resposta.
    Se nenhum trecho responde exatamente à pergunta, use "trecho": 0 e "resposta": "Não encontrei nos documentos."
    Não use o que você sabe de outros lugares."""


    class Resposta(BaseModel):
        trecho: int = Field(ge=0, le=9)
        resposta: str = Field(max_length=400)


    def vetores(textos: list[str]) -> np.ndarray:
        r = httpx.post(f"{VETORES}/v1/embeddings", json={"model": "embeddinggemma", "input": textos}, timeout=120)
        r.raise_for_status()
        v = np.array([d["embedding"] for d in r.json()["data"]], dtype=np.float32)
        return v / np.linalg.norm(v, axis=1, keepdims=True)


    def dividir(pasta: Path, por_secao: bool = True) -> list[dict]:
        trechos = []
        for arquivo in sorted(pasta.glob("*.md")):
            texto = arquivo.read_text(encoding="utf-8")
            partes = re.split(r"\n(?=## )", texto)[1:] if por_secao else [texto]
            for parte in partes:
                secao = parte.splitlines()[0].lstrip("# ")
                # O nome da tabela vai junto: sozinho, "O prazo é de 14 dias" não diz de quê.
                trechos.append({"fonte": f"{arquivo.name}#{secao}", "texto": f"Tabela {arquivo.stem}. {parte.strip()}"})
        return trechos


    class Consulta:
        def __init__(self, trechos: list[dict]) -> None:
            self.trechos = trechos
            self.v = vetores([f"title: none | text: {t['texto']}" for t in trechos])

        def buscar(self, pergunta: str, n: int = 4) -> list[dict]:
            notas = self.v @ vetores([f"task: search result | query: {pergunta}"])[0]
            return [self.trechos[i] for i in np.argsort(-notas)[:n]]

        def responder(self, pergunta: str, n: int = 4) -> tuple[str, str | None]:
            achados = self.buscar(pergunta, n)
            contexto = "\n\n".join(f"[{i}] {t['texto']}" for i, t in enumerate(achados, 1))
            r = httpx.post(
                f"{LLM}/v1/chat/completions",
                json={
                    "model": os.environ.get("MODELO", "qwen3:1.7b"),
                    "temperature": 0,
                    "max_tokens": 300,
                    "reasoning_effort": "none",
                    "messages": [
                        {"role": "system", "content": INSTRUCAO},
                        {"role": "user", "content": f"{contexto}\n\nPergunta: {pergunta}"},
                    ],
                    "response_format": {
                        "type": "json_schema",
                        "json_schema": {"name": "resposta", "schema": Resposta.model_json_schema()},
                    },
                },
                timeout=180,
            )
            r.raise_for_status()
            dada = Resposta.model_validate_json(r.json()["choices"][0]["message"]["content"])
            if not 1 <= dada.trecho <= len(achados):  # sem fonte, sem resposta
                return "Não encontrei nos documentos.", None
            return dada.resposta, achados[dada.trecho - 1]["fonte"]
    ```

    Para corrigir sozinho, cada pergunta tem uma lista de pedaços aceitos (`["21"]`, `["gerência"]`) e o arquivo esperado. É uma correção grosseira: "não" também aparece em respostas erradas. Leia todas pelo menos uma vez.

**Pronto quando:** toda resposta cita a fonte, e as perguntas sem resposta foram medidas.
