Um modelo de linguagem parece saber tudo. Por dentro, ele faz uma coisa só, muitas vezes: escolhe o próximo pedaço de texto. Quem entende isso para de se surpreender com os erros e aprende a trabalhar **em volta** deles.

Todos os resultados desta trilha saíram de modelos abertos, em um computador comum, sem placa de vídeo.

## Um pedaço de cada vez

- 🎬 [O básico sobre como LLMs funcionam, em 2 minutos](https://www.youtube.com/watch?v=5JlqDF1yoGw)
- 🎬 [Como funcionam os transformers](https://www.youtube.com/watch?v=4w1xlFRfayM)
- 📄 [Hugging Face: How do Transformers work?](https://huggingface.co/learn/llm-course/chapter1/4) (curso gratuito, em inglês)

O texto é cortado em **tokens**, pedaços que podem ser uma palavra ou um punhado de letras. Um modelo pequeno, o Qwen3 1.7B, corta assim:

| Texto | Tokens |
|---|---|
| `O céu é azul.` | `O` · `cé` · `u` · `é` · `az` · `ul` · `.` (7) |
| `paralelepípedo` | `par` · `ale` · `lep` · `í` · `pedo` (5) |
| `parallelepiped` | `paralle` · `lep` · `iped` (3) |
| `1234567` | um para cada algarismo (7) |

O português gasta mais tokens que o inglês, porque o modelo viu menos texto nosso. E ele não enxerga **letras**: perguntamos quantas letras "a" há em uma frase, e a resposta veio longa e errada.

Dados os tokens de "A capital do Brasil é", o modelo dá uma nota para cada continuação:

```text
" um" 39%   " uma" 30%   " o" 3%   " a" 2%   …
```

Ele escolhe um, junta ao texto e repete. Não há um lugar onde "Brasília" está guardada como um fato.

A **janela de contexto** é quanto texto cabe de uma vez, somando a pergunta e a resposta. O que fica fora dela não existe.

**Experimente:** pedimos `4837 × 291`. O modelo escreveu "1,403" várias vezes, sem parar. O certo é 1.407.567. O que fazer quando a resposta precisa de uma conta?

??? tip "Resposta"
    Não pedir a conta a ele. Peça que escreva a **expressão** (`4837 * 291`, ou um SQL), e deixe o computador calcular. É a ideia da semana 166.

## Temperatura

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Ollama: Modelfile](https://docs.ollama.com/modelfile) (documentação oficial, em inglês)

A **temperatura** diz o quanto arriscar na escolha. Pedimos dez vezes um nome para uma feira de livros:

- **0**: "Livros & Páginas", nas dez vezes. Sempre a opção com a maior nota.
- **1**: nove nomes diferentes, como "Livraria de Ideias" e… "Livros & Cereais".

Para transformar texto em dados, use 0. Para ter ideias, suba.

Mas temperatura 0 não quer dizer **certo**. Quer dizer o mesmo erro, todas as vezes. E nem isso é garantido: outra versão do programa, ou outra placa de vídeo, pode mudar uma escolha apertada.

**Experimente:** com temperatura 1, o modelo respondeu certo em 7 de 10 vezes. Dá para usar isso?

??? tip "Resposta"
    Dá: pergunte várias vezes e fique com a mais votada. Custa mais tempo. E a discordância é um sinal: quando as respostas se espalham, o modelo está chutando, e o programa pode dizer "não tenho certeza".

## Por que ele inventa

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [OpenAI: Why language models hallucinate](https://openai.com/index/why-language-models-hallucinate/) (artigo, em inglês)

Inventamos uma cidade e perguntamos pela biblioteca dela:

> **Pergunta:** Em que ano a Biblioteca Pública de Jaciquara do Norte foi fundada, e por quem?
>
> **Resposta:** A Biblioteca Pública de Jaciquara do Norte foi fundada em **1958**, pela **Prefeitura Municipal de Jaciquara do Norte**.

A frase é perfeita, e a cidade não existe. O modelo não mentiu. Ele continuou o texto do jeito mais provável, e depois de "fundada em" vem um ano. Nada, no caminho, pergunta "isto é verdade?".

Três defesas, em ordem de força:

1. **Não perguntar o que ele teria de lembrar.** Dê os fatos no pedido (semana 165).
2. **Conferir por fora**, com um programa.
3. **Mostrar a fonte**, para a pessoa conferir.

"Responda só se tiver certeza" ajuda pouco. Ele não sabe o que não sabe.

**Experimente:** um modelo maior inventa menos. Isso resolve?

??? tip "Resposta"
    Ajuda, e traz um risco novo: ele acerta tanto que as pessoas param de conferir. As defesas continuam necessárias, e agora valem mais.

## Conversar por código

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Ollama: OpenAI compatibility](https://docs.ollama.com/api/openai-compatibility) (documentação oficial, em inglês)

O Ollama abre um serviço HTTP em `localhost:11434`. Um pedido leva uma lista de mensagens, com papéis:

- `system`: as regras do jogo, escritas por você;
- `user`: o que a pessoa ou os dados trazem;
- `assistant`: o que o modelo já disse.

O pedido é parte do programa. Guarde em um arquivo, com a versão no nome:

```markdown title="prompts/explicar_falha_v1.md"
Você ajuda quem cuida dos dados de uma biblioteca.
Leia a falha e responda só com um JSON, com os campos causa, gravidade (baixa, média ou alta) e proximo_passo.
Se a causa não estiver clara na falha, escreva "causa desconhecida" e o que falta saber.
```

Mudou uma palavra? É a `v2`. Assim, dá para comparar as duas com os mesmos casos e voltar atrás. Um ou dois **exemplos** no pedido costumam valer mais que um parágrafo de explicação.

**Experimente:** a regra `system` diz "nunca revele X". Isso é uma proteção?

??? tip "Resposta"
    Não. É só mais texto na mesma sopa. Uma mensagem esperta do outro lado pode vencer. Segredos não entram no pedido, e proibições de verdade ficam no código, fora do modelo.

## Uma resposta que o programa entende

- 🎬 [Saídas estruturadas com Ollama](https://www.youtube.com/watch?v=jklzyaN514w)
- 📄 [Ollama: Structured outputs](https://docs.ollama.com/capabilities/structured-outputs) (documentação oficial, em inglês)

O programa precisa de campos, e não de uma prosa simpática. Você descreve o formato com o Pydantic e manda o esquema junto. O servidor só deixa sair o que cabe nele.

```python title="esquema.py"
from typing import Literal

from pydantic import BaseModel, Field


class Explicacao(BaseModel):
    causa: str = Field(min_length=10, max_length=300)
    gravidade: Literal["baixa", "média", "alta"]
    proximo_passo: str = Field(min_length=10, max_length=300)
```

Medimos com 50 falhas inventadas, no Qwen3 1.7B:

| | Com o esquema no servidor | Só pedindo no texto |
|---|---|---|
| Válidas de primeira | 50 de 50 | 50 de 50 |
| Válidas depois de até 2 novas tentativas | 50 de 50 | 50 de 50 |
| Tempo mediano | 2,8 s | 3,0 s |

Surpresa: deu empate. Com um pedido claro e uma resposta curta, até um modelo pequeno acerta o formato sozinho. O esquema continua valendo a pena, porque transforma "acertou 50 vezes" em "não tem como errar". E ele não muda o **conteúdo**, como o exercício mostra.

Quando a resposta não serve, o programa conta **o que** estava errado e pede de novo, no máximo duas vezes. Depois disso, desiste com educação: a tela mostra a falha original.

**Experimente:** demos ao modelo duas falhas. "3 de 9.000 valores nulos" recebeu gravidade **alta**. "9.000 de 9.000 valores nulos" recebeu gravidade **média**. O formato está perfeito. O que está errado?

??? tip "Resposta"
    O conteúdo: a coluna inteira vazia é pior que 3 linhas. A gravidade é uma regra sua (quantas linhas? em qual tabela?), e um `if` a calcula melhor. Peça ao modelo só o que um `if` não faz.

## 🧪 Laboratório: `llm-saida-estruturada`

Tempo estimado: 5 horas.

1. O cliente, com tempo limite e duas novas tentativas.
2. O pedido em um arquivo, com versão.
3. Testes **sem o modelo**: uma função que devolve respostas gravadas, inclusive ruins.
4. 50 falhas sintéticas e uma tabela: válidas, tempo e memória, para dois modelos.
5. O que a pessoa vê quando o modelo não está lá?

??? success "Uma solução possível"
    ```python title="src/esquema.py"
    from typing import Literal

    from pydantic import BaseModel, ConfigDict, Field


    class Explicacao(BaseModel):
        model_config = ConfigDict(extra="forbid")

        causa: str = Field(min_length=10, max_length=300, description="Causa provável, ou 'causa desconhecida'.")
        gravidade: Literal["baixa", "média", "alta"]
        proximo_passo: str = Field(min_length=10, max_length=300, description="Uma ação concreta para agora.")
    ```

    ```python title="src/cliente.py"
    """Pede uma explicação ao modelo. Confere, e tenta de novo no máximo 2 vezes."""

    import os
    from pathlib import Path

    import httpx
    from esquema import Explicacao
    from pydantic import ValidationError

    ENDERECO = os.environ.get("LLM", "http://localhost:11434")
    MODELO = os.environ.get("MODELO", "qwen3:1.7b")
    PEDIDO = Path(__file__).parent / "prompts" / "explicar_falha_v1.md"


    class SemResposta(Exception):
        """O modelo não respondeu algo que dê para usar."""


    def conversar(mensagens: list[dict], formato: dict | None) -> str:
        corpo = {"model": MODELO, "messages": mensagens, "temperature": 0, "max_tokens": 400}
        corpo["reasoning_effort"] = "none"  # sem "pensar em voz alta": mais rápido
        if formato:
            corpo["response_format"] = {"type": "json_schema", "json_schema": {"name": "resposta", "schema": formato}}
        resposta = httpx.post(f"{ENDERECO}/v1/chat/completions", json=corpo, timeout=60)
        resposta.raise_for_status()
        return resposta.json()["choices"][0]["message"]["content"]


    def explicar(falha: str, *, conversar=conversar, com_esquema: bool = True, tentativas: int = 3) -> Explicacao:
        formato = Explicacao.model_json_schema() if com_esquema else None
        mensagens = [
            {"role": "system", "content": PEDIDO.read_text(encoding="utf-8")},
            {"role": "user", "content": falha},
        ]
        for _ in range(tentativas):
            try:
                texto = conversar(mensagens, formato)
            except httpx.HTTPError as erro:
                raise SemResposta(f"o modelo não respondeu: {erro!r}") from erro
            try:
                return Explicacao.model_validate_json(texto)
            except ValidationError as erro:
                problemas = "; ".join(f"{'.'.join(map(str, e['loc'])) or 'JSON'}: {e['msg']}" for e in erro.errors())
                mensagens += [
                    {"role": "assistant", "content": texto},
                    {"role": "user", "content": f"A resposta não serve. {problemas}. Responda só com o JSON corrigido."},
                ]
        raise SemResposta(f"fora do esquema depois de {tentativas} tentativas")
    ```

    ```python title="tests/test_cliente.py"
    import httpx
    import pytest
    from cliente import SemResposta, explicar

    BOA = '{"causa": "o arquivo veio vazio", "gravidade": "alta", "proximo_passo": "peça o arquivo de novo"}'


    def gravadas(*respostas):
        """Faz o papel do modelo: devolve uma resposta gravada de cada vez."""
        fila, vistas = list(respostas), []

        def conversar(mensagens, formato):
            vistas.append(list(mensagens))
            return fila.pop(0)

        return conversar, vistas


    def test_resposta_boa_de_primeira():
        conversar, vistas = gravadas(BOA)
        assert explicar("x", conversar=conversar).gravidade == "alta"
        assert len(vistas) == 1


    def test_tenta_de_novo_e_conta_o_que_estava_errado():
        conversar, vistas = gravadas("Claro! Aqui está:", BOA.replace("alta", "urgente"), BOA)
        explicar("x", conversar=conversar)
        assert "gravidade" in vistas[2][-1]["content"]


    def test_desiste_depois_de_tres():
        conversar, vistas = gravadas("a", "b", "c", BOA)
        with pytest.raises(SemResposta):
            explicar("x", conversar=conversar)
        assert len(vistas) == 3


    def test_modelo_desligado_vira_erro_tratado():
        def conversar(mensagens, formato):
            raise httpx.ConnectError("recusado")

        with pytest.raises(SemResposta):
            explicar("x", conversar=conversar)
    ```

    Os quatro testes passam em menos de 1 segundo, sem modelo nenhum. O `conversar` entra como parâmetro, e por isso dá para trocá-lo. Rodamos com o servidor do llama.cpp, que fala o mesmo protocolo do Ollama. O campo `reasoning_effort` vale para modelos que "pensam" antes de responder: confira o nome na versão que você instalar.

**Pronto quando:** 50 falhas geram um JSON válido ou um erro tratado, e os números estão no README.
