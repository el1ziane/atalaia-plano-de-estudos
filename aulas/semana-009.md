Até aqui o programa vivia sozinho. Agora ele usa bibliotecas de outras pessoas e conversa com serviços na internet.

## Módulos e pacotes

- 🎬 [Módulos e pacotes](https://www.youtube.com/watch?v=s3r8_Aug4y8)
- 📄 [Módulos](https://docs.python.org/pt-br/3/tutorial/modules.html) (tutorial oficial, em português)

Todo arquivo `.py` é um **módulo**. Uma pasta com módulos é um **pacote**. O `import` executa o arquivo e deixa os nomes dele à sua disposição.

<!-- rodar -->
```python
import math
from pathlib import Path

print(math.sqrt(16))        # → 4.0
print(Path("a/b.csv").name)  # → b.csv
```

Como importar **executa** o arquivo, a linha `if __name__ == "__main__":` separa o que só deve rodar quando você chama o programa direto.

!!! warning "Nome que atrapalha"
    Não chame seus arquivos de `random.py`, `csv.py` ou `requests.py`. O Python pode achar o seu arquivo antes do original, e o erro que aparece confunde bastante.

## Ambientes virtuais e `uv`

- 🎬 [Ambientes virtuais com uv: instalar e usar na prática](https://www.youtube.com/watch?v=06VPjPEd2uo)
- 🎬 [Ambiente Python moderno: uv, Ruff, Pyright, pyproject.toml e VS Code](https://www.youtube.com/watch?v=HuAc85cLRx0) (para aprofundar)
- 📄 [Working on projects](https://docs.astral.sh/uv/guides/projects/) (documentação do uv, em inglês)
- 📄 [Ambientes virtuais e pacotes](https://docs.python.org/pt-br/3/tutorial/venv.html) (tutorial oficial, em português)

Um projeto precisa da versão 1 de uma biblioteca, e outro, da versão 2. O ambiente virtual resolve: cada projeto tem a sua pasta `.venv`.

```bash
uv init --no-package cotacoes
cd cotacoes
uv add requests
uv run main.py
```

| Arquivo | Para que serve | Vai para o Git? |
|---|---|---|
| `pyproject.toml` | O que o projeto **pede** | Sim |
| `uv.lock` | As versões **exatas** que foram instaladas | Sim |
| `.venv/` | As bibliotecas em si | Não |

Com os dois primeiros, `uv sync` recria o ambiente em qualquer computador.

## HTTP: pedir e receber

- 🎬 [HTTP Status Codes explicados: 2xx, 3xx, 4xx e 5xx na prática](https://www.youtube.com/watch?v=wv3j-xOSmNo)
- 📄 [Uma visão geral do HTTP](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Guides/Overview) e [Códigos de status](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Reference/Status) (MDN, em português)

HTTP é a etiqueta da conversa na web: um lado **pede**, o outro **responde**. `GET` pede informação; `POST` envia algo. Toda resposta traz um número:

| Código | Em outras palavras | O que fazer |
|---|---|---|
| 200 | Deu certo | Usar a resposta |
| 404 | Não encontrei | Conferir o endereço |
| 429 | Você pediu demais | Esperar e pedir menos |
| 500 | O problema é do servidor | Tentar mais tarde |

A primeira pista está na centena: 4xx aponta para um problema no pedido, e 5xx, no servidor.

## Consumir uma API com `requests`

- 🎬 [Aprenda a consumir APIs com Python e Streamlit usando a biblioteca Requests](https://www.youtube.com/watch?v=bC_aA3Tshgs)
- 📄 [Quickstart do Requests](https://requests.readthedocs.io/en/latest/user/quickstart/) (documentação oficial, em inglês)
- 📄 [API de Cotações](https://docs.awesomeapi.com.br/api-de-moedas) (AwesomeAPI, em português)

```python
import requests

resposta = requests.get(
    "https://economia.awesomeapi.com.br/json/last/USD-BRL",
    timeout=10,
)
resposta.raise_for_status()
cotacao = resposta.json()["USDBRL"]
print(f"Dólar para compra: R$ {float(cotacao['bid']):.2f}")
```

Duas linhas que muita gente esquece:

- `timeout=10`: sem isso, o `requests` pode esperar para sempre.
- `raise_for_status()`: transforma respostas 4xx e 5xx em erro. Sem isso, o programa segue com uma página de erro achando que é dado.

Repare no `float(...)`: a cotação chega como texto. Converta e confira antes de usar.

## Falhas de rede

- 🎬 [Tratamento de erros e exceções](https://www.youtube.com/watch?v=xz2B3bfNjEk) (revisão)
- 📄 [Erros e exceções do Requests](https://requests.readthedocs.io/en/latest/user/quickstart/#errors-and-exceptions) (documentação oficial, em inglês)

A internet cai, e o seu programa precisa saber o que dizer. Todos os erros que o `requests` levanta de propósito pertencem à família `RequestException`:

```python
import requests

def buscar(url):
    try:
        resposta = requests.get(url, timeout=10)
        resposta.raise_for_status()
        return resposta.json()
    except requests.Timeout:
        raise SystemExit("O serviço demorou demais. Tente de novo em alguns minutos.")
    except requests.RequestException as erro:
        raise SystemExit(f"Não consegui consultar o serviço: {erro}")
```

O caso mais específico vem primeiro, pela mesma regra do `if` e `elif`.

## Segredos em variáveis de ambiente

- 🎬 [Variáveis de ambiente: Python Conceitos Rápidos](https://www.youtube.com/watch?v=-PydAYt22kc)
- 📄 [Configurações](https://12factor.net/pt_br/config) (The Twelve-Factor App, em português)

Algumas APIs pedem uma chave. Se ela estiver no código, vai para o GitHub, e há robôs procurando por isso. Guarde fora do código e leia do ambiente:

<!-- rodar -->
```python
import os

chave = os.environ.get("MINHA_API_KEY")
if chave is None:
    print("Defina MINHA_API_KEY para usar a versão com chave.")
```

Crie um arquivo `.env` com `MINHA_API_KEY=valor`, **coloque `.env` no `.gitignore`** e rode com `uv run --env-file .env main.py`. No repositório, publique só um `.env.example` com o nome da variável e sem o valor.

**Experimente:** se uma chave vazar em um commit, basta apagar o arquivo e fazer outro commit?

??? tip "Resposta"
    Não. Ela continua no histórico. Cancele a chave no serviço e gere outra.

## 🧪 Laboratório: `py-07-cotacoes-api`

Tempo estimado: 5 horas.

1. Crie e clone o repositório. Dentro dele, rode `uv init --no-package` e `uv add requests`.
2. Abra o endereço da API no navegador e leia o JSON. Escreva no README o que é cada campo que você vai usar.
3. Separe o programa em duas funções: `buscar(moeda)`, que fala com a internet, e `resumir(dados)`, que só transforma um dicionário em texto.
4. Teste `resumir` **sem internet**, com uma resposta que você inventou:

    ```python title="tests/test_cotacoes.py"
    from cotacoes import resumir

    falsa = {"USDBRL": {"name": "Dólar", "bid": "5.4321", "create_date": "2026-12-22 10:00:00"}}
    assert resumir(falsa) == "Dólar: R$ 5.43 (em 2026-12-22 10:00:00)"
    print("Todos os testes passaram.")
    ```

5. Permita escolher a moeda pelo terminal: `uv run cotacoes.py EUR`.
6. Provoque e anote três falhas: internet desligada, moeda que não existe e `timeout=0.001`.
7. Apague a pasta `.venv`, rode `uv sync` e confira que tudo volta a funcionar.
8. Publique com a tag `v0.1.0`.

??? success "Uma solução completa (abra só depois de tentar)"
    ```python title="cotacoes.py"
    import sys

    import requests

    URL = "https://economia.awesomeapi.com.br/json/last/{}-BRL"


    def buscar(moeda):
        """Consulta a última cotação da moeda em reais."""
        resposta = requests.get(URL.format(moeda), timeout=10)
        resposta.raise_for_status()
        return resposta.json()


    def resumir(dados):
        """Transforma a resposta da API em uma frase."""
        cotacao = next(iter(dados.values()))
        valor = float(cotacao["bid"])
        return f"{cotacao['name']}: R$ {valor:.2f} (em {cotacao['create_date']})"


    def main():
        moeda = sys.argv[1].upper() if len(sys.argv) > 1 else "USD"
        try:
            print(resumir(buscar(moeda)))
        except requests.Timeout:
            sys.exit("O serviço demorou demais. Tente de novo em alguns minutos.")
        except requests.RequestException as erro:
            sys.exit(f"Não consegui consultar {moeda}: {erro}")


    if __name__ == "__main__":
        main()
    ```

**Desafio extra:** compare com a cotação oficial do [Banco Central](https://dadosabertos.bcb.gov.br/dataset/dolar-americano-usd-todos-os-boletins-diarios). Por que os números podem ser diferentes?
