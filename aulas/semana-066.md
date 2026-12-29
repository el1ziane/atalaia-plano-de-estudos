Chegou o dia de tirar os dados de mentira. Você clica em "Executar", e o motor de verdade responde. Antes, uma pergunta séria: se a sua tela consegue falar com o motor, **quem mais consegue**?

## Quem pode bater nesta porta?

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) (OWASP, em inglês)

O motor do Atalaia lê arquivos e abre bancos. Quem fala com ele pode fazer isso também. Há três vizinhos para considerar:

| Quem | Como chega | O que barra |
|---|---|---|
| Alguém na mesma rede Wi-Fi | Pelo IP do seu computador | Ouvir só em `127.0.0.1` |
| **Um site aberto em outra aba** | O **seu** navegador faz o pedido | Token, `Origin` e `Host` |
| Outro programa no seu computador | Direto | O token, em parte |

`127.0.0.1` quer dizer "este computador". `0.0.0.0` quer dizer "qualquer um que me alcance". Muitos tutoriais usam o segundo, porque dentro de um contêiner ele é necessário. Na sua máquina, no Wi-Fi do café, é uma porta aberta.

O segundo vizinho surpreende. O navegador está **dentro** do seu computador, então o `127.0.0.1` não o segura. Uma página qualquer pode ter um `fetch('http://127.0.0.1:8000/...')`.

**E o terceiro?** Um programa malicioso com a sua conta já lê os seus arquivos. O token não resolve isso, e tudo bem dizer. Saber o que a defesa **não** cobre faz parte dela.

## CORS: o que ele faz, e o que não faz

