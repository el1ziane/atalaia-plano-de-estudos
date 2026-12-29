Na semana 74 você mediu, consertou e publicou os números. Mas ninguém roda a suíte toda vez que muda uma linha. Agora um robô compara cada mudança com a versão anterior e avisa **antes** de a lentidão entrar.

## Um teste que mede

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [pytest-benchmark](https://pytest-benchmark.readthedocs.io/en/latest/usage.html) (documentação oficial, em inglês)

Em CI não cabe o cenário de 10 milhões de linhas: ele demora, e a máquina gratuita é pequena. Aqui entram **medidas curtas** de pedaços importantes. Comece com uma função que conta plaquetas repetidas em um viveiro:

```python title="viveiro.py"
def contar_repetidas(codigos: list[str]) -> int:
    vistos = set()
    repetidas = 0
    for codigo in codigos:
        if codigo in vistos:
            repetidas += 1
        vistos.add(codigo)
    return repetidas
```

O `pytest-benchmark` entrega ao teste uma peça chamada `benchmark`. Ela roda a função muitas vezes e guarda os tempos:

```python title="benchmarks/test_velocidade.py"
import pytest

from viveiro import contar_repetidas


@pytest.fixture(scope="module")
def codigos():
    return [f"planta-{i % 1500}" for i in range(2_000)]


def test_contar_repetidas(benchmark, codigos):
    resultado = benchmark(contar_repetidas, codigos)
    assert resultado == 500
```

Dois cuidados: os dados nascem **fora** da medida, na fixture, e o `assert` confere a resposta. Rápido e errado não conta.

```text
Name (time in us)             Min   Median  StdDev  Rounds
----------------------------------------------------------
test_contar_repetidas     65.6360  67.7460  7.8457    6714
```

Foram 6.714 repetições em meio segundo. Com `--benchmark-json=antes.json`, o resultado vira um arquivo, que dá para comparar depois.

**Experimente:** troque o `set()` por uma lista e o `add` por `append`. A resposta continua certa. O que acontece com o tempo?

??? tip "Resposta"
    Aqui, ficou perto de **97 vezes** mais lento. Procurar em uma lista é olhar item por item. Nenhum teste comum reclamaria, porque o resultado é igual. É para esse tipo de mudança, que parece inocente, que a CI de desempenho existe.

## Que limite usar

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [Pedantic mode e opções de comparação](https://pytest-benchmark.readthedocs.io/en/latest/comparing.html) (documentação oficial, em inglês)

Se você avisar com 1% de piora, o robô grita todo dia, e em uma semana ninguém mais lê. Se avisar só com 300%, ele nunca grita. O limite certo sai da **variação natural** da medida.

Rodei o **mesmo código** 20 vezes na mesma máquina e guardei o resultado de cada rodada:

| Número usado | Menor | Maior | Pior desvio, sem mudar nada |
|---|---|---|---|
| Mediana | 65 µs | 108 µs | **64%** |
| Mínimo | 63 µs | 65 µs | **1%** |

A máquina estava ocupada com outra coisa em algumas rodadas, e a mediana sentiu. O mínimo quase não se mexeu. O motivo: em uma função curta que só faz conta, o ruído sempre **soma** tempo, nunca tira. A rodada mais rápida é a que teve menos interrupções.

!!! note "Mas a semana 74 não mandou usar a mediana?"
    Mandou, e continua valendo **lá**. Para contar quanto a pessoa espera, a mediana é mais honesta. Para descobrir se **o código** mudou, o mínimo atrapalha menos. Perguntas diferentes, números diferentes. E o mínimo só serve para trabalho de processador: com disco e rede no meio, volte à mediana.

Um jeito simples de escolher: rode 20 vezes, veja o pior desvio e use **o dobro ou mais**. Aqui, 25% já deixa muita folga.

**Experimente:** faça essa tabela com o seu código, primeiro com o computador parado e depois com um vídeo tocando.

??? tip "O que observar"
    A mediana sobe com o vídeo. O mínimo sobe menos. Uma máquina gratuita de CI é como a sua com o vídeo tocando: há vizinhos que você não vê.

## O robô que compara

- 🎬 [Detect performance regressions in Python](https://www.youtube.com/watch?v=smbrrBTAMVg) (palestra de quem criou uma ferramenta para isso; vista por pouca gente)
- 📄 [Eventos que disparam workflows](https://docs.github.com/pt/actions/reference/workflows-and-actions/events-that-trigger-workflows) (GitHub, em português)

A ideia que mais reduz falso alarme: **não compare com um número guardado na semana passada**. Aquela máquina era outra. Meça as duas versões na **mesma máquina, no mesmo minuto**.

```yaml title=".github/workflows/bench.yml"
name: bench
on: pull_request

permissions:
  contents: read

jobs:
  comparar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - uses: astral-sh/setup-uv@36300bab3f61b84e19f32b6bd26b7897f3c7e951 # v10.4.2
      - name: Separa a versão de antes
        env:
          BASE: ${{ github.event.pull_request.base.sha }}
        run: git worktree add ../antes "$BASE"
      - name: Mede as duas, com os mesmos testes
        run: |
          uv sync
          PYTHONPATH=../antes uv run pytest benchmarks --benchmark-json=antes.json
          PYTHONPATH=. uv run pytest benchmarks --benchmark-json=depois.json
      - name: Compara
        run: |
          uv run python comparar.py antes.json depois.json 0.25 > tabela.md || falhou=1
          cat tabela.md >> "$GITHUB_STEP_SUMMARY"
          exit ${falhou:-0}
```

- **`git worktree`** abre outra versão do projeto em outra pasta, sem trocar de branch.
- **Os testes são os do pull request nos dois casos.** Só muda o código medido.
- **`GITHUB_STEP_SUMMARY`** mostra a tabela na página da execução, sem precisar procurar nos registros.

O script que compara é seu, e é curto:

```python title="comparar.py"
"""Compara dois resultados do pytest-benchmark e falha se algo ficou lento demais."""
import json
import sys
from pathlib import Path


def ler(caminho: str) -> dict[str, float]:
    dados = json.loads(Path(caminho).read_text(encoding="utf-8"))
    return {b["fullname"]: b["stats"]["min"] for b in dados["benchmarks"]}


def comparar(antes: dict[str, float], depois: dict[str, float], limite: float):
    """Devolve uma linha por teste: nome, variação e se passou do limite."""
    linhas = []
    for nome, novo in sorted(depois.items()):
        velho = antes.get(nome)
        if velho is None:
            linhas.append((nome, None, False))
            continue
        variacao = novo / velho - 1
        linhas.append((nome, variacao, variacao > limite))
    return linhas


def main(argumentos: list[str]) -> int:
    antes, depois, limite = ler(argumentos[0]), ler(argumentos[1]), float(argumentos[2])
    linhas = comparar(antes, depois, limite)
    print("| Teste | Variação | |")
    print("|---|---|---|")
    for nome, variacao, lento in linhas:
        texto = "novo" if variacao is None else f"{variacao:+.0%}"
        print(f"| {nome} | {texto} | {'🐢 mais lento' if lento else '✅'} |")
    for nome in sorted(antes.keys() - depois.keys()):
        print(f"| {nome} | sumiu | ⚠️ |")
    return 1 if any(lento for *_, lento in linhas) else 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
```

**Experimente:** por que avisar quando um teste **sumiu**?

??? tip "Resposta"
    Porque apagar o teste é o jeito mais fácil de passar por ele. Pode ser de propósito, e aí tudo bem. O que não pode é ninguém perceber.

## Mostrar a história

- 🎬 Não achei um vídeo bom só sobre isto. Fique com a leitura e o texto abaixo
- 📄 [github-action-benchmark](https://github.com/benchmark-action/github-action-benchmark) (projeto open source, em inglês)

O pull request responde "piorou agora?". O gráfico responde outra pergunta: "estamos piorando **aos poucos**?". Dez mudanças de 4% passam todas pelo limite de 25%, e juntas dão quase 50%.

```python
total = 1.0
for _ in range(10):
    total *= 1.04
print(f"{total - 1:.0%}")
# → 48%
```

A cada versão publicada, rode a suíte grande, na **mesma máquina**, e some um ponto ao gráfico. O gráfico do README tem uma linha por cenário, o eixo começando no zero e a máquina escrita embaixo.

**Experimente:** um ponto do gráfico caiu pela metade de uma versão para outra. Comemorar?

??? tip "Resposta"
    Primeiro desconfie. A máquina mudou? O teste ainda confere a resposta? O volume de dados é o mesmo? Melhora sem explicação merece a mesma investigação que piora.

## 🧪 Laboratório: `lab-ci-regressao`

Tempo estimado: 3 horas.

1. Crie o repositório com `viveiro.py`, `benchmarks/`, `comparar.py` e o workflow.
2. Escreva os testes do comparador. Estes são os que não podem faltar:

    ```python title="tests/test_comparar.py"
    import json

    from comparar import comparar, main


    def arquivo(pasta, nome, minimos):
        dados = {"benchmarks": [{"fullname": n, "stats": {"min": m}} for n, m in minimos.items()]}
        caminho = pasta / nome
        caminho.write_text(json.dumps(dados), encoding="utf-8")
        return str(caminho)


    def test_piora_acima_do_limite_derruba(tmp_path):
        antes = arquivo(tmp_path, "a.json", {"contar": 1.0})
        depois = arquivo(tmp_path, "d.json", {"contar": 1.5})
        assert main([antes, depois, "0.25"]) == 1


    def test_oscilacao_pequena_passa(tmp_path):
        antes = arquivo(tmp_path, "a.json", {"contar": 1.0})
        depois = arquivo(tmp_path, "d.json", {"contar": 1.1})
        assert main([antes, depois, "0.25"]) == 0


    def test_teste_novo_nao_derruba():
        assert comparar({}, {"novo": 1.0}, 0.25) == [("novo", None, False)]


    def test_teste_que_sumiu_aparece(tmp_path, capsys):
        antes = arquivo(tmp_path, "a.json", {"contar": 1.0, "velho": 1.0})
        depois = arquivo(tmp_path, "d.json", {"contar": 1.0})
        main([antes, depois, "0.25"])
        assert "sumiu" in capsys.readouterr().out
    ```

3. Rode 20 vezes o mesmo código e escreva no README por que escolheu o seu limite.
4. Abra um pull request com a lista no lugar do conjunto. Ele deve ficar **vermelho**. Tire um print da tabela para o README.
5. Abra outro que só muda um comentário. Ele deve ficar **verde**. Este teste vale tanto quanto o outro.

**Pronto quando:** a piora proposital derruba a CI, e a mudança inocente passa.

## 🗼 No `atalaia`: sua vez

Trabalhe em `feat/semana-85`.

1. Escolha de 5 a 8 medidas curtas. Quais pedaços, se ficassem lentos, a pessoa sentiria? Pense em compilar o fluxo, montar o SQL e rodar uma bateria pequena.
2. Os dados cabem no repositório ou nascem na hora? Se nascem, a semente é fixa?
3. O workflow roda em todo pull request ou só quando muda o motor? Veja o filtro `paths`.
4. Quem decide quando uma piora é aceitável? Combine uma saída, como um rótulo `piora-aceita` com o motivo escrito no pull request.
5. Atualize o `docs/performance.md` com o gráfico entre versões.

??? tip "Pista: uma medida que não treme"
    Para o compilador, conte **quantas consultas** ele gera, além do tempo. Número inteiro não tem ruído, e a piora mais comum é justamente uma consulta a mais.
