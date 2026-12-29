"Qual foi a receita de ontem?" O Atalaia responde, mostra a conta, e completa: "atenção, o teste de id único desta tabela está falhando desde as 8h". Um assistente comum daria só o número. Quem cuida da qualidade dos dados pode dizer se dá para **confiar** nele.

Nesta semana, você junta as peças das semanas 163 a 169 no módulo `ask`. Os exemplos são de um aluguel de bicicletas inventado.

## O caminho de uma pergunta

- 🎬 [Workflows vs agents, explicado](https://www.youtube.com/watch?v=ooctxsWs19w)
- 📄 [Anthropic: Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) (artigo, em inglês)

```text
pergunta
  │  1. buscar     tabelas e métricas parecidas, que a pessoa pode ver
  ▼
contexto
  │  2. gerar      SQL ou pedido de esclarecimento        ← o único passo com modelo
  ▼
SQL
  │  3. validar    um comando, leitura, só tabelas permitidas
  │  4. executar   conexão de leitura, limite de linhas e de tempo
  ▼
linhas
  │  5. juntar     avisos de qualidade das tabelas usadas
  ▼
resposta + SQL + avisos
```

Só um passo é imprevisível, e ele está cercado por passos comuns, com testes comuns. Este é um **fluxo fixo**: a ordem é sempre a mesma.

Um **agente** é outra coisa: o modelo decide qual ferramenta usar e quando parar. Serve quando ninguém sabe os passos antes, como em uma investigação. Custa mais, demora mais, e é difícil de testar. Comece pelo fluxo.

**Experimente:** o SQL deu erro de coluna inexistente. Mandar o erro de volta ao modelo, uma vez, transforma o fluxo em agente?

??? tip "Resposta"
    Não. É uma nova tentativa, com limite, decidida por você. E vale a pena: muitos erros da prova da semana 167 são desse tipo. Limite a uma ou duas, e conte quantas vezes ela salva.

## Trocar de modelo sem dor

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Python: typing.Protocol](https://docs.python.org/pt-br/3/library/typing.html#typing.Protocol) (documentação oficial, em português)

O modelo de hoje será trocado em seis meses. Se o nome dele aparece em dez arquivos, a troca é um projeto. Se aparece em um, é uma linha:

```python title="provedor.py"
"""O resto do sistema só conhece esta interface. Trocar de modelo é trocar uma classe."""

from typing import Protocol

import httpx


class Provedor(Protocol):
    nome: str

    def completar(self, sistema: str, pergunta: str, esquema: dict) -> str: ...


class CompativelOpenAI:
    """Serve para o Ollama, o llama.cpp e quem mais fale o mesmo protocolo."""

    def __init__(self, endereco: str, modelo: str, espera: float = 60):
        self.nome, self._modelo = modelo, modelo
        self._cliente = httpx.Client(base_url=endereco, timeout=espera)

    def completar(self, sistema: str, pergunta: str, esquema: dict) -> str:
        r = self._cliente.post(
            "/v1/chat/completions",
            json={
                "model": self._modelo,
                "temperature": 0,
                "messages": [{"role": "system", "content": sistema}, {"role": "user", "content": pergunta}],
                "response_format": {"type": "json_schema", "json_schema": {"name": "r", "schema": esquema}},
            },
        )
        r.raise_for_status()
        return r.json()["choices"][0]["message"]["content"]


class Gravado:
    """Para os testes: devolve o que foi gravado, e falha se a pergunta é nova."""

    nome = "gravado"

    def __init__(self, respostas: dict[str, str]):
        self._respostas = respostas

    def completar(self, sistema: str, pergunta: str, esquema: dict) -> str:
        return self._respostas[pergunta]
```

O `Gravado` vale ouro: os testes rodam sem modelo, em milésimos de segundo, e sempre dão o mesmo resultado.

E um serviço pago, fora da sua máquina? A interface permite, mas a decisão é de quem usa. Deixe **desligado** por padrão, e diga na tela o que sai do computador: a pergunta, os nomes das tabelas e das colunas.

**Experimente:** você trocou o modelo, e os testes com o `Gravado` passaram. Pode publicar?

??? tip "Resposta"
    Não. Eles testam o resto do sistema, e não o modelo. É para isso que existe a prova de 50 perguntas: rode com o modelo novo, compare com o antigo, e só então decida.

## A resposta e a confiança

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Atlan: What Is AI-Ready Data?](https://atlan.com/know/ai-readiness/ai-ready-data/) (artigo, em inglês)

O validador já sabe quais tabelas o SQL usa. O Atalaia já sabe o último resultado de cada teste. Falta juntar:

```python title="avisos.py"
"""Uma resposta certa sobre um dado ruim ainda é uma resposta ruim."""

from dataclasses import dataclass
from datetime import datetime, timedelta


@dataclass(frozen=True)
class Resultado:
    tabela: str
    teste: str
    passou: bool
    quando: datetime


def avisos(tabelas: set[str], ultimos: list[Resultado], agora: datetime, validade: timedelta) -> list[str]:
    saida = []
    for t in sorted(tabelas):
        da_tabela = [r for r in ultimos if r.tabela == t]
        if not da_tabela:
            saida.append(f"{t}: nenhum teste cuida desta tabela")
            continue
        saida += [f"{t}: o teste '{r.teste}' está falhando desde {r.quando:%d/%m %H:%M}" for r in da_tabela if not r.passou]
        if agora - max(r.quando for r in da_tabela) > validade:
            saida.append(f"{t}: os testes não rodam há mais de {validade.days} dia(s)")
    return saida
```

São três avisos diferentes: **falhando**, **velho** e **sem teste**. O último costuma ser esquecido, e é o mais comum. O silêncio não pode parecer aprovação.

**Experimente:** o teste falhou por 3 linhas em 2 milhões. O aviso assusta à toa?

??? tip "Resposta"
    Pode assustar. Mostre o tamanho ("3 de 2 milhões de linhas") e a gravidade que a equipe deu ao teste. Quem pergunta decide se importa. O que não dá é esconder.

## Do rascunho à tela

- 🎬 [Do zero ao app com Streamlit](https://www.youtube.com/watch?v=N2URwj2fbZg)
- 📄 [Nielsen Norman Group: Explainable AI](https://www.nngroup.com/articles/explainable-ai/) (artigo, em inglês)

O Streamlit serve para descobrir o que as pessoas querem, em dias. Depois, a tela em React chama a **mesma** API. Se a regra de validação está na tela, ela está no lugar errado.

Dê o protótipo a três pessoas, com uma tarefa, e fique em silêncio. Anote em que momento cada uma **para de confiar**. As frases que você vai ouvir são deste tipo: "de onde saiu isso?", "e se eu perguntar de outro jeito?", "isso inclui os cancelados?"

**Experimente:** duas pessoas perguntaram a mesma coisa com palavras diferentes, e receberam números diferentes. O que fazer?

??? tip "Resposta"
    Olhe os dois SQLs. Quase sempre falta uma **métrica**: cada pergunta escolheu uma conta. Escreva a definição na camada semântica e ponha as duas frases na prova.

## 🧪 Laboratório: `atalaia`

Tempo estimado: 10 horas. Desta vez o laboratório é no repositório principal, sem solução pronta. As quatro peças desta aula ajudam a começar:

1. A interface do provedor, com o modelo gravado para os testes.
2. O fluxo de cinco passos, com o SQL sempre à vista.
3. Os três avisos de qualidade, com os testes de `avisos.py` como ponto de partida:

    ```python title="tests/test_avisos.py"
    from datetime import datetime, timedelta

    from avisos import Resultado, avisos
    from provedor import Gravado, Provedor

    AGORA = datetime(2026, 5, 10, 9)
    HORA = timedelta(hours=1)


    def test_os_tres_avisos_e_o_silencio():
        ultimos = [
            Resultado("aluguel", "sem_nulos", True, AGORA - HORA),
            Resultado("bicicleta", "id_unico", False, AGORA - HORA),
            Resultado("estacao", "sem_nulos", True, AGORA - timedelta(days=3)),
        ]
        dia = timedelta(days=1)
        assert avisos({"aluguel"}, ultimos, AGORA, dia) == []
        assert avisos({"bicicleta"}, ultimos, AGORA, dia) == ["bicicleta: o teste 'id_unico' está falhando desde 10/05 08:00"]
        assert avisos({"estacao", "clima"}, ultimos, AGORA, dia) == [
            "clima: nenhum teste cuida desta tabela",
            "estacao: os testes não rodam há mais de 1 dia(s)",
        ]


    def test_provedor_falso():
        p: Provedor = Gravado({"quantas?": '{"sql": "SELECT 1"}'})
        assert "SELECT 1" in p.completar("", "quantas?", {})
    ```

4. O protótipo em `examples/streamlit-ask/app.py`, e as anotações de três pessoas.

## 🗼 No `atalaia`: sua vez, até a `v1.3.0`

Trabalhe em `engine/src/atalaia/ask/`, em uma branch `feat/semana-170`.

**Perguntas para decidir antes:**

- Quem pode perguntar sobre qual tabela? A resposta já existe nas permissões da semana 122: como reaproveitar?
- O que fica registrado de cada pergunta, e por quanto tempo? Perguntas podem ter dados pessoais.
- O que a tela mostra quando não há modelo instalado?
- Qual é a nota mínima na prova para o módulo ser ligado por padrão?

**Testes mínimos:**

- O módulo inteiro, com um provedor gravado, da pergunta até a resposta.
- Os 26 ataques da semana 166, agora pela API.
- Uma pessoa sem permissão não vê a tabela **nem no contexto** enviado ao modelo.
- Uma tabela com teste falhando gera o aviso. Uma sem testes, também.
- A prova de 50 perguntas roda com um comando e grava o resultado com a versão do prompt e do modelo.
- Sem modelo, o resto do Atalaia funciona igual.

??? tip "Pista: por onde começar"
    Pelo fim. Escreva o passo 5 com um SQL fixo, depois o 4 e o 3. Quando o modelo entrar, tudo em volta dele já está pronto e testado.

??? tip "Pista: a pergunta que demora"
    O modelo leva segundos. Mostre as etapas ("procurando tabelas", "escrevendo o SQL", "consultando") com os eventos que você já usa para acompanhar as execuções. Ver o andamento muda a sensação de espera.

No README, escreva também o que ele **erra**. A tabela de acertos com um "limitações conhecidas" embaixo passa mais confiança que um GIF perfeito.

**Checkpoint:** a **v1.3.0** responde perguntas sobre os dados, bloqueia escrita e mostra a origem de cada número.

**Perguntas para se testar**

- Por que o número da resposta precisa vir do banco, e não do modelo?
- Como você prova que uma mudança no prompt melhorou o sistema?
- O que precisa ser monitorado depois que um modelo vai para produção?
- Que proteções continuam valendo mesmo se o modelo for enganado?

**Post no blog:** "Perguntas em português que viram SQL: o que acertou, o que errou e como medi".