- 🎬 [CORS: o herói esquecido que pode salvar sua API](https://www.youtube.com/watch?v=ByZ-xFwk6rA)
- 📄 [CORS (Cross-Origin Resource Sharing)](https://fastapi.tiangolo.com/pt/tutorial/cors/) (FastAPI, em português)
- 📄 [Cross-Origin Resource Sharing](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Guides/CORS) (MDN, em português)

Uma **origem** é o trio protocolo, endereço e porta. `http://localhost:5173` e `http://localhost:8000` são origens **diferentes**.

Por padrão, uma página não **lê** a resposta de outra origem. O **CORS** é o jeito de o servidor dizer "esta aqui pode". Ou seja: ele **abre** uma porta, e não fecha.

O engano comum é achar que ele bloqueia o pedido. Veja:

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.testclient import TestClient

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"])
regas = []


@app.post("/regar")
def regar() -> dict[str, int]:
    regas.append(1)
    return {"regas": len(regas)}


estranho = TestClient(app).post("/regar", headers={"Origin": "https://site-estranho.example"})
print(estranho.status_code, "regou", len(regas), "vez")
print("pode ler?", "access-control-allow-origin" in estranho.headers)
# → 200 regou 1 vez
# → pode ler? False
```

O canteiro foi **regado**. O site só não consegue ler a resposta. Se a ação já é o estrago, o CORS chegou tarde.

Alguns pedidos passam antes por uma pergunta do navegador, o ***preflight***. É o caso dos que têm um cabeçalho próprio, como o do token. Sem a permissão, o pedido de verdade nem sai. É mais um motivo para exigir um cabeçalho.

Nunca use `allow_origins=["*"]` em uma API local. O melhor é não precisar de CORS: em produção, o próprio motor entrega os arquivos da tela, e tudo tem uma origem só. No desenvolvimento, o `proxy` do Vite faz o mesmo papel.

O Chrome hoje também pede permissão à pessoa quando um site público tenta falar com o `localhost`. Ajuda, mas não conte só com isso: outros navegadores podem agir diferente, e as pessoas clicam em "Permitir".

**Experimente:** o CORS vale para WebSocket?

??? tip "Resposta"
    Não. Um WebSocket de qualquer site conecta e **lê**. Confira no servidor o cabeçalho `Origin` antes do `accept()`. É uma falha com nome: *cross-site WebSocket hijacking*.

## Token por sessão

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [secrets](https://docs.python.org/pt-br/3/library/secrets.html) (Python, em português)

A cada vez que sobe, o motor sorteia um segredo. A tela legítima recebe esse segredo, e os outros não:

```python title="portaria.py"
import secrets
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException


def criar_app(token: str) -> FastAPI:
    def conferir(x_viveiro_token: Annotated[str, Header()] = "") -> None:
        if not secrets.compare_digest(x_viveiro_token.encode(), token.encode()):
            raise HTTPException(401, "Abra o viveiro pelo endereço que apareceu no terminal.")

    app = FastAPI(dependencies=[Depends(conferir)])

    @app.get("/mudas")
    def mudas() -> list[str]:
        return ["Cacto", "Ipê"]

    return app
```

```python
import secrets

from portaria import criar_app

token = secrets.token_urlsafe(32)
porta = TestClient(criar_app(token))
print(porta.get("/mudas").status_code)
print(porta.get("/mudas", headers={"X-Viveiro-Token": "chute"}).status_code)
print(porta.get("/mudas", headers={"X-Viveiro-Token": token}).json())
print(porta.get("/openapi.json").status_code)
# → 401
# → 401
# → ['Cacto', 'Ipê']
# → 200
```

Olhe a última linha: o `/openapi.json` respondeu **sem token**. A dependência vale para as suas rotas, e não para as que o FastAPI cria. Aqui ele só conta os endereços. Mesmo assim, decida: aceitar, ou desligar com `openapi_url=None` fora do desenvolvimento.

Os detalhes que contam:

- **`secrets`, e não `random`.** O `random` é previsível, feito para jogos e simulações.
- **`compare_digest`** leva o mesmo tempo, certo ou errado. O `==` para na primeira letra diferente, e isso dá uma dica.
- **Como a tela recebe?** O Jupyter abre o navegador com o token no endereço. Use a parte depois do `#`: `http://127.0.0.1:8000/#token=…`. Ela **não** vai para o servidor nem para os registros. A tela lê, guarda no `sessionStorage` e limpa o endereço.
- **`EventSource` e WebSocket** não deixam pôr cabeçalhos. A saída é pedir antes, com o token, uma senha de uso único que vale segundos.

## O truque do nome: DNS rebinding

- 🎬 [DNS Rebinding Attacks Explained](https://www.youtube.com/watch?v=OowvuMlveds)
- 📄 [DNS rebinding e validação do Host](https://docs.gofiber.io/blog/fiber-v3-dns-rebinding-host-authorization/) (Fiber, em inglês; o exemplo é em Go)

O navegador confia no **nome**. O ataque usa isso: você abre `site-estranho.example`, e o dono muda o endereço desse nome para `127.0.0.1`. A página pede `/mudas` ao "próprio site", e quem responde é o seu motor. Para o navegador, é a mesma origem, e o CORS nem entra na conversa.

A pista está no cabeçalho `Host`, que ainda diz o nome do atacante:

```python
from starlette.middleware.trustedhost import TrustedHostMiddleware

local = FastAPI()
local.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost"])


@local.get("/mudas")
def ver_mudas() -> list[str]:
    return ["Cacto"]


for nome in ["localhost:8000", "site-estranho.example", "127.0.0.1.site-estranho.example"]:
    print(nome, TestClient(local, headers={"Host": nome}).get("/mudas").status_code)
# → localhost:8000 200
# → site-estranho.example 400
# → 127.0.0.1.site-estranho.example 400
```

O token já barraria os três. Então, por que dois? Porque um dia alguém esquece o token em uma rota, como no `/openapi.json`. Isso é **defesa em camadas**: uma falha sozinha não abre a casa.

**Experimente:** o `TestClient` se apresenta como `testserver`. O que acontece com os seus testes quando você liga essa proteção?

??? tip "Resposta"
    Todos passam a dar 400. Crie o cliente com `base_url="http://127.0.0.1"`. Não ponha `testserver` na lista de permitidos: a regra de produção não deve mudar por causa do teste.

## 🧪 Laboratório: `atalaia-e2e-demo`

Tempo estimado: 3 horas.

Um botão "Executar", uma API e um DuckDB. Dois comandos, e funciona.

1. Um HTML só, entregue pela própria API, com `FileResponse`. Uma origem só, sem CORS.
2. Comece pelos testes que **tentam entrar**:

    ```python title="tests/test_portas.py"
    import pytest
    from fastapi.testclient import TestClient

    from demo.app import criar_app

    CHAVE = {"X-Demo-Token": "segredo-do-teste"}


    @pytest.fixture
    def cliente():
        return TestClient(criar_app("segredo-do-teste"), base_url="http://127.0.0.1")


    def test_a_pagina_abre_sem_token(cliente):
        assert "Executar" in cliente.get("/").text


    def test_executar_com_token(cliente):
        assert cliente.post("/executar", headers=CHAVE).json() == {"linhas": 1000, "vazios": 100}


    @pytest.mark.parametrize("cabecalhos", [{}, {"X-Demo-Token": "chute"}, {"X-Demo-Token": "é"}])
    def test_sem_token_certo_nao_roda(cliente, cabecalhos):
        brutos = {nome: valor.encode() for nome, valor in cabecalhos.items()}
        assert cliente.post("/executar", headers=brutos).status_code == 401


    def test_outro_nome_nao_entra(cliente):
        resposta = cliente.post("/executar", headers={**CHAVE, "Host": "site-estranho.example"})
        assert resposta.status_code == 400
    ```

    ??? success "Uma solução possível"
        ```python title="src/demo/app.py"
        import secrets
        from pathlib import Path
        from typing import Annotated

        import duckdb
        from fastapi import Depends, FastAPI, Header, HTTPException
        from fastapi.responses import HTMLResponse
        from starlette.middleware.trustedhost import TrustedHostMiddleware

        PAGINA = Path(__file__).with_name("pagina.html")
        PERGUNTA = """
            SELECT COUNT(*), COUNT(*) - COUNT(email)
            FROM (SELECT IF(i % 10 = 0, NULL, 'p' || i || '@example.com') AS email FROM range(1000) t(i))
        """


        def criar_app(token: str) -> FastAPI:
            def conferir(x_demo_token: Annotated[str, Header()] = "") -> None:
                if not secrets.compare_digest(x_demo_token.encode(), token.encode()):
                    raise HTTPException(401, "Token ausente ou errado.")

            app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
            app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost"])

            @app.get("/", response_class=HTMLResponse)
            def pagina() -> str:
                return PAGINA.read_text(encoding="utf-8")

            @app.post("/executar", dependencies=[Depends(conferir)])
            def executar() -> dict[str, int]:
                with duckdb.connect() as con:
                    linhas, vazios = con.execute(PERGUNTA).fetchall()[0]
                return {"linhas": linhas, "vazios": vazios}

            return app
        ```

        ```html title="src/demo/pagina.html"
        <!doctype html>
        <html lang="pt-BR">
          <meta charset="utf-8" />
          <title>Demo ponta a ponta</title>
          <h1>Há e-mails vazios?</h1>
          <button>Executar</button>
          <p role="status"></p>
          <script type="module">
            const token = new URLSearchParams(location.hash.slice(1)).get('token')
            if (token) {
              sessionStorage.setItem('token', token)
              history.replaceState(null, '', '/')
            }
            const saida = document.querySelector('[role=status]')
            document.querySelector('button').addEventListener('click', async () => {
              saida.textContent = 'Rodando…'
              const resposta = await fetch('/executar', {
                method: 'POST',
                headers: { 'X-Demo-Token': sessionStorage.getItem('token') ?? '' },
              })
              const corpo = await resposta.json()
              saida.textContent = resposta.ok
                ? `${corpo.vazios} vazios em ${corpo.linhas} linhas`
                : corpo.detail
            })
          </script>
        </html>
        ```

        ```python title="src/demo/__main__.py"
        import secrets
        import threading
        import webbrowser

        import uvicorn

        from demo.app import criar_app

        token = secrets.token_urlsafe(32)
        endereco = f"http://127.0.0.1:8000/#token={token}"
        print("Abra:", endereco)
        threading.Timer(1, webbrowser.open, [endereco]).start()
        uvicorn.run(criar_app(token), host="127.0.0.1", port=8000)
        ```

3. Rode com `uv run python -m demo`. Tire o token do `sessionStorage` e clique de novo: a mensagem ajuda?
4. Grave o GIF, com o arquivo pequeno, e ponha no README.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-66`.

1. Escreva o `docs/seguranca-local.md` antes do código: quem são os vizinhos, o que barra cada um e **o que você não cobre**.
2. Em `api/security.py`, ponha o token e o `Host`. Pense em como garantir que uma rota **nova** já nasça protegida.
3. Testes mínimos:
    - um que percorre **todas** as rotas do app e confere que, sem token, nenhuma responde 200. As exceções ficam em uma lista curta, à vista;
    - outra origem no WebSocket, se você o usou, é recusada;
    - o token não aparece nos registros nem em mensagem de erro.
4. Troque a `Fonte` simulada pela de verdade, e rode o E2E da semana 62 contra o motor.

    ??? tip "Pista: o Playwright e o motor"
        O `webServer` aceita uma **lista**: o motor e a tela. Suba o motor com um token fixo de teste, por variável de ambiente, e só aceite essa variável em modo de teste.

5. Os testes com dados simulados continuam. São rápidos, e mostram erros difíceis de provocar de verdade. O E2E real fica com poucos caminhos: conectar, executar, ver o resultado.
6. Grave o vídeo de 1 minuto, com dados **sintéticos**.

**Checkpoint:** a tela está ligada ao motor. Confira o aprendizado:

- Por que enviar Arrow no lugar de JSON para tabelas grandes?
- O que protege a API local de outros sites abertos no navegador?
- Como a tela fica sabendo do progresso sem perguntar toda hora?

E escreva o post do blog da trilha: **"Ligando a interface ao motor: API, WebSocket e Arrow"**.
