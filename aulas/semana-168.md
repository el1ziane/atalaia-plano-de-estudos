Na semana 45, o seu sugestor olhava os números: "esta coluna nunca teve nulos, então sugira que não tenha". Ele não sabe que `cpf` é um documento com dígitos de conferência, nem que `desconto_pct` não passa de 100. Um modelo de linguagem sabe, porque entende o **nome**. Mas ele também inventa.

Nesta semana, você junta os dois e mede quem ajuda em quê. O exemplo são cinco tabelas de uma biblioteca inventada.

## O que sai daqui

- 🎬 [LGPD: resumo da lei em 4 minutos](https://www.youtube.com/watch?v=n3e0HVcNml0)
- 📄 [ANPD: guias orientativos](https://www.gov.br/anpd/pt-br/documentos-e-publicacoes) (publicações oficiais, em português)

O modelo não precisa ver os dados. Ele recebe o **perfil**: nome, tipo e números.

```python title="src/perfil.py"
"""O que sai daqui vai para o modelo: nome, tipo e números. Nunca um valor de pessoa."""

import pandas as pd


def perfil(df: pd.DataFrame) -> list[dict]:
    saida = []
    for nome in df.columns:
        c = df[nome]
        p = {"coluna": nome, "tipo": "número" if pd.api.types.is_numeric_dtype(c) else "texto"}
        p |= {"nulos_pct": round(float(c.isna().mean()) * 100, 2), "distintos": int(c.nunique()), "linhas": len(c)}
        if p["tipo"] == "número":
            p |= {"minimo": float(c.min()), "maximo": float(c.max())}
        else:
            tamanhos = c.dropna().str.len()
            p |= {"tamanho_min": int(tamanhos.min()), "tamanho_max": int(tamanhos.max())}
            frequentes = c.value_counts()
            # valores só quando são poucos E cada um se repete muito: categoria, e não pessoa
            if len(frequentes) <= 10 and frequentes.min() >= 20:
                p["valores"] = sorted(frequentes.index)
        saida.append(p)
    return saida
```

O cuidado está no fim. "Os valores mais comuns" parecem inocentes, até a coluna ser `nome`. Só mandamos valores quando há poucos **e** cada um aparece muitas vezes. `atraso`, `dano` e `perda` passam. `Maria da Silva` não.

**Experimente:** o mínimo e o máximo de uma coluna podem ser dados pessoais?

??? tip "Resposta"
    Podem: o maior salário da tabela é o de **uma** pessoa. Em colunas sensíveis, mande uma faixa ("entre 1 mil e 50 mil"), ou nada. Com um modelo na sua máquina, o risco é menor, mas o hábito é o mesmo.

## Só o que existe

- 🎬 [Saídas JSON estruturadas de modelos locais](https://www.youtube.com/watch?v=BgJNYT8voO4)
- 📄 [Pydantic: Models](https://docs.pydantic.dev/latest/concepts/models/) (documentação oficial, em inglês)

O modelo adora sugerir testes que o seu programa não tem. A forma da resposta fecha essa porta:

```python title="src/modelos.py"
"""A mesma forma do teste no YAML: o que não couber aqui não é uma sugestão."""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

Teste = Literal["not_null", "unique", "accepted_values", "between", "cpf", "cep", "email"]


class Sugestao(BaseModel):
    model_config = ConfigDict(extra="forbid")
    coluna: str
    teste: Teste
    minimo: float | None = None
    maximo: float | None = None
    valores: list[str] | None = None
    motivo: str = Field(max_length=160)

    @model_validator(mode="after")
    def completa(self):
        if self.teste == "between" and self.minimo is None and self.maximo is None:
            raise ValueError("between precisa de mínimo ou máximo")
        if self.teste == "accepted_values" and not self.valores:
            raise ValueError("accepted_values precisa dos valores")
        return self


class Sugestoes(BaseModel):
    sugestoes: list[Sugestao] = Field(max_length=30)
```

É a mesma forma do teste no YAML. O que não couber aqui não é uma sugestão. E uma sugestão ruim é descartada **sozinha**, sem derrubar as outras.

**Experimente:** o modelo sugeriu `between` para uma coluna que não está na tabela. A forma pega isso?

??? tip "Resposta"
    Não: a forma está certa, e o conteúdo, não. É preciso conferir se a coluna existe. Forma e sentido são duas conferências, sempre.

## Provar no passado

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Deequ: Constraint Suggestion](https://github.com/awslabs/deequ/blob/master/src/main/scala/com/amazon/deequ/examples/constraint_suggestion_example.md) (documentação oficial, em inglês)

A coluna `idioma` tinha `pt`, `es` e `en`. As regras sugeriram "só estes três". Mas, uma vez por mês, chega um livro em francês. Rodar a sugestão nos 90 dias anteriores mostra isso **antes** de alguém ser acordado de madrugada.

```python title="src/historico.py"
"""Roda cada sugestão nos dias que já passaram. Promessa que já falhou não entra."""

import pandas as pd
from modelos import Sugestao


def digitos_cpf(v: str) -> bool:
    if len(v) != 11 or not v.isdigit() or len(set(v)) == 1:
        return False
    for tam in (9, 10):
        s = sum(int(v[i]) * (tam + 1 - i) for i in range(tam)) * 10 % 11 % 10
        if s != int(v[tam]):
            return False
    return True


def falhas(s: Sugestao, c: pd.Series) -> int:
    cheios = c.dropna()
    match s.teste:
        case "not_null":
            return int(c.isna().sum())
        case "unique":
            return int(cheios.duplicated().sum())
        case "accepted_values":
            return int((~cheios.astype(str).isin(s.valores)).sum())
        case "between":
            if not pd.api.types.is_numeric_dtype(c):
                return len(cheios)
            baixo = float("-inf") if s.minimo is None else s.minimo
            alto = float("inf") if s.maximo is None else s.maximo
            return int((~cheios.between(baixo, alto)).sum())
        case "cpf":
            return int((~cheios.astype(str).map(digitos_cpf)).sum())
        case "cep":
            return int((~cheios.astype(str).str.fullmatch(r"\d{8}")).sum())
        case "email":
            return int((~cheios.astype(str).str.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+")).sum())


def confirmar(sugestoes: list[Sugestao], dias: list[pd.DataFrame]) -> list[Sugestao]:
    return [s for s in sugestoes if all(falhas(s, d[s.coluna]) == 0 for d in dias)]
```

**Experimente:** a sugestão falhou em 1 dos 90 dias, e naquele dia os dados estavam **mesmo** errados. Ela deve ser descartada?

??? tip "Resposta"
    Não. Ela teria achado um defeito de verdade. Por isso, mostre à pessoa: "falhou em 12 de março, com 3 linhas; foi um problema?" Se ela disser que sim, o teste é ótimo. O descarte automático é um padrão prudente, e não uma verdade.

## Quem ajuda em quê

- 🎬 [Descomplicando a matriz de confusão](https://www.youtube.com/watch?v=vNpD7ctJlvA)
- 📄 [scikit-learn: Precision and recall](https://scikit-learn.org/stable/auto_examples/model_selection/plot_precision_recall.html) (documentação oficial, em inglês)

Um gabarito com 36 testes, escrito à mão. Duas medidas: das sugestões feitas, quantas prestam (**precisão**), e das que prestam, quantas foram feitas (**cobertura**).

| Quem sugere | Sugestões | Certas | Precisão | Cobertura |
|---|---|---|---|---|
| Só as regras, confirmadas no histórico | 39 | 33 | 85% | 92% |
| Só o modelo (Gemma 3 4B) | 23 | 13 | 57% | 36% |
| Só o modelo (Qwen3 1.7B) | 14 | 10 | 71% | 28% |
| Regras + Gemma, sem o histórico | 44 | 35 | 80% | **97%** |
| Regras + Gemma, com o histórico | 40 | 34 | 85% | 94% |
| Regras + Qwen, com o histórico | 39 | 33 | 85% | 92% |

As regras simples ganham do modelo com folga. O modelo só ajudou quando mudamos o **papel** dele. Antes, ele recebia o perfil e escrevia os testes. Agora ele responde uma pergunta por coluna ("isto é o quê?"), e as regras fazem o resto. O Gemma reconheceu `cpf`, `email`, `idade` e a porcentagem, e errou o `cep`.

E o Qwen? Chamou de "cpf" o apelido, o idioma, a UF e até o e-mail. As sugestões erradas caíram todas no histórico, porque os valores não passam na conta do CPF. No fim, ele não ajudou nem atrapalhou.

Uma versão nossa deixava o modelo **tirar** sugestões das regras. A cobertura caiu de 92% para 50%: ele dizia que `cpf` era "texto opcional". Daí a regra que ficou: o modelo acrescenta, e nunca tira.

O histórico também cobra um preço. O Gemma achou que `latitude` era contagem e sugeriu mínimo zero. O histórico descartou a sugestão inteira, e a coluna ficou sem limite nenhum. Por isso a cobertura desce de 97% para 94%.

**Experimente:** o gabarito foi escrito por uma pessoa só. O que isso faz com a nota?

??? tip "Resposta"
    Ela mede "concorda com aquela pessoa". Duas das sugestões "a mais" (`latitude` e `desconto_pct` sem nulos) talvez fossem úteis. Peça a outra pessoa para fazer o gabarito sem ver o seu, e compare. Onde as duas discordam, nenhum sugestor pode acertar.

## Aprender com o não

- 🎬 [Regressão logística na prática em Python](https://www.youtube.com/watch?v=HPqnyOMCp8c)
- 📄 [scikit-learn: Logistic Regression](https://scikit-learn.org/stable/modules/linear_model.html#logistic-regression) (documentação oficial, em inglês)

Cada aceite e cada recusa é um exemplo, com o nome do teste, de onde veio a sugestão e o tipo da coluna. Com algumas centenas, uma regressão logística aprende a **ordem**: o que costuma ser aceito aparece primeiro.

Testamos com 600 respostas inventadas. Em cada tela, a pessoa vê 5 sugestões de 20:

| Ordem na tela | Aceitas entre as 5 |
|---|---|
| Original | 2,0 |
| Aprendida com o histórico | **3,3** |

Em média, havia umas 8 boas entre as 20. Com a ordem perfeita, as 5 da tela seriam todas boas.

```python title="src/ordenar.py"
"""Aprende a ordem das sugestões com os aceites e as recusas."""

from sklearn.compose import make_column_transformer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline, make_pipeline
from sklearn.preprocessing import OneHotEncoder

COLUNAS = ["teste", "origem", "tipo"]


def treinar(historico) -> Pipeline:
    """`historico`: uma linha por resposta, com teste, origem, tipo e aceita."""
    preparo = make_column_transformer((OneHotEncoder(handle_unknown="ignore"), COLUNAS))
    return make_pipeline(preparo, LogisticRegression()).fit(historico[COLUNAS], historico["aceita"])


def ordenar(modelo: Pipeline, sugestoes):
    chance = modelo.predict_proba(sugestoes[COLUNAS])[:, 1]
    return sugestoes.assign(chance=chance).sort_values("chance", ascending=False, kind="stable")
```

**Experimente:** o modelo só mostra no topo o que já costuma ser aceito. O que acontece com um tipo de teste novo?

??? tip "Resposta"
    Ele fica no fim, ninguém o vê, ninguém o aceita, e ele continua no fim. Reserve um dos cinco lugares para algo novo, sorteado. E mude só a **ordem**: nunca esconda uma sugestão por causa do histórico.

## 🧪 Laboratório: `sugestor-hibrido`

Tempo estimado: 7 horas.

1. Cinco tabelas com 90 dias, e o gabarito escrito **antes** do sugestor.
2. As regras.
3. O modelo sozinho.
4. Os dois juntos, e a confirmação no histórico.
5. A tabela com precisão e cobertura.
6. A tela em Streamlit, com aceitar e recusar, e a ordem aprendida.

??? success "Uma solução possível"
    ```python title="src/regras.py"
    """Só estatística: rápida, sempre igual, e cega para o significado."""

    from modelos import Sugestao


    def sugerir(perfil: list[dict]) -> list[Sugestao]:
        s = []
        for p in perfil:
            c = p["coluna"]
            if p["nulos_pct"] == 0:
                s.append(Sugestao(coluna=c, teste="not_null", motivo=f"0 nulos em {p['linhas']} linhas"))
            if p["distintos"] == p["linhas"]:
                s.append(Sugestao(coluna=c, teste="unique", motivo=f"{p['distintos']} valores, nenhum repetido"))
            if p.get("valores"):
                s.append(Sugestao(coluna=c, teste="accepted_values", valores=p["valores"], motivo="poucos valores"))
            if p["tipo"] == "número" and p["distintos"] != p["linhas"]:
                folga = (p["maximo"] - p["minimo"]) * 0.1
                s.append(
                    Sugestao(
                        coluna=c,
                        teste="between",
                        minimo=p["minimo"] - folga,
                        maximo=p["maximo"] + folga,
                        motivo=f"de {p['minimo']:g} a {p['maximo']:g}, com 10% de folga",
                    )
                )
        return s
    ```

    ```python title="src/significado.py"
    """Pergunta uma coisa só ao modelo: o que é cada coluna? As regras fazem o resto."""

    import os
    from typing import Literal

    import httpx
    from modelos import Sugestao
    from pydantic import BaseModel, ValidationError

    Tipo = Literal["cpf", "cep", "email", "idade", "porcentagem", "latitude", "contagem ou dinheiro", "nenhum destes"]
    FORMATOS = {"cpf", "cep", "email"}
    LIMITES = {"idade": (0, 120), "porcentagem": (0, 100), "latitude": (-90, 90), "contagem ou dinheiro": (0, None)}


    class Resposta(BaseModel):
        tipo: Tipo


    def perguntar(tabela: str, coluna: str) -> str | None:
        """Só o nome sai daqui. Nem estatística precisa."""
        r = httpx.post(
            os.environ.get("LLM", "http://localhost:11434") + "/v1/chat/completions",
            json={
                "model": os.environ.get("MODELO", "qwen3:1.7b"),
                "temperature": 0,
                "max_tokens": 30,
                "reasoning_effort": "none",
                "messages": [
                    {"role": "system", "content": "Diga que tipo de informação uma coluna guarda, pelo nome."},
                    {"role": "user", "content": f"Tabela: {tabela}. Coluna: {coluna}."},
                ],
                "response_format": {
                    "type": "json_schema",
                    "json_schema": {"name": "tipo", "schema": Resposta.model_json_schema()},
                },
            },
            timeout=60,
        )
        r.raise_for_status()
        try:
            return Resposta.model_validate_json(r.json()["choices"][0]["message"]["content"]).tipo
        except ValidationError:
            return None


    def ajustar(regras: list[Sugestao], tipos: dict[str, str | None]) -> list[Sugestao]:
        """O significado acrescenta formatos e troca limites. Ele nunca TIRA uma sugestão das regras."""
        saida = []
        for s in regras:
            tipo = tipos.get(s.coluna)
            if s.teste == "between" and tipo in LIMITES:
                baixo, alto = LIMITES[tipo]
                s = s.model_copy(update={"minimo": baixo, "maximo": alto, "motivo": f"limites de {tipo}"})
            saida.append(s)
        for coluna, tipo in tipos.items():
            if tipo in FORMATOS:
                saida.append(Sugestao(coluna=coluna, teste=tipo, motivo=f"o nome indica {tipo}"))
        return saida
    ```

    ```python title="avaliacao/tabelas.py"
    """Cinco tabelas inventadas, com 90 dias de histórico e um gabarito escrito à mão."""

    import numpy as np
    import pandas as pd


    def cpf(n: int) -> str:
        d = [int(c) for c in f"{n:09d}"]
        for tam in (10, 11):
            s = sum(x * p for x, p in zip(d, range(tam, 1, -1), strict=True)) * 10 % 11
            d.append(0 if s == 10 else s)
        return "".join(map(str, d))


    def gerar(dia: int, n: int = 400) -> dict[str, pd.DataFrame]:
        a = np.random.default_rng(1000 + dia)
        base = dia * n
        ids = np.arange(base, base + n)
        raro = dia % 30 == 0  # coisas permitidas que só aparecem de vez em quando
        t = {
            "leitores": pd.DataFrame(
                {
                    "leitor_id": ids,
                    "cpf": [cpf(100_000_000 + int(i) * 7919) for i in ids],
                    "email": [f"leitor{i}@exemplo.org" for i in ids],
                    "idade": a.integers(12, 90, n),
                    "apelido": [None if raro and a.random() < 0.3 else f"apelido {i}" for i in ids],
                }
            ),
            "livros": pd.DataFrame(
                {
                    "livro_id": ids,
                    "paginas": a.integers(40, 900, n),
                    "idioma": a.choice(["pt", "es", "en"] + (["fr"] if raro else []), n),
                    "nota_media": np.round(a.uniform(2.8, 5, n), 1),
                }
            ),
            "emprestimos": pd.DataFrame(
                {
                    "emprestimo_id": ids,
                    "leitor_id": a.integers(0, base + n, n),
                    "situacao": a.choice(["aberto", "devolvido", "atrasado"], n),
                    "renovacoes": a.integers(0, 3 + raro, n),
                }
            ),
            "multas": pd.DataFrame(
                {
                    "multa_id": ids,
                    "valor": np.round(a.uniform(0.5, 60, n), 2),
                    "desconto_pct": a.integers(0, 40, n),
                    "motivo": a.choice(["atraso", "dano", "perda"], n),
                }
            ),
            "unidades": pd.DataFrame(
                {
                    "unidade_id": ids,
                    "uf": a.choice(["PE", "PA", "PR", "GO"], n),
                    "cep": [f"{a.integers(10**7, 10**8)}" for _ in ids],
                    "latitude": np.round(a.uniform(-30, 2, n), 4),
                }
            ),
        }
        return t


    # (tabela, coluna, teste). O que uma pessoa que conhece a biblioteca pediria.
    GABARITO = {
        *(("leitores", c, "not_null") for c in ("leitor_id", "cpf", "email", "idade")),
        *(("leitores", c, "unique") for c in ("leitor_id", "cpf", "email")),
        ("leitores", "cpf", "cpf"),
        ("leitores", "email", "email"),
        ("leitores", "idade", "between"),
        *(("livros", c, "not_null") for c in ("livro_id", "paginas", "idioma")),
        ("livros", "livro_id", "unique"),
        ("livros", "paginas", "between"),
        ("livros", "nota_media", "between"),
        *(("emprestimos", c, "not_null") for c in ("emprestimo_id", "leitor_id", "situacao", "renovacoes")),
        ("emprestimos", "emprestimo_id", "unique"),
        ("emprestimos", "situacao", "accepted_values"),
        *(("multas", c, "not_null") for c in ("multa_id", "valor", "motivo")),
        ("multas", "multa_id", "unique"),
        ("multas", "valor", "between"),
        ("multas", "desconto_pct", "between"),
        ("multas", "motivo", "accepted_values"),
        *(("unidades", c, "not_null") for c in ("unidade_id", "uf", "cep")),
        ("unidades", "unidade_id", "unique"),
        ("unidades", "uf", "accepted_values"),
        ("unidades", "cep", "cep"),
        ("unidades", "latitude", "between"),
    }
    ```

    No `if raro` está o segredo do gerador: coisas permitidas que só aparecem de 30 em 30 dias. São elas que separam uma regra boa de uma que só parece boa.

**Pronto quando:** a tabela compara os três métodos, e nenhuma linha de dados sai do computador.
