Treinar um modelo leva uma tarde. Manter um modelo certo durante um ano é outro trabalho, e tem nome: **MLOps**. Nesta semana, você anota cada treino, põe um modelo para responder, percebe quando o mundo mudou e volta atrás em segundos.

O exemplo vigia as **cargas diárias** de um banco inventado: quantas linhas chegaram, quantos nulos e quanto demorou. Em 3% dos dias, algo deu errado.

## Anotar cada tentativa

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [MLflow: Tracking](https://mlflow.org/docs/latest/ml/tracking/) (documentação oficial, em inglês)

Qual foi o melhor modelo da semana passada, e com quais dados? Sem anotação, ninguém sabe. O **MLflow** guarda, para cada treino, os parâmetros, as medidas e o próprio modelo.

```python title="src/treinar.py"
"""Treina 10 candidatos, anota tudo no MLflow e registra o escolhido."""

import argparse
import itertools

import mlflow
import numpy as np
from dados import COLUNAS, gerar
from mlflow import MlflowClient
from sklearn.ensemble import IsolationForest
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

NOME = "detector-de-cargas"
FALSOS_NO_MAXIMO = 0.02  # escrito ANTES de treinar: no máximo 2 alarmes falsos em 100 dias bons


def avaliar(modelo, dados) -> dict[str, float]:
    nota = -modelo.score_samples(dados[COLUNAS])
    bom = ~dados["problema"]
    corte = float(np.quantile(nota[bom], 1 - FALSOS_NO_MAXIMO))
    return {"corte": corte, "encontrados": float((nota[~bom] > corte).mean())}


def treinar(crescimento: float = 0.0) -> str:
    mlflow.set_experiment(NOME)
    treino, prova = gerar(4000, 1, crescimento=crescimento), gerar(4000, 2, crescimento=crescimento)
    candidatos = [*itertools.product((50, 100, 200), (64, 256, 1024)), (400, 256)]
    melhor = None
    for arvores, amostra in candidatos:
        with mlflow.start_run(run_name=f"{arvores}-arvores-{amostra}"):
            modelo = make_pipeline(
                StandardScaler(), IsolationForest(n_estimators=arvores, max_samples=amostra, random_state=0)
            ).fit(treino[COLUNAS])
            medidas = avaliar(modelo, prova)
            mlflow.log_params({"arvores": arvores, "amostra": amostra, "dados": f"sintéticos, crescimento {crescimento}"})
            mlflow.log_metrics(medidas)
            print(f"{arvores:>4} árvores, amostra {amostra:>4}: encontra {medidas['encontrados']:.1%}")
            # critério: o que mais encontra; no empate (até 1 ponto), o menor
            if melhor is None or medidas["encontrados"] > melhor[0]["encontrados"] + 0.01:
                melhor = (medidas, modelo, mlflow.active_run().info.run_id)
    medidas, modelo, corrida = melhor
    with mlflow.start_run(run_id=corrida):
        info = mlflow.sklearn.log_model(
            modelo,
            name="modelo",
            registered_model_name=NOME,
            serialization_format="skops",
            skops_trusted_types=["sklearn.tree._tree.Tree"],  # confiamos porque nós o criamos
            input_example=prova[COLUNAS].head(3),
            metadata={"corte": medidas["corte"], "referencia": treino[COLUNAS].describe().to_dict()},
        )
    versao = str(info.registered_model_version)
    MlflowClient().set_registered_model_alias(NOME, "candidato", versao)
    print(f"versão {versao} é a candidata: {medidas}")
    return versao


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--crescimento", type=float, default=0.0)
    mlflow.set_tracking_uri("sqlite:///mlflow.db")
    treinar(p.parse_args().crescimento)
```

A regra de escolha está escrita **antes** dos treinos: no máximo 2 alarmes falsos em 100 dias bons, e o menor modelo entre os empatados. Quem escolhe o critério depois de ver os números sempre encontra um que favorece o preferido.

```text
  50 árvores, amostra   64: encontra 70.6%
  50 árvores, amostra  256: encontra 98.3%
  50 árvores, amostra 1024: encontra 99.2%
 200 árvores, amostra 1024: encontra 99.2%
 400 árvores, amostra  256: encontra 99.2%
```

Os dez treinos levaram 7 segundos. Pela regra, ficou o de 50 árvores e amostra de 256: os outros só ganham por menos de 1 ponto.

!!! note "Antes de usar"
    O MLflow manda estatísticas de uso aos autores. Para desligar, defina `MLFLOW_DISABLE_TELEMETRY=true`. Vale conferir isso em qualquer ferramenta nova.

**Experimente:** antes do modelo, teste três limites escritos à mão: linhas abaixo de 0,78, nulos acima de 0,075, duração acima de 1,35. Quem ganha?

??? tip "Resposta"
    Nos nossos dados, a regra encontra 99,2% dos problemas, com 0,7% de alarmes falsos. É **melhor** que o modelo escolhido, e cabe em uma linha. Aqui o modelo serve para aprender o ciclo. No trabalho, a resposta certa seria a regra. O modelo se paga quando há dezenas de medidas que se combinam, e ninguém consegue escrever os limites.

## O registro e os apelidos

- 🎬 [Trocar o modelo sem parar: registry, Docker e FastAPI](https://www.youtube.com/watch?v=8c5cOWhpKc8)
- 📄 [MLflow: Model Registry](https://mlflow.org/docs/latest/ml/model-registry/) (documentação oficial, em inglês)

Cada modelo registrado ganha um número de versão, que nunca muda. Por cima, há **apelidos**, que são etiquetas móveis: `candidato`, `campeao`, `anterior`. O programa pede "o campeão", e trocar de modelo é mudar a etiqueta.

```python title="src/versoes.py"
"""Promover e voltar: muda só o apelido, que é uma etiqueta."""

import sys

import mlflow
from mlflow.exceptions import MlflowException
from prever import NOME

mlflow.set_tracking_uri("sqlite:///mlflow.db")


def versao(apelido: str) -> str | None:
    try:
        return str(mlflow.MlflowClient().get_model_version_by_alias(NOME, apelido).version)
    except MlflowException:
        return None


def promover() -> None:
    nova, atual, cliente = versao("candidato"), versao("campeao"), mlflow.MlflowClient()
    if nova is None or nova == atual:
        raise SystemExit("não há candidata nova")
    if atual:
        cliente.set_registered_model_alias(NOME, "anterior", atual)
    cliente.set_registered_model_alias(NOME, "campeao", nova)
    print(f"campeã: versão {atual} -> {nova}")


def voltar() -> None:
    anterior, atual = versao("anterior"), versao("campeao")
    if anterior is None:
        raise SystemExit("não há versão anterior")
    mlflow.MlflowClient().set_registered_model_alias(NOME, "campeao", anterior)
    print(f"campeã: versão {atual} -> {anterior}")


if __name__ == "__main__":
    {"promover": promover, "voltar": voltar}[sys.argv[1]]()
```

Voltar levou 2,7 segundos, quase tudo para ligar o Python. Nada é treinado de novo, nem copiado.

**Experimente:** por que o `prever.py` busca o número da versão e carrega por ele, em vez de carregar pelo apelido?

??? tip "Resposta"
    O modelo e o corte são lidos em duas idas. Se alguém promover outra versão entre as duas, você fica com o modelo novo e o corte antigo. Com o número, as duas falam da mesma versão.

## Arquivo de modelo é código

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [scikit-learn: Model persistence](https://scikit-learn.org/stable/model_persistence.html) (documentação oficial, em inglês)

Abrir um `pickle` pode **executar** qualquer coisa escrita por quem o criou. Por isso, use o formato `skops`, que lista o que há dentro e recusa o desconhecido. A nossa primeira tentativa parou assim:

```text
Untrusted types found in the file: ['sklearn.tree._tree.Tree']
```

A mensagem explica o motivo: uma árvore adulterada pode derrubar o programa. Nós aceitamos esse tipo no `treinar.py` porque **nós** criamos o arquivo. Para um modelo baixado da internet, a resposta seria outra.

**Experimente:** alguém troca o arquivo do modelo na pasta. O `skops` percebe?

??? tip "Resposta"
    Só se houver um tipo proibido. Um modelo trocado por outro, também de árvores, passa. Para isso serve guardar o hash do arquivo ao registrar, e conferir ao carregar, como na semana 160.

## Servir

- 🎬 [Modelos com FastAPI e Docker](https://www.youtube.com/watch?v=x57vAQdBohQ)
- 📄 [FastAPI: Lifespan Events](https://fastapi.tiangolo.com/advanced/events/) (documentação oficial, em inglês)

Há dois jeitos de usar um modelo:

- **Em lote**: uma vez por dia, sobre uma tabela. Serve quando ninguém espera a resposta. É mais simples, e quase sempre basta.
- **Por API**: uma resposta por pedido, na hora.

```python title="api/main.py"
from contextlib import asynccontextmanager
from typing import Annotated

import mlflow
import pandas as pd
from fastapi import FastAPI, Request
from prever import Detector
from pydantic import BaseModel, ConfigDict, Field


class Carga(BaseModel):
    model_config = ConfigDict(extra="forbid")
    linhas_rel: float = Field(ge=0, le=100, allow_inf_nan=False, description="linhas de hoje / mediana de 7 dias")
    nulos: float = Field(ge=0, le=1, allow_inf_nan=False)
    duracao_rel: float = Field(ge=0, le=100, allow_inf_nan=False)


@asynccontextmanager
async def ao_ligar(app: FastAPI):
    mlflow.set_tracking_uri("sqlite:///mlflow.db")
    app.state.detector = Detector()  # uma vez, ao ligar; e não a cada pedido
    yield


app = FastAPI(title="Detector de cargas", lifespan=ao_ligar)


@app.get("/saude")
def saude(request: Request) -> dict[str, str]:
    return {"versao": str(request.app.state.detector.versao)}


@app.post("/prever")
def prever(cargas: Annotated[list[Carga], Field(min_length=1, max_length=10_000)], request: Request) -> dict:
    detector = request.app.state.detector
    notas = detector.prever(pd.DataFrame([c.model_dump() for c in cargas]))
    return {"versao": str(detector.versao), "previsoes": notas.to_dict("records")}
```

Três cuidados: o modelo é carregado uma vez, ao ligar; a entrada tem limites; e a resposta diz **qual versão** respondeu. Sem isso, não dá para investigar uma previsão estranha de ontem.

**Experimente:** depois de promover a versão 2, o `/saude` ainda diz 1. É um defeito?

??? tip "Resposta"
    É uma escolha: a API só olha o apelido ao ligar. Para trocar, reinicie o serviço, e o `/saude` confirma. A alternativa é conferir o apelido a cada minuto. Ela é mais rápida para voltar, mas o modelo muda sem ninguém ter publicado nada. Anote a escolhida no README.

## Quando o mundo muda

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Evidently: What is data drift?](https://www.evidentlyai.com/ml-in-production/data-drift) (artigo, em inglês)

A empresa cresceu, e as cargas ficaram 35% maiores. Nada está quebrado. Mas o modelo aprendeu com o mundo antigo:

| | Mundo igual | Cresceu 35% |
|---|---|---|
| Problemas encontrados | 96,0% | 96,0% |
| Alarmes falsos | 1,6% | **99,7%** |

Isso se chama **drift**. O `monitorar.py` percebe sem gabarito, porque compara só a entrada de hoje com a do treino, usando o **PSI**:

```python title="src/monitorar.py"
"""Compara o que chega hoje com o que o modelo viu no treino."""

import numpy as np
import pandas as pd
from dados import COLUNAS


def psi(antes: np.ndarray, agora: np.ndarray, faixas: int = 10) -> float:
    """Quanto a distribuição mudou. Abaixo de 0,1: pouco. Acima de 0,25: muito."""
    cortes = np.quantile(antes, np.linspace(0, 1, faixas + 1)[1:-1])
    a = np.bincount(np.searchsorted(cortes, antes), minlength=faixas) / len(antes)
    b = np.bincount(np.searchsorted(cortes, agora), minlength=faixas) / len(agora)
    a, b = np.clip(a, 1e-4, None), np.clip(b, 1e-4, None)
    return float(((b - a) * np.log(b / a)).sum())


def relatorio(treino: pd.DataFrame, agora: pd.DataFrame, suspeitas: pd.Series) -> dict:
    mudou = {c: round(psi(treino[c].to_numpy(), agora[c].to_numpy()), 2) for c in COLUNAS}
    return {"mudou": mudou, "suspeitas": round(float(suspeitas.mean()), 3), "alerta": max(mudou.values()) > 0.25}
```

```text
igual        {'mudou': {'linhas_rel': 0.02, 'nulos': 0.01, 'duracao_rel': 0.01}, 'suspeitas': 0.04, 'alerta': False}
cresceu 35%  {'mudou': {'linhas_rel': 7.53, 'nulos': 0.01, 'duracao_rel': 7.37}, 'suspeitas': 0.996, 'alerta': True}
```

Um sinal ainda mais simples ajuda: a **proporção de suspeitas**. De 4% para 99,6% de um dia para o outro, o mais provável é o modelo ter ficado velho.

**Experimente:** treinamos a versão 2 com o mundo novo e promovemos. Na semana seguinte, o volume voltou ao normal. O que houve com os alarmes?

??? tip "Resposta"
    99,6% de alarmes falsos, agora do outro lado. O crescimento era uma promoção de uma semana. Por isso o alerta de drift deve chamar uma **pessoa**, e não treinar sozinho. Voltamos para a versão 1 com um comando.

## 🧪 Laboratório: `mlops-anomalias`

Tempo estimado: 7 horas.

1. O gerador de cargas, com 3% de problemas.
2. O critério de escolha no README, **antes** do primeiro treino.
3. Dez experimentos no MLflow, e a comparação com a regra simples.
4. A API, com testes de entrada inválida.
5. O ciclo inteiro: drift, alerta, versão nova, problema e volta. Marque o tempo da volta.
6. A ficha do modelo: uso previsto, dados, medidas e limites.

??? success "Uma solução possível"
    Além dos arquivos da aula:

    ```python title="src/dados.py"
    """Cargas diárias inventadas: linhas recebidas, taxa de nulos e duração. 3% têm problema."""

    import numpy as np
    import pandas as pd

    COLUNAS = ["linhas_rel", "nulos", "duracao_rel"]


    def gerar(dias: int, semente: int, *, crescimento: float = 0.0) -> pd.DataFrame:
        """`crescimento` muda o mundo sem ser defeito: cargas maiores e mais lentas."""
        a = np.random.default_rng(semente)
        d = pd.DataFrame(
            {
                "linhas_rel": a.normal(1 + crescimento, 0.08, dias),
                "nulos": a.beta(2, 98, dias),
                "duracao_rel": a.normal(1 + crescimento * 1.2, 0.12, dias),
                "problema": a.random(dias) < 0.03,
            }
        )
        tipo = a.integers(0, 3, dias)
        ruim = d["problema"]
        d.loc[ruim & (tipo == 0), "linhas_rel"] *= 0.55  # chegou pela metade
        d.loc[ruim & (tipo == 1), "nulos"] += 0.15  # uma coluna veio vazia
        d.loc[ruim & (tipo == 2), "duracao_rel"] *= 1.8  # algo travou
        return d
    ```

    ```python title="src/prever.py"
    """Carrega a versão que está com o apelido `campeao` e dá a nota de cada carga."""

    import mlflow
    import pandas as pd
    from dados import COLUNAS

    NOME = "detector-de-cargas"


    class Detector:
        def __init__(self, apelido: str = "campeao"):
            self.versao = mlflow.MlflowClient().get_model_version_by_alias(NOME, apelido).version
            endereco = f"models:/{NOME}/{self.versao}"  # o número, e não o apelido: não muda no meio
            self.modelo = mlflow.sklearn.load_model(endereco)
            self.corte = mlflow.models.get_model_info(endereco).metadata["corte"]

        def prever(self, cargas: pd.DataFrame) -> pd.DataFrame:
            nota = -self.modelo.score_samples(cargas[COLUNAS])
            return pd.DataFrame({"nota": nota.round(3), "suspeita": nota > self.corte})
    ```

    ```python title="tests/test_api.py"
    import pytest
    from api import app
    from fastapi.testclient import TestClient


    @pytest.fixture(scope="module")
    def cliente():
        with TestClient(app) as c:
            yield c


    def test_carga_normal_e_carga_pela_metade(cliente):
        r = cliente.post(
            "/prever",
            json=[
                {"linhas_rel": 1.0, "nulos": 0.02, "duracao_rel": 1.0},
                {"linhas_rel": 0.5, "nulos": 0.02, "duracao_rel": 1.0},
            ],
        )
        assert [p["suspeita"] for p in r.json()["previsoes"]] == [False, True]


    @pytest.mark.parametrize(
        "carga",
        [
            {"linhas_rel": 1.0, "nulos": 2, "duracao_rel": 1.0},
            {"linhas_rel": 1.0, "nulos": 0.1},
            {"linhas_rel": 1.0, "nulos": 0.1, "duracao_rel": 1.0, "outra": 1},
        ],
    )
    def test_recusa_o_que_nao_entende(cliente, carga):
        assert cliente.post("/prever", json=[carga]).status_code == 422


    def test_diz_qual_versao_respondeu(cliente):
        assert cliente.get("/saude").json()["versao"]
    ```

    São 5 testes. Rode os três comandos e veja a tela do MLflow com `uv run mlflow ui --backend-store-uri sqlite:///mlflow.db`:

    ```bash
    uv run python treinar.py
    uv run python versoes.py promover
    uv run python treinar.py --crescimento 0.35
    ```

    Na tela do MLflow, não há senha por padrão. No `compose.yaml`, publique a porta só para a sua máquina: `"127.0.0.1:5000:5000"`.

**Pronto quando:** outra pessoa treina, serve e volta uma versão seguindo só o README.
