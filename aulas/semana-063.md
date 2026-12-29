O motor sabe rodar testes, e a tela sabe mostrar. Falta um jeito de os dois conversarem. Esse jeito é uma **API**: um balcão com pedidos combinados, que qualquer programa pode fazer.

O exemplo desta trilha é o balcão do viveiro.

🎓 O [freeCodeCamp](https://www.freecodecamp.org/news/freecodecamp-certifications/) tem certificação gratuita de back-end. As ideias valem, mesmo com outra linguagem.

## REST: endereços e verbos

- 🎬 [API REST na prática: o que é e como funciona](https://www.youtube.com/watch?v=Lf1cF4khiUA)
- 🎬 [API REST explicada: recursos, verbos HTTP e JSON](https://www.youtube.com/watch?v=i6Vkl8VPjhM)
- 📄 [Métodos de requisição HTTP](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Reference/Methods) (MDN, em português)

**REST** é um costume: o endereço diz **a coisa**, e o verbo diz **o que fazer** com ela.

| Pedido | Quer dizer | Repetir faz mal? |
|---|---|---|
| `GET /mudas` | Listar | Não, e nunca muda nada |
| `GET /mudas/7` | Ver uma | Não |
| `POST /mudas` | Criar | **Sim**, cria outra |
| `PUT /mudas/7` | Trocar inteira | Não, fica igual |
| `PATCH /mudas/7` | Mudar um pedaço | Depende |
| `DELETE /mudas/7` | Apagar | Não, já não está lá |

A última coluna importa quando a rede cai no meio: você não sabe se o pedido chegou. Repetir um `PUT` é seguro. É a **idempotência** da semana 24.

**E o que não é uma coisa?** "Rodar os testes" é uma ação. Transforme em coisa: uma **execução**. `POST /execucoes` cria uma, e `GET /execucoes/42` mostra como ela está. Isso combina bem com trabalho demorado: a resposta sai na hora, com o número da execução.

## FastAPI

- 🎬 [FastAPI do zero: criando uma API com CRUD completo](https://www.youtube.com/watch?v=c4bCbxPQ23c)
- 🎬 [Pydantic Schemas: Request and Response Validation](https://www.youtube.com/watch?v=9GHxnttXxrA)
- 📄 [Tutorial do FastAPI](https://fastapi.tiangolo.com/pt/tutorial/) (documentação oficial, em português)

O FastAPI usa os type hints da semana 13 e o Pydantic. Você descreve os dados, e ele confere, converte e documenta:

```python title="balcao.py"
from typing import Annotated

from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field


class NovaMuda(BaseModel):
    nome: str = Field(min_length=1, max_length=80)
    preco: float = Field(ge=0)


class Muda(NovaMuda):
    id: int


class Pagina(BaseModel):
    itens: list[Muda]
    proximo: int | None


def criar_app(mudas: list[Muda]) -> FastAPI:
    app = FastAPI(title="Viveiro")

    @app.get("/mudas")
    def listar(
        limite: Annotated[int, Query(ge=1, le=100)] = 20,
        depois_de: Annotated[int, Query(ge=0)] = 0,
    ) -> Pagina:
        achadas = [m for m in mudas if m.id > depois_de][: limite + 1]
        pagina = achadas[:limite]
        return Pagina(itens=pagina, proximo=pagina[-1].id if len(achadas) > limite else None)

    @app.get("/mudas/{muda_id}")
    def ver(muda_id: int) -> Muda:
        for muda in mudas:
            if muda.id == muda_id:
                return muda
        raise HTTPException(404, f"Não existe a muda {muda_id}.")

    @app.post("/mudas", status_code=201)
    def criar(nova: NovaMuda) -> Muda:
        muda = Muda(id=max((m.id for m in mudas), default=0) + 1, **nova.model_dump())
        mudas.append(muda)
        return muda

    return app
```

```python
from balcao import Muda, criar_app
from fastapi.testclient import TestClient

nomes = ["Cacto", "Ipê", "Jiboia"]
balcao = TestClient(criar_app([Muda(id=i, nome=n, preco=10) for i, n in enumerate(nomes, 1)]))

for caminho in ["/mudas/2", "/mudas/9", "/mudas/abc", "/mudas?limite=0"]:
    resposta = balcao.get(caminho)
    print(resposta.status_code, caminho)
# → 200 /mudas/2
# → 404 /mudas/9
# → 422 /mudas/abc
# → 422 /mudas?limite=0
print(balcao.get("/mudas/9").json())
# → {'detail': 'Não existe a muda 9.'}
print(balcao.get("/mudas/abc").json()["detail"][0]["msg"])
# → Input should be a valid integer, unable to parse string as an integer
```

Olhe quanta coisa você **não** escreveu: `abc` não é número, limite não pode ser zero. O **422** quer dizer "entendi o pedido, e os dados estão errados". O **404** é "não existe", e esse é com você.

Três cuidados:

- **`def` ou `async def`?** O DuckDB trava quem o chama. Use `def` comum: o FastAPI põe cada pedido em uma thread separada. Um `async def` com uma consulta demorada dentro **para o servidor inteiro**.
- **Modelo de entrada e de saída separados.** `NovaMuda` não tem `id`, então ninguém escolhe o seu. E um modelo de saída próprio impede que um campo secreto vaze por esquecimento.
- **`criar_app(...)` recebe o que precisa.** O teste entrega dados de mentira, sem mexer em nada global.

## Páginas

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [We need tool support for keyset pagination](https://use-the-index-luke.com/no-offset) (Use The Index, Luke, em inglês)

O jeito comum é "página 3, de 20 em 20", com `LIMIT` e `OFFSET`. Tem um defeito: se entrar um item novo enquanto a pessoa lê, tudo anda uma casa, e um item aparece duas vezes, ou some.

O jeito acima é "**20 depois do 47**". Não se mexe com itens novos, e o banco vai direto ao ponto pelo índice:

```python
vistas, depois = [], 0
while depois is not None:
    pagina = balcao.get("/mudas", params={"limite": 2, "depois_de": depois}).json()
    vistas += [m["nome"] for m in pagina["itens"]]
    depois = pagina["proximo"]
print(vistas)
# → ['Cacto', 'Ipê', 'Jiboia']
```

O código pede **um a mais** do que o limite, só para saber se há próxima. Sem isso, a última página cheia promete uma que vem vazia.

**Experimente:** ponha `limite` em 3, com 3 mudas. Quanto vale o `proximo`? E se o código comparasse `len(pagina) == limite`?

??? tip "Resposta"
    Vale `None`, certo. Com a comparação, valeria 3, e a tela mostraria um botão "Próxima" que leva a nada. É o teste da última página, do exercício 3.

## OpenAPI e o cliente gerado

- 🎬 [OpenAPI + Zod: Generate TypeScript API Clients](https://www.youtube.com/watch?v=QmW6_lLaxwU) (usa outra ferramenta, com a mesma ideia)
- 📄 [Generating SDKs](https://fastapi.tiangolo.com/advanced/generate-clients/) (FastAPI, em inglês)

O FastAPI descreve a sua API em um arquivo, o `/openapi.json`. É a lista de endereços, campos e tipos, em um formato que outros programas leem. Em `/docs`, ele vira uma página onde dá para testar.

O melhor uso: gerar os **tipos do TypeScript**. Você muda um campo no Python, gera de novo, e a tela para de compilar **onde precisa ser corrigida**:

```bash
pnpm add openapi-fetch
pnpm add -D openapi-typescript
pnpm exec openapi-typescript openapi.json -o src/api/esquema.d.ts
```

```ts
import createClient from 'openapi-fetch'

import type { paths } from './esquema'

const api = createClient<paths>({ baseUrl: '/' })
const { data } = await api.GET('/mudas/{muda_id}', { params: { path: { muda_id: 3 } } })
data?.preso
```

Testei com um erro de digitação, e o `tsc` respondeu: `Property 'preso' does not exist… Did you mean 'preco'?`. O endereço também é conferido.

O `openapi-typescript` avisa que espera o TypeScript 5. Aqui, com a 6.0, funcionou. A documentação do FastAPI sugere outra ferramenta, o **Hey API**, que gera também as funções. As duas servem.

Guarde o `openapi.json` no Git. No pull request, dá para ver o que mudou no combinado. E a CI gera de novo e compara: se ficou diferente, alguém esqueceu.

## Prática paralela F1: a gramática

- 🎬 [Extended Backus-Naur Form (EBNF)](https://www.youtube.com/watch?v=JO_0e9mPofY)
- 📄 [Grammar Reference](https://lark-parser.readthedocs.io/en/stable/grammar.html) (Lark, em inglês)

O Atalaia vai ter fórmulas, como `[preco] * 2`. Antes de programar uma linguagem, **escreva as regras** dela. É para isso que serve a **EBNF**:

```text
soma    = parcela , { ( "+" | "-" ) , parcela } ;
parcela = fator , { ( "*" | "/" ) , fator } ;
fator   = numero | "(" , soma , ")" ;
```

Leia assim: "uma soma é uma parcela, seguida de zero ou mais vezes: um sinal e outra parcela". As chaves são "zero ou mais", os colchetes são "opcional", e a barra é "ou".

**Por que três andares?** Porque `2 + 3 * 4` é 14. Quem está mais fundo na regra gruda primeiro. A precedência não é um detalhe do programa: está no **desenho** da gramática.

**Entregável:** em `atalaia-formula-lang`, o arquivo `docs/gramatica.md`, com a EBNF e 30 exemplos: 20 válidos e 10 inválidos, com o motivo. Decida e escreva: `-2` é um número ou uma operação? Vírgula ou ponto no decimal? O que é uma coluna com espaço, ou com `]` no nome? `=` ou `==`? Comparar com vazio dá o quê? (Lembre os três valores do SQL.)

## 🧪 Laboratório: `lab-fastapi-datasets`

Tempo estimado: 3 horas.

Uma API que lista os Parquet de uma pasta e devolve o perfil de cada um.

```bash
uv init lab-fastapi-datasets --package
cd lab-fastapi-datasets
uv add "fastapi[standard]" duckdb
uv add --dev pytest
```

1. Escreva `src/lab_fastapi_datasets/app.py`, com `criar_app(pasta)`, até passar:

    ```python title="tests/test_app.py"
    import duckdb
    import pytest
    from fastapi.testclient import TestClient

    from lab_fastapi_datasets.app import criar_app


    @pytest.fixture
    def cliente(tmp_path):
        duckdb.sql("SELECT i AS id, IF(i = 0, NULL, 'x') AS nome FROM range(4) t(i)").write_parquet(
            str(tmp_path / "clientes.parquet")
        )
        (tmp_path / "segredo.txt").write_text("não é um dataset")
        return TestClient(criar_app(tmp_path))


    def test_lista_so_os_parquet(cliente):
        assert cliente.get("/datasets").json() == [{"id": "clientes"}]


    def test_perfil(cliente):
        perfil = cliente.get("/datasets/clientes/profile").json()
        assert perfil["linhas"] == 4
        assert perfil["colunas"][1] == {"nome": "nome", "tipo": "VARCHAR", "vazios": 1}


    @pytest.mark.parametrize("nome", ["nao-existe", "segredo", "..%2F..%2Fetc%2Fpasswd", "cli*", "a'b"])
    def test_nome_que_nao_e_dataset_da_404(cliente, nome):
        assert cliente.get(f"/datasets/{nome}/profile").status_code == 404


    def test_a_documentacao_existe(cliente):
        assert "/datasets/{dataset_id}/profile" in cliente.get("/openapi.json").json()["paths"]
    ```

    ??? tip "Pista: o nome que veio de fora"
        Nunca monte um caminho com o texto do pedido. Liste os arquivos que existem e procure o nome **nessa lista**. Assim `../../etc/passwd` nem chega perto do disco.

    ??? success "Uma solução possível"
        ```python title="src/lab_fastapi_datasets/app.py"
        from pathlib import Path

        import duckdb
        from fastapi import FastAPI, HTTPException
        from pydantic import BaseModel


        class Dataset(BaseModel):
            id: str


        class Coluna(BaseModel):
            nome: str
            tipo: str
            vazios: int


        class Perfil(BaseModel):
            linhas: int
            colunas: list[Coluna]


        def criar_app(pasta: Path) -> FastAPI:
            app = FastAPI(title="Datasets")

            def arquivos() -> dict[str, Path]:
                return {a.stem: a for a in sorted(pasta.glob("*.parquet"))}

            @app.get("/datasets")
            def listar() -> list[Dataset]:
                return [Dataset(id=nome) for nome in arquivos()]

            @app.get("/datasets/{dataset_id}/profile")
            def perfil(dataset_id: str) -> Perfil:
                arquivo = arquivos().get(dataset_id)
                if arquivo is None:
                    raise HTTPException(404, f"Não existe o dataset {dataset_id!r}.")
                with duckdb.connect() as con:
                    dados = con.read_parquet(str(arquivo))
                    contas = ["COUNT(*)"]
                    for nome in dados.columns:
                        citado = '"' + nome.replace('"', '""') + '"'
                        contas.append(f"COUNT(*) - COUNT({citado})")
                    linhas, *vazios = dados.aggregate(", ".join(contas)).fetchall()[0]
                    colunas = [
                        Coluna(nome=n, tipo=str(t), vazios=v)
                        for n, t, v in zip(dados.columns, dados.types, vazios, strict=True)
                    ]
                return Perfil(linhas=linhas, colunas=colunas)

            return app
        ```

        O `with` cria uma conexão por pedido. Uma conexão do DuckDB **não** pode ser usada por duas threads ao mesmo tempo, e o FastAPI atende em várias.

2. Suba com `uv run fastapi dev` e use a página `/docs`. Se ele não achar o app, crie um `main.py` com `app = criar_app(Path("dados"))`.
3. Gere os tipos do TypeScript e quebre um campo de propósito.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-63`, em `engine/src/atalaia/api/`.

1. Faça a lista de endereços **no papel**: conexões, testes e execuções. Responda no `docs/api.md`:
    - `POST /execucoes` responde o quê, se a execução leva 10 minutos? Há um código para "aceitei, ainda não fiz";
    - a rota chama o mesmo código que a linha de comando? Se você copiou lógica, a fronteira está no lugar errado;
    - uma conexão mostra o host. E a senha?
    - os erros do motor, da semana 31, viram quais códigos?
2. Testes mínimos: 404 e 422 com mensagem que ajuda; última página; nenhuma resposta contém o texto de uma senha; e o `openapi.json` do Git igual ao gerado.
3. `atalaia serve` sobe em `127.0.0.1`, e **nunca** em `0.0.0.0`. A semana 66 explica por quê.
4. Na tela, crie uma `Fonte` nova que usa o cliente gerado, com o mesmo contrato da simulada, da semana 54. Se o contrato era bom, as telas **não mudam**.
5. Em desenvolvimento, a tela roda em uma porta e a API em outra. Use o `server.proxy` do Vite, em vez de abrir o CORS.
